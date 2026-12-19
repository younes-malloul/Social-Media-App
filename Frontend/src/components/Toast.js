// Toast component: a single small message shown at the bottom of
// the screen for a few seconds.
let toastTimer = null;

export function toast(message) {
  let toastEl = document.getElementById("toast");
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.id = "toast";
    toastEl.className =
      "hidden fixed bottom-20 lg:bottom-4 left-1/2 -translate-x-1/2 bg-slate-800 border border-indigo-500 text-white text-sm px-4 py-2 rounded-md z-50";
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = message;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 3500);
}
