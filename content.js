console.log("Content script loaded.");

let selectedText = "";
let shadowHost = null;

function hideUI() {
  if (shadowHost) {
    shadowHost.remove();
    shadowHost = null;
  }
}

function showUI(text) {
  if (shadowHost) {
    // If UI is already open, maybe just update the text? For now, we'll leave it.
    return;
  }
  
  // --- FIX: Prevent page scroll ---
  const scrollX = window.scrollX;
  const scrollY = window.scrollY;
  
  shadowHost = document.createElement("div");
  document.body.appendChild(shadowHost);
  
  const shadowRoot = shadowHost.attachShadow({ mode: 'open' });
  
  // Link the external stylesheet
  const styleLink = document.createElement("link");
  styleLink.rel = "stylesheet";
  styleLink.href = chrome.runtime.getURL("style.css");
  shadowRoot.appendChild(styleLink);

  // UI container
  const container = document.createElement("div");
  container.className = "container";
  container.innerHTML = `
    <div>
      <button id="close-button">&times;</button>
      <p><strong>Selected Text:</strong></p>
      <p id="selected-text-display">${text}</p>
      <textarea id="prompt-input" placeholder="Your prompt..." rows="3"></textarea>
      <button id="submit-button">Submit</button>
      <div id="response-area" style="margin-top: 10px; padding: 10px; border: 1px solid #eee; border-radius: 4px;"></div>
    </div>
  `;
  
  shadowRoot.appendChild(container);

  const submitButton = shadowRoot.getElementById("submit-button");
  const promptInput = shadowRoot.getElementById("prompt-input");
  const responseArea = shadowRoot.getElementById("response-area");
  const closeButton = shadowRoot.getElementById("close-button");

  // Auto-focus the textarea without scrolling the page
  promptInput.focus({ preventScroll: true });

  // Restore scroll position just in case
  window.scrollTo(scrollX, scrollY);
  // --- END FIX ---

  closeButton.addEventListener("click", hideUI);

  promptInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitButton.click();
    }
  });

  submitButton.addEventListener("click", () => {
    const prompt = promptInput.value;
    responseArea.innerText = "Loading...";
    chrome.runtime.sendMessage({ type: "getAiResponse", text: selectedText, prompt }, (response) => {
      console.log("Response from background:", response.data);
      responseArea.innerText = response.data;
    });
  });
}

document.addEventListener("mouseup", () => {
  const text = window.getSelection().toString().trim();
  if (text.length > 0) {
    selectedText = text;
  }
});

document.addEventListener("keydown", (event) => {
  // Check for Ctrl+Shift+K on Windows/Linux or Cmd+Shift+K on Mac
  if ((event.ctrlKey || event.metaKey || event.altKey) && event.shiftKey && event.key === "K") {
    event.preventDefault(); // Prevent any default browser action
    if (selectedText) {
      console.log("Selected Text:", selectedText);
      showUI(selectedText);
    } else {
      console.log("No text selected.");
    }
  }

  // Close UI with Escape key
  if (event.key === "Escape" && shadowHost) {
    event.preventDefault();
    hideUI();
  }
});
