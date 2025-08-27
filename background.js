chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === "getAiResponse") {
    // Simulate an API call
    setTimeout(() => {
      const response = `This is a simulated AI response for the text: "${request.text}" and prompt: "${request.prompt}"`;
      sendResponse({ data: response });
    }, 1000);

    // Return true to indicate that we will send a response asynchronously
    return true;
  }
});
