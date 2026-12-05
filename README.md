# CraftWeb Studios Dashboard

## Deploy on Railway

1. Push this repository to GitHub, then create a Railway project with **Deploy from GitHub repo** and select the repository. Railway uses the included `railway.json` to build the Next.js app, start it with `npm run start`, and wait for `/api/health` before routing traffic.
2. In the Railway service's **Variables** tab, add:

   | Variable | Value |
   | --- | --- |
   | `MONGODB_URI` | Your MongoDB connection string, including the database name (for example, `craftweb`) |
   | `ADMIN_USERNAME` | The username you will use to sign in |
   | `ADMIN_PASSWORD` | A strong, unique password |
   | `ADMIN_SESSION_SECRET` | A long random secret; generate one with `openssl rand -base64 32` |

   `MONGODB_URI` is needed for persistent dashboard data. Without it, the app runs in demo mode and changes are temporary. Keep these values in Railway Variables; do not commit them to GitHub.

3. Deploy the service. In **Settings → Networking**, choose **Generate Domain**.
4. Copy the generated `https://…up.railway.app` URL into a `NEXT_PUBLIC_ADMIN_URL` service variable and redeploy. This value is included during the build and is used to generate integration snippets in the dashboard settings.
5. Open the Railway domain and sign in at `/login` with the `ADMIN_USERNAME` and `ADMIN_PASSWORD` you configured.

Railway injects the listening port for `next start`. The health endpoint checks the configured MongoDB or PostgreSQL database, and returns healthy immediately in in-memory demo mode.
