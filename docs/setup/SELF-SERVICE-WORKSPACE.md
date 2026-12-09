# Self-service client workspace

Clients can start from **Start a project**, create an account, verify their email, and submit a request. Package, pricing, and demo selections carry over into the brief. The studio uses **Admin → Leads → Client request inbox** to reply and review requests.

The studio can create a draft proposal from a request, add scope and price, then set its status to **Sent** to publish it in the client's workspace. The client can accept or decline there. When the scope is agreed, **Create delivery project** puts the project in the same workspace. Invoices and payments continue through the existing Stripe billing flow.

The website still accepts guest briefs. A client who signs in with the same verified email and browser within seven days can see their brief in **Requests**. Older briefs and briefs submitted in a different browser remain in the studio's lead list. Existing client workspace membership and outstanding invitation links continue to work.

## Deploying to the hosted site

1. Apply the new migrations, including [the self-service migration](../../supabase/migrations/202612090002_self_service_client_workspace.sql), to the Supabase project before deploying the new portal code. On an already linked Supabase project, use `npx supabase db push` and verify both migrations are listed as applied.
2. Deploy the branch to the matching Next.js environment. Set `NEXT_PUBLIC_SITE_URL` to its canonical origin and add the exact `/auth/callback` URL to **Authentication → URL Configuration**. The production callback is `https://gridspellstudio.com/auth/callback`.
3. In Supabase Auth, configure custom SMTP with a verified sending domain. Supabase Auth sends signup verification and password reset email. The site's existing Resend API configuration handles transactional messages outside Supabase Auth.
4. In **Authentication → Email Templates → Confirm signup**, use the subject and markup from [confirm-signup.html](../../supabase/templates/confirm-signup.html). The link uses Supabase's token hash so that the recipient can confirm on a different device. Keep email link tracking disabled for these auth links.
5. Turn on new email signups and **Confirm email** in Supabase Auth. Use a fresh external address to test the whole flow, including opening the confirmation email, submitting a request, replying from the studio, publishing a proposal, and accessing the resulting project.

Use a separate Supabase project or branch for preview testing. Keep the database secret server-side. The app uses the existing Turnstile and server-side rate limiting for signup forms when configured. Configure Supabase Auth email and sign-up rate limits in the hosted project for its public Auth endpoint.

- [Supabase redirect URL configuration](https://supabase.com/docs/guides/auth/redirect-urls)
- [Supabase custom SMTP setup](https://supabase.com/docs/guides/auth/auth-smtp)

## Testing locally

Start the local Supabase stack, copy its URL and keys to `.env.local`, and match `NEXT_PUBLIC_SITE_URL` to the address you open in the browser. The local Supabase config already enables confirmation and uses the checked-in signup template.

- `npm run check` runs TypeScript, lint, and the production build.
- `npm run supabase:test` runs the database regression tests, including verified onboarding, guest request claims, request isolation, and proposal decisions.
- The local Supabase inbox captures the verification email. Confirm once in a fresh browser session to check cross-device onboarding.
