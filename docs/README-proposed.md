# Proposed Changes to README.md

**Date:** 2026-12-12  
**Auditor:** AI Assistant (Cline)  

---

## Current README Summary

The README describes an invite-only member management system with two roles (super_admin, admin). It documents:
- Member Management (list, update, delete, create)
- Invitation System (create, email, accept)
- Access Control (super_admin, admin)
- Database Security (RLS on profiles, trigger on_auth_user_created)
- E2E Testing (Playwright)

## Proposed Changes

### 1. Add Content Manager role to architecture

Current: "Two-Role Model: Only super_admin and admin roles exist" (lines 9-10)  
Proposed: Add content_manager as a third role. Code already supports it (ALL_ROLES in src/lib/auth/server.ts lines 23-26, withContentManagerAuth).

### 2. Remove or implement DELETE /api/admin/profiles/[id]

Current: Documents "Delete member — DELETE /api/admin/profiles/[id] — Soft-delete, super_admin only" (line 18)  
Reality: No DELETE handler exists in src/app/api/admin/profiles/route.ts  
Proposed: Either implement the DELETE handler or remove this claim from README.

### 3. Add Content Management features to feature list

Current: Does not mention Website CMS, Gallery, Services, Bookings, Media Library, etc.  
Proposed: Add a comprehensive feature list covering all 20 feature directories.

### 4. Update role descriptions

Current: super_admin can do everything, admin can view/toggle/update name  
Proposed: Add content_manager — can manage CMS content (gallery, testimonials, pages, promotions, sections) but cannot change roles or manage members.

### 5. Add API route documentation

Current: Only documents /api/admin/profiles and /api/admin/team-invitations  
Proposed: Document the generic /api/admin/[resource] pattern and all dedicated routes.

### 6. Add security notes

Current: Mentions RLS on profiles, invite-only signup  
Proposed: Add note about service role key being server-only, Content Manager security bypass issue (ISSUE-001), and the need for server-side role checks.

### 7. Clarify test status

Current: Claims E2E tests cover login, invite creation, invite acceptance, member management  
Proposed: Add that write operations (create, edit, delete) are UNVERIFIED against production database per STATUS LEVELS rules.

---

## Example: Revised Features Section

### Features Implemented

#### 1. Authentication
- Invite-only signup (enable_signup = false)
- Login / session management
- Role-based access: super_admin, admin, content_manager

#### 2. Member Management (super_admin)
- List all members with roles and status
- Create profile with role assignment
- Update member active status and full name

#### 3. Invitation System
- Create invitation with token
- Email with accept link
- Token-gated accept page

#### 4. Content Management (content_manager + admin)
- Website CMS: hero slides, business settings, opening hours, pages
- Gallery management
- Testimonials management
- Promotions management
- Sections management

#### 5. Business Operations
- Bookings: list, confirm, cancel, complete
- Services: list, create, update
- Customers: list
- Media Library: list, upload

#### 6. Administration
- Roles management
- Team invitations
- Activity logs
- Notifications
