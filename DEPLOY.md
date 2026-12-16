# Publish GameScope (free, Render)

1. Create a GitHub repository and upload this folder's contents (without node_modules).
2. On render.com sign in with GitHub -> New -> Blueprint -> pick the repository. render.yaml sets everything up.
3. Open the service -> Environment to see ADMIN_PASSWORD (the password for Import Dataset).
4. After the first deploy you get a public URL like https://gamescope.onrender.com

Notes: the free plan sleeps after ~15 min idle (first open takes ~30 s). The disk is not permanent, so a CSV import is lost on redeploy/restart and the site returns to the bundled data/vgsales.db.

---

## Accounts: optional settings (Render → your service → Environment)

The site works without any of these. Add them to switch features on.

### Google sign-in
1. Google Cloud Console → APIs & Services → Credentials → Create credentials → OAuth client ID → *Web application*.
2. Authorized redirect URI: `https://YOUR-SITE.onrender.com/api/auth/google/callback`
3. In Render add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. The "Continue with Google" button appears by itself.

### Password reset emails (SMTP)
Example with Gmail (turn on 2-step verification, then create an *App password*):
`SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_USER=you@gmail.com`, `SMTP_PASS=<app password>`, optional `MAIL_FROM`.

### Keeping accounts after restarts
Free Render wipes the disk on every restart/deploy. To keep accounts (and imported data), use a paid plan, add a Disk mounted at `/var/data`, and set `USERS_DB_PATH=/var/data/users.db` (and `DB_PATH=/var/data/vgsales.db`, copying the bundled DB there once).
