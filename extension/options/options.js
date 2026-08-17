"use strict";

const {
  DEFAULT_SETTINGS,
  normalizeSettings,
  parseCustomSymbols,
  symbolForNumber,
  titleMarker
} = TabNumberStyler;

const form = document.querySelector("#settings-form");
const enabledInput = document.querySelector("#enabled");
const presetInput = document.querySelector("#preset");
const customSymbolsInput = document.querySelector("#custom-symbols");
const customSymbolsRow = document.querySelector("#custom-symbols-row");
const beforeInput = document.querySelector("#before");
const afterInput = document.querySelector("#after");
const badgeSettings = document.querySelector("#badge-settings");
const badgeTextColorInput = document.querySelector("#badge-text-color");
const badgeBackgroundColorInput = document.querySelector("#badge-background-color");
const badgeFontSizeInput = document.querySelector("#badge-font-size");
const badgeShapeInput = document.querySelector("#badge-shape");
const fontSizeOutput = document.querySelector("#font-size-output");
const badgePreview = document.querySelector("#badge-preview");
const titlePreview = document.querySelector("#title-preview");
const saveStatus = document.querySelector("#save-status");

function selectedMode() {
  return document.querySelector('input[name="mode"]:checked')?.value || "title";
}

function readForm() {
  return normalizeSettings({
    enabled: enabledInput.checked,
    mode: selectedMode(),
    preset: presetInput.value,
    customSymbols: parseCustomSymbols(customSymbolsInput.value),
    before: beforeInput.value,
    after: afterInput.value,
    badgeTextColor: badgeTextColorInput.value,
    badgeBackgroundColor: badgeBackgroundColorInput.value,
    badgeFontSize: Number(badgeFontSizeInput.value),
    badgeShape: badgeShapeInput.value
  });
}

function shapeRadius(shape) {
  if (shape === "circle") {
    return "50%";
  }
  return shape === "rounded" ? "6px" : "1px";
}

function updatePreview() {
  const settings = readForm();
  const previewNumber = 2;
  const isBadge = settings.mode === "badge";

  customSymbolsRow.hidden = settings.preset !== "custom";
  badgeSettings.disabled = !isBadge;
  fontSizeOutput.value = `${settings.badgeFontSize}px`;
  badgePreview.hidden = !isBadge;
  titlePreview.textContent = isBadge
    ? "NodeSeek"
    : `${titleMarker(settings, previewNumber)}NodeSeek`;
  badgePreview.textContent = symbolForNumber(settings, previewNumber);
  badgePreview.style.color = settings.badgeTextColor;
  badgePreview.style.backgroundColor = settings.badgeBackgroundColor;
  badgePreview.style.borderRadius = shapeRadius(settings.badgeShape);
  badgePreview.style.fontSize = `${Math.max(9, Math.round(settings.badgeFontSize * 0.62))}px`;

  document.querySelector(".mock-tab").style.opacity = settings.enabled ? "1" : "0.5";
}

function populateForm(settings) {
  enabledInput.checked = settings.enabled;
  document.querySelector(`input[name="mode"][value="${settings.mode}"]`).checked = true;
  presetInput.value = settings.preset;
  customSymbolsInput.value = settings.customSymbols.join(", ");
  beforeInput.value = settings.before;
  afterInput.value = settings.after;
  badgeTextColorInput.value = settings.badgeTextColor;
  badgeBackgroundColorInput.value = settings.badgeBackgroundColor;
  badgeFontSizeInput.value = String(settings.badgeFontSize);
  badgeShapeInput.value = settings.badgeShape;
  updatePreview();
}

async function restoreSettings() {
  const stored = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  populateForm(normalizeSettings(stored));
}

form.addEventListener("input", () => {
  saveStatus.textContent = "";
  updatePreview();
});

enabledInput.addEventListener("input", updatePreview);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  await chrome.storage.sync.set(readForm());
  saveStatus.textContent = "已保存";
});

restoreSettings();
