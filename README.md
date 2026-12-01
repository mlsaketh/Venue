# Venue Walk-through

A Street-View style walk through our wedding venue, showing the decor spot by spot.

- **Drag** to look around, **scroll / pinch** to zoom
- **Click the white arrows on the ground** to walk to the next spot (or use ↑ / ↓ keys)
- **Mini-map** (bottom left) shows where you are and which way you're facing; click any number to jump there
- **Show venue today** switches to the empty venue photo from the same angle
- **All spots** (bottom right) opens a strip of every view

It's a plain static site (HTML, CSS, JavaScript and images) with no build step.

## Put it on GitHub Pages

1. Create a new repository on GitHub (for example `venue-walk`). It can be public or private, but free GitHub accounts can only use Pages on **public** repositories.
2. Upload everything in this folder to the repository root:
   - On github.com: **Add file → Upload files**, drag in all the files and folders (`index.html`, `css/`, `js/`, `images/`, `.nojekyll`, `README.md`), then **Commit changes**.
   - Or from a terminal:
     ```bash
     cd venue-walk
     git init
     git add .
     git commit -m "Venue walk-through"
     git branch -M main
     git remote add origin https://github.com/<your-username>/venue-walk.git
     git push -u origin main
     ```
3. In the repository, go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**, choose **main** and **/ (root)**, and click **Save**.
5. After a minute or two the site is live at `https://<your-username>.github.io/venue-walk/`.

Links can open a specific spot, for example `.../venue-walk/#mandap` or `#tea`.

## Adding or changing a spot

Everything about the spots is in **`js/stops.js`**:

1. Add the decorated image as `images/<id>.jpg` and a small copy (about 360 px wide) as `images/thumb-<id>.jpg`.
2. If you have the empty-venue photo from the same angle, add it as `images/before-<id>.jpg`; otherwise write `before: null` for that stop.
3. Add an entry to `stops` with its `title`, `desc`, map position (`x`, `y` from 0 to 100), `heading`, and `links` (the ground arrows: `to` = the stop it goes to, `angle` = 0 forward, -90 left, 90 right, 180 behind).
4. Add a link back from at least one existing stop so people can walk to it.
5. Commit and push. GitHub Pages updates automatically.

## Running it locally

Open `index.html` directly in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

then visit `http://localhost:8000`.

*Decor images are AI visualisations; the final setup may differ.*
