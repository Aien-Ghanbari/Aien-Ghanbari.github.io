# Aien Ghanbari Adivi

Personal website: a single static page served by GitHub Pages.

## Layout

- `index.html`, `assets/site.css`, `assets/site.js`: the built site. Don't edit these by hand.
- `assets/img/`: portrait and organisation logos.
- `src/`: the sources the site is built from.
  - `template.html`: page markup and CSS.
  - `core.js`: portrait animation and section reveals.
  - `extras.js`: project card animations, menu animation and the easter egg.
  - `build.py`: turns the sources into the built files.

## Changing the site

1. Edit the files in `src/`.
2. Run `python src/build.py`.
3. Preview with `python -m http.server 8000` and open http://localhost:8000.
4. Commit and push to `main`. GitHub Pages publishes it within a few minutes.
