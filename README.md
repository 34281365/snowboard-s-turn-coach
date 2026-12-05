# 單板滑雪 S-Turn 互動教練 | Alpine Flow Coach

An interactive Cantonese snowboarding learning web application designed to help riders master S-Turn edge transitions, avoid edge catches (卡刃), and build muscle memory before hitting the slopes.

- **Live Demo (Cloudflare Workers Static Assets):** https://snowboard-s-turn-coach.sum-jre.workers.dev

## Features

- **Regular / Goofy Stance Toggle:** Dynamically flips directional visuals, edge highlights, and controls for Regular (左腳在前) and Goofy (右腳在前) riders.
- **1. S-Turn 動作拆解 (Interactive S-Turn Simulator):** Top-down slope simulator with live weight distribution telemetry, board torsion ("扭麻花") cross-section, up/down rhythm indicator, and 4-phase scrubber.
- **2. 點解會卡刃跌？ (Mistake Lab & Symptom Diagnostics):** Visual comparisons of common mistakes (back-seat riding, skipping flat base / edge catch, counter-rotation) plus an interactive symptom troubleshooter.
- **3. 換刃手感小遊戲 (S-Turn Rhythm Mini-Game):** Interactive slalom gate timing game that reinforces flat-base transitions between heel and toe edges, with synthesized Web Audio sound effects.
- **4. 落場練習清單 (On-Slope Drill Checklist):** Interactive 4-drill checklist with `localStorage` persistence and a 10-second pocket cheat sheet.
- **5. 白馬分級攻略 (Hakuba Late-December Beginner / Intermediate / Advanced Techniques & Resort Guide):** Tiered snowboarding techniques (12 stance-aware skills across Beginner, Intermediate, and Advanced), Hakuba Valley resort/run recommendations (Tsugaike, Goryu/47, Iwatake, Happo-One, Cortina), and late-December snow/gear tips.
- **6. 每日系統課堂 (21-Day Systematic Daily Curriculum):** Structured 3-week Hakuba training curriculum (`curriculum/roadmap.json` & `public/daily-lessons.js`) unlocking daily at 09:00 HKT with stance-aware Cantonese lessons, home dry-land drills, interactive quizzes, and completion tracking.

## Project Structure

- [public/index.html](public/index.html) — Main single-page interactive application (Tabs 1–6)
- [public/daily-lessons.js](public/daily-lessons.js) — Daily curriculum metadata, 21-day roadmap, and unlocked lesson content
- [curriculum/roadmap.json](curriculum/roadmap.json) — 21-day progressive curriculum outline (Weeks 1–3)
- [scripts/cf-assets.mjs](scripts/cf-assets.mjs) — Cloudflare Workers Static Assets manifest & Direct Upload helper

## Local Preview

Open [public/index.html](public/index.html) directly in a browser, or serve `./public` with any static file server (recommended so `/daily-lessons.js` loads cleanly):

```bash
npx serve ./public
```

## Deploy to Cloudflare

This project is deployed as a static site on Cloudflare Workers Static Assets:

```bash
cf deploy ./public
```
