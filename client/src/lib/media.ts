// Lesson videos live in client/public/videos and are served by the app.
// To host them elsewhere (S3, a CDN), set VITE_MEDIA_BASE_URL at build time,
// e.g. VITE_MEDIA_BASE_URL=https://cdn.example.com/ouinvest/videos
const base = (import.meta.env.VITE_MEDIA_BASE_URL as string | undefined)?.replace(/\/$/, "") ||
  `${import.meta.env.BASE_URL}videos`;

export const videoUrl = (file: string) => `${base}/${file}`;
