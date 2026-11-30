# Smart Blood Bank - Frontend (Angular 16)

Angular front end for the Nuqtat Dam / Smart Blood Bank MEAN project.

## Requirements

- Node.js 18 or newer
- The backend API running on `http://localhost:5000`

## Setup and run

```bash
npm install
npm start
```

Open `http://localhost:4200`.

The API base URL lives in `src/environments/environment.ts`:

```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000'
};
```

If the backend runs on another host or port, change it there. For a production
build, change `src/environments/environment.prod.ts` before running
`npm run build`.

## Demo accounts

Create them with `npm run seed` in the backend folder (password `password123`):

- `admin@nuqatdam.com`
- `donor@nuqatdam.com`
- `requester@nuqatdam.com`

## Build

```bash
npm run build
```

Output goes to `dist/smart-blood-bank-frontend`.

## What changed in this version

1. Toast messages were emitted but never displayed - added a toast container in
   the app shell, so success and error messages now appear.
2. A new donor has no donor profile yet, so `/donor` showed an error - it now
   explains the situation and links to the profile form.
3. Registration now sends donors straight to `/donor/profile` to create their
   profile instead of landing on an empty dashboard.
4. Password reset dialog: the code is shown in the dialog (there is no mail
   server yet), so the copy and the toast no longer say "check your email".

Everything else (layout, styling, routes, guards, services) is unchanged.


## Deploy to Vercel

1. Push this folder to GitHub and import it in Vercel (framework: Angular, `vercel.json` is included).
2. Add the environment variable `API_URL` = your deployed API URL (for example `https://your-api.onrender.com`, no trailing slash).
   `npm run build` writes it into `src/environments/environment.prod.ts` before building.
3. Deploy. Then set `FRONTEND_URL` on the API to your Vercel URL so CORS allows it.

Local production build against another API: `API_URL=https://... npm run build`.
