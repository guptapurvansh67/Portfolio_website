# Purvansh Gupta: portfolio website

A static website about economics and EconPlay. It's plain HTML, CSS and JavaScript.

## Run it

```bash
npm install     # first time only
npm run dev     # opens http://localhost:5173 and reloads when you save
```

## Change it

| What | Where |
|---|---|
| Email, LinkedIn, GitHub, photo | `site/js/config.js` |
| Text on each page | `site/index.html`, `app.html`, `play.html`, `ideas.html` |
| Colours and layout | `site/css/style.css` (colours are at the top) |
| Mango stall and chart | `site/js/market.js` |
| Games | `site/js/island.js`, `stall.js`, `trade.js`, `bank.js`, `pricewar.js`, `factory.js` |

The header and footer are repeated in all four HTML files, so change them in each one.

## Put it online

Push to GitHub, then import the repository in Vercel (or Netlify). There is nothing to build: `vercel.json` and `netlify.toml` tell each host to serve the `site` folder as it is. Leave Vercel's build settings on their defaults.
