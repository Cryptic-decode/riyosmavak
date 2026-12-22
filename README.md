# Riyos Mavak Limited

Customer-facing website and enquiry system for Riyos Mavak Limited.

## Local development

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Supabase setup

1. Create a Supabase project.
2. Run the SQL files in `supabase/migrations` in filename order using the Supabase SQL editor.
3. Copy `.env.example` to `.env.local`.
4. Add the project URL, publishable key and server-only secret key from Supabase **Settings → API Keys**.
5. Create the administrator account in Supabase Authentication.
6. Add that account's email address to `ADMIN_EMAILS`. Separate multiple approved emails with commas.
7. Restart the development server.

Use the key beginning with `sb_secret_`. The legacy `service_role` key is also supported, but the publishable key is not a substitute. Never give a secret key a `NEXT_PUBLIC_` prefix or expose it in client code.

The publishable key is used only for Supabase Authentication sessions. Access to `/admin` also requires the signed-in email address to be listed in `ADMIN_EMAILS`.

Without Supabase credentials, online enquiries and order requests cannot be stored. Customers can
still contact the business using the published phone numbers or email address.

## Verification

```bash
npm run lint
npm run build
npm run check:config
```

`check:config` validates the required environment variable names and relationships without printing
their values. Run it locally and in the deployment environment before release.

## Release checklist

1. Run every Supabase migration in filename order and confirm there are no pending migrations.
2. Run `npm run check:config`, `npm run lint` and `npm run build`.
3. Confirm the approved administrator can sign in, update a status and sign out.
4. Submit one enquiry and one material request using test contact details. Confirm both records appear
   in the admin portal, then mark them as test records or remove them directly in Supabase.
5. Configure hosting-level rate limits for `POST /api/enquiries` and `POST /api/order-requests`.
6. Confirm the production domain, phone links, email links and social preview before launch.
7. Keep `SUPABASE_SECRET_KEY` server-only. Never add it to browser-exposed environment variables.

The application is designed to fail safely when database configuration is missing, but customer form
submissions will not be stored until the production Supabase variables and migrations are complete.
## Inventory and Google Sheets

Supabase is the operational inventory store used by the website, order requests and admin portal.
The inventory access used by the customer order form is isolated in `lib/inventory-catalog.ts`, so a
Google Sheets sync can be added without changing the customer or admin interfaces.

When the inventory sheet is available, use one row per inventory item and retain the Supabase `id`
as the stable row identifier. The planned sheet columns are:

1. `id`
2. `product_name`
3. `brand_or_variant`
4. `category`
5. `unit`
6. `stock_quantity`
7. `reorder_level`
8. `selling_price`
9. `stocking_method`
10. `notes`

Set `GOOGLE_INVENTORY_SHEET_ID` and `GOOGLE_INVENTORY_SHEET_RANGE` only when the sheet and its
access credentials are ready. A scheduled sync into Supabase is preferred to querying Google Sheets
on every customer request.
