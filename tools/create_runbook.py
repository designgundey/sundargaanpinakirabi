from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

OUT = 'Sundargaan_VPS_and_Google_OAuth_Runbook.docx'
doc = Document()
sec = doc.sections[0]
sec.top_margin = Inches(.8); sec.bottom_margin = Inches(.75)
sec.left_margin = Inches(.8); sec.right_margin = Inches(.8)

styles = doc.styles
for name in ('Normal', 'Title', 'Heading 1', 'Heading 2', 'Heading 3'):
    styles[name].font.name = 'Arial'
    styles[name]._element.rPr.rFonts.set(qn('w:eastAsia'), 'Arial')
styles['Normal'].font.size = Pt(10.5)
styles['Normal'].paragraph_format.space_after = Pt(6)
styles['Normal'].paragraph_format.line_spacing = 1.12
styles['Title'].font.size = Pt(22); styles['Title'].font.bold = True; styles['Title'].font.color.rgb = RGBColor(18, 63, 61)
styles['Heading 1'].font.size = Pt(15); styles['Heading 1'].font.bold = True; styles['Heading 1'].font.color.rgb = RGBColor(18, 63, 61)
styles['Heading 1'].paragraph_format.space_before = Pt(15); styles['Heading 1'].paragraph_format.space_after = Pt(6)
styles['Heading 2'].font.size = Pt(12); styles['Heading 2'].font.bold = True; styles['Heading 2'].font.color.rgb = RGBColor(161, 84, 35)
styles['Heading 2'].paragraph_format.space_before = Pt(10); styles['Heading 2'].paragraph_format.space_after = Pt(4)
styles['Heading 3'].font.size = Pt(10.5); styles['Heading 3'].font.bold = True; styles['Heading 3'].font.color.rgb = RGBColor(18, 63, 61)

