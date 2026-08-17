(function initializeShared(root, factory) {
  const api = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }

  root.TabNumberStyler = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createSharedApi() {
  "use strict";

  const PRESETS = Object.freeze({
    arabic: Object.freeze(["1", "2", "3", "4", "5", "6", "7", "8", "9"]),
    chinese: Object.freeze(["一", "二", "三", "四", "五", "六", "七", "八", "九"]),
    circled: Object.freeze(["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨"]),
    darkCircled: Object.freeze(["❶", "❷", "❸", "❹", "❺", "❻", "❼", "❽", "❾"])
  });

  const DEFAULT_SETTINGS = Object.freeze({
    enabled: true,
    mode: "title",
    preset: "circled",
    customSymbols: [...PRESETS.arabic],
    before: "",
    after: " ",
    badgeTextColor: "#ffffff",
    badgeBackgroundColor: "#2563eb",
    badgeFontSize: 20,
    badgeShape: "circle"
  });

  const VALID_MODES = new Set(["title", "badge"]);
  const VALID_SHAPES = new Set(["circle", "rounded", "square"]);
  const HEX_COLOR = /^#[0-9a-f]{6}$/i;

  function cleanText(value, fallback, maximumLength) {
    if (typeof value !== "string") {
      return fallback;
    }

    return value.slice(0, maximumLength);
  }

  function normalizeCustomSymbols(value) {
    const source = Array.isArray(value) ? value : [];

    return PRESETS.arabic.map((fallback, index) => {
      const symbol = cleanText(source[index], "", 8).trim();
      return symbol || fallback;
    });
  }

  function normalizeSettings(value) {
    const source = value && typeof value === "object" ? value : {};
    const fontSize = Number(source.badgeFontSize);

    return {
      enabled: typeof source.enabled === "boolean" ? source.enabled : DEFAULT_SETTINGS.enabled,
      mode: VALID_MODES.has(source.mode) ? source.mode : DEFAULT_SETTINGS.mode,
      preset: Object.hasOwn(PRESETS, source.preset) || source.preset === "custom"
        ? source.preset
        : DEFAULT_SETTINGS.preset,
      customSymbols: normalizeCustomSymbols(source.customSymbols),
      before: cleanText(source.before, DEFAULT_SETTINGS.before, 8),
      after: cleanText(source.after, DEFAULT_SETTINGS.after, 8),
      badgeTextColor: HEX_COLOR.test(source.badgeTextColor || "")
        ? source.badgeTextColor
        : DEFAULT_SETTINGS.badgeTextColor,
      badgeBackgroundColor: HEX_COLOR.test(source.badgeBackgroundColor || "")
        ? source.badgeBackgroundColor
        : DEFAULT_SETTINGS.badgeBackgroundColor,
      badgeFontSize: Number.isFinite(fontSize)
        ? Math.min(28, Math.max(10, Math.round(fontSize)))
        : DEFAULT_SETTINGS.badgeFontSize,
      badgeShape: VALID_SHAPES.has(source.badgeShape)
        ? source.badgeShape
        : DEFAULT_SETTINGS.badgeShape
    };
  }

  function symbolForNumber(settings, number) {
    if (!Number.isInteger(number) || number < 1 || number > 9) {
      return "";
    }

    const normalized = normalizeSettings(settings);
    const symbols = normalized.preset === "custom"
      ? normalized.customSymbols
      : PRESETS[normalized.preset];

    return symbols[number - 1];
  }

  function titleMarker(settings, number) {
    const normalized = normalizeSettings(settings);
    const symbol = symbolForNumber(normalized, number);
    return symbol ? `${normalized.before}${symbol}${normalized.after}` : "";
  }

  function shortcutNumberForTab(index, tabCount) {
    if (!Number.isInteger(index) || !Number.isInteger(tabCount) || index < 0 || tabCount < 1 || index >= tabCount) {
      return null;
    }

    if (index < Math.min(8, tabCount)) {
      return index + 1;
    }

    return index === tabCount - 1 ? 9 : null;
  }

  function parseCustomSymbols(input) {
    if (typeof input !== "string") {
      return [...PRESETS.arabic];
    }

    const values = input
      .split(/[,，\n]/u)
      .map((value) => value.trim())
      .filter(Boolean);

    return normalizeCustomSymbols(values);
  }

  return Object.freeze({
    PRESETS,
    DEFAULT_SETTINGS,
    normalizeSettings,
    symbolForNumber,
    titleMarker,
    shortcutNumberForTab,
    parseCustomSymbols
  });
});
