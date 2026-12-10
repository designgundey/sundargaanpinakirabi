# Sundargaan API

The site's own small server, for:

- Google sign-in
- audition applications and their recordings
- the judges' page

The website's top-right **Sign in** button opens a role chooser. Choosing Artist
returns to the audition flow after Google sign-in; choosing Judge returns to the
judge workspace. This choice never grants permissions: judge access is still
checked on every protected API route against the `JUDGES` environment setting.

It currently runs on the Hostinger VPS (Debian, `187.127.176.170`) at `https://sundargaan-api.duckdns.org`.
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
   - `https://sundargaan-api.duckdns.org/auth/google/callback`
   - `http://localhost:8787/auth/google/callback` (for testing on the Mac)
4. Keep the **Client ID** and **Client secret** for step 3 below. The secret only ever goes in the VPS settings file, never in the website or GitHub.

## 2. DNS (once)

The live configuration uses the existing `sundargaan-api.duckdns.org` address. If moving to `api.sundargaan.in`, first create an **A record** named `api` pointing to `187.127.176.170`, change Caddy and `API_URL`, add the new Google callback URI, and only then change `js/members.js`. Do not point the site to the custom domain until `https://api.sundargaan.in/health` succeeds.

## 3. VPS (once)

SSH in as root (`ssh root@187.127.176.170`), then run:

```sh
# Node 22 and Caddy
apt update && apt install -y curl debian-keyring debian-archive-keyring apt-transport-https ufw
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs sqlite3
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
scp server/sundargaan-api.service server/sundargaan-backup.service server/sundargaan-backup.timer root@187.127.176.170:/etc/systemd/system/
scp server/Caddyfile root@187.127.176.170:/etc/caddy/Caddyfile
scp server/backup.sh root@187.127.176.170:/usr/local/sbin/sundargaan-backup
```

Back on the VPS:

1. Fill in the settings with `nano /etc/sundargaan/api.env`: the Google Client ID and secret, and the judges' emails.
2. Then start everything:

```sh
chown root:sundargaan /etc/sundargaan/api.env && chmod 640 /etc/sundargaan/api.env
chmod 750 /usr/local/sbin/sundargaan-backup
systemctl daemon-reload && systemctl enable --now sundargaan-api sundargaan-backup.timer && systemctl reload caddy
curl https://sundargaan-api.duckdns.org/health      # should say {"ok":true,"google":true}
```

The live website is configured for `https://sundargaan-api.duckdns.org`; keep it aligned with `API_URL`.

## Everyday jobs

- **Add or remove a judge:** edit `JUDGES=` in `/etc/sundargaan/api.env`, then run `systemctl restart sundargaan-api`.
- **Update the server:** copy `server.js` up again, then run `systemctl restart sundargaan-api`.
- **See the logs:** `journalctl -u sundargaan-api -n 100`.
- **Back up:** the daily timer writes consistent backups to `/var/backups/sundargaan`. Copy that directory to encrypted off-server storage; backups on the same VPS do not protect against loss of the VPS.

## Testing on the Mac

```sh
GOOGLE_CLIENT_ID=… GOOGLE_CLIENT_SECRET=… JUDGES=you@gmail.com node server/server.js
```

Then open http://localhost:8083. On localhost, the site talks to `http://localhost:8787` automatically.

nano /etc/sundargaan/api.env
systemctl restart sundargaan-api