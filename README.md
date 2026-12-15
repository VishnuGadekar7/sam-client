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

## Sprint 2 behavior

- Prices are entered as decimals and converted to integer minor units.
- INR uses paise and USD uses cents.
- Drafts require title and price; publishing requires category, priority, and
  visibility.
- Link previews fill only fields the user has not edited. Failed previews never
  block manual entry.
- `FRIENDS` visibility explains that friend lists are not available yet.
- Public pages work without authentication and show only open public wishes.
- External shop links use `noopener noreferrer nofollow`.
- Images use `referrerPolicy="no-referrer"` and a neutral fallback.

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

The app does not store authentication tokens or passwords in browser storage.
The server-managed HTTP-only cookie holds the session.

## Next sprint

- Friend and follower relationships
- Funding and contributions
- Payment processing
- Contribution history
