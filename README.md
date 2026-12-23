# Demo

A demonstration university application portal built with Angular 21 and Tailwind CSS 4.
Pages read sample data from `public/content/`. Sign-in calls an OpenMage backend.

## Run locally

Needs Node.js 22.12 or later.

```bash
npm ci
npm start
```

Open <http://localhost:4200>. For sign-in, create `.env.local` (git ignores it):

```
OPENMAGE_URL=https://your-openmage-host
OPENMAGE_CONSUMER_KEY=your-consumer-key
OPENMAGE_CONSUMER_SECRET=your-consumer-secret
```

## Deploy on Vercel

`vercel.json` holds the build and routing settings. `api/oauth/login.mjs` adds the consumer
credentials on the server. Set the same three variables in the Vercel project settings.
Until then it accepts the demo accounts listed in that file, which only open sample data.

Never commit credentials or real personal data. Everything under `public/` is served to anyone.
