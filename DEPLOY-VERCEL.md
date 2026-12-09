# Deploy this to Vercel

This folder is the whole app. `package.json` and `vercel.json` are at the top
level, so Vercel needs no Root Directory setting.

## Important: Vercel's website cannot accept a zip

There is no "upload a zip" option in the Vercel dashboard. A project is
deployed either from a connected git repository or from the `vercel` CLI.
The CLI route below needs no git at all.

## Steps

1. **Unzip** this folder somewhere easy, e.g. your Desktop.

2. **Open a terminal in the folder.** In File Explorer, click the address bar,
   type `powershell`, press Enter.

3. **Install dependencies** (a minute or two, lots of scrolling text):

   ```
   npm install
   ```

4. **Sign in to Vercel.** Opens your browser; come back when it says you can
   close the tab:

   ```
   npx vercel login
   ```

5. **Deploy:**

   ```
   npx vercel --prod
   ```

   Answer the prompts:

   | Prompt | Answer |
   |---|---|
   | Set up and deploy? | **Y** |
   | Which scope? | your **Emergence** team |
   | Link to existing project? | **N** — create a new one |
   | Project name? | Enter to accept, or type one |
   | In which directory is your code located? | Enter (`./`) |
   | Want to modify the build settings? | **N** |

   Vercel detects Vite automatically: build `npm run build`, output `dist`.

   It prints a `.vercel.app` URL when it finishes. That is the link.

## Make a new project, not the existing one

Do **not** link this to the existing `integration-control-tower` Vercel
project. That one serves Joshua's original single-file prototype from the
repo's `prototype/` folder, and repointing it would replace the URL that has
already been shared.

## Before sharing the URL — read this

The app ships with **real data**: real OpCo names, real people, real vendors,
in `src/data/seed.ts`. The repo's `build-public.py` sanitises the old
prototype and does nothing for this app.

New Vercel projects default to **Standard Protection**, which limits access to
your team. Check it before sending the link anywhere:

> Project → Settings → Deployment Protection → *Vercel Authentication* should
> read **Standard Protection**.

If it says Disabled, anyone with the link can read the whole portfolio.

`robots.txt` disallows crawlers and `vercel.json` sets `X-Robots-Tag: noindex`,
so the link should not surface in search results either way.

## Configuration

Copy `.env.example` to `.env.local` to change anything. Defaults are fine for
a demo:

| Variable | Default | What it does |
|---|---|---|
| `VITE_DATA_SOURCE` | `local` | Seed data in browser storage. `http` switches to a real API. |
| `VITE_AUTH_MODE` | `mock` | Pick a seeded user to sign in. `google` needs the OAuth flow implementing. |
| `VITE_TODAY` | `2026-09-16` | Freezes "today" so screenshots stay reproducible. Remove for the real clock. |

Changes are stored per browser in `localStorage`. They are not shared between
people, and clearing site data resets to the seed.

## Checking it locally first

```
npm run build
npm run preview
```

Then open the printed URL. `npm run dev` also works on a normal machine.