def shade(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr(); shd = OxmlElement('w:shd'); shd.set(qn('w:fill'), fill); tcPr.append(shd)
def borders(cell, color='D9D9D9'):
    tcPr = cell._tc.get_or_add_tcPr(); bd = OxmlElement('w:tcBorders')
    for edge in ('top','left','bottom','right'):
        e = OxmlElement('w:' + edge); e.set(qn('w:val'),'single'); e.set(qn('w:sz'),'6'); e.set(qn('w:color'),color); bd.append(e)
    tcPr.append(bd)
def set_repeat_table_header(row):
    trPr = row._tr.get_or_add_trPr(); el = OxmlElement('w:tblHeader'); el.set(qn('w:val'), 'true'); trPr.append(el)
def no_split(row):
    trPr = row._tr.get_or_add_trPr(); el = OxmlElement('w:cantSplit'); trPr.append(el)
def add_page_number(p):
    p.add_run('Internal runbook  |  ')
    fld = OxmlElement('w:fldSimple'); fld.set(qn('w:instr'), 'PAGE'); p._p.append(fld)
def para(text='', style=None, bold_prefix=None):
    p = doc.add_paragraph(style=style)
    if bold_prefix and text.startswith(bold_prefix):
        p.add_run(bold_prefix).bold = True; p.add_run(text[len(bold_prefix):])
    else: p.add_run(text)
    return p
def bullets(items):
    for item in items: doc.add_paragraph(item, style='List Bullet')
def numbered(items):
    for item in items: doc.add_paragraph(item, style='List Number')
def table(headers, rows, widths=None):
    t = doc.add_table(rows=1, cols=len(headers)); t.alignment = WD_TABLE_ALIGNMENT.CENTER; t.style = 'Table Grid'
    hdr = t.rows[0]; set_repeat_table_header(hdr)
    for i, h in enumerate(headers):
        c=hdr.cells[i]; c.text=h; shade(c, '123F3D'); borders(c, '123F3D'); c.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER
        for r in c.paragraphs[0].runs: r.font.bold=True; r.font.color.rgb=RGBColor(255,255,255); r.font.size=Pt(9)
    for ri, row in enumerate(rows):
        cells=t.add_row().cells; no_split(t.rows[-1])
        for i, value in enumerate(row):
            cells[i].text=value; borders(cells[i]); cells[i].vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.TOP
            if ri % 2 == 1: shade(cells[i], 'F3F7F6')
            for p in cells[i].paragraphs:
                for r in p.runs: r.font.size=Pt(9)
    if widths:
        for row in t.rows:
            for i,w in enumerate(widths): row.cells[i].width = Inches(w)
    doc.add_paragraph('')
    return t

header = sec.header.paragraphs[0]
header.text = 'SUNDARGAAN  /  OPERATIONS'
header.runs[0].font.name='Arial'; header.runs[0].font.size=Pt(8); header.runs[0].font.bold=True; header.runs[0].font.color.rgb=RGBColor(161,84,35)
footer = sec.footer.paragraphs[0]; footer.alignment=WD_ALIGN_PARAGRAPH.RIGHT; add_page_number(footer)
for r in footer.runs: r.font.name='Arial'; r.font.size=Pt(8); r.font.color.rgb=RGBColor(100,100,100)

doc.add_paragraph('TEAM RUNBOOK', style='Subtitle')
doc.add_paragraph('Sundargaan VPS and Google OAuth', style='Title')
para('Deployment, access, day-to-day operations, and incident response for the Sundargaan application API.', 'Subtitle')
table(['Document status', 'Operational details'], [
    ['Audience', 'Interns, engineering, operations, and project leads'],
    ['VPS platform', 'Hostinger KVM 2, Debian 13'],
    ['API endpoint', 'https://sundargaan-api.duckdns.org'],
    ['Application service', 'sundargaan-api.service'],
    ['Last reviewed', '10 December 2026'],
], [1.55, 5.6])
para('Use this as the shared source of truth for the VPS-backed sign-in, auditions, and judging system. It intentionally does not contain passwords, OAuth secrets, private keys, or user data.', bold_prefix='Use this as the shared source of truth')

doc.add_heading('1. What is running', level=1)
para('The public site is served separately from the API. The API runs on the VPS and provides Google sign-in, persistent sessions, artist audition submissions, secure recording uploads, and the judge review area. The global Sign in button lets people choose an Artist or Judge path before Google sign-in.')
table(['Component', 'Location or service', 'Purpose'], [
    ['Public website', 'Vercel', 'Static Sundargaan site and login user interface.'],
    ['API', 'Hostinger VPS, sundargaan-api.duckdns.org', 'OAuth callbacks, sessions, auditions, uploads, and judge routes.'],
    ['Reverse proxy', 'Caddy', 'TLS certificates and forwarding public HTTPS traffic to Node.'],
    ['Application', '/opt/sundargaan/server.js', 'Node 22 API process managed by systemd.'],
    ['Database and uploads', '/var/lib/sundargaan', 'SQLite database and private audition recordings.'],
], [1.4, 2.2, 3.5])
doc.add_heading('Access principle', level=2)
para('Google sign-in proves the account identity. It does not make a person a judge. Judge access is granted only when the email address is included in the JUDGES value on the server, and every judge API route checks that allow-list again.')

doc.add_heading('2. Ownership and access', level=1)
table(['Role', 'May do', 'Must not do'], [
    ['Intern', 'Read logs with supervision, update non-secret site copy, test the public sign-in journey.', 'Handle production secrets, add judges, access recordings, or restart production without approval.'],
    ['Engineering owner', 'Deploy API changes, rotate secrets with approval, maintain Caddy and systemd, troubleshoot incidents.', 'Share root credentials or copy production data to personal devices.'],
    ['Programme lead', 'Approve judge accounts and confirm artist workflow requirements.', 'Add themselves or others directly to production configuration without the engineering owner.'],
    ['VPS owner', 'Maintain billing, root recovery, snapshots, SSH keys, firewall, and access list.', 'Store credentials in the repository, documents, chat, or screenshots.'],
], [1.35, 3.15, 2.6])
doc.add_heading('Where secrets belong', level=2)
bullets([
    'Production API secrets live only in /etc/sundargaan/api.env with owner root and group sundargaan.',
    'The local developer copy is an untracked .env file. It must never be committed, pasted into tickets, or put in this runbook.',
    'SSH access uses named team SSH keys. Disable or remove access when a team member leaves.',
    'The Google client secret, root password, and private SSH keys must be stored in the approved password manager, not in the repository.'
])

doc.add_heading('3. First-time production setup', level=1)
para('Complete this section only with an engineering owner present. The server overview supplied by Hostinger identifies a Debian 13 KVM VPS. Obtain the current IP address and SSH method from the VPS owner rather than relying on a copied screenshot.')
doc.add_heading('3.1 DNS and Google configuration', level=2)
numbered([
    'Keep the live DuckDNS API address configured, or complete the documented DNS and OAuth migration before switching to a custom API domain.',
    'In Google Cloud, create an External OAuth consent screen for Sundargaan, using the standard openid, email, and profile scopes.',
    'Create a Web application OAuth client and add https://sundargaan-api.duckdns.org/auth/google/callback as an authorised redirect URI.',
    'Copy the client ID and client secret directly into the production environment file. Do not add either value to JavaScript, Git, or Vercel environment variables.',
    'Publish the consent screen when production access is ready. Until then, add specific testers in Google Cloud.'
])
doc.add_heading('3.2 Server bootstrap', level=2)
para('Run the initial provisioning commands from server/README.md on the VPS. The outcome must be: Node 22, Caddy, UFW, the locked-down sundargaan service user, /opt/sundargaan for code, /var/lib/sundargaan for data, and /etc/sundargaan for configuration.')
table(['Check', 'Expected result'], [
    ['node --version', 'Node 22.13 or newer.'],
    ['systemctl status caddy', 'Active and running.'],
    ['systemctl status sundargaan-api', 'Active and running after deployment.'],
    ['curl https://sundargaan-api.duckdns.org/health', 'Returns ok: true and google: true once OAuth variables are set.'],
    ['ufw status', 'Only SSH, HTTP, and HTTPS are allowed as required.'],
], [2.7, 4.4])

doc.add_heading('4. Configuration reference', level=1)
para('The production configuration file is /etc/sundargaan/api.env. Copy server/.env.example to that path on first deployment, then fill in values through the secure administrator session.')
table(['Variable', 'What to set', 'Sensitivity'], [
    ['API_URL', 'https://sundargaan-api.duckdns.org', 'Operational configuration'],
    ['SITE_ORIGINS', 'Approved public website origins, comma-separated.', 'Operational configuration'],
    ['GOOGLE_CLIENT_ID', 'Web OAuth client ID from Google Cloud.', 'Share only with engineering as needed'],
    ['GOOGLE_CLIENT_SECRET', 'Web OAuth client secret from Google Cloud.', 'Secret'],
    ['JUDGES', 'Approved judge emails, comma-separated and lowercase.', 'Restricted operational data'],
    ['DATA_DIR', '/var/lib/sundargaan', 'Operational configuration'],
    ['PORT and HOST', '8787 and 127.0.0.1 unless architecture changes.', 'Operational configuration'],
], [1.65, 3.65, 1.8])
para('After editing the file, enforce permissions: chown root:sundargaan /etc/sundargaan/api.env and chmod 640 /etc/sundargaan/api.env. Restart the API to load changes.', bold_prefix='After editing the file')

doc.add_heading('5. Deployment procedure', level=1)
doc.add_heading('5.1 Deploy an API update', level=2)
numbered([
    'Review the change and test it locally. Do not deploy unreviewed changes directly from an intern workstation.',
    'Back up /var/lib/sundargaan before a schema or storage-related release.',
    'Copy server/server.js, server/sundargaan-api.service if changed, and server/Caddyfile if changed to the VPS locations documented in server/README.md.',
    'If service or Caddy files changed, run systemctl daemon-reload and systemctl reload caddy.',
    'Run systemctl restart sundargaan-api, then check systemctl status sundargaan-api --no-pager.',
    'Verify the health endpoint and complete the smoke test below before announcing the release.'
])
doc.add_heading('5.2 Deploy a front-end update', level=2)
para('Publish the static site through the normal Vercel workflow. The front-end is configured to call https://sundargaan-api.duckdns.org in production and localhost:8787 on a local machine. Verify the deployed domain is listed in SITE_ORIGINS before testing login.')
doc.add_heading('5.3 Release smoke test', level=2)
bullets([
    'Open the public site in a private browser window and confirm the top-right Sign in button is visible.',
    'Choose Artist. Confirm Google returns to the audition page and that a valid session is shown.',
    'Choose Judge with a non-allow-listed test account. Confirm the judge page denies access.',
    'Choose Judge with an approved test account. Confirm the review list loads without exposing recordings publicly.',
    'Sign out and confirm the session is cleared.',
    'Check browser console and journalctl logs for unexpected errors. Never paste tokens or user data into the release record.'
])

doc.add_heading('6. GitHub Actions CI/CD', level=1)
para('Manual server copying is retained only for initial bootstrap and emergencies. Normal API releases use the repository workflow .github/workflows/deploy-api.yml. A push to the protected main branch that changes server files first runs syntax checks, then deploys over SSH after any configured production-environment approval.')
doc.add_heading('6.1 One-time VPS commands', level=2)
para('Run these commands as root on the VPS once. They create a dedicated deployment account with permission to run only the production deployment helper. Replace /path/to/repository with the checked-out repository location used during setup.')
para('useradd --system --create-home --shell /bin/bash sgdeploy\ninstall -d -o sgdeploy -g sgdeploy -m 700 /home/sgdeploy/.ssh\ninstall -o root -g root -m 755 /path/to/repository/server/deploy.sh /usr/local/sbin/sundargaan-deploy\nprintf \'sgdeploy ALL=(root) NOPASSWD: /usr/local/sbin/sundargaan-deploy /tmp/sundargaan-*\\n\' > /etc/sudoers.d/sundargaan-deploy\nchmod 440 /etc/sudoers.d/sundargaan-deploy\nvisudo -cf /etc/sudoers.d/sundargaan-deploy')
doc.add_heading('6.2 GitHub secrets and protections', level=2)
table(['GitHub secret', 'Value', 'Handling rule'], [
    ['VPS_HOST', 'Current VPS IP address or sundargaan-api.duckdns.org.', 'Environment secret.'],
    ['VPS_USER', 'sgdeploy.', 'Environment secret.'],
    ['VPS_SSH_KEY', 'Private half of the dedicated GitHub Actions deploy key.', 'Secret. Never reuse a personal key.'],
    ['VPS_KNOWN_HOSTS', 'Trusted known_hosts entry for the VPS, captured and reviewed by an administrator.', 'Secret. Do not fetch it unchecked during deployment.'],
], [1.55, 3.05, 2.3])
para('Create a GitHub Environment named production and protect it with required reviewers. Protect main so changes require review and the Validate and deploy API workflow passes. OAuth values, database files, recordings, and api.env never belong in GitHub Secrets for this workflow; they remain on the VPS.')
doc.add_heading('6.3 Everyday CI/CD release', level=2)
numbered([
    'Open a pull request for server changes and obtain review.',
    'Merge to protected main. The workflow triggers only for server changes or when started manually.',
    'Approve the production environment when GitHub requests it.',
    'The workflow transfers only server.js to a temporary VPS release directory.',
    'The restricted server command validates Node, restarts the API, and checks the local health endpoint.',
    'Complete the public artist and approved-judge smoke tests before closing the release.'
])
doc.add_heading('6.4 CI/CD rollback', level=2)
para('Revert the production commit in GitHub and merge the revert into main. The same controlled workflow deploys the previous code. Do not include database restoration in a code rollback unless the engineering and VPS owners have agreed that data recovery is necessary.')
para('Changes to the systemd service or Caddy configuration are intentionally not automated. An engineering owner must review and install those root-level files manually, then run systemctl daemon-reload, caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile, and systemctl reload caddy.')
doc.add_heading('6.5 Front-end deployment through Vercel', level=2)
para('Connect the GitHub repository to Vercel, select main as the production branch, and use the static or Other preset with no build command. Pull requests receive preview deployments; merging to main publishes the website. Vercel does not receive the Google client secret or VPS SSH key. Before first release, confirm the Vercel production domain is included in SITE_ORIGINS on the VPS. The API workflow deploys only server files; Vercel publishes the website.')

doc.add_heading('7. Routine operations', level=1)
table(['Task', 'Safe procedure', 'Who approves'], [
    ['Add or remove a judge', 'Edit JUDGES in api.env, restart sundargaan-api, then verify the affected account has the intended access.', 'Programme lead plus engineering owner'],
    ['Review API logs', 'journalctl -u sundargaan-api -n 100. Use a secure terminal and redact personal data in any issue report.', 'Engineering owner'],
    ['Back up applications', 'Create an encrypted backup of /var/lib/sundargaan, including the SQLite database and uploads. Test restoration periodically.', 'VPS owner'],
    ['Update OAuth settings', 'Change Google Cloud and api.env as one planned change; verify redirect URI and health endpoint afterwards.', 'Engineering owner'],
    ['Remove team access', 'Remove SSH key, password-manager access, and any Google Cloud role immediately.', 'VPS owner'],
], [1.55, 3.85, 1.65])
doc.add_heading('Judge onboarding', level=2)
numbered([
    'Receive written approval from the programme lead with the judge’s Google email address.',
    'Add the lowercase email to JUDGES in the protected server environment file.',
    'Restart the API and ask the judge to use the Judge path in the website sign-in modal.',
    'Confirm the judge sees the workspace, then record the approval date in the private access register.'
])

doc.add_heading('8. Troubleshooting and incident response', level=1)
table(['Symptom', 'Likely check', 'First response'], [
    ['Google sign-in opens then fails', 'OAuth redirect URI, API_URL, client ID/secret, and API logs.', 'Do not change client secrets blindly. Compare configured redirect URI with Google Cloud and health response.'],
    ['Site says it cannot reach Sundargaan', 'API health URL, DNS, Caddy status, UFW, and SITE_ORIGINS.', 'Check curl health from outside the VPS, then inspect Caddy and API service status.'],
    ['Judge sees “not a judge account”', 'Exact lowercase email in JUDGES and service restart.', 'Confirm approval first; update JUDGES only after approval.'],
    ['Recording cannot play for a judge', 'Service logs, file under DATA_DIR/uploads, and authenticated judge session.', 'Do not make upload folders public. Preserve access control while investigating.'],
    ['Suspected secret exposure', 'Where it appeared and who can access it.', 'Rotate the exposed secret immediately, revoke access if needed, and document the incident privately.'],
], [1.65, 2.45, 2.95])
doc.add_heading('Rollback', level=2)
para('If a deployment breaks sign-in or data access, stop further changes. Restore the previous known-good API code, restart sundargaan-api, check the health endpoint, and retest with a dedicated test account. If data integrity is in doubt, preserve the current database copy before restoring a verified backup. Escalate to the engineering and VPS owners before making destructive changes.')

doc.add_heading('9. Handover checklist', level=1)
bullets([
    'VPS owner confirms billing contact, recovery method, SSH key list, backups, and snapshot policy.',
    'Engineering owner confirms Google Cloud project ownership, OAuth consent-screen owner, and secret rotation contact.',
    'Programme lead maintains the approved-judge register and gives written approvals for access changes.',
    'A current team member successfully completes the Artist and Judge smoke tests after every major release.',
    'The repository contains only .env.example and no real credentials, uploads, database files, or private keys.',
    'This runbook is reviewed whenever the hosting provider, domain, authentication provider, or data location changes.'
])
para('Support contacts should be maintained in the team’s private directory. Do not add personal phone numbers, passwords, recovery codes, or full customer data to this document.', bold_prefix='Support contacts should be maintained')

doc.save(OUT)
print(OUT)
