# Wear Whatever

**Find your style in what you already save. Then shop for that, secondhand first.**

**[Try the live demo](https://divs078.github.io/wear-whatever/)** · **[See the pitch deck (PDF)](docs/pitch.pdf)**

[![tests](https://github.com/divs078/wear-whatever/actions/workflows/tests.yml/badge.svg)](https://github.com/divs078/wear-whatever/actions/workflows/tests.yml)

![A style profile shown as a clothing label reading Tailored, Dark, Relaxed, beside the ten outfits it came from](docs/style.webp)

It's easy to save hundreds of outfits without noticing what they have in common. Wear Whatever sums up your taste in three words, shows the outfits behind each one, and lets you correct it. Then it shows how something new compares with what you usually love, before you buy it.

It never tells you what not to wear.

## Why I made this

This one is personal. Figuring out my own style is something I've struggled with, so I built the tool I wanted: one that helps you see what you already like, without telling you what you should wear.

## How it works

| 1. Save outfits you'd wear | 2. See how something new compares |
| --- | --- |
| ![A board of illustrated outfits with three saved](docs/save.webp) | ![A pink floral dress described as something new for you, with reasons](docs/compare.webp) |

In between, you can take out any word that isn't you, and the colors, suggestions and comparisons update to match.

![Each style word with the outfits behind it and a Not me button](docs/correct.webp)

When it sounds right, save your label as an image or copy a link that opens it.

<img src="docs/label.webp" width="360" alt="A style label saved as an image, reading Tailored, Dark, Relaxed, with colors, shapes and fabrics">

## Product decisions

| Decision | What it means in the product |
| --- | --- |
| **No closet photos** | Your style comes from outfits you've saved, not from photographing what you own. |
| **No verdicts** | An early version was called "Is this me?" and could answer "Not really you". Now the furthest answer is "Something new for you". |
| **Show the evidence** | Every word links back to the outfits behind it, so you can disagree with it. |
| **Secondhand first** | Suggestions open searches on eBay, Depop and Vinted. |

## Under the hood

```mermaid
flowchart LR
  A[Illustrated outfits] --> B[Style rules]
  C[Screenshots of real saves] --> D[Claude]
  B --> E[Style profile]
  D --> E
  E -->|Correct it| E
  E --> F[Secondhand searches]
  E --> G[Compare something new]
```

There are two ways to read a style:

- **Rules** ([`style.js`](style.js)) handle the illustrated outfits. A word ranks higher when it's common in your saves and less common across the whole board, so the profile picks up what's distinctive about you. Each of the three words comes from a different group: shape, finish, color or detail.
- **AI** ([`ai.js`](ai.js)) reads screenshots of real boards and judges real items from a picture or description. It's told to talk only about clothes, never about people's bodies or looks. Its replies are checked and escaped before they reach the page.

The AI runs when the page is published on claude.ai, using the viewer's own Claude account, so the code holds no API key. Everywhere else, including the live demo, the page hides those parts and uses the rules.

**Sharing** ([`share.js`](share.js)) needs no server. The link itself holds the label, and the image is drawn in the browser. Anyone can edit a link, so what's in it is checked before it's shown, and opening one never changes your own saves.

The page is plain HTML, CSS and JavaScript, with no framework and no build step. The 22 garments, 4 kinds of shoes and 5 finishes (plain and four patterns) are drawn in code as SVG in [`clothes.js`](clothes.js).

## Run it

Use the [live demo](https://divs078.github.io/wear-whatever/), or download the repo and open `index.html`. There's nothing to install.

To run the tests, with Node 20 or later:

```sh
node --test
```

## What it can't do yet

- The rules only know the 24 illustrated outfits. Real saves need the AI.
- The quality of the AI's style reading hasn't been measured with users yet.
- Secondhand links open a search. They don't check price, size or stock.

## Privacy

Your picks stay in your browser unless you share them. A shared link holds the outfits you picked and any words you took out. If AI read your style, it holds only what's on the label. Screenshots and notes you give the AI stylist are sent to Claude.

This is a concept demo with illustrated outfits. The typeface is [Archivo](fonts/LICENSE.txt).
