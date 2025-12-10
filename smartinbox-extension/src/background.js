// src/background.js

chrome.runtime.onInstalled.addListener(() => {
  console.log("SmartInbox extension installed (background.js)");
});
