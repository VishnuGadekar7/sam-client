# Samiksha Client

The React web client for Samiksha. Sprint 2 adds profiles, wish management,
link previews, and public profile/wish pages to the Sprint 1 account flow.

## Prerequisites

- Node.js 22
- npm
- The Samiksha FastAPI server running at `http://localhost:8000`

## Setup

```sh
npm ci
cp .env.example .env
npm run dev
```

The default `VITE_API_URL` is `http://localhost:8000`. The server must allow
the Vite origin `http://localhost:5173`. Requests include credentials so the
server-managed HTTP-only session cookie works.

## Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/signup`, `/login` | Signed out | Account access |
| `/app` | Signed in | My wishes list |
| `/app/wishes/new` | Signed in | Create a draft |
| `/app/wishes/:id` | Signed in | Wish detail and actions |
| `/app/wishes/:id/edit` | Signed in | Edit a wish |
| `/app/profile` | Signed in | Profile and password settings |
| `/w/:id` | Public | Public wish |
| `/u/:handle` | Public | Public profile and wishes |

## Project layout

```text
src/
  api/
    auth.ts
    client.ts
    profile.ts
    public.ts
    wishes.ts
  auth/
    ProtectedRoute.tsx
    useAuth.ts
  components/
    AppShell.tsx
    StatusBadge.tsx
    WishCard.tsx
    WishForm.tsx
    WishImage.tsx
  pages/
    Dashboard.tsx
    Login.tsx
    Profile.tsx
    PublicProfile.tsx
    PublicWish.tsx
    SignUp.tsx
    WishCreate.tsx
    WishDetail.tsx
    WishEdit.tsx
  utils/
    money.ts
    wishes.ts
```

## Sprint 2 behavior

- Profile changes use `PATCH /api/profile`; password changes use
  `POST /api/profile/password` and invalidate other sessions while preserving
  the current session.
- Wish CRUD and state changes use `/api/wishes`, including publish, take-down,
  and delete actions.
- The list supports `status`, `category`, and cursor pagination.
- Prices are entered as decimals and converted to integer minor units before
  sending them to the API.
- INR uses paise and USD uses cents.
- Drafts require title and price; publishing requires category, priority, and
  visibility.
- Link previews fill only fields the user has not edited. Failed previews never
  block manual entry.
- Preview messages are:
  - `We filled in what we found. Please check the price.`
  - `We found some details. Please fill in the rest.`
  - `We could not read this link. You can still enter the details yourself.`
- `FRIENDS` visibility explains that friend lists are not available yet.
- Public pages work without authentication and show only open public wishes.
- External shop links use `noopener noreferrer nofollow`.
- Images use `referrerPolicy="no-referrer"` and a neutral fallback.
- Public profile and wish requests use `/api/users/:handle` and
  `/api/users/:handle/wishes`; public wish lookup uses the same wish endpoint,
  with server-side visibility enforcement.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite |
| `npm run lint` | Run Oxlint |
| `npm run test` | Run Vitest once |
| `npm run build` | Type-check and build |
| `npm run preview` | Preview the production build |

## Manual test script

1. Sign up or log in and open `/app`.
2. Create a wish with a title, price, category, and visibility.
3. Fetch a product link; test successful, partial, and unavailable previews.
4. Save a draft, open it, publish it, and copy its public link.
5. Open the public link in a private browser window and confirm it works signed
   out.
6. Take down the wish and confirm the public link returns a not-found state.
7. Edit the profile handle, bio, currency, and visibility.
8. Change the password and confirm other sessions are signed out.
9. Confirm draft and taken-down wishes can be deleted, while open wishes cannot.
10. Confirm the status pills display `DRAFT`, `OPEN`, and `TAKEN_DOWN`.
11. Filter by category and status, then load the next cursor page.
12. Open `/u/:handle` signed out and confirm only public open wishes appear.
13. Confirm unsafe shop URLs are not rendered as links and broken images show
    the neutral placeholder.

The app does not store authentication tokens or passwords in browser storage.
The server-managed HTTP-only cookie holds the session.

## Next sprint

- Friend and follower relationships
- Funding and contributions
- Payment processing
- Contribution history
