const {
  escapeHtml,
  renderVoteSidebarWidget,
  renderFooterAttribution,
  verifyRenderedHtml,
} = require("./shardstats");

function renderPage({ config, ssCtx, status, activeNav, title, content }) {
  const navItems = [
    { id: "home", href: "/", label: "Home" },
    { id: "rankings", href: "/rankings", label: "Rankings" },
    { id: "register", href: "/register", label: "Register" },
    { id: "download", href: "/download", label: "Download" },
  ];

  const navHtml = navItems
    .map(
      (item) =>
        `<a href="${item.href}" class="nav-link ${activeNav === item.id ? "is-active" : ""}">${item.label}</a>`
    )
    .join("");

  const fillPct = Math.min(100, Math.round((status.players / Math.max(1, status.maxPlayers)) * 100));

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} — ${escapeHtml(config.server.name)}</title>
  <link rel="stylesheet" href="/css/style.css" />
</head>
<body data-ss-sig="${escapeHtml(ssCtx.signature)}">
  <header class="site-header">
    <div class="container site-header__inner">
      <a href="/" class="brand">
        <img src="/images/logo.jpg" alt="${escapeHtml(config.server.name)}" class="brand__crest" />
        <span class="brand__text">
          <strong>${escapeHtml(config.server.name)}</strong>
          <small>Cap ${escapeHtml(config.server.cap)} • ${escapeHtml(config.server.race)}</small>
        </span>
      </a>
      <nav class="main-nav">${navHtml}</nav>
      <div class="header-actions">
        <a href="${escapeHtml(config.server.discordUrl)}" target="_blank" rel="noopener" class="btn btn--ghost">Discord</a>
        <a href="/register" class="btn btn--gold">Play Now</a>
      </div>
    </div>
  </header>

  <section class="hero-strip">
    <div class="container hero-strip__inner">
      <div>
        <h1>${escapeHtml(config.server.name)}</h1>
        <p>${escapeHtml(config.server.tagline)}</p>
      </div>
      <div class="hero-strip__meta">
        <button type="button" class="ip-pill" data-copy-ip="${escapeHtml(config.server.ip)}">
          <span>IP:</span> <strong>${escapeHtml(config.server.ip)}</strong>
        </button>
        <div class="server-clock">Server Time: <strong id="server-clock">--:--:--</strong></div>
      </div>
    </div>
  </section>

  <main class="container page-grid" id="panel-root">
    <div class="page-main">
      ${content}
    </div>

    <aside class="page-sidebar">
      <section class="panel-card">
        <div class="panel-card__head">
          <span class="panel-card__title">Server Status</span>
          <span class="status-dot ${status.online ? "is-online" : "is-offline"}">
            ${status.online ? "ONLINE" : "OFFLINE"}
          </span>
        </div>
        <div class="panel-card__body">
          <div class="stat-row">
            <span>Players Online</span>
            <strong>${status.players} / ${status.maxPlayers}</strong>
          </div>
          <div class="progress-bar"><div class="progress-bar__fill" style="width:${fillPct}%"></div></div>
          <div class="rates-grid">
            <div><span>Cap</span><strong>${escapeHtml(config.server.cap)}</strong></div>
            <div><span>EXP / SP</span><strong>${escapeHtml(config.server.expRate)}</strong></div>
            <div><span>Drop</span><strong>${escapeHtml(config.server.dropRate)}</strong></div>
            <div><span>Alchemy</span><strong>${escapeHtml(config.server.alchemyRate)}</strong></div>
          </div>
          <div class="stat-row stat-row--top">
            <span>Fortress Owner</span>
            <strong class="text-gold">${escapeHtml(status.fortressOwner)}</strong>
          </div>
        </div>
      </section>

      <section class="panel-card">
        <div class="panel-card__head">
          <span class="panel-card__title">Event Schedule</span>
          <span class="demo-pill">UTC</span>
        </div>
        <div class="panel-card__body event-list">
          <div class="event-row">
            <span>Fortress War</span>
            <strong class="text-gold" data-countdown="7200">--:--:--</strong>
          </div>
          <div class="event-row">
            <span>Battle Arena</span>
            <strong data-countdown="1800">--:--:--</strong>
          </div>
          <div class="event-row">
            <span>Capture the Flag</span>
            <strong data-countdown="3600">--:--:--</strong>
          </div>
        </div>
      </section>

      ${renderVoteSidebarWidget(ssCtx, config.server.name)}
    </aside>
  </main>

  ${renderFooterAttribution(ssCtx, config.server.name)}

  <script src="/js/panel.js" defer></script>
</body>
</html>`;

  return verifyRenderedHtml(html, ssCtx);
}

module.exports = { renderPage };
