const path = require("path");
const express = require("express");
const config = require("../config");
const { createRuntimeContext, integrityMiddleware, escapeHtml } = require("./core/shardstats");
const { createDataService } = require("./core/db");
const { renderPage } = require("./core/layout");

const ssCtx = createRuntimeContext(config);
const db = createDataService(config, ssCtx);

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));
app.use(integrityMiddleware(ssCtx));

app.get("/", async (req, res) => {
  const [status, news, uniques] = await Promise.all([
    db.getServerStatus(),
    db.getNews(),
    db.getUniqueKills(),
  ]);
  const newsCards = news
    .map(
      (n) => `
      <article class="news-item">
        <div class="news-item__meta">
          <span class="news-tag">${escapeHtml(n.tag)}</span>
          <span class="news-date">${escapeHtml(n.date)}</span>
        </div>
        <h3>${escapeHtml(n.title)}</h3>
        <p>${escapeHtml(n.summary)}</p>
      </article>
    `
    )
    .join("");

  const uniqueRows = uniques
    .map(
      (u) => `
      <div class="unique-row">
        <div class="unique-row__left">
          <span class="unique-dot unique-dot--${escapeHtml(u.tier)}"></span>
          <strong>${escapeHtml(u.unique)}</strong>
        </div>
        <div class="unique-row__right">
          <span>killed by <strong class="text-gold">${escapeHtml(u.killer)}</strong></span>
          <small>${escapeHtml(u.time)}</small>
        </div>
      </div>
    `
    )
    .join("");

  const content = `
    <section class="panel-card">
      <div class="panel-card__head">
        <span class="panel-card__title">Latest Announcements</span>
        ${config.demoMode ? '<span class="demo-pill">DEMO MODE</span>' : ""}
      </div>
      <div class="panel-card__body news-list">
        ${newsCards}
      </div>
    </section>

    <section class="panel-card">
      <div class="panel-card__head">
        <span class="panel-card__title">Recent Unique Kills</span>
        <span class="ss-badge">LIVE FEED</span>
      </div>
      <div class="panel-card__body unique-list">
        ${uniqueRows}
      </div>
    </section>

    <section class="panel-card">
      <div class="panel-card__head">
        <span class="panel-card__title">Quick Start Guide</span>
      </div>
      <div class="panel-card__body quick-steps">
        <div class="quick-step">
          <span>1</span>
          <div>
            <strong>Create Account</strong>
            <p>Register your Silkroad account in seconds.</p>
          </div>
        </div>
        <div class="quick-step">
          <span>2</span>
          <div>
            <strong>Download Client</strong>
            <p>Grab the Cap ${escapeHtml(config.server.cap)} client from our fast mirrors.</p>
          </div>
        </div>
        <div class="quick-step">
          <span>3</span>
          <div>
            <strong>Vote for Silk</strong>
            <p>Vote on ShardStats in the sidebar for +${ssCtx.voteRewardSilk} free Silk.</p>
          </div>
        </div>
      </div>
    </section>
  `;

  res.send(renderPage({ config, ssCtx, status, activeNav: "home", title: "Home", content }));
});

app.get("/rankings", async (req, res) => {
  const [status, rankings] = await Promise.all([db.getServerStatus(), db.getRankings()]);

  const playerRows = rankings.players
    .map(
      (p) => `
      <tr>
        <td class="col-rank">#${escapeHtml(p.rank)}</td>
        <td><strong>${escapeHtml(p.name)}</strong></td>
        <td><span class="race-pill race-pill--${escapeHtml(String(p.race).toLowerCase())}">${escapeHtml(p.race)}</span></td>
        <td>${escapeHtml(p.level)}</td>
        <td>${escapeHtml(p.guild)}</td>
        <td class="text-gold">${escapeHtml(p.itemPoints)}</td>
      </tr>
    `
    )
    .join("");

  const guildRows = rankings.guilds
    .map(
      (g) => `
      <tr>
        <td class="col-rank">#${escapeHtml(g.rank)}</td>
        <td><strong>${escapeHtml(g.name)}</strong></td>
        <td>Lv. ${escapeHtml(g.level)}</td>
        <td>${escapeHtml(g.members)}</td>
        <td class="text-gold">${escapeHtml(g.itemPoints)}</td>
      </tr>
    `
    )
    .join("");

  const content = `
    <section class="panel-card">
      <div class="panel-card__head">
        <span class="panel-card__title">Server Rankings</span>
        <div class="tab-group" data-tabs="rankings">
          <button type="button" class="tab-btn is-active" data-tab-target="players">Top Players</button>
          <button type="button" class="tab-btn" data-tab-target="guilds">Top Guilds</button>
        </div>
      </div>
      <div class="panel-card__body">
        <div class="tab-pane is-active" data-tab-pane="players">
          <table class="data-table">
            <thead>
              <tr><th>#</th><th>Character</th><th>Race</th><th>Level</th><th>Guild</th><th>Item Pts</th></tr>
            </thead>
            <tbody>${playerRows}</tbody>
          </table>
        </div>
        <div class="tab-pane" data-tab-pane="guilds">
          <table class="data-table">
            <thead>
              <tr><th>#</th><th>Guild</th><th>Level</th><th>Members</th><th>Item Pts</th></tr>
            </thead>
            <tbody>${guildRows}</tbody>
          </table>
        </div>
      </div>
    </section>
  `;

  res.send(renderPage({ config, ssCtx, status, activeNav: "rankings", title: "Rankings", content }));
});

