async function ensureOffscreen() {
    const contexts = await chrome.runtime.getContexts({
        contextTypes: ['OFFSCREEN_DOCUMENT']
    });
    if (contexts.length > 0) return;
    await chrome.offscreen.createDocument({
        url: 'offscreen.html',
        reasons: ['DOM_PARSER'],
        justification: 'API requests to bypass CORS'
    });
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === "fetchZenmux") {
        chrome.storage.local.get(['apiKey'], (result) => {
            if (!result.apiKey) {
                sendResponse({ error: "API key not configured" });
                return;
            }
            ensureOffscreen()
                .then(() => chrome.runtime.sendMessage({ type: "_offscreen_fetch", apiKey: result.apiKey }))
                .then(res => sendResponse(res))
                .catch(err => sendResponse({ error: err.message }));
        });
        return true;
    }
});
