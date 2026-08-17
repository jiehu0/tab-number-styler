const test = require("node:test");
const assert = require("node:assert/strict");

const {
  DEFAULT_SETTINGS,
  normalizeSettings,
  parseCustomSymbols,
  shortcutNumberForTab,
  symbolForNumber,
  titleMarker
} = require("../extension/shared.js");

test("maps tabs to the browser's 1–9 shortcut behavior", () => {
  assert.deepEqual(
    Array.from({ length: 12 }, (_, index) => shortcutNumberForTab(index, 12)),
    [1, 2, 3, 4, 5, 6, 7, 8, null, null, null, 9]
  );
});

test("numbers every tab when a window contains nine tabs", () => {
  assert.deepEqual(
    Array.from({ length: 9 }, (_, index) => shortcutNumberForTab(index, 9)),
    [1, 2, 3, 4, 5, 6, 7, 8, 9]
  );
});

test("supports Chinese and circled presets", () => {
  assert.equal(symbolForNumber({ ...DEFAULT_SETTINGS, preset: "chinese" }, 2), "二");
  assert.equal(symbolForNumber({ ...DEFAULT_SETTINGS, preset: "circled" }, 3), "③");
});

test("builds title markers with custom surrounding text", () => {
  const settings = { ...DEFAULT_SETTINGS, preset: "arabic", before: "[", after: "] " };
  assert.equal(titleMarker(settings, 4), "[4] ");
});

test("parses custom symbols and fills missing positions", () => {
  assert.deepEqual(
    parseCustomSymbols("壹，贰,叁"),
    ["壹", "贰", "叁", "4", "5", "6", "7", "8", "9"]
  );
});

test("normalizes invalid badge settings", () => {
  const settings = normalizeSettings({
    mode: "unknown",
    badgeFontSize: 100,
    badgeTextColor: "red",
    badgeShape: "triangle"
  });

  assert.equal(settings.mode, "title");
  assert.equal(settings.badgeFontSize, 28);
  assert.equal(settings.badgeTextColor, DEFAULT_SETTINGS.badgeTextColor);
  assert.equal(settings.badgeShape, "circle");
});