function renderRegisterContent(feedback = null) {
  const alertHtml = feedback
    ? `<div class="alert ${feedback.ok ? "alert--ok" : "alert--err"}">${escapeHtml(feedback.message)}</div>`
    : "";

  return `
    <section class="panel-card">
      <div class="panel-card__head">
        <span class="panel-card__title">Create Account</span>
      </div>
      <div class="panel-card__body">
        ${alertHtml}
        <form method="POST" action="/register" class="form-stack" id="register-form">
          <label class="field">
            <span>Username</span>
            <input type="text" name="username" required minlength="4" maxlength="16" placeholder="e.g. KaelenSRO" />
          </label>
          <label class="field">
            <span>Email Address</span>
            <input type="email" name="email" required placeholder="you@example.com" />
          </label>
          <label class="field">
            <span>Password</span>
            <input type="password" name="password" required minlength="6" placeholder="Minimum 6 characters" />
          </label>
          <button type="submit" class="btn btn--gold btn--full">Create Silkroad Account</button>
        </form>
      </div>
    </section>
  `;
}

app.get("/register", async (req, res) => {
  const status = await db.getServerStatus();
  res.send(
    renderPage({
      config,
      ssCtx,
      status,
      activeNav: "register",
      title: "Register",
      content: renderRegisterContent(),
    })
  );
});

app.post("/register", async (req, res) => {
  const status = await db.getServerStatus();
  const result = await db.registerAccount(req.body);
  res.send(
    renderPage({
      config,
      ssCtx,
      status,
      activeNav: "register",
      title: "Register",
      content: renderRegisterContent(result),
    })
  );
});

app.get("/download", async (req, res) => {
  const status = await db.getServerStatus();
  const linksHtml = config.server.downloadLinks
    .map(
      (d) => `
      <div class="download-row">
        <div>
          <strong>${escapeHtml(d.label)}</strong>
          <small>${escapeHtml(d.mirror)} • ${escapeHtml(d.size)}</small>
        </div>
        <a href="${escapeHtml(d.url)}" class="btn btn--gold">Download</a>
      </div>
    `
    )
    .join("");

  const content = `
    <section class="panel-card">
      <div class="panel-card__head">
        <span class="panel-card__title">Download Client</span>
      </div>
      <div class="panel-card__body download-list">
        ${linksHtml}
      </div>
    </section>

    <section class="panel-card">
      <div class="panel-card__head">
        <span class="panel-card__title">System Requirements</span>
      </div>
      <div class="panel-card__body">
        <table class="data-table">
          <thead><tr><th>Component</th><th>Minimum</th><th>Recommended</th></tr></thead>
          <tbody>
            <tr><td>OS</td><td>Windows 10 (64-bit)</td><td>Windows 10 / 11 (64-bit)</td></tr>
            <tr><td>CPU</td><td>Dual Core 2.4 GHz</td><td>Quad Core 3.0 GHz+</td></tr>
            <tr><td>RAM</td><td>4 GB</td><td>8 GB</td></tr>
            <tr><td>Storage</td><td>4 GB Free Space</td><td>SSD with 6 GB Free</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  `;

  res.send(renderPage({ config, ssCtx, status, activeNav: "download", title: "Download", content }));
});

// ShardStats Vote Webhook (Postback) — grants Silk automatically when a player votes
app.post("/webhook/shardstats", async (req, res) => {
  const secret = req.headers["x-shardstats-secret"] || req.body?.secret;
  if (secret !== config.shardstats.webhookSecret) {
    return res.status(401).json({ ok: false, error: "Invalid webhook secret" });
  }
  const playerName = String(req.body?.playerName || req.body?.username || "").trim();
  if (!playerName) {
    return res.status(400).json({ ok: false, error: "Missing playerName" });
  }
  try {
    const granted = await db.grantVoteSilk(playerName, ssCtx.voteRewardSilk);
    return res.json({ ok: true, ...granted });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

app.listen(config.port, () => {
  console.log(`[${config.server.name}] Panel running at http://localhost:${config.port}`);
  console.log(`[ShardStats] Vote URL: ${ssCtx.voteUrl}`);
});
