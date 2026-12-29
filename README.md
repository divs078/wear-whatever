# Wear Whatever

A small demo of a personal style profile. Save outfits you like, get your style in three words, correct it, find matching pieces secondhand, and see how an item compares with what you usually save before you buy it.

Open `index.html` in a browser. There is nothing to install.

- `clothes.js`: the colors, garments and 24 illustrated outfits
- `style.js`: how the style words, suggestions and item comparisons are worked out
- `app.js`, `look.css`: the page

- `ai.js`: the AI stylist

## AI

When the page is published on claude.ai with the `sample` capability (`{"sample": {"images": true}}`), the AI stylist can read screenshots of real saves, correct a style from a note, and judge any item from a picture or description. It uses the viewer's own Claude account, so there is no API key. What they send goes to Claude.

Opened from this folder, the AI parts are hidden and the answers come from the simple rules in `style.js`. Picks are stored only in the browser.
