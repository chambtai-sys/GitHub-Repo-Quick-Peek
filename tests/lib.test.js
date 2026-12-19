// Node unit tests: node --test tests/
const { test } = require("node:test");
const assert = require("node:assert/strict");
const Lib = require("../src/lib.js");

test("parseRepoUrl accepts repo and repo subpaths", () => {
  assert.deepEqual(Lib.parseRepoUrl("https://github.com/chambtai-sys/Pika-Linux"),
    { owner: "chambtai-sys", repo: "Pika-Linux", slug: "chambtai-sys/Pika-Linux" });
  assert.equal(Lib.parseRepoUrl("https://github.com/a/b/actions/runs/1").slug, "a/b");
  assert.equal(Lib.parseRepoUrl("https://github.com/a/b.git").repo, "b");
  assert.equal(Lib.parseRepoUrl("https://github.com/a/b?tab=readme#x").slug, "a/b");
});

test("parseRepoUrl rejects non-repos", () => {
  for (const u of [
    "https://github.com/settings/profile",
    "https://github.com/explore",
    "https://github.com/onlyowner",
    "https://example.com/a/b",
    "https://github.com/a/b/some-unknown-path",
    "not a url",
  ]) assert.equal(Lib.parseRepoUrl(u), null, u);
});

test("formatCount", () => {
  assert.equal(Lib.formatCount(0), "0");
  assert.equal(Lib.formatCount(999), "999");
  assert.equal(Lib.formatCount(1234), "1.2k");
  assert.equal(Lib.formatCount(12000), "12k");
  assert.equal(Lib.formatCount(2500000), "2.5M");
  assert.equal(Lib.formatCount(undefined), "–");
});

test("timeAgo", () => {
  const now = Date.parse("2026-12-19T12:00:00Z");
  assert.equal(Lib.timeAgo("2026-12-19T11:59:30Z", now), "just now");
  assert.equal(Lib.timeAgo("2026-12-19T09:00:00Z", now), "3h ago");
  assert.equal(Lib.timeAgo("2026-12-01T12:00:00Z", now), "2w ago");
  assert.equal(Lib.timeAgo("garbage", now), "unknown");
});

test("cache TTL + eviction", () => {
  const c = Lib.makeCache(1000, 2);
  c.set("a", 1, 0); c.set("b", 2, 0);
  assert.equal(c.get("a", 500), 1);
  assert.equal(c.get("a", 1500), null);
  c.set("c", 3, 0); c.set("d", 4, 0);
  assert.equal(c.size(), 2);
});

test("summarizeRepo + summarizeCi", () => {
  const r = Lib.summarizeRepo({ full_name: "a/b", description: "hi", stargazers_count: 5,
    forks_count: 1, subscribers_count: 2, open_issues_count: 3, language: "Python",
    license: { spdx_id: "MIT" }, archived: false, fork: true,
    pushed_at: "2026-12-19T00:00:00Z", default_branch: "main", html_url: "https://github.com/a/b" });
  assert.equal(r.license, "MIT"); assert.equal(r.fork, true);
  assert.equal(Lib.summarizeCi({ workflow_runs: [] }).state, "none");
  assert.equal(Lib.summarizeCi({ workflow_runs: [{ status: "completed", conclusion: "success" }] }).state, "success");
  assert.equal(Lib.summarizeCi({ workflow_runs: [{ status: "in_progress" }] }).state, "running");
  assert.equal(Lib.summarizeCi({ workflow_runs: [{ status: "completed", conclusion: "failure" }] }).state, "failure");
});
