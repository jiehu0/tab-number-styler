"use strict";

importScripts("shared.js");

const { DEFAULT_SETTINGS, normalizeSettings, shortcutNumberForTab } = TabNumberStyler;
const refreshTimers = new Map();

async function getSettings() {
  const stored = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  return normalizeSettings(stored);
}

async function sendMarker(tab, tabCount, settings) {
  if (!tab.id) {
    return;
  }

  const number = settings.enabled ? shortcutNumberForTab(tab.index, tabCount) : null;

  try {
    await chrome.tabs.sendMessage(tab.id, {
      type: "apply-marker",
      number,
      settings
    });
  } catch {
    // Browser-internal pages and tabs that are still loading do not accept messages.
  }
}

async function refreshWindow(windowId) {
  try {
    const [tabs, settings] = await Promise.all([
      chrome.tabs.query({ windowId }),
      getSettings()
    ]);

    await Promise.all(tabs.map((tab) => sendMarker(tab, tabs.length, settings)));
  } catch {
    // A window can disappear while a tab event is being processed.
  }
}

async function refreshAllWindows() {
  const windows = await chrome.windows.getAll({ windowTypes: ["normal"] });
  await Promise.all(windows.map((window) => refreshWindow(window.id)));
}

function scheduleRefresh(windowId) {
  const key = Number.isInteger(windowId) ? windowId : "all";
  clearTimeout(refreshTimers.get(key));
  refreshTimers.set(key, setTimeout(() => {
    refreshTimers.delete(key);
    if (Number.isInteger(windowId)) {
      refreshWindow(windowId);
    } else {
      refreshAllWindows();
    }
  }, 40));
}

chrome.runtime.onInstalled.addListener(async () => {
  const stored = await chrome.storage.sync.get(null);
  if (Object.keys(stored).length === 0) {
    await chrome.storage.sync.set(DEFAULT_SETTINGS);
  }
  await refreshAllWindows();
});

chrome.runtime.onStartup.addListener(refreshAllWindows);
chrome.tabs.onCreated.addListener((tab) => scheduleRefresh(tab.windowId));
chrome.tabs.onMoved.addListener((_tabId, info) => scheduleRefresh(info.windowId));
chrome.tabs.onRemoved.addListener((_tabId, info) => scheduleRefresh(info.windowId));
chrome.tabs.onAttached.addListener((_tabId, info) => scheduleRefresh(info.newWindowId));
chrome.tabs.onDetached.addListener((_tabId, info) => scheduleRefresh(info.oldWindowId));
chrome.windows.onCreated.addListener((window) => scheduleRefresh(window.id));

chrome.storage.onChanged.addListener((_changes, areaName) => {
  if (areaName === "sync") {
    scheduleRefresh();
  }
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "toggle-markers") {
    return;
  }

  const settings = await getSettings();
  await chrome.storage.sync.set({ enabled: !settings.enabled });
});

chrome.runtime.onMessage.addListener((message, sender) => {
  if (message?.type === "content-ready" && sender.tab?.windowId != null) {
    refreshWindow(sender.tab.windowId);
  }
});
