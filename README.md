# Wiki Weapons

An illustrated reference of firearms, tanks, aircraft, helicopters, artillery and warships. It is a static site with no dependencies: Node 18 or later builds `src/` into `dist/`.

```bash
npm start      # build and preview at http://localhost:8080
npm test       # build, then check records, drawings and links
```

## Add an article

1. Add a record to `src/data/weapons.mjs`. `len` is the real length in metres.
2. Add a drawing under the same `id` in `src/drawings.mjs`: side view, facing right, exactly 1000 units long.
   `node tools/sheet.mjs sheet.html` makes a contact sheet for checking artwork.
3. Optionally import photographs from Wikimedia Commons, with licence and credit recorded:

```bash
node tools/fetch-photos.mjs list tiger-i
```
```bash
node tools/fetch-photos.mjs add tiger-i "File:Example.jpg" "Caption"
```

The article page, catalogue entry, search, comparison and SVG download are all generated.

## Publish

Build with `npm run build` and serve `dist/` from any static host. All links are relative, so it also works in a subfolder.

Fonts: Big Shoulders Stencil and Barlow Semi Condensed, SIL Open Font License (`src/static/fonts/OFL.txt`).
