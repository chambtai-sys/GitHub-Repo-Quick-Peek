// GitHub Repo Quick Peek — service worker: GitHub REST API + cache.
// Unauthenticated by default (60 req/h per IP); optional user token raises it.
importScripts("lib.js");
const Lib = self.QuickPeekLib;
const cache = Lib.makeCache(5 * 60 * 1000, 200); // 5 minutes

async function gh(path, token) {
  const headers = { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
  if (token) headers.Authorization = "Bearer " + token;
  const res = await fetch("https://api.github.com" + path, { headers });
  if (res.status === 404) throw new Error("Repo not found (or private).");
  if (res.status === 403 || res.status === 429)
    throw new Error("GitHub API rate limit — add a token in options.");
  if (!res.ok) throw new Error("GitHub API error " + res.status + ".");
  return res.json();
}

async function fetchRepo(owner, repo, showCi) {
  const slug = owner + "/" + repo;
  const hit = cache.get(slug + (showCi ? ":ci" : ""));
  if (hit) return hit;
  const { token } = await chrome.storage.sync.get({ token: "" });
  const repoJson = await gh("/repos/" + encodeURIComponent(owner) + "/" + encodeURIComponent(repo), token);
  const data = { repo: Lib.summarizeRepo(repoJson), ci: null };
  if (showCi) {
    try {
      const runs = await gh(
        "/repos/" + encodeURIComponent(owner) + "/" + encodeURIComponent(repo) +
          "/actions/runs?per_page=1&branch=" + encodeURIComponent(repoJson.default_branch),
        token
      );
      data.ci = Lib.summarizeCi(runs);
    } catch { data.ci = { state: "none", label: "" }; }
  }
  cache.set(slug + (showCi ? ":ci" : ""), data);
  return data;
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || msg.type !== "quickpeek:fetch") return;
  fetchRepo(msg.owner, msg.repo, !!msg.showCi)
    .then((data) => sendResponse({ ok: true, data }))
    .catch((err) => sendResponse({ ok: false, error: String(err && err.message || err) }));
  return true; // async response
});
