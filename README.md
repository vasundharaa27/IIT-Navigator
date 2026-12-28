# IIT Kharagpur Campus Navigator

## Run
Open this folder in VS Code, install Live Server, right-click index.html, choose "Open with Live Server". Internet is required.

## Deploy
Push the folder to a GitHub repository, then Settings > Pages > Deploy from a branch > main / root.
GPS needs HTTPS (GitHub Pages) or localhost, so test walking on the deployed link from your phone.

## Set up the blueprint
1. Save your image as assets/campus-blueprint.webp.
2. Choose each destination, use "Place the destination", click it on the image.
3. "Draw walkways": click along real paths. Click an existing point to join; "New walkway" starts a separate line.
   Add a point near each building entrance, because routes start at the nearest point.
4. "Set scale": click two points whose real distance you have measured.
5. "Export setup" and save the file as data/blueprint-data.json. Your browser's saved copy takes priority over this file.

## Implemented
Live GPS tracking, walking routes, remaining distance and time (assumes 78 m/min), rerouting, arrival notice,
search, categories, recent places, dark mode, blueprint markers and walkway routing.

## Needs verification
- Live map pins are name matches from OpenStreetMap; check them. Unmatched places can be pinned by clicking (saved in that browser only).
- Routes depend on OpenStreetMap path data and a public demo routing server, not suitable for heavy traffic.
- Blueprint walkways, markers and scale are yours to enter. No live GPS on the blueprint (needs georeferencing).

## Not included yet
Popular destinations, campus overview panel, custom icons, turn-by-turn voice.
