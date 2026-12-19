// Shared popup/options settings binding.
(function () {
  "use strict";
  const DEFAULTS = { enabled: true, delayMs: 450, showCi: true, token: "" };
  const fields = ["enabled", "showCi", "delayMs", "token"]
    .map((id) => document.getElementById(id)).filter(Boolean);

  chrome.storage.sync.get(DEFAULTS, (v) => {
    for (const el of fields) {
      if (el.type === "checkbox") el.checked = !!v[el.id];
      else el.value = v[el.id] == null ? "" : v[el.id];
    }
  });

  for (const el of fields) {
    el.addEventListener("change", () => {
      let value = el.type === "checkbox" ? el.checked : el.value;
      if (el.id === "delayMs") value = Math.min(3000, Math.max(0, parseInt(value, 10) || 0));
      if (el.id === "token") value = String(value).trim();
      chrome.storage.sync.set({ [el.id]: value }, () => {
        const saved = document.getElementById("saved");
        if (saved) { saved.textContent = "Saved ✓"; setTimeout(() => (saved.textContent = ""), 1500); }
      });
    });
  }

  const btn = document.getElementById("options");
  if (btn) btn.addEventListener("click", () => chrome.runtime.openOptionsPage());
})();
