# Supabase setup

1. Create or select the GridSpell Supabase project.
2. Copy `.env.example` to `.env.local` and add the project URL, publishable key, and server-side secret key.
3. Apply the SQL migrations in order. Use `npx supabase db push` for a linked project or `npm run supabase:reset` for a disposable local database.
4. Run the [client workspace setup](SELF-SERVICE-WORKSPACE.md) for email confirmation and signup.
5. Create your studio user and assign the existing owner role with `npm run auth:bootstrap-owner`. See [the existing auth guide](PHASE-4-SUPABASE-AUTH.md) for bootstrap settings.

The migrations create the private `project-files` bucket and constrain object access to authorized project members. Keep `SUPABASE_SECRET_KEY` server-side.

For an updated local schema, regenerate types with `npm run supabase:types`.
