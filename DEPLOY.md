# Publish GameScope (free, Render)

1. Create a GitHub repository and upload this folder's contents (without node_modules).
2. On render.com sign in with GitHub -> New -> Blueprint -> pick the repository. render.yaml sets everything up.
3. Open the service -> Environment to see ADMIN_PASSWORD (the password for Import Dataset).
4. After the first deploy you get a public URL like https://gamescope.onrender.com

Notes: the free plan sleeps after ~15 min idle (first open takes ~30 s). The disk is not permanent, so a CSV import is lost on redeploy/restart and the site returns to the bundled data/vgsales.db.
