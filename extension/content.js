"use strict";

const { normalizeSettings, symbolForNumber, titleMarker } = TabNumberStyler;

let currentSettings;
let currentNumber = null;
let currentTitleMarker = "";
let baseTitle = "";
let lastAppliedTitle = "";
let applyingTitle = false;
let titleObserver;
let badgeLink;
let badgeObserverSuppressed = false;
let badgeObserverReleaseTimer;
const originalIconAttributes = new Map();

function captureBaseTitle() {
  const title = document.title;

  if (title === lastAppliedTitle) {
    return;
  }

  baseTitle = currentTitleMarker && title.startsWith(currentTitleMarker)
    ? title.slice(currentTitleMarker.length)
    : title;
}

function restoreTitle() {
  captureBaseTitle();
  currentTitleMarker = "";

  if (document.title !== baseTitle) {
    applyingTitle = true;
    document.title = baseTitle;
    applyingTitle = false;
  }

  lastAppliedTitle = baseTitle;
}

function applyTitleMarker() {
  captureBaseTitle();
  currentTitleMarker = titleMarker(currentSettings, currentNumber);
  const nextTitle = `${currentTitleMarker}${baseTitle}`;

  if (document.title !== nextTitle) {
    applyingTitle = true;
    document.title = nextTitle;
    applyingTitle = false;
  }

  lastAppliedTitle = nextTitle;
}

function ensureTitleObserver() {
  if (titleObserver || !document.head) {
    return;
  }

  titleObserver = new MutationObserver(() => {
    if (currentSettings?.mode === "badge" && currentSettings.enabled && currentNumber != null) {
      if (!badgeObserverSuppressed) {
        applyBadge();
      }
      return;
    }

    if (applyingTitle || currentSettings?.mode !== "title" || currentNumber == null) {
      return;
    }

    if (document.title !== lastAppliedTitle) {
      applyTitleMarker();
    }
  });

  titleObserver.observe(document.head, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["href", "rel", "sizes", "type"]
  });
}

function drawBadge(settings, number) {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");

  if (!context) {
    return "";
  }

  context.clearRect(0, 0, size, size);
  context.fillStyle = settings.badgeBackgroundColor;

  if (settings.badgeShape === "circle") {
    context.beginPath();
    context.arc(32, 32, 30, 0, Math.PI * 2);
    context.fill();
  } else if (settings.badgeShape === "rounded") {
    context.beginPath();
    context.roundRect(2, 2, 60, 60, 13);
    context.fill();
  } else {
    context.fillRect(2, 2, 60, 60);
  }

  context.fillStyle = settings.badgeTextColor;
  context.font = `700 ${settings.badgeFontSize * 2}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(symbolForNumber(settings, number), 32, 34, 58);

  return canvas.toDataURL("image/png");
}

function suppressBadgeObserver() {
  badgeObserverSuppressed = true;
  clearTimeout(badgeObserverReleaseTimer);
  badgeObserverReleaseTimer = setTimeout(() => {
    badgeObserverSuppressed = false;
  }, 0);
}

function rememberIcon(link) {
  if (originalIconAttributes.has(link)) {
    return;
  }

  originalIconAttributes.set(link, {
    href: link.getAttribute("href"),
    type: link.getAttribute("type"),
    sizes: link.getAttribute("sizes")
  });
}

function restoreAttribute(element, name, value) {
  if (value == null) {
    element.removeAttribute(name);
  } else {
    element.setAttribute(name, value);
  }
}

function removeBadge() {
  suppressBadgeObserver();

  for (const [link, attributes] of originalIconAttributes) {
    if (!link.isConnected) {
      continue;
    }

    restoreAttribute(link, "href", attributes.href);
    restoreAttribute(link, "type", attributes.type);
    restoreAttribute(link, "sizes", attributes.sizes);
  }

  originalIconAttributes.clear();
  document.querySelectorAll('link[data-tab-number-styler="badge"]').forEach((link) => link.remove());
  badgeLink = undefined;
}

function applyBadge() {
  const href = drawBadge(currentSettings, currentNumber);
  if (!href || !document.head) {
    return;
  }

  suppressBadgeObserver();

  const pageIcons = document.head.querySelectorAll('link[rel~="icon"]:not([data-tab-number-styler="badge"])');
  for (const link of pageIcons) {
    rememberIcon(link);
    link.setAttribute("href", href);
    link.setAttribute("type", "image/png");
    link.setAttribute("sizes", "64x64");
  }

  if (!badgeLink?.isConnected) {
    badgeLink = document.createElement("link");
    badgeLink.rel = "icon";
    badgeLink.type = "image/png";
    badgeLink.sizes = "64x64";
    badgeLink.dataset.tabNumberStyler = "badge";
    document.head.append(badgeLink);
  }

  badgeLink.href = href;
}

function applyMarker(message) {
  ensureTitleObserver();
  currentSettings = normalizeSettings(message.settings);
  currentNumber = Number.isInteger(message.number) ? message.number : null;

  if (!currentSettings.enabled || currentNumber == null) {
    restoreTitle();
    removeBadge();
    return;
  }

  if (currentSettings.mode === "title") {
    removeBadge();
    applyTitleMarker();
  } else {
    restoreTitle();
    applyBadge();
  }
}

ensureTitleObserver();

document.addEventListener("DOMContentLoaded", () => {
  ensureTitleObserver();
  if (currentSettings?.mode === "badge" && currentSettings.enabled && currentNumber != null) {
    applyBadge();
  }
}, { once: true });

chrome.runtime.onMessage.addListener((message) => {
  if (message?.type === "apply-marker") {
    applyMarker(message);
  }
});

chrome.runtime.sendMessage({ type: "content-ready" });
