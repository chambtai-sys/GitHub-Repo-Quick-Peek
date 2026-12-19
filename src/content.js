// GitHub Repo Quick Peek — content script: debounced hover tooltip.
(function () {
  "use strict";
  const Lib = window.QuickPeekLib;
  if (!Lib) return;

  const DEFAULTS = { enabled: true, delayMs: 450, showCi: true };
  let settings = { ...DEFAULTS };
  let hoverTimer = null;
  let currentSlug = null;
  let requestSeq = 0;

  const tip = document.createElement("div");
  tip.className = "qp-tooltip";
  tip.setAttribute("role", "tooltip");
  tip.hidden = true;
  document.documentElement.appendChild(tip);

  function loadSettings() {
    chrome.storage.sync.get(DEFAULTS, (v) => { settings = { ...DEFAULTS, ...v }; });
  }
  loadSettings();
  chrome.storage.onChanged.addListener(loadSettings);

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function place(anchor) {
    const r = anchor.getBoundingClientRect();
    tip.style.visibility = "hidden";
    tip.hidden = false;
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let x = Math.min(r.left, window.innerWidth - w - 12);
    let y = r.bottom + 8;
    if (y + h > window.innerHeight - 8) y = r.top - h - 8;
    tip.style.left = Math.max(8, x) + "px";
    tip.style.top = Math.max(8, y) + "px";
    tip.style.visibility = "";
  }

  function renderLoading(slug, anchor) {
    tip.innerHTML = '<div class="qp-title">' + esc(slug) + '</div><div class="qp-muted">Peeking…</div>';
    place(anchor);
  }

  function renderError(slug, message, anchor) {
    tip.innerHTML = '<div class="qp-title">' + esc(slug) + "</div>" +
      '<div class="qp-muted">' + esc(message) + "</div>";
    place(anchor);
  }

  function render(data, anchor) {
    const r = data.repo;
    const ci = data.ci || { state: "none", label: "" };
    const badges = [];
    if (r.archived) badges.push('<span class="qp-badge qp-badge-warn">archived</span>');
    if (r.fork) badges.push('<span class="qp-badge">fork</span>');
    if (r.license) badges.push('<span class="qp-badge">' + esc(r.license) + "</span>");
    if (settings.showCi && ci.label)
      badges.push('<span class="qp-badge qp-ci-' + esc(ci.state) + '">' + esc(ci.label) + "</span>");

    tip.innerHTML =
      '<div class="qp-title">' + esc(r.slug) + "</div>" +
      (r.description ? '<div class="qp-desc">' + esc(r.description) + "</div>" : "") +
      '<div class="qp-stats">' +
        "<span>★ " + Lib.formatCount(r.stars) + "</span>" +
        "<span>⑂ " + Lib.formatCount(r.forks) + "</span>" +
        (r.language ? '<span><i class="qp-dot"></i>' + esc(r.language) + "</span>" : "") +
        "<span>pushed " + Lib.timeAgo(r.pushedAt) + "</span>" +
      "</div>" +
      (badges.length ? '<div class="qp-badges">' + badges.join("") + "</div>" : "");
    place(anchor);
  }

  function hide() {
    clearTimeout(hoverTimer);
    currentSlug = null;
    tip.hidden = true;
  }

  document.addEventListener("mouseover", (e) => {
    if (!settings.enabled) return;
    const anchor = e.target.closest && e.target.closest("a[href]");
    if (!anchor) return;
    const parsed = Lib.parseRepoUrl(anchor.href);
    if (!parsed || parsed.slug === currentSlug) return;
    // Don't peek the repo you're already looking at (header breadcrumb etc.).
    const here = Lib.parseRepoUrl(location.href);
    if (here && here.slug.toLowerCase() === parsed.slug.toLowerCase() &&
        anchor.closest("header, [data-testid='breadcrumbs']")) return;

    clearTimeout(hoverTimer);
    hoverTimer = setTimeout(() => {
      currentSlug = parsed.slug;
      const seq = ++requestSeq;
      renderLoading(parsed.slug, anchor);
      chrome.runtime.sendMessage(
        { type: "quickpeek:fetch", owner: parsed.owner, repo: parsed.repo, showCi: settings.showCi },
        (resp) => {
          if (seq !== requestSeq || currentSlug !== parsed.slug) return;
          if (chrome.runtime.lastError || !resp) {
            renderError(parsed.slug, "Could not reach GitHub API.", anchor);
          } else if (!resp.ok) {
            renderError(parsed.slug, resp.error || "Not found.", anchor);
          } else {
            render(resp.data, anchor);
          }
        }
      );
    }, Math.max(0, settings.delayMs));
  });

  document.addEventListener("mouseout", (e) => {
    const anchor = e.target.closest && e.target.closest("a[href]");
    if (anchor && !anchor.contains(e.relatedTarget)) hide();
  });
  document.addEventListener("scroll", hide, { passive: true, capture: true });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });
})();
