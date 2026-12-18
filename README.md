# 30 Day Flare

The challenge page and Instagram follower tracker for @bytylerd.

- [Public page](https://breakdance.bytylerd.com/)
- [Vercel project](https://vercel.com/donahue-holdings/bytylerd-breakdance)
- [Tracker endpoint](https://bytylerd-breakdance.vercel.app/api/breakdance-progress/)

## Publish changes

Use the existing **bytylerd-breakdance** project in the **Donahue Holdings** Vercel workspace. Open a pull request to get a Vercel preview. Merge into `main` when it is ready for production. GitHub write access is required to merge. [Vercel’s GitHub deployment guide](https://vercel.com/docs/git/vercel-for-github)

- Edit `breakdance/index.html` for site copy, rules and prizes.
- Edit `breakdance/progress.js` for the fallback check-in.
- The serverless handler in `api/breakdance-progress.js` reads Instagram and caches successful readings for one hour.

## Set the challenge day

In [Vercel production environment variables](https://vercel.com/donahue-holdings/bytylerd-breakdance/settings/environment-variables), set `FLARE_START_DATE` to the Pacific calendar date when Day 1 goes public (`YYYY-MM-DD`), then redeploy. The tracker advances at Pacific midnight.

At the end of Day 30, record the confirmed follower count at the deadline. Set `FLARE_FINAL_FOLLOWERS` to that count and redeploy. Followers who arrive after the deadline do not affect the final prize ladder.

## Instagram connection

The production project uses a server-only `INSTAGRAM_ACCESS_TOKEN` and the linked Instagram account's `INSTAGRAM_ACCOUNT_ID`. Keep tokens in Vercel Secrets. When rotating the token, use the existing Meta app and Facebook Login connection, then redeploy. A number in `followers` and `"source":"instagram"` from the tracker endpoint confirm a live reading. [Meta’s Facebook Login API documentation](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-facebook-login/)

The repository contains the web assets and tracker code. Raw recording files stay in the project workspace.
