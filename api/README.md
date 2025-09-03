# PHP Backend (No Frameworks) for Campaign Management System

## Files
- `api/config.php` – Set DB credentials (copy from template and edit).
- `api/db.php` – PDO connection helper.
- `api/util.php` – JSON + CORS helpers.
- `api/campaigns.php` – REST-ish CRUD for campaigns.
- `api/.htaccess` – Optional rewrite helper.
- `schema.sql` – Database schema.

## Endpoints (assuming `api/` is served at `/api/`)
- `GET /api/campaigns.php` – list all
- `GET /api/campaigns.php?id=123` – get one
- `POST /api/campaigns.php` – create (JSON body)
- `PUT /api/campaigns.php?id=123` – update (JSON body)
- `DELETE /api/campaigns.php?id=123` – delete

JSON shape matches the existing front-end fields:
`campaignName, companyName, productName, platform, vendorSlug, category, tfn, reshipment (yes|no), fulfillment, websiteLinks, emailWorkmail, notes`.

## Quick Setup
1) Import `schema.sql` into MySQL.
2) Copy `api/` folder to your Apache docroot (e.g. `htdocs/api/`).
3) Copy `api/config.php` and set your DB credentials.
4) Ensure PHP has PDO MySQL enabled.
5) Visit `http://localhost/api/campaigns.php` to test (should return `[]`).

## Front-end integration
Replace `script.js` with `script.backend.js` in your HTML or merge changes.

