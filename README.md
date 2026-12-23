# The Park Mall Solo Baru and Little Plaza

Explore two four-floor malls in 3D or on a flat map. The web app opens on **The Park Mall Solo Baru**, an independent concept map for Sukoharjo, Central Java, Indonesia. Use the arrow next to the mall name to switch to **Little Plaza**, a fictional demo.

![The Park Mall Solo Baru concept map on the ground floor](docs/solo-baru.png)

## What the Solo Baru map shows

Browse 49 selected tenant listings and 16 modeled facilities and landmarks. The four floor codes are LG (Lower Ground), GF (Ground Floor), FF (First Floor) and SF (Second Floor).

**Try a route to Cinema XXI.** On GF, search for `bioskop` and select Cinema XXI. Choose **Lihat rute** (Preview route), then **Tanpa tangga** (Step-free) to use a lift in the model. Select **Langkah** (Steps) to see each turn.

**Language and search.** The Solo Baru map opens in Bahasa Indonesia on browsers set to Indonesian and in English otherwise. Use **ID** or **EN** beside search to change languages without losing your selection or route. Search in either language for tenants, categories, floor names or unit codes. Try `pintu masuk`, `parkir`, `toilet lantai dasar` or `sepatu lantai 1`.

**Use mall signage for actual visits.** The schematic has no surveyed scale. The corridors are simplified and the exact shop positions, doors, vertical connections and accessible paths have not been verified on site. The map does not track your position. The app leaves distance estimates off this map.

### Sources and changes

- Chika Shofia Pranata and Dyah Widi Astuti, [Analisis Konfigurasi Ruang terhadap Penyebaran Pengunjung The Park Mall menggunakan Space Syntax](https://proceedings.ums.ac.id/siar/article/view/5679), SIAR VI (2025), [figures 6–9, page 1400](https://proceedings.ums.ac.id/siar/article/download/5679/4968#page=4), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We simplified the arcade, courts and gallery connections into a schematic grid. The basement corresponds to LG. We designed the 3D shapes and decorations for this demo.
- [The Park Mall Solo tenant directory](https://mall.theparksolo.com/tenant-directory.html) provided the selected store names, floor references and unit identifiers. Some entries list only a floor. The directory may change. No endorsement by the mall or its tenants is implied.

## Run the project

Use Node 22.14 or a compatible newer release. Install dependencies with `npm ci` on a new checkout. No account or backend is required.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server manually |
| `npm test` | Check the two directories and all routes in both modes |
| `npm run build` | Write the web build to `dist/` |
| `npm run portable` | Build both self-contained HTML files |
| `npm run test:ui` | Run browser checks against the build using installed Chrome |

After `npm run portable`, double-click **The Park Mall Solo Baru.html** or **Little Plaza.html** in the project folder. Each file includes both maps, icons, renderer and fonts, so it works offline. Build the web version before the browser checks. The checks also open the portable files if present, save screenshots in `.checks/` and close their temporary local server.

## Controls and links

- Drag to pan and pinch or scroll to zoom. Rotate with two fingers, Shift + drag or the arrow keys. Tap the compass to reset. The 2D plan is also the fallback if WebGL 2 is unavailable.
- Select a location and choose **Start here** to change the starting point. Floor changes are confirmed manually. On the Little Plaza map, try Fresh Mart to Boba Bar to compare the escalator and lift paths.
- Use `?mall=solo&lang=id&from=entry&to=cinema-xxi&stepFree=1` to open an Indonesian route or `?mall=plaza` for the original mall. Earlier route links containing only `from` or `to` still open Little Plaza. Solo Baru links preserve the language using `lang=id` or `lang=en`. Share links from a hosted build for access on other devices.

## Edit the maps

- `src/solo.js` contains Solo Baru shop bounds, door sides, level outlines and public aisles. The route builder splits aisles at intersections and joins each doorway to a perpendicular approach.
- `src/mall.js` selects the active map and defines the directory search and Little Plaza layout. `src/routing.js` runs A* and builds the list of turns.
- `src/scene/park.js` and `src/scene/plaza.js` build the two environments. They share the storefronts and instanced geometry helpers.
- `src/language.js` contains the Indonesian labels, directions and search vocabulary. Keep business names and unit codes as listed by the mall.
- `src/MallView.jsx` displays the floor plans, labels and navigation paths. `src/main.jsx` and `src/styles.css` provide the visitor controls.
