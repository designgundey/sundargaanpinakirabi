# Sundargaan API: GitHub Actions deployment

This is the production deployment path for `server/server.js`. It deploys only after syntax checks pass and it never copies OAuth secrets, the SQLite database, or recordings from GitHub.

## One-time VPS setup

Run as `root` on the Debian VPS. Do not run these commands on a developer laptop.

```sh
useradd --system --create-home --shell /bin/bash sgdeploy
install -d -o sgdeploy -g sgdeploy -m 700 /home/sgdeploy/.ssh
install -d -o root -g root -m 755 /usr/local/sbin
```

Add the GitHub Actions public SSH key as one complete line to `/home/sgdeploy/.ssh/authorized_keys`, then lock down the file:

```sh
chown sgdeploy:sgdeploy /home/sgdeploy/.ssh/authorized_keys
chmod 600 /home/sgdeploy/.ssh/authorized_keys
```

Copy the deployment helper from the checked-out repository and allow the deploy account to run that one command without a password:

```sh
install -o root -g root -m 755 /path/to/repository/server/deploy.sh /usr/local/sbin/sundargaan-deploy
printf 'sgdeploy ALL=(root) NOPASSWD: /usr/local/sbin/sundargaan-deploy /tmp/sundargaan-*\n' > /etc/sudoers.d/sundargaan-deploy
chmod 440 /etc/sudoers.d/sundargaan-deploy
visudo -cf /etc/sudoers.d/sundargaan-deploy
```

Keep `/etc/sundargaan/api.env` as the only production location for `GOOGLE_CLIENT_SECRET`, `GOOGLE_CLIENT_ID`, `JUDGES`, and the API configuration. GitHub Actions must not receive those values.

## One-time GitHub setup

1. Create a GitHub Environment named `production`. Configure required reviewers if the team wants approval before a deployment starts.
2. In **Settings → Secrets and variables → Actions**, add these repository or environment secrets:

| Secret | Value |
| --- | --- |
| `VPS_HOST` | VPS IP address or `sundargaan-api.duckdns.org` |
| `VPS_USER` | `sgdeploy` |
| `VPS_SSH_KEY` | Private half of the dedicated GitHub Actions deploy key |
| `VPS_KNOWN_HOSTS` | Exact line for the server from the trusted administrator’s `ssh-keyscan -H <host>` result, reviewed before saving |

3. Commit `.github/workflows/deploy-api.yml` and `server/deploy.sh` to the protected `main` branch.
4. Set branch protection so `main` requires review and the **Validate and deploy API** workflow to pass.

## Daily deployment

1. Open a pull request with changes under `server/`.
2. Review and merge it into `main`.
3. The workflow checks JavaScript and shell syntax, then waits for the `production` environment approval if configured.
4. GitHub uploads only `server.js` over SSH and invokes the narrow VPS deployment command.
5. The server checks the API syntax, restarts the API, and calls the local health endpoint.

Changes to `server/sundargaan-api.service` or `server/Caddyfile` are intentionally not automated. An engineering owner must review and install those root-level configuration changes manually, then run `systemctl daemon-reload`, `caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile`, and `systemctl reload caddy`.

The workflow can also be started manually from **Actions → Validate and deploy API → Run workflow**. It never deploys website-only changes because it watches `server/**`.

## Front-end deployment through Vercel

The public site is static and should be connected to this GitHub repository through Vercel’s Git integration. In Vercel, import the repository, set `main` as the production branch, and leave the framework preset as static or “Other” with no build command. Every pull request receives a preview; a merge to `main` publishes the website. Vercel does not need the Google client secret or VPS SSH key.

Before the first production release, confirm that the Vercel production domain is included in `SITE_ORIGINS` in `/etc/sundargaan/api.env`. The API workflow deploys only `server/**`; Vercel owns front-end publication. The `Validate site and API` workflow runs on pull requests and on `main` to catch JavaScript and shell syntax errors before either deployment path is used.

## Rollback

Revert the production commit in GitHub, merge the revert to `main`, and let the same workflow deploy it. For an urgent server-side rollback, ask the engineering owner to restore the last known-good `server.js`, then run:

```sh
systemctl restart sundargaan-api
curl --fail https://sundargaan-api.duckdns.org/health
```

Do not restore database files as part of a code rollback unless data recovery is explicitly required and a backup has been verified.
