# ZT Lounge Admin

## Invite-Only Member Management System

### Overview
ZT Lounge Admin is a Next.js 16 administration panel for managing the ZT Lounge Meru business. This system implements an **invite-only** member management model where new accounts can only be created through invitation links — **open self-registration is disabled**.

### Architecture
- **Two-Role Model**: Only `super_admin` and `admin` roles exist
- **Invite-Only**: New members must be invited by an existing super_admin or admin
- **Role-Based Access**: Permissions strictly controlled at API and UI levels

### Features Implemented

#### 1. Member Management
- **List all members** — `GET /api/admin/profiles` — View all members with roles, email, last sign-in, active status
- **Update member** — `PATCH /api/admin/profiles/[id]` — Toggle active status, update full name (admin); update role_id (super_admin only)
- **Delete member** — `DELETE /api/admin/profiles/[id]` — Soft-delete (preserves history), super_admin only
- **Create profile with role** — `POST /api/admin/profiles` — super_admin only, validates role_id exists, prevents duplicate profiles

#### 2. Invitation System
- **Create invitation** — `POST /api/admin/team-invitations` — super/admin creates invitation with token
- **Email with accept link** — Invitation email contains link to `/auth/accept-invitation?token=...&email=...`
- **Accept invitation** — `POST /api/auth/accept-invitation` — Validates token, creates auth account, links profile
- **Token-gated accept page** — `/auth/accept-invitation?token=...` — Not a public signup page; email pre-filled, password/full name set

#### 3. Access Control
- **super_admin**: Can do everything — create/delete/update roles, view all members, manage invitations
- **admin**: Can view members, toggle active status, update full name — **cannot** change roles
- **Authentication**: All API routes require valid Supabase auth session

#### 4. Database Security
- **Row Level Security (RLS)** on `public.profiles` table
- Policies:
  - Admins can view all profiles
  - Users can view their own profile
  - Admins can update profiles
  - Service role can insert profiles (for invite acceptance)
- **Trigger**: `on_auth_user_created` auto-creates profile row when new auth user signs up
- **Migration**: `20261129_add_profiles_rls_and_signup_trigger.sql`

#### 5. E2E Testing
- Playwright test suite available
- Tests cover: login, invite creation, invite acceptance, member management
- Test infrastructure in `tests/e2e/` directory

#### 5. Technology Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 16 (Turbopack) |
| **Styling** | Tailwind CSS |
| **UI Components** | shadcn-ui |
| **Icons** | Lucide React |
| **Database** | Supabase (PostgreSQL) |
| **Auth** | Supabase Auth (invite-gated) |
| **Testing** | Playwright E2E |
| **Language** | TypeScript |

### Environment Variables

Required in `.env.local`:

```
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=env_ANON_KEY_PLACEHOLDER
SUPER_ADMIN_EMAIL=superadmin@ztlounge.com
SUPER_ADMIN_PASSWORD=testpassword123
```

Optional (for real email sending):
```
RESEND_API_KEY=re_...
```

### Development

```bash
# Install dependencies
npm install

# Run dev server
npm run dev

# Run E2E tests (after installing browsers)
npx playwright install
npx playwright test

# Run typecheck
npx tsc --noEmit

# Run lint
npm run lint
```

### Database Migration

The migration `20261129_add_profiles_rls_and_signup_trigger.sql` should be applied to your Supabase project:

```bash
supabase migration up 20261129_add_profiles_rls_and_signup_trigger
```

or via the Supabase CLI/dashboard.

### License

Proprietary — ianohmbaemutharimi-max
