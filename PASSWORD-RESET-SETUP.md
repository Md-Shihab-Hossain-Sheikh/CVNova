# Password reset setup (Supabase Redirect URLs)

This one-time setup makes the **Forgot password?** link on the login page work.
Without it, Supabase blocks the reset email and the link does not open
`/reset-password` on our site.

Live site: `https://md-shihab-hossain-sheikh.github.io/CVNova/`

---

## What to add

Add these addresses to Supabase **Redirect URLs**:

1. `https://md-shihab-hossain-sheikh.github.io/CVNova/reset-password`
   (the page where the user types a new password)
2. `https://md-shihab-hossain-sheikh.github.io/CVNova/**`
   (the whole site, so sign-in with Google / Facebook also returns to the dashboard)

Set **Site URL** to:

`https://md-shihab-hossain-sheikh.github.io/CVNova`

---

## Steps (Dashboard)

1. Open <https://supabase.com/dashboard> and pick your CVNova project.
2. In the left sidebar, click **Authentication**.
3. Click **URL Configuration** (under Configuration).
4. In **Site URL**, paste:
   `https://md-shihab-hossain-sheikh.github.io/CVNova`
5. In **Redirect URLs**, click **Add URL** and paste:
   `https://md-shihab-hossain-sheikh.github.io/CVNova/reset-password`
6. Click **Add URL** again and paste:
   `https://md-shihab-hossain-sheikh.github.io/CVNova/**`
7. Click **Save**.

Each URL must be on its own line. Do not add a slash at the end. Use `https`,
not `http`. The path is case-sensitive: `CVNova`, not `cvnova`.

---

## Check the email template

1. In **Authentication**, click **Emails** (or **Email Templates**).
2. Open **Reset Password**.
3. The button link must use the Supabase link, for example:
   `<a href="{{ .ConfirmationURL }}">Reset Password</a>`
4. Click **Save** if you changed it.

`{{ .ConfirmationURL }}` sends the user to the Redirect URL you set above
(`.../CVNova/reset-password`) with a secure one-time code.

---

## Test it

1. Go to `https://md-shihab-hossain-sheikh.github.io/CVNova/login`.
2. Create a test account with email and password (or use an existing email account).
   Google / Facebook accounts have no CVNova password, so they do not use this flow.
3. Sign out, then open `/login` and click **Forgot password?**.
4. Type the account email and click **Send reset link**.
5. Open the email and click the reset button. It must open
   `.../CVNova/reset-password` with the message "Link verified".
6. Type the new password twice and click **Update password**.
7. Sign in with the new password.

If the email does not arrive, check the spam folder. Supabase also limits how
many reset emails it sends per hour. Wait a minute and try again.

---

## Local development (optional)

Only if you test on `http://localhost:3000`. Add this line too:

`http://localhost:3000/reset-password`

You can also add `http://localhost:3000/**`. Remove these later if you do not
need them.

---

## Common errors

| What you see | What it means | Fix |
| --- | --- | --- |
| `redirect_to is not allowed` or `redirect_uri` error | The address is not in Redirect URLs | Add the exact URL (step 5) and click Save |
| The email link opens the home page | Site URL is wrong | Set Site URL to `https://md-shihab-hossain-sheikh.github.io/CVNova` |
| "This reset link is invalid or has expired" | The link was used before, or it is older than 1 hour | Click **Request a new reset link** on the page |
| Link works on the old page but not on `main` | GitHub Pages still shows the old files | Wait 1 minute, then reload with Ctrl+F5 |
