chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === "_offscreen_fetch") {
        fetchAll(msg.apiKey).then(sendResponse).catch(err => sendResponse({ error: err.message }));
        return true;
    }
});

function xhrGet(url, apiKey) {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("GET", url);
        xhr.setRequestHeader("Authorization", `Bearer ${apiKey}`);
        xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
                try { resolve(JSON.parse(xhr.responseText)); }
                catch { resolve(null); }
            } else {
                resolve(null);
            }
        };
        xhr.onerror = () => reject(new Error("XHR failed"));
        xhr.send();
    });
}

async function fetchAll(apiKey) {
    if (!apiKey) return { error: "API key not configured" };
    const result = {};
    try {
        result.flow = await xhrGet("https://zenmux.ai/api/v1/management/flow_rate", apiKey);
    } catch (e) { console.error("Flow fetch failed:", e); }
    try {
        result.subscription = await xhrGet("https://zenmux.ai/api/v1/management/subscription/detail", apiKey);
    } catch (e) { console.error("Sub fetch failed:", e); }
    return result;
}
