# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

## This repo

- **Never emit a partial set of `SMTP_*` variables.** Any one of them hides DocuSeal's own Email settings screen, so a partial set leaves email neither working nor configurable in the app.
- **Give DocuSeal `primaryUrl.bestUsable`, never `store.json`'s `APP_URL` directly.** The stored choice is kept while its address is gone, so read raw it can name an address nobody can reach.
- `connectScript` (`startos/actions/connectApp.ts`) uses the upstream image's `User` and `AccessToken` models; re-test **Connect an App** after every upstream bump.
