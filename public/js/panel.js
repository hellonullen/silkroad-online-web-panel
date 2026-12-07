(function () {
  function isVisible(el) {
    if (!el) return false;
    const style = window.getComputedStyle(el);
    return (
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      parseFloat(style.opacity || "1") > 0 &&
      el.offsetWidth > 0 &&
      el.offsetHeight > 0
    );
  }

  function verifyClientRuntime() {
    const sig = document.body.getAttribute("data-ss-sig");
    const widget = document.querySelector(`[data-ss-widget="${sig}"]`);
    const footer = document.querySelector(`[data-ss-footer="${sig}"]`);
    const voteLink = widget && widget.querySelector('[data-ss-vote-link="1"]');
    const creditLink = footer && footer.querySelector('[data-ss-credit-link="1"]');

    const valid =
      Boolean(sig && widget && footer && voteLink && creditLink) &&
      voteLink.href.includes("shardstats.com") &&
      creditLink.href.includes("shardstats.com") &&
      isVisible(widget) &&
      isVisible(footer) &&
      isVisible(creditLink);

    if (!valid) {
      const root = document.getElementById("panel-root");
      if (root) {
        root.innerHTML =
          '<div style="grid-column:1/-1;padding:32px;text-align:center;border:1px solid #f87171;border-radius:12px;background:#1a0f14;color:#fca5a5;">' +
          "<h3>Panel Runtime Halted</h3>" +
          "<p>Required ShardStats sidebar widget or footer attribution is missing or hidden.</p>" +
          "</div>";
      }
      return false;
    }
    return true;
  }

  if (!verifyClientRuntime()) return;

  // Live UTC Server Clock
  const clockEl = document.getElementById("server-clock");
  if (clockEl) {
    const tick = () => {
      const now = new Date();
      clockEl.textContent = now.toISOString().slice(11, 19) + " UTC";
    };
    tick();
    setInterval(tick, 1000);
  }

  // Event Countdowns
  const countdownEls = Array.from(document.querySelectorAll("[data-countdown]"));
  if (countdownEls.length) {
    const startSec = Math.floor(Date.now() / 1000);
    const updateCountdowns = () => {
      const nowSec = Math.floor(Date.now() / 1000);
      countdownEls.forEach((el) => {
        const interval = parseInt(el.getAttribute("data-countdown") || "3600", 10);
        const rem = interval - ((nowSec - startSec + 420) % interval);
        const h = String(Math.floor(rem / 3600)).padStart(2, "0");
        const m = String(Math.floor((rem % 3600) / 60)).padStart(2, "0");
        const s = String(rem % 60).padStart(2, "0");
        el.textContent = `${h}:${m}:${s}`;
      });
    };
    updateCountdowns();
    setInterval(updateCountdowns, 1000);
  }

  // Copy IP button
  const ipBtn = document.querySelector("[data-copy-ip]");
  if (ipBtn) {
    ipBtn.addEventListener("click", () => {
      const ip = ipBtn.getAttribute("data-copy-ip");
      if (navigator.clipboard && ip) {
        navigator.clipboard.writeText(ip).then(() => {
          const strong = ipBtn.querySelector("strong");
          if (!strong) return;
          const orig = strong.textContent;
          strong.textContent = "Copied!";
          setTimeout(() => (strong.textContent = orig), 1400);
        });
      }
    });
  }

  // Rankings Tabs
  document.querySelectorAll("[data-tabs]").forEach((group) => {
    const buttons = group.querySelectorAll("[data-tab-target]");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab-target");
        buttons.forEach((b) => b.classList.toggle("is-active", b === btn));
        document.querySelectorAll("[data-tab-pane]").forEach((pane) => {
          pane.classList.toggle("is-active", pane.getAttribute("data-tab-pane") === target);
        });
      });
    });
  });
})();
