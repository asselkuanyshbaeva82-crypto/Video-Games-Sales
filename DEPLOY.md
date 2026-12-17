# Publish GameScope (free, Render)

1. Create a GitHub repository and upload this folder's contents (without node_modules).
2. On render.com sign in with GitHub -> New -> Blueprint -> pick the repository. render.yaml sets everything up.
4. After the first deploy you get a public URL like https://gamescope.onrender.com

Notes: the free plan sleeps after ~15 min idle (first open takes ~30 s). The disk is not permanent, so accounts are lost on restart/redeploy on the free plan.

---

## Accounts: optional settings (Render → your service → Environment)

The site works without any of these. Add them to switch features on.

### Google sign-in
1. Google Cloud Console → APIs & Services → Credentials → Create credentials → OAuth client ID → *Web application*.
2. Authorized redirect URI: `https://YOUR-SITE.onrender.com/api/auth/google/callback`
3. In Render add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. The "Continue with Google" button appears by itself.

### Keeping accounts after restarts
Free Render wipes the disk on every restart/deploy. To keep accounts (and imported data), use a paid plan, add a Disk mounted at `/var/data`, and set `USERS_DB_PATH=/var/data/users.db` (and `DB_PATH=/var/data/vgsales.db`, copying the bundled DB there once).

## Keep accounts forever (free): Turso
Set two environment variables on Render: `TURSO_DATABASE_URL` (libsql://...) and `TURSO_AUTH_TOKEN`.
Accounts are then stored in Turso and survive restarts and redeploys. Without them, a local file is used (lost on free Render restarts).
