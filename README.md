# The Corner, Montclair, NJ

Marketing site for The Corner, a café at 115 Grove Street on the corner of Grove and Walnut in
Montclair, New Jersey.

Static HTML, CSS and vanilla JavaScript. No build step, no dependencies, no framework. Open
`index.html` in a browser and it works.

## Running it locally

```bash
npm start
```

That runs `python3 -m http.server 8790` in the project root. Any static server will do. The site
uses relative paths throughout. A server is only needed so that the Google Maps embeds and the
JSON-LD validate against a real origin; the pages themselves render fine from the filesystem.

## Pages

| File | Purpose | Structured data |
|---|---|---|
| `index.html` | Home: the vibe, the signatures, the room, press, visit | `CafeOrCoffeeShop` with `aggregateRating` and hours |
| `menu.html` | Full menu across 10 sections | `Menu` / `MenuSection` / `MenuItem` |
| `about.html` | The story, Jeff Munoz, the build, the sourcing | `BreadcrumbList` |
| `reviews.html` | Ratings, themes, verbatim quotes, and the criticism | `Restaurant` with `aggregateRating`, `BreadcrumbList` |
| `location.html` | Address, hours, transit, neighborhood, FAQ | `FAQPage`, `BreadcrumbList` |
| `parking.html` | Meter rates, free windows, ParkMobile zones, lots | `FAQPage`, `BreadcrumbList` |

`sitemap.xml` and `robots.txt` cover all six.

## Structure

```
assets/
  css/style.css    design tokens + every component, one file
  js/main.js       progressive enhancement only
  img/             photography, optimized JPEG + favicon.svg
```

### The design system

Everything is driven by custom properties in `:root` at the top of `style.css`. The palette is
taken from the café itself:

- **Navy** (`--blue-900` `#0F4272`): the awning, the blade sign, the counter base. The dominant
  brand color.
- **Yellow** (`--yellow-500` `#F7BE18`): the accent. Buttons, the marquee rules, stat figures.
- **Pink** (`--pink-500` `#F2679C`): reserved for the "good vibes only" neon and things that
  reference it. Used sparingly on purpose.
- **Cream / paper**: the page ground, so the room reads bright rather than white.

Type is Bricolage Grotesque for display, Inter for body, and Sacramento for the one piece of script
that renders the neon sign in CSS (`.neon-band` / `.neon-sign`).

### JavaScript

`main.js` is optional. Every feature degrades to a working page if it never loads:

- Mobile nav toggle and sticky header shadow
- Scroll reveals via `IntersectionObserver` (the `.reveal` class; a `<noscript>` block in each page
  un-hides them)
- Animated rating bars (`.bar-fill[data-value]`): note the observer watches `.bar-row`, not the
  fill, because a zero-width fill has zero area and never crosses a non-zero threshold
- Today's row highlighted in any `.hours-list` via `data-days`
- Open/closed-now indicator, driven by the `HOURS` table at the top of the file
- Scroll-spy on the menu category nav

If the hours change, `HOURS` in `main.js` is the single place to edit the logic, but the visible
times are written into the markup of each page and the JSON-LD, so both need updating.

## Content notes

- **Prices are deliberately absent from the menu.** It changes seasonally and publishing stale
  prices is worse than publishing none; there is a note to that effect on `menu.html` pointing
  people at the board or the phone. Note that the 230 cookie was *originally* $2.30 to match its
  name but is no longer. The February 2025 menu has it at $3.50. `about.html` tells that story in
  the past tense on purpose. If you ever do add prices, the official menu PDF is the only source to
  trust; third-party delivery listings run 30–40% above house prices.
- **Review quotes are verbatim**, including original typos, trimmed only for length, and attributed
  to the platform they were published on. The criticism section on `reviews.html` is real 2–4 star
  feedback, not softened.
- **Press quotes** come from Montclair Local, The Montclair Dispatch and Montclair Girl and are
  credited inline.
- **Parking figures** reflect the Township of Montclair's July 2026 rate changes. These change; the
  page tells readers to trust the sign on the pole over the page.

## Before going live

1. Replace `https://www.thecornermontclair.com/` in the canonical tags, Open Graph tags, `sitemap.xml`
   and `robots.txt` if the domain differs.
2. Confirm the `aggregateRating` values against the live Google and Yelp listings. They were
   accurate in July 2026 and they drift.
3. Add a real Open Graph image at 1200×630 if you want tighter control over link previews; right now
   they point at existing photography.
