// Shared helpers for the components. No framework is used here:
// every helper builds plain DOM elements, and all user content is set
// with textContent, never as raw HTML.

export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

export function relativeTime(value) {
  if (!value) return "";
  const date = new Date(value.replace(" ", "T"));
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (Number.isNaN(seconds) || seconds < 0) return "just now";
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} d ago`;
  return date.toLocaleDateString();
}

export function initials(name) {
  if (!name) return "?";
  return name.slice(0, 2).toUpperCase();
}
