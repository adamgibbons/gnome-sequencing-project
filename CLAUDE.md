# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

A single-page browser game built around a roulette-style matching mechanic. Three rows (hats, beards, bellies) slide sideways. The player stops them one at a time, and if all three land on the same gnome (red, green, or blue, worth 2 / 3 / 5 lives), they win. It's a POC: the gnome art is real, but the page around it is a plain wireframe (system font, black on white). Keep it that way unless asked. The code is vanilla ES modules with no framework. Vite is used only as the dev server, and tests run on Vitest. Everything is served locally, with nothing loaded from external sources.

## Commands

- `nvm use`: Node is pinned to an exact LTS version in two places, `.nvmrc` and `devEngines.runtime` in `package.json`. npm refuses to run under any other version, so change both together.
- `npm install`
- `npm run dev`: Vite on http://localhost:5173. CSS edits hot-swap in the middle of a round; JS or HTML edits trigger a full reload.
- `npm test`: runs Vitest once. To run one file: `npx vitest run test/reel.test.js`. To run one test by name: `npx vitest run -t "lands exactly"`.
- `npm run build` writes the production build to `dist/` (gitignored). `npm run preview` serves that build locally.
- `npm run deploy` builds, then syncs `dist/` to S3 (see Deployment).

## Architecture (`src/`)

Data flows one way. The `main.js` rAF loop calls `tick(game, dt)` (`game.js`), then `draw(view, game)` (`render.js`). Input (Space `keydown`, or `pointerdown` on `#machine`) does nothing but call `press(game)`.

- `config.js` holds all tunables: gnome ids and prizes, sprite geometry, each row's sheet, placement, speed and direction, `MIN_SLIDE`, and `VISIBLE_TILES` (the window width in tiles).
- `reel.js` is pure math with no DOM, and it's where the unit tests focus. `pos` is measured in tiles, and a whole-number `pos` of k means tile k is centered. On a stop, `target = ceil(pos + MIN_SLIDE)`, and the reel slows at a constant rate starting from its current speed so it lands exactly on the target and never backs up. Direction is applied only when reading or rendering (`dir * pos`). Always use the negative-safe `mod` there.
- `game.js` moves through two phases, `playing` then `result`. While playing, `press()` stops the next row in order, and presses are ignored while the last rows settle. In the result phase, a press starts a new round. Scoring runs once every reel is `stopped`. `random` can be injected so tests are deterministic.
- `render.js` makes each row an absolutely positioned, overlapping transparent layer, stacked as in the original gnome composition. Each row's strip is just its sprite sheet repeated horizontally (`repeat-x`), so one sheet is one reel period. Each frame only sets `translateX`, taken modulo that period (the strip starts one period early so the left edge is always covered).

## Sprites (`public/sprites/`)

- **Sheets:** `hats.png`, `beards.png` and `bellies.png`. Each holds 3 gnomes side by side in columns 643/3 px wide, with transparent space around each gnome.
- **Column order matters:** column k of every sheet belongs to gnome `SYMBOLS[k]`, so `SYMBOLS` order must match the sheet columns.
- **Units:** config geometry (`CELL_WIDTH`, `FRAME_HEIGHT`, and each row's `top`, `height` and `z`) is in sprite pixels. CSS scales it by `--scale` (tile width / `CELL_WIDTH`) so one column is exactly one tile wide. JS sets `--tile`, `--scale`, `--n`, `--strip-tiles` and `--frame-h` on `#machine`.
- **Tests:** `test/sprites.test.js` reads each PNG's header to check its size against config. When you replace a sheet, update config to match.

## Tests

`test/game.test.js` and `test/sprites.test.js` import the real config, so they follow the current rows and gnomes.

## Deployment

- **Where it's served:** https://d4btl2papxg5.cloudfront.net, a CloudFront distribution in front of the S3 bucket `gnome-sequencing-project` (us-east-1). Files carry no cache headers, so a deploy has to invalidate the distribution for the new `index.html` to show.
- **What deploy does:** `npm run deploy` builds, syncs `dist/` to the bucket, and invalidates CloudFront distribution `E2EC6YCC6M4XU0`. The bucket name and distribution ID are hard-coded in that script and as defaults in `infra/deploy-policy.yml`, so update both if either changes.
- **Who deploys:** it runs as the `adamgibbons-dot-com` AWS profile, which is IAM user `adamgibbons-dot-com-deployer`. The owner's other sites share that user.
- **Permissions:** the user's access comes from the managed policy `gnome-sequencing-project-deploy-policy`. It's defined in `infra/deploy-policy.yml` as the CloudFormation stack `gnome-sequencing-project`, modeled on binary-clock's deploy policy. The deploy user can only sync this bucket and invalidate this distribution, so stack changes need the `adamgibbons-admin` profile. The command is in the template's header.
- **What the stack doesn't manage:** the bucket and the distribution. Both were created by hand.
- **No `--delete`:** the sync deliberately leaves the old game's files in the bucket (`frame-sm-*.png`, `index.js`, `styles.css`), along with hashed `assets/` files from earlier builds. Adding `--delete` would clean these up, but it permanently removes them.
