"use strict";

const enabledInput = document.querySelector("#enabled");
const modeLabel = document.querySelector("#mode-label");

async function restore() {
  const stored = await chrome.storage.sync.get(TabNumberStyler.DEFAULT_SETTINGS);
  const settings = TabNumberStyler.normalizeSettings(stored);
  enabledInput.checked = settings.enabled;
  modeLabel.textContent = settings.mode === "title" ? "当前模式：标题前缀" : "当前模式：图标徽章";
}

enabledInput.addEventListener("change", async () => {
  await chrome.storage.sync.set({ enabled: enabledInput.checked });
});

document.querySelector("#open-options").addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

restore();
