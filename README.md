# Meydan (میدان)

A 3D football game for one person, self-hosted on CasaOS. Runs in the browser on phone, tablet and computer, in English and Persian.

- Control **the whole team** or **one player**, always in landscape
- **Careers:** manager (transfers, training, academy, board targets, promotion) or player (create yourself, skill points, transfers, national team)
- **My Club:** your own name and kit, eight divisions, transfers, training and facilities
- **Gauntlet**, a **daily scenario**, custom tournaments and achievements
- Spoken commentary, line-up editor, five game plans, 11 PlayStyles, player comparison, extra time
- **22 leagues** in Iran, Asia, Europe and the Americas
- **Tournaments:** World Cup with the real 2026 groups, both Champions Leagues, Asian Cup, league seasons, knock-out cups
- **Challenges:** free kicks, penalty shoot-out, golden goal, training
- Directional skill moves, jockeying, shoulder duels, one-twos, offside, cards, finesse shots, chips, substitutions, replays, day, sunset, night and rain
- Touch, keyboard and Bluetooth controllers

## Data

Clubs are for 2026-27, or 2026 in calendar-year leagues. Real names: all 48 World Cup squads, players from those squads at their clubs as of June 2026, and most Persian Gulf Pro League squads (Sepahan and Tractor lists are 2025-26). Players marked `*` and squads without real names are invented. All ratings, values and club colours are estimates, and so are ages outside the World Cup squads. Change any name in the game under Squads.

Sources: [openfootball](https://github.com/openfootball) (CC0), Wikipedia, FourFourTwo, Touchline Boss, December 2026.

Unofficial fan project, not linked to any club, league or player.

## Install or update on CasaOS over SSH

```bash
curl -fsSL https://raw.githubusercontent.com/navidkh/meydan-football/main/casaos/docker-compose.yml -o ~/meydan.yml
sudo casaos-cli app-management install -f ~/meydan.yml                 # first time
sudo casaos-cli app-management apply meydan-football -f ~/meydan.yml   # update
```

## Install in the CasaOS dashboard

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
- `web/js/world.js`: generated leagues and World Cup squads
- `web/js/comp.js`: leagues and cups
- `web/js/career.js`, `career-ui.js`: careers
- `web/js/club.js`, `modes-ui.js`: My Club, Gauntlet, daily scenario, custom tournament, line-ups
- `web/js/comm.js`: commentary
- `web/js/main.js`, `input.js`, `audio.js`: screens, controls, sound
- `server.js`: web server, password, save file
- `test/`: plays full matches and competitions

Run locally with `DATA_DIR=./data node server.js` and open port 8080. Three.js (MIT) and Vazirmatn (OFL) are included.
