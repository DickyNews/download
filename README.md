# Dicky News · Web Utama

Public site: https://official.dickynews.com/ — controlled by DickyNews/youtubeadmin via the existing Cloudflare Worker.

## Structure
- `index.html`: landing markup and the release-specific LINK_SETTINGS (intentionally kept inline so published links and version titles always arrive together).
- `unlock-link.html`, `unlock-like.html`: standalone route markup.
- `assets/css/`: per-page presentation.
- `assets/js/`: landing logic, independent canvas animations, original unlock flows.
- `contracts/bridge-v1.json`: cross-repository contract for actions, targets, social keys, routes and task order.
- `scripts/publish-links.py`: original publisher implementation, extracted from Actions.
- `scripts/validate-site.py`, `scripts/build-site.py`: offline validation and public-only deployment staging.

## Publishing
The existing Worker dispatches `publish-web-utama-link.yml` with `target_config`. It updates only selected LINK_SETTINGS and corresponding version labels, validates the result, commits the HTML, and deploys the staged public files. Social URLs still come from Worker KV. Legacy payloads and redirects are unchanged; the client-side task gate and Base64URL password are not authentication/security boundaries.

Run `python3 scripts/validate-site.py` and `python3 scripts/build-site.py` (Python 3 + Node.js). No real link updates or Worker writes during validation.
