# Personal website — Yifan Yao

Live site: https://yaoyf1207.github.io/Personal-website/

Plain HTML/CSS/JS, no build step. Open `index.html`, or serve the folder:

```
python3 -m http.server 3000
```

## Layout

```
index.html              markup only
assets/
  css/
    tokens.css          colours + fonts  ← edit this to recolour the whole site
    base.css            reset, background, navigation, section scaffolding
    sections.css        each page section, in the order it appears
    components.css      loader, sparkle, tilt, card CTA, project modal
  js/
    main.js             nav, bookshelf, carousel, reveal, counters, effects
    modals.js           project modals (openModal/closeModal are global —
                        inline onclick= in index.html calls them, so these
                        must stay plain <script>, never type="module")
media/
  profile/              portrait
  projects/<project>/   one folder per project
  life/<interest>/      photography, travel, cooking, exchange, debate, sports
  books/                bookshelf covers
_private/               not in git: CVs, posters, decks, raw originals
```

## Adding something

New project → `media/projects/<name>/`, drop the images in, reference them
from `index.html`. New life photo → the matching `media/life/<interest>/`.
Nothing else needs to move.
