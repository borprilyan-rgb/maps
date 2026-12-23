# Little Plaza

Open **Little Plaza.html** directly in Chrome or Edge. The portable file includes the mall, fonts, icons and renderer. No account, backend, API key or internet access is required.

This is a fictional mall for trying indoor directions. The start is set manually or by a link. The app does not measure a visitor’s physical location. Distances and step-free connections refer to the modeled layout only.

## Try a walk

1. Select **L3** and choose **Sky Café**, or press **/** and search for it.
2. Select **Get directions**. Use **Step-free** to restrict floor changes to the elevator.
3. **Steps** lists walking distances and turns. Confirm a level change to reveal the rest of the path.
4. Try **Fresh Mart** on G to **Boba Bar** on L1 to compare the escalators and elevator.

Drag to pan. Pinch or scroll to zoom. Rotate with two fingers, Shift + drag, or the left and right arrow keys. Use **2D** for a flat plan. The compass resets the view. On devices without WebGL 2 the plan opens automatically.

## Run and edit

This folder is a self-contained React, Vite and Three.js project. Use Node 22.14 or a compatible newer release. Install dependencies with `npm ci` on a new checkout.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server manually |
| `npm test` | Check all routes, including step-free alternatives |
| `npm run build` | Build the web app into dist |
| `npm run portable` | Regenerate Little Plaza.html after edits |
| `npm run test:ui` | Test the existing build in installed Chrome, then close the temporary loopback server |

For the browser tests, build the web version first. If the portable file is present, it is tested too. Screenshots go into .checks.

## Map data

- `src/mall.js` defines the four levels, units, public facilities, IDs and door coordinates in metres. Positive X points east and positive Z points south.
- `src/routing.js` connects the doors to the public aisle network, runs A* and derives instructions. Costs for elevators and escalators influence route selection without inflating the walking distance.
- `src/scene` builds the architecture and props with original geometry. `src/MallView.jsx` uses the same coordinates to draw labels, paths and the flat plan.
- `src/main.jsx` and `src/styles.css` provide the interface. Change unit names, colors, categories and signs in the tenant lists. To change the physical layout, update the scene, flat plan and walking network together and rerun tests.

Use a URL such as `?from=market&to=boba&stepFree=1` for a preplanned route. A link with only `?from=entry` sets a starting checkpoint. When opened from disk, shared links point to the local file. To share between devices, serve the web build and copy the route link from that address.
