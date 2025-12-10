// src/popup.js

document.addEventListener("DOMContentLoaded", () => {
  const enableGmail = document.getElementById("enable-gmail");
  const enableSlack = document.getElementById("enable-slack");

  chrome.storage.sync.get(["enableGmail", "enableSlack"], (data) => {
    enableGmail.checked = data.enableGmail ?? true;
    enableSlack.checked = data.enableSlack ?? false;
  });

  enableGmail.addEventListener("change", () => {
    chrome.storage.sync.set({ enableGmail: enableGmail.checked });
  });

  enableSlack.addEventListener("change", () => {
    chrome.storage.sync.set({ enableSlack: enableSlack.checked });
  });
});
