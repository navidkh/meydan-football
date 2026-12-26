# Meydan (میدان)

A 3D football game for one person, self-hosted on CasaOS. Runs in the browser on phone, tablet and computer, in English and Persian.

- Control **the whole team** or **one player**
- Nine leagues: Persian Gulf Pro League, Azadegan, Saudi Arabia, Qatar, UAE, Japan, South Korea, Uzbekistan, Australia
- Hazfi Cup and other knock-out cups, AFC Champions League Elite, a 24-nation Asian Cup
- Offside, fouls, cards, penalties, shoot-outs, substitutions, replays
- Touch, keyboard and Bluetooth controllers

Clubs are for 2026-27 (2026 in Korea and Uzbekistan). Real names: Iran's national team and most Persian Gulf Pro League squads.
Squads come from Wikipedia, FourFourTwo and Touchline Boss, December 2026. Sepahan and Tractor are listed there as 2025-26.
All other squads are invented, and all ratings are estimates. Change any name in the game under Squads.

Unofficial fan project, not linked to any club, league or player.

## Install on CasaOS

1. Open **App Store**, choose **Custom Install**, then **Import**, and paste [`casaos/docker-compose.yml`](casaos/docker-compose.yml).
2. Set `PASSWORD` if the game can be reached from the internet. Install, then open port 8099.
3. On the phone, open the address and choose **Add to Home Screen**.

Progress is saved in `/DATA/AppData/meydan-football` and shared between your devices. Keep that folder when you update.
Offline play needs HTTPS, for example behind Cloudflare.

## Update

1. Raise the number in [`VERSION`](VERSION) and in `casaos/docker-compose.yml`, for example to `1.0.1`, and commit to `main`.
2. Wait for the **Image** workflow to turn green. It tests the game and publishes `ghcr.io/navidkh/meydan-football:1.0.1`.
3. In CasaOS, open the app's settings, change **Tag** to `1.0.1` and save.

To go back, set **Tag** to an older number. The game shows its version under Settings.

## Code

- `web/js/sim.js`: match engine and AI
- `web/js/render.js`: 3D players, stadium, cameras
- `web/js/data.js`, `squads-ir.js`: leagues, clubs, squads
- `web/js/comp.js`: leagues and cups
- `web/js/main.js`, `input.js`, `audio.js`: screens, controls, sound
- `server.js`: web server, password, save file
- `test/`: plays full matches and competitions

Run locally with `DATA_DIR=./data node server.js` and open port 8080. Three.js (MIT) and Vazirmatn (OFL) are included.
