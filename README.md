# GramSetu — Multi-tenant Gram Panchayat web platform

A single Next.js project for a super admin who creates and manages village sites, with isolated village-admin accounts, village-specific public routes, and a MongoDB-backed content model.

**Status:** Working local MVP/prototype; the first illustrative Khadki village is seeded in local demo mode. This is not the DigitalGP application, not an official government website, and uses an original interface and generated illustrative rural imagery. The data and sample records are explicitly demonstrative. Do not use the demo for real grievances, payments, or official publication.

## 1. Run on your Mac

Use Node.js 24 and npm. Extract the ZIP into your Desktop folder, then:

```bash
cd ~/Desktop/grampanchayat
npm install
cp -n .env.example .env.local
npm run dev -- --hostname 127.0.0.1
```

Open http://localhost:3000.

The database is intentionally optional for the **local** demonstration. When `MONGODB_URI` is blank, the app uses a persistent JSON file at `data/demo.json` (excluded from source ZIP and Git). It automatically creates a demo Khadki village and two demo administration accounts. Never deploy these shared demo credentials publicly.

| Account | Username | Demo password |
| --- | --- | --- |
| Super admin | superadmin | DemoSuper@2026 |
| Khadki village admin | khadki_admin | DemoVillage@2026 |

- Super admin panel: http://localhost:3000/admin
- Khadki public website: http://localhost:3000/v/khadki
- Khadki village admin: http://localhost:3000/v/khadki/admin
- Village login: http://localhost:3000/v/khadki/login (replace khadki with the village slug)
- Platform sign-in for the operator only: http://localhost:3000/admin/login

Super admin can use **Create village**, enter Marathi and English names, taluka, district, unique slug and village admin credentials. Click **Manage** to access the village's administration panel. Reset the username/password from **Admin credentials**. Suspending a village blocks the public website and revokes village admin sessions.

Every public and admin module is a separate route. For example:
`/v/khadki/notices`, `/v/khadki/gallery`, `/v/khadki/admin/notices`, and `/v/another-village/admin/notices`.
Changing a slug is intentionally not implemented because it would break existing links; use stable slugs.

## 2. Connect MongoDB

Edit **.env.local** privately. Do not paste the URI into client code or commit it to Git.
 
```env
MONGODB_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@YOUR_CLUSTER/...
MONGODB_DB=grampanchayat
SUPER_ADMIN_USERNAME=superadmin
SUPER_ADMIN_PASSWORD=YOUR_STRONG_UNIQUE_PASSWORD
BASE_DOMAIN=localhost
SECURE_COOKIES=false
SEED_DEMO_VILLAGE=false
```

Use your MongoDB provider's own UI to set an application-specific database user and appropriate access configuration. Restart the dev server. The MongoDB driver creates collections and indexes automatically. A super admin is bootstrapped once if none exists; changing the env password later does not reset the existing account. In MongoDB mode, no default password is accepted. Optionally set `SEED_DEMO_VILLAGE=true` to create the illustrative Khadki village, then use the super admin panel to set its password. Otherwise create your real village through the panel.

**Important:** Local JSON demo data does not automatically migrate to MongoDB. Create the village records anew or implement a reviewed migration. The integration suite passed against a temporary local MongoDB 8.3.16 instance with the 7.9.0 driver. A hosted database still needs separate testing.

Collections:

- `villages`: identity, slug, active status, profile, village statistics, branding.
- `users`: salted password hashes, role, villageId, account status.
- `sessions`: hashes of random tokens, userId and expiry.
- `records`: typed module category, villageId, Marathi/English text, file URLs, custom fields, draft/published.
- `media`: village-scoped JPEG/PNG/WebP/GIF and PDF files, validated signature, capped at 5 MB; base64 in MongoDB for the MVP.
- `complaints`: private resident name/phone/message, attachment and internal resolution.
- `visits`: page-view events with random browser IDs.

For larger image/PDF workloads use object storage or GridFS. Raw media is not stored as a field in village documents. This version doesn't implement full media-library browsing, file garbage collection or video file uploads; video entries can link to an approved video URL.

## 3. Domain & separate subdomains

After acquiring a domain you are authorized to use, e.g. `digitalgp.online`, configure wildcard DNS `*.digitalgp.online` and TLS with the hosting provider, including the apex domain. Set:

```env
BASE_DOMAIN=digitalgp.online
SECURE_COOKIES=true
```

The server-side Next.js proxy maps e.g. `khadki.digitalgp.online/notices` to `/v/khadki/notices`. `khadki.digitalgp.online/admin` maps to Khadki's admin dashboard. Every village route uses the same application; creating a village requires no separate deployment. The apex domain hosts the platform directory and Super Admin panel at `/admin`. Sessions are host-only; sign into individual subdomain sessions as needed. The public path-based URLs are available locally and remain supported. Hosting, wildcard DNS, SSL, and real domain ownership are not configured by this ZIP.

## 4. What is included

30 public routes organized into Home, About, Administration, History, Awards, Funds, Beneficiaries, Citizen Charter, Government Schemes, Government Decisions, Events, Gallery, Notices, five Campaigns, Accounts, Development Works, RTI, Tax Payment, Facilities, Contact, Grievance, Tax & Bills, Online Tax Payment, Declarations, Weather, and Useful Links.

28 editable record modules (including notable residents and roles for the About page), village profile settings, media and PDF upload, publication controls, photo/video gallery filtering, development status filtering, notice search, bilingual interface and editable bilingual content, complaint review and internal response, page-view analytics and CSV export. All village data is scoped by its unique village ID in backend operations. Super Admin can access every village, while regular village admins cannot access a different village or reset credentials.

No external payment, weather, SMS, government system, or official data is fabricated. Payment and weather pages support configurable HTTPS links; demo payments remain disabled. Complaint resolution notes are internal, not sent by SMS/email. The analytics show actual captured page views and approximated unique browser visitors; average session and bounce rate are not implemented.

## 5. Verification

```bash
npm run typecheck
npm run build
# In one terminal, use an isolated test dataset:
MONGODB_URI="" SUPER_ADMIN_USERNAME=superadmin SUPER_ADMIN_PASSWORD=DemoSuper@2026 SECURE_COOKIES=false GP_DEMO_FILE="$(mktemp -d)/demo.json" npm run dev -- --hostname 127.0.0.1 --port 3100
# In another:
npm test
```

The integration suite checks all 30 public routes, list access for all 28 modules, PNG and PDF transfer, plus authorization, new village creation, scoped content creation, draft handling, media visibility, complaints, credentials reset and suspension. It creates synthetic test records, so never point it at a live database. The browser UI smoke test passed in the development workspace, including language change, village creation, publishing a notice, mobile width and basic client-side error checks. A separate browser UI smoke script is included; install a compatible Chromium and set `CHROMIUM_PATH` as needed before running `node tests/ui-smoke.mjs` against the test instance.

## 6. Before a real production deployment

Review permission to use official branding, verify any real village information and media, secure production hosting and MongoDB, configure TLS and secure cookies, set environment secrets, add monitoring, backups, distributed rate limits, session cleanup, upload malware scanning, a robust media lifecycle, abuse prevention and data-retention controls. Perform a security review and live MongoDB/hosting integration testing. Production refuses to start in demo mode unless explicitly overridden with ALLOW_DEMO_MODE=true for local test purposes only.
