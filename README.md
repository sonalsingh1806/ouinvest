# OUIinvest

A web app with two feature sets carried over from the OUIinvest prototype, plus user accounts:

1. **Learning module** (`/learn`): a 10-chapter learning path. Chapter 1, *The Language of Money*, has 11 lessons with videos from STACKS, key takeaways and a quiz. Streaks and lesson progress are saved in the browser.
2. **Simulation** (`/simulation`): practice investing with virtual cash. You choose the starting capital, risk profile, duration and market scenario, then trade stocks, ETFs, bonds and crypto. Prices are synthetic and follow a set path for each scenario. You can control the timeline, get feedback on each trade, work through weekly tasks, and see a history and report.

3. **Accounts** (`/login`, `/signup`): learners sign up with their name, email and password. Each learner's lessons, streaks, chapter progress and simulation are saved to their account, so they can continue on any device. Progress or a simulation someone made in their browser before creating an account is moved into the account the first time they sign in.

Every page except log in and sign up requires an account. `/` goes to `/learn`.

## Stack

React 18 + TypeScript + Vite + Tailwind CSS, with routing by `wouter`. In production a small Express server (`server.js`) serves the built app and handles client-side routes.

```
client/
  index.html
  public/            static files (logo, images, videos/)
  src/
    pages/           Learning, Chapter, WelcomeLesson, Quiz, ChapterComplete, Simulation
    components/      layout, learning, lesson, simulation, ui
    hooks/           use-learning, use-simulation, use-toast
    lib/             learning content + progress, simulation engine, media helper
server.js            production server (Railway entry point)
server/
  app.js             API: sign up, log in, log out, current user, learning progress, simulation
  generated/         simulation engine compiled for the server (made by `npm run build:engine`)
  store.js           storage: Postgres when DATABASE_URL is set, otherwise data/ouinvest-db.json
  progress.js        progress rules shared with the client (one completion per lesson, local dates)
  app.test.js        API tests
run-local.cmd        Windows: double-click to install, build and run locally
```

## Local development

Requires Node 20+.

```bash
npm install
npm run dev:api    # API server at http://localhost:3000 (run in its own terminal)
npm run dev        # Vite dev server at http://localhost:5173, forwards /api to :3000
npm test           # tests: learning progress, simulation engine and the accounts API
npm run check      # TypeScript type-check
npm run build      # production build into dist/
npm start          # serve dist/ at http://localhost:3000
```

On Windows you can also double-click `run-local.cmd`.

Without `DATABASE_URL`, accounts and progress are saved to `data/ouinvest-db.json`, which is fine for local testing. Delete that file to start fresh.

## Deploying to Railway

Railway's default builder (Railpack) detects this as a Node app. It runs `npm ci`, then `npm run build`, then `npm start`. You don't need a config file.

1. In Railway, choose **New Project → Deploy from GitHub repo** and pick this repository.
2. **Add a database.** In the project, click **Create → Database → PostgreSQL**.
3. **Connect it to the app.** Open the app service, go to **Variables → New Variable**, and add `DATABASE_URL` with the value `${{Postgres.DATABASE_URL}}`. Railway suggests this reference when you start typing. The app creates its tables the first time it starts.
4. In the service's **Settings**, set **Deploy → Healthcheck Path** to `/health`. This step is optional.
5. Under **Settings → Networking**, choose **Generate Domain** to get a public URL.

Without step 3 the app still runs, but it saves accounts to a file inside the container. That file is erased on every redeploy, so always connect Postgres in production.

Railway sets `PORT` itself. The app needs Node 20 or later (`engines` in `package.json`).

### Lesson videos

The lesson videos (about 270 MB) are in `client/public/videos` and are served by the app. Video seeking works because the server supports HTTP range requests. To move them to S3 or a CDN later, upload the files and set this build-time variable in Railway:

```
VITE_MEDIA_BASE_URL=https://your-cdn.example.com/ouinvest/videos
```

Once the variable is set, you can remove the videos from the repo.

## Notes

- The simulation uses only virtual money and generated prices. It is not live market data and not financial advice.
- Passwords are hashed with scrypt. Sessions are random tokens in an httpOnly cookie, stored hashed on the server, and last 30 days. Repeated failed logins are rate-limited.
- Simulations are saved to the account shortly after each change and when the tab closes. The server replays every trade with the same engine the browser uses, so a saved simulation can't be edited by hand. Each save carries a revision number: if another tab or device saved something newer, the app shows the newer copy instead of overwriting it.
