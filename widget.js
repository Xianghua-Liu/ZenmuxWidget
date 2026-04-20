document.addEventListener('DOMContentLoaded', () => {
    const REFRESH_INTERVAL = 30000;
    const config = { left: null, top: 20, width: 220, scale: 1, font: 'default' };

    const widget = document.getElementById('zenmux-widget');
    const dragHandle = document.getElementById('widget-drag-handle');
    const resizeHandle = document.getElementById('widget-resize-handle');
    const settingsToggle = document.getElementById('widget-settings-toggle');
    const settingsPanel = document.getElementById('widget-settings');
    const apiKeyInput = document.getElementById('widget-apikey');
    const fontSelect = document.getElementById('widget-font');
    const scaleSelect = document.getElementById('widget-scale');
    const contentEl = document.getElementById('widget-content');
    const nokeyEl = document.getElementById('widget-nokey');

    init();

    function init() {
        chrome.storage.local.get(['widgetConfig', 'apiKey'], (result) => {
            if (result.widgetConfig) Object.assign(config, result.widgetConfig);
            applyConfig();
            if (result.apiKey) {
                apiKeyInput.value = result.apiKey;
                showContent(true);
                fetchStatus();
            } else {
                showContent(false);
            }
        });
        setupDrag();
        setupResize();
        setupSettings();
        setInterval(fetchStatus, REFRESH_INTERVAL);
    }

    function showContent(hasKey) {
        contentEl.style.display = hasKey ? '' : 'none';
        nokeyEl.style.display = hasKey ? 'none' : '';
    }

    // --- Config ---
    function applyConfig() {
        if (config.left !== null) {
            widget.style.left = config.left + 'px';
            widget.style.right = 'auto';
        }
        widget.style.top = config.top + 'px';
        widget.style.width = config.width + 'px';
        widget.style.setProperty('--widget-scale', config.scale);
        if (config.font && config.font !== 'default') {
            widget.style.fontFamily = config.font;
        } else {
            widget.style.fontFamily = '';
        }
        scaleSelect.value = String(config.scale);
        fontSelect.value = config.font || 'default';
    }

    function saveConfig() {
        chrome.storage.local.set({ widgetConfig: config });
    }

    // --- Settings ---
    function setupSettings() {
        settingsToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            settingsPanel.classList.toggle('visible');
        });

        apiKeyInput.addEventListener('change', () => {
            const key = apiKeyInput.value.trim();
            chrome.storage.local.set({ apiKey: key });
            showContent(!!key);
            if (key) fetchStatus();
        });

        fontSelect.addEventListener('change', () => {
            config.font = fontSelect.value;
            applyConfig();
            saveConfig();
        });

        scaleSelect.addEventListener('change', () => {
            config.scale = parseFloat(scaleSelect.value);
            applyConfig();
            saveConfig();
        });
    }

    // --- Drag ---
    function setupDrag() {
        let startX, startY, startLeft, startTop;

        dragHandle.addEventListener('mousedown', (e) => {
            if (e.target.closest('.zenmux-widget__settings-btn')) return;
            e.preventDefault();
            widget.classList.add('dragging');
            const rect = widget.getBoundingClientRect();
            startX = e.clientX;
            startY = e.clientY;
            startLeft = rect.left;
            startTop = rect.top;
            document.addEventListener('mousemove', onMove);
            document.addEventListener('mouseup', onUp);
        });

        function onMove(e) {
            let newLeft = startLeft + (e.clientX - startX);
            let newTop = startTop + (e.clientY - startY);
            newLeft = Math.max(0, Math.min(newLeft, window.innerWidth - widget.offsetWidth));
            newTop = Math.max(0, Math.min(newTop, window.innerHeight - widget.offsetHeight));
            widget.style.left = newLeft + 'px';
            widget.style.right = 'auto';
            widget.style.top = newTop + 'px';
        }

        function onUp() {
            widget.classList.remove('dragging');
            config.left = parseInt(widget.style.left);
            config.top = parseInt(widget.style.top);
            saveConfig();
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onUp);
        }
    }

    // --- Resize ---
    function setupResize() {
        let startX, startWidth;

        resizeHandle.addEventListener('mousedown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            widget.classList.add('dragging');
            startX = e.clientX;
            startWidth = widget.offsetWidth;
            document.addEventListener('mousemove', onMove);
            document.addEventListener('mouseup', onUp);
        });

        function onMove(e) {
            let newWidth = startWidth + (e.clientX - startX);
            newWidth = Math.max(180, Math.min(400, newWidth));
            widget.style.width = newWidth + 'px';
        }

        function onUp() {
            widget.classList.remove('dragging');
            config.width = parseInt(widget.style.width);
            saveConfig();
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onUp);
        }
    }

    // --- API ---
    function fetchStatus() {
        chrome.runtime.sendMessage({ type: "fetchZenmux" }, (res) => {
            if (chrome.runtime.lastError || !res || res.error) {
                console.error("Zenmux fetch failed:", chrome.runtime.lastError?.message || res?.error);
                document.getElementById('flow-value').textContent = res?.error === "API key not configured" ? "No Key" : "Error";
                return;
            }

            if (res.flow?.data) {
                const base = res.flow.data.base_usd_per_flow ?? '--';
                const effective = res.flow.data.effective_usd_per_flow ?? '--';
                document.getElementById('flow-value').textContent = `${base} / ${effective}`;
            }

            if (res.subscription?.data) {
                const d = res.subscription.data;
                updateProgress('usage-5h', (d.quota_5_hour?.usage_percentage ?? 0) * 100);
                updateProgress('usage-7d', (d.quota_7_day?.usage_percentage ?? 0) * 100);
                updateDetail('usage-5h-detail', d.quota_5_hour);
                updateDetail('usage-7d-detail', d.quota_7_day);
            }
        });
    }

    function updateProgress(prefix, percent) {
        const val = Math.min(100, Math.max(0, parseFloat(percent) || 0));
        const textEl = document.getElementById(`${prefix}-text`);
        const fillEl = document.getElementById(`${prefix}-fill`);
        if (textEl) textEl.textContent = `${val.toFixed(1)}%`;
        if (fillEl) {
            fillEl.style.width = `${val}%`;
            fillEl.classList.toggle('warning', val > 80);
        }
    }

    function updateDetail(id, quota) {
        const el = document.getElementById(id);
        if (!el || !quota) return;
        const remaining = quota.remaining_flows?.toFixed(1) ?? '--';
        el.textContent = `${remaining} flows left | ${formatReset(quota.resets_at)}`;
    }

    function formatReset(isoStr) {
        if (!isoStr) return 'reset: --';
        const diffMs = new Date(isoStr) - new Date();
        if (diffMs <= 0) return 'reset done';
        const h = Math.floor(diffMs / 3600000);
        const m = Math.floor((diffMs % 3600000) / 60000);
        if (h >= 24) return `${Math.floor(h / 24)}d ${h % 24}h to reset`;
        return `${h}h ${m}m to reset`;
    }
});
