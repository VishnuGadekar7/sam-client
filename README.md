# Samiksha Client

The React web client for Samiksha, a social gifting platform where wishers post
wishes and friends pay for them. Sprint 1 covers account creation, login,
session persistence, a protected dashboard, and logout.

## Prerequisites

- Node.js 22
- npm
- The [samiksha-server](../samiksha-server) FastAPI app running at
  `http://localhost:8000`

## Setup

1. Install dependencies:

   ```sh
   npm ci
   ```

2. Create the local environment file:

   ```sh
   cp .env.example .env
   ```

   `.env` is ignored by Git. The default API URL is
   `http://localhost:8000`; change `VITE_API_URL` only if your server uses a
   different address.

3. Start the FastAPI server first. It must allow the Vite origin
   `http://localhost:5173`.

4. Start the client:

   ```sh
   npm run dev
   ```

5. Open `http://localhost:5173`.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run lint` | Run Oxlint |
| `npm run test` | Run the Vitest suite once |
| `npm run build` | Type-check and create the production build |
| `npm run preview` | Preview the production build locally |

## Project layout

```text
src/
  api/
    auth.ts          # Auth endpoint functions
    client.ts        # Credentialed fetch helper and ApiError
  auth/
    ProtectedRoute.tsx
    useAuth.ts       # Current-user query and cache updates
  pages/
    Dashboard.tsx
    Login.tsx
    SignUp.tsx
  test/
    setup.ts
  App.tsx            # Declarative routes
  index.css          # Shared responsive styles
  main.tsx           # React Query and router providers
.env.example
vitest.config.ts
.github/workflows/ci.yml
```

## Manual test script

Start the server and client before testing.

1. Open `/signup`, create an account with a unique email and an eight-character
   password, and confirm that the dashboard displays your name and email.
2. Refresh `/app` and confirm that you remain signed in.
3. Click **Log out** and confirm that `/login` opens.
4. Log in with the same email and password and confirm that `/app` opens.
5. Log out, then try logging in with the wrong password and confirm that
   `Invalid email or password` appears.
6. Log out and try signing up with the existing email; confirm that the
   duplicate-email message appears.
7. Log out, open `/app`, and confirm that the app redirects to `/login`.
8. In browser developer tools, inspect the session cookie and confirm that it
   has the **HttpOnly** attribute.

The app does not store authentication tokens, passwords, or user data in
`localStorage` or `sessionStorage`; the server-managed HTTP-only cookie holds the
session.

## Next sprint

- Create and list wishes
- Add friend/granter relationships
- Add gift payments
- Add profile management
