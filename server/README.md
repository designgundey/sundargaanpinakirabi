# Sundargaan API

The site's own small server, for:

- Google sign-in
- audition applications and their recordings
- the judges' page

The website's top-right **Sign in** button opens a role chooser. Choosing Artist
returns to the audition flow after Google sign-in; choosing Judge returns to the
judge workspace. This choice never grants permissions: judge access is still
checked on every protected API route against the `JUDGES` environment setting.

It runs on the Hostinger VPS (Debian, `187.127.176.170`) at `https://api.sundargaan.in`.
The website itself stays on Vercel. Everything is in one file, `server.js`. It uses plain Node 22.13 or newer, with no npm packages.

Where things are kept on the VPS:

- **Data:** a SQLite file, `/var/lib/sundargaan/sundargaan.db`.
- **Recordings:** `/var/lib/sundargaan/uploads/`. Only signed-in judges can play them, and nothing in the site links to them directly.

## 1. Google Cloud (once)

Do this signed in as the Sundargaan Google account, at console.cloud.google.com.

1. Create a new project named **Sundargaan**.
2. Go to **APIs & Services → OAuth consent screen**:
   - choose External;
   - set the app name to Sundargaan and add a support email;
   - leave scopes at the default (email, profile, openid);
   - then press **Publish app** so anyone can sign in, not only test users.
3. Go to **Credentials → Create credentials → OAuth client ID → Web application** and add these two authorised redirect URIs:
   - `https://api.sundargaan.in/auth/google/callback`
   - `http://localhost:8787/auth/google/callback` (for testing on the Mac)
4. Keep the **Client ID** and **Client secret** for step 3 below. The secret only ever goes in the VPS settings file, never in the website or GitHub.

## 2. DNS (once)

Where sundargaan.in's DNS is managed, add an **A record**: name `api`, value `187.127.176.170`.

## 3. VPS (once)

SSH in as root (`ssh root@187.127.176.170`), then run:

```sh
# Node 22 and Caddy
apt update && apt install -y curl debian-keyring debian-archive-keyring apt-transport-https ufw
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' > /etc/apt/sources.list.d/caddy-stable.list
apt update && apt install -y caddy

# Firewall: only SSH and the website ports
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw --force enable

# A locked-down user, folders and settings
useradd --system --no-create-home --shell /usr/sbin/nologin sundargaan
mkdir -p /opt/sundargaan /var/lib/sundargaan /etc/sundargaan
chown sundargaan: /var/lib/sundargaan && chmod 700 /var/lib/sundargaan
```

Copy the files up from the Mac. Run these from the website folder:

```sh
scp server/server.js root@187.127.176.170:/opt/sundargaan/
scp server/.env.example root@187.127.176.170:/etc/sundargaan/api.env
scp server/sundargaan-api.service root@187.127.176.170:/etc/systemd/system/
scp server/Caddyfile root@187.127.176.170:/etc/caddy/Caddyfile
```

Back on the VPS:

1. Fill in the settings with `nano /etc/sundargaan/api.env`: the Google Client ID and secret, and the judges' emails.
2. Then start everything:

```sh
chown root:sundargaan /etc/sundargaan/api.env && chmod 640 /etc/sundargaan/api.env
systemctl daemon-reload && systemctl enable --now sundargaan-api && systemctl reload caddy
curl https://api.sundargaan.in/health      # should say {"ok":true,"google":true}
```

Last, open `js/members.js` in the website, set `apiUrl: 'https://api.sundargaan.in'` for the live site, and push.

## Everyday jobs

- **Add or remove a judge:** edit `JUDGES=` in `/etc/sundargaan/api.env`, then run `systemctl restart sundargaan-api`.
- **Update the server:** copy `server.js` up again, then run `systemctl restart sundargaan-api`.
- **See the logs:** `journalctl -u sundargaan-api -n 100`.
- **Back up:** copy `/var/lib/sundargaan` somewhere safe. It holds every application and recording.

## Testing on the Mac

```sh
GOOGLE_CLIENT_ID=… GOOGLE_CLIENT_SECRET=… JUDGES=you@gmail.com node server/server.js
```

Then open http://localhost:8083. On localhost, the site talks to `http://localhost:8787` automatically.
