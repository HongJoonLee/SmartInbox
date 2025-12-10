# SmartInbox: AI-Powered Email Organizer & Reply Assistant
### Chrome Extension + FastAPI Backend (NLP Project)
**Author:** David Lee  
**Course:** COMS3998W  
**Professor:** Daniel Bauer  

---

## Overview

SmartInbox is a Chrome extension integrated with Gmail that automatically:

- Extracts the currently opened email  
- Classifies it (Urgent, Follow-Up, Scheduling, etc.)  
- Generates suggested replies using an AI language model (OpenAI API)  
- Displays the results inside Gmail in a sidebar  

This project demonstrates a complete NLP pipeline: browser scripting, backend API communication, prompt engineering, and LLM-based text generation.

Due to OpenAI quota limitations, live AI replies cannot be generated at the moment. However, the full OpenAI integration is implemented and will function automatically once billing/quota is enabled.

---

## Project Structure

```
smartinbox/
│
├── smartinbox-extension/          # Chrome extension
│   ├── manifest.json
│   ├── src/
│   │   ├── background.js  
│   │   ├── contentScript.js
│   │   ├── sidebar.html
│   │   ├── sidebar.js
│   │   ├── popup.html
│   │   ├── popup.js
│   │   └── styles.css
│   ├── icons/
│
├── smartinbox-backend/            # Python FastAPI backend
│   ├── app.py
│   ├── requirements.txt
│
├── README.md
└── proposal.pdf
```

---

## How It Works

### 1. Chrome Extension (Frontend)
- Injects UI into Gmail  
- Extracts email subject + body from DOM  
- Sends data to backend  
- Displays classification + reply suggestions  

### 2. FastAPI Backend (Python)
- Receives email content  
- Runs keyword-based classification  
- Sends prompt to OpenAI Chat Completion API  
- Parses and returns reply suggestions  

### 3. OpenAI Integration
- Uses models like `gpt-4o-mini` or `gpt-4.1-mini`  
- Generates context-aware email replies  
- Falls back to template replies when quota is unavailable  

---

## Running the Backend (FastAPI)

### 1. Navigate to backend directory
```bash
cd smartinbox-backend
```

### 2. Create & activate virtual environment
```bash
python -m venv venv
.\venv\Scripts\activate   # Windows
```

### 3. Install dependencies
```bash
pip install -r requirements.txt
```

### 4. Set your OpenAI API key
```bash
$env:OPENAI_API_KEY = "sk-xxxx"
```

### 5. Start the server
```bash
uvicorn app:app --reload --host 127.0.0.1 --port 8000
```

Backend is available at:
```
http://127.0.0.1:8000
```

---

## Running the Chrome Extension

### 1. Open Chrome
Navigate to:
```
chrome://extensions
```

### 2. Enable Developer Mode
Toggle the switch in the top-right.

### 3. Load the extension
Click **“Load unpacked”** and select:

```
smartinbox-extension/
```

### 4. Open Gmail
Go to:
```
https://mail.google.com
```

### 5. Use SmartInbox
- Click the SmartInbox button  
- Click **Analyze with Python**  
- View classification + suggested replies  

---

## Known Limitation

Due to insufficient OpenAI billing/quota, backend currently logs:

```
OpenAI error: insufficient_quota
```

When this occurs:

- AI replies cannot be generated  
- Backend returns fallback template replies  
- Once billing is enabled, the system will work automatically with no code changes  

---

## Features Implemented

### ✔ Chrome Extension UI  
### ✔ Gmail DOM Extraction  
### ✔ FastAPI Backend  
### ✔ Email Classification  
### ✔ OpenAI Prompting & Response Parsing  
### ✔ Fallback Template Replies  
### ✔ Full End-to-End Communication Pipeline  

---

## Future Improvements

- Replace keyword classifier with a transformer model  
- Add automatic summarization  
- Add Slack support  
- Add tone selector (formal, friendly, concise)  
- Personalize replies based on user writing style  

---

## Academic Value

SmartInbox demonstrates:
- Applied NLP  
- Integration of LLMs with user interfaces  
- Browser extension engineering  
- API communication and system design  
- A practical productivity use case for AI  

---
