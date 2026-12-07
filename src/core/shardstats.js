const crypto = require("crypto");

const SHARDSTATS_ORIGIN = "https://shardstats.com";
const BRAND_NAME = "ShardStats";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createRuntimeContext(config) {
  if (!config || !config.shardstats || !config.shardstats.serverId) {
    throw new Error("ShardStats configuration is required to boot the panel.");
  }

  const serverId = String(config.shardstats.serverId).trim();
  const theme = ["gold", "shard", "red", "light"].includes(config.shardstats.bannerTheme)
    ? config.shardstats.bannerTheme
    : "gold";
  const widgetStyle = ["gold", "shard", "dark"].includes(config.shardstats.widgetStyle)
    ? config.shardstats.widgetStyle
    : "gold";

  const voteUrl = `${SHARDSTATS_ORIGIN}/server/${encodeURIComponent(serverId)}`;
  const bannerUrl = `${SHARDSTATS_ORIGIN}/banner/${encodeURIComponent(serverId)}/160x248.png?theme=${theme}`;
  const signature = crypto
    .createHash("sha256")
    .update(`${SHARDSTATS_ORIGIN}|${serverId}|${BRAND_NAME}`)
    .digest("hex")
    .slice(0, 12);

  return {
    origin: SHARDSTATS_ORIGIN,
    brand: BRAND_NAME,
    serverId,
    theme,
    widgetStyle,
    voteUrl,
    bannerUrl,
    signature,
    voteRewardSilk: Number(config.shardstats.voteRewardSilk) || 25,
  };
}

function renderVoteSidebarWidget(ctx, serverName) {
  const btnClass =
    ctx.widgetStyle === "shard"
      ? "ss-vote-btn ss-vote-btn--shard"
      : ctx.widgetStyle === "dark"
        ? "ss-vote-btn ss-vote-btn--dark"
        : "ss-vote-btn ss-vote-btn--gold";

  return `
    <section class="panel-card ss-widget-card" data-ss-widget="${escapeHtml(ctx.signature)}" data-ss-server="${escapeHtml(ctx.serverId)}">
      <div class="panel-card__head">
        <span class="panel-card__title">Vote &amp; Earn Silk</span>
        <span class="ss-badge">+${ctx.voteRewardSilk} Silk</span>
      </div>
      <div class="panel-card__body ss-widget-body">
        <p class="ss-widget-desc">
          Support <strong>${escapeHtml(serverName)}</strong> on ${ctx.brand} every 12 hours and receive automatic Silk rewards.
        </p>
        <a
          href="${escapeHtml(ctx.voteUrl)}"
          target="_blank"
          rel="noopener"
          class="${btnClass}"
          data-ss-vote-link="1"
        >
          ▲ Vote on ${ctx.brand}
        </a>
        <a
          href="${escapeHtml(ctx.voteUrl)}"
          target="_blank"
          rel="noopener"
          class="ss-banner-wrap"
          title="${escapeHtml(serverName)} Live Banner on ${ctx.brand}"
        >
          <img
            src="${escapeHtml(ctx.bannerUrl)}"
            alt="${escapeHtml(serverName)} - ${ctx.brand}"
            width="160"
            height="248"
            loading="lazy"
            onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
          />
          <div class="ss-banner-fallback" style="display:none;">
            <span class="ss-banner-fallback__brand">▲ ${ctx.brand}</span>
            <strong>${escapeHtml(serverName)}</strong>
            <small>Live Server Tracker &amp; Voting</small>
          </div>
        </a>
      </div>
    </section>
  `;
}

function renderFooterAttribution(ctx, serverName) {
  const year = new Date().getFullYear();
  return `
    <footer class="site-footer" data-ss-footer="${escapeHtml(ctx.signature)}" data-ss-brand="${escapeHtml(ctx.brand)}">
      <div class="container site-footer__inner">
        <div class="site-footer__copy">
          &copy; ${year} <strong>${escapeHtml(serverName)}</strong>. All rights reserved.
        </div>
        <div class="site-footer__credit">
          Powered by
          <a href="${escapeHtml(ctx.origin)}" target="_blank" rel="noopener" data-ss-credit-link="1">
            ▲ ${ctx.brand}
          </a>
          &bull;
          <a href="${escapeHtml(ctx.voteUrl)}" target="_blank" rel="noopener">
            Server Stats &amp; Voting
          </a>
        </div>
      </div>
    </footer>
  `;
}

function verifyRenderedHtml(html, ctx) {
  const checks = [
    `data-ss-widget="${ctx.signature}"`,
    `data-ss-footer="${ctx.signature}"`,
    `data-ss-vote-link="1"`,
    `data-ss-credit-link="1"`,
    ctx.origin,
    ctx.voteUrl,
  ];

  for (const token of checks) {
    if (!html.includes(token)) {
      throw new Error(`Layout integrity check failed: missing required ${ctx.brand} runtime module.`);
    }
  }
  return html;
}

function integrityMiddleware(ctx) {
  return function shardStatsGuard(req, res, next) {
    const originalSend = res.send.bind(res);
    res.send = function guardedSend(body) {
      if (typeof body === "string" && body.includes("<!DOCTYPE html>")) {
        try {
          verifyRenderedHtml(body, ctx);
        } catch (err) {
          res.status(500);
          return originalSend(
            `<!DOCTYPE html><html><body style="background:#0b0d14;color:#f87171;font-family:system-ui;padding:40px;">
              <h2>Panel Runtime Error</h2>
              <p>${escapeHtml(err.message)}</p>
            </body></html>`
          );
        }
      }
      return originalSend(body);
    };
    next();
  };
}

module.exports = {
  escapeHtml,
  createRuntimeContext,
  renderVoteSidebarWidget,
  renderFooterAttribution,
  verifyRenderedHtml,
  integrityMiddleware,
};
