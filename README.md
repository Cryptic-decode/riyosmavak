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

Without Supabase credentials, the form offers WhatsApp as a fallback and does not discard the customer's message.

## Verification

```bash
npm run lint
npm run build
```
