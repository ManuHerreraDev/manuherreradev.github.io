# Manu Herrera — Portfolio (self-hosted static clone)

Static, framework-free clone of <https://manuelherreraconta.wixsite.com/misitio>.
The Wix runtime, the "made with Wix" banner and all third‑party tracking were
removed. Every style, image and font is served locally.

## Structure

```
.
├── index.html          # Home
├── portfolio.html      # Projects (with YouTube trailers + gallery lightbox)
├── resume.html         # Work experience / education
├── contact.html        # Contact information
└── assets/
    ├── media/          # Images (photos, screenshots, thumbnails)
    ├── fonts/          # Self-hosted webfonts
    ├── favicon.png
    ├── site.css        # Small stylesheet for the gallery lightbox
    └── site.js         # Gallery lightbox (replaces the Wix media viewer)
```

Pages are plain HTML + inline CSS (the styles were captured from the original
site), so there is **no build step** and no JavaScript framework.

## Preview locally

Any static file server works:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

or

```bash
npx serve .
```

> Opening `index.html` directly with `file://` also works, but a local server is
> recommended so relative asset paths behave exactly like in production.

## Deploy

### GitHub Pages

1. Push this folder to a repository.
2. Settings → Pages → *Deploy from a branch* → branch `main`, folder `/ (root)`.

### Netlify / Vercel / Cloudflare Pages

Drag & drop the folder, or point the project at this directory. No build
command, no output directory configuration needed.

### Nginx

```nginx
server {
    listen 80;
    server_name example.com;
    root /var/www/manu-portfolio;
    index index.html;

    location / {
        try_files $uri $uri.html $uri/ =404;
    }

    location ~* \.(?:css|js|png|jpe?g|webp|avif|gif|svg|woff2?|ico)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

### Caddy

```
example.com {
    root * /var/www/manu-portfolio
    file_server
}
```

## Notes on the conversion

- Navigation links were rewritten to the local `*.html` files.
- All fonts (`Montserrat`, `Spinnaker`, `Open Sans`, `Avenir LT`, `DIN Next`,
  `Wix Madefor`) are downloaded into `assets/fonts`.
- The Wix gallery carousel is kept as a static grid/track; clicking a thumbnail
  opens a lightweight local lightbox (`assets/site.js`) with keyboard
  navigation (← →, Esc).
- Project trailers use standard YouTube embeds (`youtube-nocookie.com`), so an
  internet connection is still required for video playback.
- "Click here to download resume" points to the original Google Drive file.
  Replace it in `resume.html` if you prefer to host the PDF locally.
- Contact is a plain `mailto:` link — no Wix Forms backend.

## Rebuilding from the original site

`tools/build.mjs` is the script used to capture the site (Playwright + a local
Chrome installation):

```bash
npm i playwright-core
node tools/build.mjs   # writes into ./out/
```

It renders each page, strips scripts / the Wix banner / tracking, downloads
every referenced image and font, rewrites URLs to local paths and applies the
layout fixes required after removing the freemium banner. Adjust the `PAGES`
array if the site gains new sections.
