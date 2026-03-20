# Golf Charity Subscription Platform

A full-stack subscription platform combining **golf score tracking**, **monthly prize draws**, and **charitable giving**. Built for the Digital Heroes trainee selection process.

**Stack**: Next.js 14 · Supabase · Stripe · Tailwind CSS · TypeScript · Resend

---

## Features

| Feature | Status |
|---|---|
| Subscription (monthly & yearly via Stripe) | ✅ |
| Rolling 5-score Stableford tracker | ✅ |
| Monthly draw engine (random + algorithmic) | ✅ |
| Jackpot rollover logic | ✅ |
| Prize pool split (40/35/25) | ✅ |
| Charity selection + variable contribution | ✅ |
| Winner verification + payout tracking | ✅ |
| Full admin dashboard | ✅ |
| Email notifications via Resend | ✅ |
| Mobile-first responsive design | ✅ |
| JWT auth via Supabase | ✅ |
| Row Level Security on all tables | ✅ |

---

## Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) account (create a **new project**)
- A [Stripe](https://stripe.com) account
- A [Resend](https://resend.com) account (free tier is fine)
- A [Vercel](https://vercel.com) account (create a **new account** as required)

---

## Local Development Setup

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/golf-charity-platform.git
cd golf-charity-platform
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in `.env.local` with your actual values (see section below).

### 3. Set up the database

1. Go to [supabase.com](https://supabase.com) → your new project
2. Open **SQL Editor**
3. Paste the entire contents of `supabase/schema.sql` and click **Run**
4. Confirm all tables, triggers, and seed data were created

### 4. Configure Supabase Auth

In your Supabase dashboard:
- **Authentication → URL Configuration**
  - Site URL: `http://localhost:3000`
  - Redirect URLs: `http://localhost:3000/**`

### 5. Create Stripe products

In [Stripe Dashboard](https://dashboard.stripe.com):

1. **Products → Add product**
   - Name: `Golf Platform Monthly`
   - Price: £10.00 / month (recurring)
   - Copy the **Price ID** → set as `STRIPE_MONTHLY_PRICE_ID`

2. **Add another product**
   - Name: `Golf Platform Yearly`
   - Price: £96.00 / year (recurring)
   - Copy the **Price ID** → set as `STRIPE_YEARLY_PRICE_ID`

### 6. Set up Stripe webhook (local)

```bash
# Install Stripe CLI
# macOS:
brew install stripe/stripe-cli/stripe
# Windows: https://stripe.com/docs/stripe-cli

stripe login

# In a separate terminal:
stripe listen --forward-to localhost:3000/api/stripe/webhook
# Copy the "webhook signing secret" (starts with whsec_) → STRIPE_WEBHOOK_SECRET
```

### 7. Populate .env.local

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://yourproject.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_MONTHLY_PRICE_ID=price_...
STRIPE_YEARLY_PRICE_ID=price_...

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Resend
RESEND_API_KEY=re_...
RESEND_FROM_EMAIL=noreply@yourdomain.com
```

### 8. Run the development server

```bash
npm run dev
# Open http://localhost:3000
```

### 9. Make yourself admin

After signing up with your first account, run this in Supabase SQL Editor:

```sql
UPDATE public.profiles SET role = 'admin' WHERE email = 'your@email.com';
```

Then visit `/admin` to access the admin panel.

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx                    ← Marketing homepage
│   ├── auth/
│   │   ├── login/page.tsx
│   │   └── signup/page.tsx
│   ├── (dashboard)/                ← Subscriber area (auth-gated)
│   │   ├── layout.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── scores/page.tsx
│   │   ├── draws/page.tsx
│   │   ├── charity/page.tsx
│   │   └── settings/page.tsx
│   ├── (admin)/                    ← Admin area (admin-only)
│   │   └── admin/
│   │       ├── page.tsx
│   │       ├── users/page.tsx
│   │       ├── draws/page.tsx
│   │       ├── charities/page.tsx
│   │       └── winners/page.tsx
│   └── api/
│       ├── scores/route.ts
│       ├── scores/[id]/route.ts
│       ├── charity/route.ts
│       ├── profile/route.ts
│       ├── stripe/
│       │   ├── create-checkout/route.ts
│       │   └── webhook/route.ts
│       └── admin/
│           ├── draws/route.ts
│           ├── draws/[id]/simulate/route.ts
│           ├── draws/[id]/publish/route.ts
│           ├── charities/route.ts
│           ├── charities/[id]/route.ts
│           └── winners/[id]/route.ts
├── components/
│   ├── dashboard/
│   │   ├── Sidebar.tsx
│   │   ├── MobileNav.tsx
│   │   ├── ScoreManager.tsx
│   │   ├── CharitySelector.tsx
│   │   ├── SubscriptionPanel.tsx
│   │   └── ProfileForm.tsx
│   ├── admin/
│   │   ├── AdminSidebar.tsx
│   │   ├── DrawManager.tsx
│   │   ├── CharityAdminPanel.tsx
│   │   └── WinnersPanel.tsx
│   └── ui/
│       ├── toaster.tsx
│       └── use-toast.ts
├── lib/
│   ├── supabase/
│   │   ├── client.ts               ← Browser client
│   │   └── server.ts               ← Server + admin client
│   ├── stripe.ts
│   ├── draw-engine.ts              ← Core draw logic
│   ├── email.ts                    ← Resend helpers
│   └── utils.ts
├── middleware.ts                    ← Route protection
├── types/index.ts
└── styles/globals.css
supabase/
└── schema.sql                      ← Full DB schema with RLS + triggers
```

---

## Deployment to Vercel

### Step 1 — Push to GitHub

```bash
git init
git add .
git commit -m "feat: initial commit — Golf Charity Platform"
gh repo create golf-charity-platform --public --push
# or manually: git remote add origin ... && git push -u origin main
```

### Step 2 — Create a new Vercel account

Per the PRD requirement, deploy to a **brand new** Vercel account:

1. Go to [vercel.com](https://vercel.com) → Sign up (use a different email if needed)
2. Click **Add New Project**
3. Import from GitHub → select your repo
4. Framework: **Next.js** (auto-detected)

### Step 3 — Add environment variables in Vercel

In project settings → **Environment Variables**, add all variables from `.env.local`, but:
- Change `NEXT_PUBLIC_APP_URL` to your Vercel deployment URL (e.g. `https://golf-charity.vercel.app`)

### Step 4 — Deploy

Click **Deploy**. Vercel will build and deploy automatically.

### Step 5 — Update Supabase redirect URLs

In Supabase → **Authentication → URL Configuration**:
- Site URL: `https://your-app.vercel.app`
- Redirect URLs: `https://your-app.vercel.app/**`

### Step 6 — Add production Stripe webhook

1. Stripe Dashboard → **Developers → Webhooks → Add endpoint**
2. Endpoint URL: `https://your-app.vercel.app/api/stripe/webhook`
3. Events to listen for:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`
4. Copy the new **signing secret** → update `STRIPE_WEBHOOK_SECRET` in Vercel env vars
5. Trigger a redeployment from Vercel dashboard

---

## Testing Checklist

Use Stripe test cards: `4242 4242 4242 4242` (any future expiry, any CVC)

| Test | Steps |
|---|---|
| ✅ Signup & login | Create account → check email → confirm → login |
| ✅ Monthly subscription | Settings → Subscribe Monthly → complete Stripe checkout |
| ✅ Yearly subscription | Settings → Subscribe Yearly → complete Stripe checkout |
| ✅ Score entry | Scores page → add 5 scores → verify 6th replaces oldest |
| ✅ Score range validation | Try score 0 or 46 — should fail |
| ✅ Draw simulation | Admin → Draws → Create → Simulate |
| ✅ Draw publish | After simulation → Publish → verify visible on Draws page |
| ✅ Jackpot rollover | Publish a draw with no 5-match winner → check next draw has rollover |
| ✅ Charity selection | Charity page → select → change % → save |
| ✅ Winner verification | Admin → Winners → Approve → check email sent |
| ✅ Payout tracking | Admin → Winners → Mark paid |
| ✅ Admin user list | Admin → Users → filter by status |
| ✅ Responsive design | Test on Chrome DevTools mobile emulator |
| ✅ Unsubscribed user | Score entry blocked, draw entry blocked |

---

## Score & Draw Logic

### Rolling 5-score rule
Enforced by a **PostgreSQL trigger** (`enforce_score_limit`). When a user inserts a 6th score, the trigger fires *before insert* and deletes the oldest score by `played_at ASC`. No application logic can bypass this.

### Draw algorithm options

**Random**: `generateRandomNumbers(5, 1, 45)` — pure CSPRNG shuffle.

**Algorithmic**: Builds a weighted pool where each number 1–45 appears proportionally to how frequently users have scored that value across all active subscribers. Popular scores have more weight. Five numbers are then drawn without replacement from this pool.

### Prize pool split
| Match | Pool share | Rollover? |
|---|---|---|
| 5 numbers | 40% of monthly pool + any rollover | Yes — if unclaimed |
| 4 numbers | 35% | No |
| 3 numbers | 25% | No |

Monthly pool = `active_subscribers × £8` (prize pool portion per subscriber).

---

## Security Notes

- All admin API routes check `role = 'admin'` via Supabase server client before proceeding
- Stripe webhook validates signature with `constructEvent` before processing any event
- Row Level Security is enabled on all tables — users can only access their own data
- The service role key is **never** exposed to the client — only used in server-side code
- Subscription status is checked server-side on every score submission

---

## Support

Built for Digital Heroes — [digitalheroes.co.in](https://digitalheroes.co.in)
