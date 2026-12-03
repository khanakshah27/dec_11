# Happy Birthday 🎂

A little birthday website: photo album, a recipe for the best mom, "Mom, Wrapped" stats,
"Open when…" letters, a timeline, and a cake whose candles you blow out for a surprise.

## Make it yours

Everything is in **`content.js`**: names, captions, letters, stats and the final message.
Add photos to **`photos/`** as `01.jpg`, `02.jpg`, … (names must match the list in `content.js`).
Missing photos show a pretty placeholder.

## Run locally

Open `index.html` in a browser, or:

```bash
python3 -m http.server 8000
```

## Put it online (free)

* **GitHub Pages:** repo → Settings → Pages → Deploy from branch → `main` / root.
* **Vercel:** import the repo, framework "Other", no build command (`vercel.json` is included).
* **Render:** New → Blueprint → select this repo (`render.yaml` creates a free static site).
