# Nuhash Creates

A hand-built portfolio site for the artist Nuhash Creates: vintage sage, olive and parchment colours, a particle cursor trail, draggable prints, magnetic buttons and a full-screen gallery viewer.

It is plain HTML, CSS and JavaScript. There is no build step, no framework and nothing to install.

## What's in the folder

```
index.html               the page
css/style.css            all styling (colours and fonts are at the top)
js/site-config.js        email address and social links  <- edit this
js/gallery-data.js       the list of artworks            <- edit this
js/main.js               all interactions
assets/gallery/          artwork images
assets/about/portrait.svg  the arched picture in the About section
assets/decor/            decorative SVGs (leaf, seed, sprig, sunburst)
assets/favicon.svg       browser tab icon
.nojekyll                tells GitHub Pages to serve the files as they are
```

## Preview it on your computer

Open `index.html` in a browser. Everything works from a file.

For the most accurate preview, serve the folder instead:

```
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Add a new artwork

1. Copy the image into `assets/gallery/`. JPG, PNG, WebP and SVG all work. About 1600 px on the long edge is plenty. Keep files under 500 KB where you can.
2. Open `js/gallery-data.js` and copy one block. Paste it at the top of the list:

```js
{
  id: "garden-gate",                        // unique, lowercase, no spaces
  title: "Garden Gate",                     // shown on the card and in the viewer
  category: "Illustration",                 // any word; filter buttons appear automatically
  date: "2027-01",                          // YYYY-MM, newest is listed first
  medium: "Gouache on paper",               // short line in the viewer
  description: "A gate left open at dusk.", // one or two sentences
  alt: "A wooden gate in a green hedge, open, with warm light behind it.",
  src: "assets/gallery/garden-gate.jpg",
  width: 1200, height: 1600                 // the image's pixel size
}
```

3. Save and refresh. The card, the filter button, the lightbox and the "3 of 10" counter all update on their own.

Use a new `category` word and a new filter button appears. Remove the last artwork in a category and its button disappears.

To remove an artwork, delete its block (and the image file if you like).

**Why `width` and `height`?** They let the browser reserve the right space before the image loads, so the gallery doesn't jump while it fills in. Only the ratio matters.

## Change the email and social links

Open `js/site-config.js`:

```js
email: "hello@nuhashcreates.example",
socials: [
  { label: "Instagram", url: "https://www.instagram.com/yourname" },
  ...
]
```

Set a social `url` to `""` to hide it. Add as many as you want. If you also want the email to be correct with JavaScript turned off, change the `mailto:` address in `index.html` (search for `emailLink`).

## Replace the placeholder content

The artwork, text and email in this download are placeholders written to show the design.

- **Artwork:** the nine sample pieces in `assets/gallery/` are original SVG illustrations made for this site. Swap them for the real work as above.
- **About portrait:** replace `assets/about/portrait.svg` with a photo or artwork. Keep the filename or edit the `<img>` in the About section of `index.html`. The arch-shaped frame is part of the SVG, so a photo will look best with `border-radius: 999px 999px 0 0` added to `.portrait` in the CSS.
- **Words:** headline, About text, the five services and the contact copy are all in `index.html`.
- **Hero prints:** the three draggable prints at the top use gallery images. Change the `src` of the `.print` figures in `index.html`.

## Change the colours or fonts

Everything is driven by variables at the top of `css/style.css`:

```css
--sage  --olive  --olive-deep  --parchment  --beige  --gold  --brown  --cream
--serif  --sans
```

Fonts are Fraunces (headings) and DM Sans (body), loaded from Google Fonts. If the visitor is offline, the site falls back to Georgia and a system sans-serif and still looks right. To host fonts yourself, download them, add `@font-face` rules to `style.css` and remove the Google Fonts `<link>` tags from `index.html`.

## Publish on GitHub Pages

1. Create a new repository on GitHub (for example `nuhash-creates`).
2. Upload the *contents* of this folder so that `index.html` sits at the top level of the repository. With git:

```
git init
git add .
git commit -m "Nuhash Creates portfolio"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/nuhash-creates.git
git push -u origin main
```

3. On GitHub open **Settings, Pages**. Under **Build and deployment** choose **Deploy from a branch**, pick `main` and `/ (root)`, then save.
4. After a minute the site is live at `https://YOUR-USERNAME.github.io/nuhash-creates/`.

All paths in the site are relative, so it works at a repository subpath without changes. For a custom domain, add it in the same Pages screen.

When you add artwork later, commit the new image and the edited `gallery-data.js`. GitHub Pages republishes automatically.

## How the interactions work

| Feature | Where | Notes |
| --- | --- | --- |
| Particle trail, ring cursor, colour field | `main.js`, pointer loop | Mouse only. Off on touch screens and with reduced motion. |
| Draggable prints and objects | `main.js`, `Drag` class | Spring follow, lean into movement, glide and bounce at the edges. Arrow keys nudge a focused item. |
| Magnetic buttons, nav, cards, labels | any element with `data-magnetic` | `data-mag="0.3"` sets the strength. |
| 3D card tilt, zoom, colour overlay | gallery cards | Tilt is mouse only. |
| Lightbox | `#lightbox` | Arrow keys, Esc, swipe on touch, click or tap to zoom. Focus returns to the card you opened. |
| Text reveals, parallax, progress bar | `data-split`, `data-reveal`, `data-parallax` | Built with IntersectionObserver and requestAnimationFrame. |

Add `data-magnetic` to any button or link to make it magnetic. Add `data-reveal` to any element to fade it in on scroll.

## Accessibility

- Honours `prefers-reduced-motion`: reveals, parallax, trail, magnetic movement and spinning decoration are switched off and all content is shown at once. Dragging still works, without the springs.
- With JavaScript disabled the page is fully readable (the gallery needs JavaScript to build its cards).
- Keyboard: visible focus rings, a skip link, a focus-trapped lightbox, and arrow-key movement for the draggable prints.
- Colour pairs were chosen for readable contrast. Pure white is never used.

## Browser support

Current Chrome, Edge, Firefox and Safari. The site uses the CSS `translate` and `rotate` properties, `aspect-ratio` and `backdrop-filter`, all available since about 2022.
