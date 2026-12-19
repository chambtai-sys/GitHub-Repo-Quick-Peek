// GitHub Repo Quick Peek — shared pure logic (also unit-tested in Node).
(function (root) {
  "use strict";

  // Paths on github.com that look like /owner/repo but are not repos.
  const RESERVED = new Set([
    "about", "account", "apps", "collections", "contact", "customer-stories",
    "dashboard", "enterprise", "events", "explore", "features", "github",
    "issues", "join", "login", "logout", "marketplace", "new", "notifications",
    "orgs", "pricing", "pulls", "readme", "search", "security", "settings",
    "sponsors", "team", "topics", "trending", "users",
  ]);

  // Sub-paths that still belong to a repo link (hovering them peeks the repo).
  const REPO_SUBPATHS = new Set([
    "actions", "blob", "commits", "discussions", "forks", "issues", "network",
    "projects", "pull", "pulls", "releases", "security", "stargazers", "tree",
    "watchers", "wiki",
  ]);

  function parseRepoUrl(href) {
    let url;
    try { url = new URL(href); } catch { return null; }
    if (url.hostname !== "github.com" && url.hostname !== "www.github.com") return null;
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;
    const [owner, repoRaw, sub] = parts;
    if (RESERVED.has(owner.toLowerCase())) return null;
    if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(owner)) return null;
    const repo = repoRaw.replace(/\.git$/, "");
    if (!/^[A-Za-z0-9._-]{1,100}$/.test(repo) || repo === "." || repo === "..") return null;
    if (parts.length > 2 && !REPO_SUBPATHS.has(sub.toLowerCase())) return null;
    return { owner, repo, slug: owner + "/" + repo };
  }

  function formatCount(n) {
    if (typeof n !== "number" || !isFinite(n)) return "–";
    if (n < 1000) return String(n);
    if (n < 10000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
    if (n < 1000000) return Math.round(n / 1000) + "k";
    return (n / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
  }

  function timeAgo(iso, now) {
    const t = Date.parse(iso);
    if (!isFinite(t)) return "unknown";
    const s = Math.max(0, Math.floor(((now === undefined ? Date.now() : now) - t) / 1000));
    const units = [[31536000, "y"], [2592000, "mo"], [604800, "w"], [86400, "d"], [3600, "h"], [60, "m"]];
    for (const [secs, label] of units) {
      if (s >= secs) return Math.floor(s / secs) + label + " ago";
    }
    return "just now";
  }

  // Tiny TTL cache.
  function makeCache(ttlMs, maxEntries) {
    const map = new Map();
    return {
      get(key, now) {
        const hit = map.get(key);
        if (!hit) return null;
        if ((now === undefined ? Date.now() : now) - hit.at > ttlMs) { map.delete(key); return null; }
        return hit.value;
      },
      set(key, value, now) {
        map.set(key, { value, at: now === undefined ? Date.now() : now });
        while (map.size > (maxEntries || 200)) map.delete(map.keys().next().value);
      },
      size() { return map.size; },
    };
  }

  function summarizeRepo(json) {
    return {
      slug: json.full_name,
      description: json.description || "",
      stars: json.stargazers_count,
      forks: json.forks_count,
      watchers: json.subscribers_count,
      openIssues: json.open_issues_count,
      language: json.language || null,
      license: (json.license && json.license.spdx_id) || null,
      archived: !!json.archived,
      fork: !!json.fork,
      pushedAt: json.pushed_at,
      defaultBranch: json.default_branch,
      htmlUrl: json.html_url,
    };
  }

  // Latest workflow run -> { state: 'success'|'failure'|'running'|'none', label }
  function summarizeCi(json) {
    const run = json && json.workflow_runs && json.workflow_runs[0];
    if (!run) return { state: "none", label: "No CI runs" };
    if (run.status !== "completed") return { state: "running", label: "CI running" };
    if (run.conclusion === "success") return { state: "success", label: "CI passing" };
    if (run.conclusion === "failure" || run.conclusion === "timed_out")
      return { state: "failure", label: "CI failing" };
    return { state: "none", label: "CI " + (run.conclusion || run.status) };
  }

  const api = { parseRepoUrl, formatCount, timeAgo, makeCache, summarizeRepo, summarizeCi };
  root.QuickPeekLib = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof self !== "undefined" ? self : globalThis);
