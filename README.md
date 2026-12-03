# OUIinvest

A web app with two feature sets, carried over from the OUIinvest prototype:

1. **Learning module** (`/learn`): a 10-chapter learning path. Chapter 1, *The Language of Money*, has 11 lessons with videos from STACKS, key takeaways and a quiz. Streaks and lesson progress are saved in the browser.
2. **Simulation** (`/simulation`): practice investing with virtual cash. You choose the starting capital, risk profile, duration and market scenario, then trade stocks, ETFs, bonds and crypto. Prices are synthetic and follow a set path for each scenario. You can control the timeline, get feedback on each trade, work through weekly tasks, and see a history and report.

`/` goes to `/learn`.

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
run-local.cmd        Windows: double-click to install, build and run locally
```

## Local development

Requires Node 20+.

```bash
npm install
npm run dev        # Vite dev server at http://localhost:5173
npm test           # unit tests for the learning progress and simulation engine
npm run check      # TypeScript type-check
npm run build      # production build into dist/
npm start          # serve dist/ at http://localhost:3000
```

## Deploying to Railway

Railway's default builder (Railpack) detects this as a Node app. It runs `npm ci`, then `npm run build`, then `npm start`. You don't need a config file.

1. In Railway, choose **New Project → Deploy from GitHub repo** and pick this repository.
2. In the service's **Settings**, find **Deploy → Healthcheck Path** and set it to `/health`. This step is optional but recommended.
3. Under **Settings → Networking**, choose **Generate Domain** to get a public URL.

You don't need to set any environment variables. Railway sets `PORT` itself, and the app uses Node 20 or later (`engines` in `package.json`).

### Lesson videos

The lesson videos (about 270 MB) are in `client/public/videos` and are served by the app. Video seeking works because the server supports HTTP range requests. To move them to S3 or a CDN later, upload the files and set this build-time variable in Railway:

```
VITE_MEDIA_BASE_URL=https://your-cdn.example.com/ouinvest/videos
```

Once the variable is set, you can remove the videos from the repo.

## Notes

- The simulation uses only virtual money and generated prices. It is not live market data and not financial advice.
- Progress is stored in `localStorage`. There is no backend database or user accounts yet.
