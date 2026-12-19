# FAQ

**Why did the tooltip say "rate limit"?**
Unauthenticated GitHub API allows 60 requests/hour per IP. Add a fine-grained
token (no permissions needed) in Options to raise it to 5,000/hour. Results
are cached 5 minutes either way.

**Does it track me?** No. Only `api.github.com` requests for the repo you
hover. See PRIVACY.md.

**Private repos?** Only if your token can see them; otherwise "not found".

**Firefox?** Manifest V3 code is portable, but only Chromium is tested.
