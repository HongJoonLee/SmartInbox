// src/sidebar.js

const BACKEND_URL = "http://127.0.0.1:8000/analyze";

document.addEventListener("DOMContentLoaded", () => {
  const analyzeButton = document.getElementById("analyze-button");
  const subjectEl = document.getElementById("current-subject");
  const snippetEl = document.getElementById("current-snippet");
  const badgeEl = document.getElementById("classification-badge");
  const suggestionsList = document.getElementById("suggestions-list");

  analyzeButton.addEventListener("click", () => {
    badgeEl.textContent = "Fetching email from Gmail...";
    suggestionsList.innerHTML = "";

    // 1) Find the active tab (should be Gmail)
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs || tabs.length === 0) {
        badgeEl.textContent = "No active tab found.";
        return;
      }

      const tabId = tabs[0].id;

      // 2) Ask the content script in that tab for the current email
      chrome.tabs.sendMessage(
        tabId,
        { type: "SMARTINBOX_GET_EMAIL" },
        async (response) => {
          if (chrome.runtime.lastError) {
            console.error("SmartInbox error:", chrome.runtime.lastError.message);
            badgeEl.textContent = "Cannot read email (content script error).";
            return;
          }

          if (!response) {
            badgeEl.textContent = "No response from Gmail tab.";
            return;
          }

          const subject = response.subject || "";
          const body = response.body || "";

          // Update UI with real email text
          subjectEl.textContent = subject || "(No subject)";
          snippetEl.textContent =
            body.length > 300 ? body.slice(0, 297) + "..." : body || "(Empty body)";

          // 3) Now call the Python backend
          badgeEl.textContent = "Analyzing...";
          suggestionsList.innerHTML = "";

          try {
            const resp = await fetch(BACKEND_URL, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ subject, body }),
            });

            if (!resp.ok) {
              badgeEl.textContent = "Error from backend";
              console.error("Backend error:", resp.status, await resp.text());
              return;
            }

            const result = await resp.json();
            const { classification, suggestions } = result;

            badgeEl.textContent = classification || "Unknown";

            suggestionsList.innerHTML = "";
            (suggestions || []).forEach((s) => {
              const li = document.createElement("li");
              li.textContent = s;
              li.className = "smartinbox-list-item";
              li.addEventListener("click", () => copyToClipboard(s));
              suggestionsList.appendChild(li);
            });
          } catch (err) {
            badgeEl.textContent = "Failed to connect to backend";
            console.error("Fetch error:", err);
          }
        }
      );
    });
  });
});

function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(
    () => {
      alert("Reply copied! Paste it into Gmail.");
    },
    (err) => {
      console.error("Failed to copy:", err);
    }
  );
}


