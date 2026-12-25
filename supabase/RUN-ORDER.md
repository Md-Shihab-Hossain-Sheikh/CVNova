# Supabase — what to run, in this order

Open **Supabase Dashboard → SQL Editor → New query**. Paste one whole file, click
**Run**, then do the next file. Every file is safe to run again.

Project: `nrgqfyetkixqfssyrazq`

## 1. For the whole site (run once)

| # | File | What it sets up |
|---|------|-----------------|
| 1 | `supabase/setup.sql` | Everything in one file: users, access, CV download requests, letters, prices, CV gallery, visitor traffic, premium packages, one-time download tokens. |
| 2 | `supabase/users.sql` | Public `users` table and the triggers that copy each new account. (`setup.sql` already has it — run only if the Accounts tab is empty.) |
| 3 | `supabase/login-records.sql` | Login method and last login time for the Logins tab. |
| 4 | `supabase/admin-panel.sql` | Admin access tables and the first admin RPCs. |
| 5 | `supabase/admin-fix.sql` | Puts the real owner email in `admin_users`. |
| 6 | `supabase/admin-complete.sql` | Delete a request, delete a gallery CV, add/remove admins, activity logs list. |
| 7 | `supabase/cv-gallery.sql` | Saves every CV made on the site (CV Gallery tab). |
| 8 | `supabase/admin-pro.sql` | Visitor IPs, traffic charts (7–365 days) and gallery photo thumbnails. |
| 9 | `supabase/visitor-limits.sql` | Stops visit spam and deletes visits older than 365 days. |
| 10 | `supabase/free-items.sql` | Per-item free access (CV, paid templates, appointment letter, application letter). |
| 11 | `supabase/letters.sql` | Appointment and application letters with their prices. |
| 12 | `supabase/template-prices-200.sql` | Prices for the original 200 CV templates. |
| 13 | `supabase/template-prices-1200.sql` | Prices for the 1,000 Bangladeshi CV templates. |
| 14 | `supabase/paid-download-tokens.sql` | One-time clean PDF tokens for paid downloads. |
| 15 | `supabase/v2-upgrade.sql` | Premium packages (7 days / 30 days / 12 months) and free CV credits. |

Files 2–15 are already inside `setup.sql`. If you started from a fresh project,
run `setup.sql` and skip straight to step 2 below.

## 2. New admin features (run these now)

| # | File | What it sets up |
|---|------|-----------------|
| 16 | `supabase/photo-vault.sql` | Private storage bucket `cv-photos`, its access rules, the `cv_photo_vault` table and three functions: save, admin list, admin delete. Turns on the **Photo vault** tab. |
| 17 | `supabase/log-cleanup.sql` | `admin_delete_log(id)` and `admin_clear_logs()`. Turns on the **Delete** button and **Clear all logs** in the **Activity logs** tab. |

## 3. Check it worked

1. Open the admin panel and click **↻ Refresh**.
2. **Photo vault** must show “No photos yet.” instead of “not set up”.
3. Upload one photo in the CV builder, then open **Photo vault** → **Download**.
4. Open **Activity logs** → **Delete** one row → **Clear all logs**.
5. Sign out, then open the bucket file URL directly. It must return
   `403` / `Bucket not found` — not the photo.

## Notes

- `photo-vault.sql` needs the helpers from `setup.sql` (`public.is_admin()`), so
  always run `setup.sql` first.
- The bucket is private (`public = false`). Visitors may upload one photo; only
  admins may list, download or delete files.
- Storage free limit is 1 GB on the free plan. Each real-size photo is usually
  0.5–4 MB, so about 250–300 photos fit.
