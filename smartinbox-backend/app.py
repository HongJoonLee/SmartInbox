from fastapi import FastAPI
from pydantic import BaseModel
from typing import List
from fastapi.middleware.cors import CORSMiddleware
from collections import Counter
import os

from openai import OpenAI


class Message(BaseModel):
    subject: str = ""
    body: str = ""


class Analysis(BaseModel):
    classification: str
    suggestions: List[str]


app = FastAPI(
    title="SmartInbox Backend",
    description="FastAPI backend for SmartInbox Chrome extension.",
    version="0.2.0",
)

# CORS – allow extension to talk to backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # OK for local dev/demo
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# OpenAI client (uses OPENAI_API_KEY env var)
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))


@app.get("/")
def root():
    return {"message": "SmartInbox backend is running"}


@app.post("/analyze", response_model=Analysis)
def analyze(msg: Message):
    """
    Analyze an email: classify + generate reply suggestions.
    """
    text = (msg.subject + " " + msg.body).lower()

    classification = classify_message(text)
    suggestions = generate_suggestions(classification, msg.body)

    return Analysis(classification=classification, suggestions=suggestions)


def classify_message(text: str) -> str:
    """
    Very simple keyword-based scoring classifier.
    """
    t = text.lower()
    scores = Counter()

    urgent_keywords = ["asap", "urgent", "immediately", "deadline", "due date"]
    followup_keywords = ["follow up", "following up", "reminder", "check in", "checking in"]
    scheduling_keywords = ["meeting", "schedule", "call", "zoom", "office hours", "available", "time work for you"]
    thanks_keywords = ["thank you", "thanks", "appreciate", "grateful"]
    task_keywords = ["assignment", "project", "homework", "paper", "report", "form", "application"]

    if any(k in t for k in urgent_keywords):
        scores["Urgent"] += 3

    if any(k in t for k in followup_keywords):
        scores["Follow-Up"] += 3

    if any(k in t for k in scheduling_keywords):
        scores["Scheduling"] += 3

    if any(k in t for k in thanks_keywords):
        scores["Acknowledgment"] += 2

    if any(k in t for k in task_keywords):
        scores["Academic / Work Task"] += 2

    # Mostly short “thank you” emails
    if "thank" in t and len(t) < 300:
        scores["Acknowledgment"] += 2

    # Question + scheduling words → Scheduling
    if "?" in t and any(k in t for k in scheduling_keywords):
        scores["Scheduling"] += 2

    if not scores:
        return "General / FYI"

    label, _ = scores.most_common(1)[0]
    return label


def generate_suggestions(classification: str, body: str) -> List[str]:
    """
    Try OpenAI first. If unavailable or error, fall back to templates.
    """
    # If no API key, skip straight to templates
    if not client.api_key:
        return template_suggestions(classification)

    prompt = f"""
You are an assistant helping a university student write polite, concise email replies.

Email classification: {classification}

Original email body:
\"\"\"{body}\"\"\"

Generate 2 different, short reply suggestions (2–3 sentences each), appropriate
for this classification and email content.

Guidelines:
- Be polite and professional.
- Don't invent random facts.
- You can include a greeting like "Hi ..." if appropriate.
- Each suggestion should be a standalone reply.

Return them as a numbered list.
"""

    try:
        resp = client.chat.completions.create(
            model="gpt-5.1",  # or another model you have access to
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=250,
        )
        text = resp.choices[0].message.content.strip()

        # Parse numbered list into separate suggestions
        lines = [line.strip() for line in text.splitlines() if line.strip()]
        suggestions: List[str] = []
        current: List[str] = []

        for line in lines:
            if line[0].isdigit() and line[1:2] == ".":
                # Starting a new item: save the previous one
                if current:
                    suggestions.append(" ".join(current).strip())
                    current = []
                current.append(line[line.find(".") + 1 :].strip())
            else:
                current.append(line)

        if current:
            suggestions.append(" ".join(current).strip())

        # If parsing failed, just use the whole text as one suggestion
        if not suggestions:
            suggestions = [text]

        return suggestions[:2]

    except Exception as e:
        print("OpenAI error:", e)
        # Fallback: use templates based on classification
        return template_suggestions(classification)


def template_suggestions(classification: str) -> List[str]:
    """
    Classification-based templates used when OpenAI is unavailable.
    """
    if classification == "Urgent":
        return [
            "Thanks for flagging this — I’ll look into it and get back to you as soon as possible.",
            "I’ve received your message and will prioritize this. I’ll update you shortly.",
        ]

    if classification == "Follow-Up":
        return [
            "Thanks for following up — I’m still working on this and will share an update soon.",
            "I appreciate the reminder. I’ll review this today and let you know the next steps.",
        ]

    if classification == "Scheduling":
        return [
            "Thanks for reaching out — I’m available at [insert a few time slots]. Do any of these work for you?",
            "That sounds good. Please feel free to send a calendar invite at a time that works for you.",
        ]

    if classification == "Acknowledgment":
        return [
            "Thank you, I really appreciate it.",
            "Thanks for letting me know!",
        ]

    if classification == "Academic / Work Task":
        return [
            "Thanks for the details — I’ll review this form or task and get back to you soon.",
            "Got it. I’ll go through this and let you know if I have any questions.",
        ]

    # Default / General
    return [
        "Thanks for your message — I’ll review it and respond soon.",
        "Got it, I’ll take a look and get back to you.",
    ]
