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
2. Run `supabase/migrations/202612200001_create_enquiries.sql` in the Supabase SQL editor.
3. Copy `.env.example` to `.env.local`.
4. Add the project URL and service role key from the Supabase project settings.
5. Restart the development server.

The service role key is server-only. Never rename it with a `NEXT_PUBLIC_` prefix or expose it in client code.

Without Supabase credentials, the form offers WhatsApp as a fallback and does not discard the customer's message.

## Verification

```bash
npm run lint
npm run build
```
