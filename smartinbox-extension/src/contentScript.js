// src/contentScript.js

(function () {
  console.log("SmartInbox content script loaded");

  // Wait for Gmail's header to appear, then inject the SmartInbox button
  function waitForGmailHeader() {
    const header =
      document.querySelector("header") ||
      document.querySelector(".gb_uc, .gb_ub, .gb_wa");

    if (!header) {
      requestAnimationFrame(waitForGmailHeader);
      return;
    }
    injectSmartInboxButton(header);
  }

  function injectSmartInboxButton(header) {
    if (document.getElementById("smartinbox-toggle-button")) return;

    const btn = document.createElement("button");
    btn.id = "smartinbox-toggle-button";
    btn.textContent = "SmartInbox";
    btn.style.marginLeft = "12px";
    btn.style.padding = "6px 10px";
    btn.style.borderRadius = "4px";
    btn.style.border = "1px solid #ccc";
    btn.style.cursor = "pointer";
    btn.style.background = "white";
    btn.style.fontSize = "12px";

    btn.addEventListener("click", toggleSidebar);
    header.appendChild(btn);
  }

  let sidebarIframe = null;

  function toggleSidebar() {
    if (sidebarIframe) {
      sidebarIframe.remove();
      sidebarIframe = null;
      return;
    }

    sidebarIframe = document.createElement("iframe");
    sidebarIframe.src = chrome.runtime.getURL("src/sidebar.html");
    sidebarIframe.style.position = "fixed";
    sidebarIframe.style.top = "0";
    sidebarIframe.style.right = "0";
    sidebarIframe.style.width = "340px";
    sidebarIframe.style.height = "100vh";
    sidebarIframe.style.zIndex = "999999";
    sidebarIframe.style.border = "none";
    sidebarIframe.style.boxShadow = "0 0 10px rgba(0,0,0,0.25)";
    document.body.appendChild(sidebarIframe);
  }

  // 🔥 Listen for messages from the extension asking for the current email
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message && message.type === "SMARTINBOX_GET_EMAIL") {
      // Subject: usually in <h2 class="hP">
      const subjectEl = document.querySelector("h2.hP");
      const subject = subjectEl ? subjectEl.innerText : "(No subject)";

      // Body: first visible message body
      const bodyEl = document.querySelector("div.a3s.aiL");
      const body = bodyEl ? bodyEl.innerText : "";

      sendResponse({ subject, body });
      return true; // keep channel open for async (good practice)
    }
  });

  waitForGmailHeader();
})();
