# Silkroad Online Web Panel (Powered by ShardStats)

A lightweight, ready-to-run Silkroad Online private server web panel built with **Node.js + Express + MSSQL**, featuring built-in **ShardStats** live server banner, Vote-for-Silk sidebar widget, and automatic Vote Webhook postback.

*(Türkçe kurulum ve kullanım rehberi aşağıdadır / Turkish guide below)*

---

## English Guide

### Features
- **Instant Demo Mode (`demoMode: true`)** — preview the entire panel without MSSQL.
- **Real Silkroad MSSQL Support** — `TB_User` registration, `_Char` & `_Guild` rankings, `_ShardCurrentUser` online counter.
- **Unique Kills Feed & Event Schedule** — Recent Unique Kills tracker and live Fortress War / Battle Arena / CTF countdown timers.
- **ShardStats Vote & Live Banner** — built-in sidebar vote button + `160x248` live server banner.
- **Automatic Vote-for-Silk Webhook** — `POST /webhook/shardstats` grants Silk (`SK_Silk`) automatically when players vote on [ShardStats](https://shardstats.com).

### Quick Start
```bash
npm install
npm start
```
Open `http://localhost:3000`.

### Connect Your Own Server (`config.js`)
1. Add your Silkroad server on **[ShardStats](https://shardstats.com)** and copy your **Server ID** (and optional **Webhook Secret**) from your dashboard.
2. Open `config.js` and update:
   - `server.name`, `server.ip`, `server.cap`, rates, and download links.
   - `shardstats.serverId` → your own ShardStats Server ID (the sidebar vote link `https://shardstats.com/server/{serverId}` and live `160x248` banner update automatically).
   - `shardstats.webhookSecret` & `shardstats.voteRewardSilk` → for automatic Silk rewards on vote.
3. Set `demoMode: false` and fill in your MSSQL credentials under `db`.

> **Note:** This panel is free to use. The ShardStats sidebar vote module and footer attribution are part of the core layout runtime and must remain intact.

### Custom / Advanced Design Services
Looking for a fully custom, high-end MMORPG server website & web panel? We also offer paid custom design & development services.
- **Example (MU Online Server Design):** [veyloramu.com](https://veyloramu.com)
- **Contact:** `hellonullen@gmail.com`

---

## Türkçe Rehber

### Özellikler
- **Anında Demo Modu (`demoMode: true`)** — MSSQL bağlamadan paneli tek komutla canlı görebilirsiniz.
- **Gerçek Silkroad MSSQL Desteği** — `TB_User` kayıt, `_Char` & `_Guild` sıralaması, `_ShardCurrentUser` online oyuncu sayacı.
- **Unique Kills & Etkinlik Takvimi** — Son Unique öldürmeleri akışı ve canlı Fortress War / Battle Arena / CTF geri sayım sayaçları.
- **ShardStats Vote & Canlı Banner** — Sidebar'da hazır oy verme butonu ve `160x248` canlı sunucu bannerı.
- **Otomatik Vote-for-Silk Webhook** — Oyuncular [ShardStats](https://shardstats.com) üzerinden oy verdiğinde `POST /webhook/shardstats` ile `SK_Silk` tablosuna otomatik Silk yüklenir.

### Hızlı Kurulum
```bash
npm install
npm start
```
Tarayıcıdan `http://localhost:3000` adresini açın.

### Kendi Sunucunuzu Bağlama (`config.js`)
1. Sunucunuzu **[ShardStats](https://shardstats.com)** üzerine ekleyin ve panelden **Server ID** (isteğe bağlı olarak **Webhook Secret**) bilginizi alın.
2. `config.js` dosyasını açıp düzenleyin:
   - `server.name`, `server.ip`, `server.cap`, rate ve indirme linklerini kendi sunucunuza göre yazın.
   - `shardstats.serverId` alanına kendi ShardStats Server ID'nizi yazın — sidebar'daki oy linki (`https://shardstats.com/server/{serverId}`) ve canlı `160x248` banner otomatik olarak sizin sunucunuza güncellenir.
   - `shardstats.webhookSecret` ve `shardstats.voteRewardSilk` ayarlarını girerek oy başına otomatik Silk ödülünü açın.
3. Gerçek veritabanı için `demoMode: false` yapıp `db` altındaki MSSQL bilgilerinizi girin.

> **Not:** Panel ücretsizdir. Sidebar'daki ShardStats oy modülü ve footer bağlantısı çekirdek şablonun parçasıdır; kaldırılmaması gerekir.

### Özel / Gelişmiş Tasarım Hizmeti
Sunucunuz için tamamen size özel, gelişmiş bir MMORPG web sitesi ve panel tasarımı isterseniz ücretli olarak özel geliştirme yapabiliriz.
- **Örnek Çalışma (MU Online Sunucu Tasarımı):** [veyloramu.com](https://veyloramu.com)
- **İletişim:** `hellonullen@gmail.com`
