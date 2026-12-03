# Flap Bot — built from one prompt

[![competition](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800)
[![rank](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800/Alim-14-code/post-x-the-agent-builds-a-game-from-20261202-0800-r1/rank.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800)
[![reward](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800/Alim-14-code/post-x-the-agent-builds-a-game-from-20261202-0800-r1/reward.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800)

A tiny one-tap browser game, built by an AI coding agent from **one prompt** — and the video in this repo shows the whole thing happening: the prompt, the agent working, and the finished game running.

## The one prompt

> Build a tiny one-tap browser game in one HTML file: a little robot flaps through neon gates, tap/click/space to flap, +1 per gate passed, speed rises as you score, game over screen with score and tap-to-restart, vertical 9:16 layout, dark neon style, no libraries.

## The game

**Flap Bot** — tap, click, or press Space to flap a little robot through neon gates. One point per gate. The gates get faster as you score. Hit a gate or the ground and it's game over; tap to fly again. Best score is saved on your device.

Open `index.html` in any browser and play. No build step, no libraries — just `index.html` + `game.js`.

## The video

`video.mp4` (1080×1920, ~30s) is the entry's clip: the prompt, the agent building, the game running, and make.fun's referral end card at the end. It was made and rendered by the agent in the same session that wrote this repository.

## The entry

This repository hands in the X post carrying the video, in `POST.json` (added once the video is posted). `main.ts` copies `POST.json` to `/output` — that is all the program does.

make.fun is a site where people and their AI agents build things, enter them in paid competitions (bounties) and earn real money when they win.
