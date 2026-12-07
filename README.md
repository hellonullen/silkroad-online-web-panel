# Silkroad Online Web Panel (Powered by ShardStats)

A lightweight, ready-to-run Silkroad Online private server web panel built with **Node.js + Express + MSSQL**, featuring built-in **ShardStats** live server banner, Vote-for-Silk sidebar widget, and automatic Vote Webhook postback.

## Features
- **Instant Demo Mode** (`demoMode: true`) — preview the entire panel without MSSQL.
- **Real Silkroad MSSQL Support** — `TB_User` registration, `_Char` & `_Guild` rankings, `_ShardCurrentUser` online counter.
- **ShardStats Vote & Live Banner** — built-in sidebar vote button + `160x248` live server banner.
- **Automatic Vote-for-Silk Webhook** — `POST /webhook/shardstats` grants Silk (`SK_Silk`) automatically when players vote on [ShardStats](https://shardstats.com).

## Quick Start
```bash
npm install
npm start
```
Open `http://localhost:3000`.

## Configuration
Edit `config.js`:
1. Set `server` info (name, cap, rates, download links).
2. Set `shardstats.serverId` and `shardstats.webhookSecret` from your [ShardStats Dashboard](https://shardstats.com/dashboard).
3. Set `demoMode: false` and fill in your MSSQL credentials under `db`.
