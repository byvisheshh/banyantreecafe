# Banyan Tree Café: website

A one-page site for Banyan Tree Café at IF.BE, Ballard Estate, Mumbai. It is plain HTML, CSS and JavaScript, with no build step, framework or tracking.

## Open it
- **Quick look:** double-click `index.html`.
- **Closer to a live site:** run a local server from this folder:
  `python3 -m http.server 8000`, then open http://localhost:8000.
- **Publish:** upload the whole folder to any static host, such as Netlify, Vercel, GitHub Pages, Cloudflare Pages or cPanel.

## Folder map
```
index.html            the page
css/style.css         all styling (design tokens at the top under :root)
js/config.js          ← phone, address, hours, links, contact form settings
js/menu-data.js       ← the menu: categories, dishes, veg/egg/non-veg, prices
js/main.js            animations and interactions
assets/fonts/         bundled fonts (OFL licence included)
assets/img/           your photos go here (see IMAGE_CREDITS.md)
assets/svg/           favicon
tools/download-images.py   saves the online photos into assets/img/
DESIGN_SPEC.md        the design blueprint: layout, type, colour, motion, breakpoints
```

## Everyday edits
| To change… | Edit |
|---|---|
| Opening hours (the "Open now" badge and the hours table update by themselves) | `js/config.js` → `hours` |
| Phone, address, Instagram, District, Swiggy, Maps links | `js/config.js` |
| Dishes, descriptions, diet markers | `js/menu-data.js` |
| **Prices** | `js/menu-data.js` → set `price: 450` on any dish. A dotted leader and ₹ price appear automatically |
| Featured "Plate of the season" | `js/menu-data.js` → `featured` |
| Ratings numbers | `index.html`, in the hero and in the "Rated by our guests" section |
| Colours and fonts | `css/style.css` → `:root` |

## Photos
The photos load from their original web addresses, so the site needs an internet connection to show them. To keep copies inside the site folder, run this once:
```
python3 tools/download-images.py
```
To swap in your own photo, save it in `assets/img/` using the same file name. A local file always wins over the online one. **Read IMAGE_CREDITS.md before going live:** the current photos come from press and listing sites.

## Contact form
By default, **Send message** opens WhatsApp to +91 96190 33000 with the visitor's message filled in. To get messages by email instead:
1. Create a free form on Formspree (or Getform or Basin) and copy its endpoint URL.
2. Paste it into `js/config.js` → `formEndpoint`.

If that number isn't on WhatsApp, either set `formEndpoint` or set `email` (which opens the visitor's mail app).

## Please verify before launch
Some details came from press coverage published between 2022 and 2025 and may have changed:
- Opening hours. Currently set to daily 8 AM – 10 PM; listings disagree.
- Dish names, descriptions and the veg / egg / non-veg markers, especially for pancakes, waffles and desserts. Items marked with no symbol (Caesar's, Apple Pie) need one assigned.
- The Karjat farm and other story facts.

## Accessibility & performance
- Keyboard: menu tabs use arrow keys; the lightbox and mobile menu close with Esc; focus rings are visible.
- `prefers-reduced-motion` turns off the intro, ticker, parallax and reveals.
- All fonts are local. All JavaScript together is about 45 KB before compression. Images below the fold lazy-load.
