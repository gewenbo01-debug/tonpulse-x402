/**
 * Server-rendered TonPulse x402 UI, shareable reports, SVG badges, and SEO guide pages.
 */

import {
  CANONICAL_URL,
  DEFAULT_JETTON_ADDRESS,
  DEFAULT_SWAP_UNITS,
  DEFAULT_WALLET_ADDRESS,
  EVM_PAYMENT_CHAINS,
  GITHUB_REPO_URL,
  GLAMA_BADGE_URL,
  GLAMA_CONNECTOR_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAYPAL_URL,
  PAY_TO_ADDRESS,
  SERVICE_NAME,
  TONPULSE_GUIDES,
} from "./config.js";
import { getKitManifest } from "./txVerifier.js";

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layoutHtml({ title, description, canonicalUrl, extraHead = "", bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="author" content="Gewenbo" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="en" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(canonicalUrl)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:site_name" content="Psyverse" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${CANONICAL_URL}/og.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${CANONICAL_URL}/og.png" />
  <meta name="theme-color" content="#07111e" />
  <link rel="icon" href="/icon.svg" type="image/svg+xml" />
  <script defer src="https://dashboard.psyverse.fun/tracker.js"></script>
  ${extraHead}
  <style>
    :root { --bg: #07111e; --card: #0e1a2d; --bd: #213757; --ink: #f8fafc; --muted: #94a3b8; --accent: #0098ea; --accent2: #45e3ff; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; background: radial-gradient(circle at top right, #0a2d4d 0%, var(--bg) 56%); color: var(--ink); line-height: 1.6; }
    a { color: #5cd6ff; text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap { max-width: 1040px; margin: 0 auto; padding: 60px 20px 64px; }
    .nav { display: flex; flex-wrap: wrap; gap: 16px; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--bd); padding-bottom: 16px; margin-bottom: 26px; }
    .brand { font-weight: 800; font-size: 1.15rem; color: #fff; display: flex; align-items: center; gap: 8px; }
    .nav-links { display: flex; flex-wrap: wrap; gap: 14px; font-size: 0.9rem; }
    .card { background: var(--card); border: 1px solid var(--bd); border-radius: 14px; padding: 22px; margin-bottom: 20px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
    h1 { font-size: 2.0rem; line-height: 1.22; margin: 0 0 12px; }
    h2 { font-size: 1.26rem; margin: 0 0 12px; }
    p { color: var(--muted); margin: 0 0 12px; }
    input, select, textarea { width: 100%; padding: 11px 14px; border-radius: 10px; border: 1px solid #29466e; background: #060d18; color: #fff; font-size: 0.92rem; }
    button, .btn { display: inline-block; cursor: pointer; background: var(--accent); color: #fff; font-weight: 800; border: none; border-radius: 10px; padding: 11px 18px; font-size: 0.94rem; }
    .btn-ghost { background: transparent; border: 1px solid #29466e; color: #e2e8f0; }
    .pill { display: inline-block; font-size: 0.78rem; padding: 3px 10px; border-radius: 999px; border: 1px solid #1d4e78; color: #7ee2ff; margin-right: 6px; margin-bottom: 6px; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.84rem; }
    pre { background: #060d18; border: 1px solid var(--bd); border-radius: 10px; padding: 14px; overflow-x: auto; font-size: 0.82rem; color: #e2e8f0; white-space: pre-wrap; word-break: break-word; }
    table { width: 100%; border-collapse: collapse; font-size: 0.88rem; margin-top: 10px; }
    th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--bd); }
    footer { border-top: 1px solid var(--bd); margin-top: 40px; padding-top: 20px; font-size: 0.86rem; color: var(--muted); display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; align-items: center; }
  </style>
</head>
<body>
  <div class="wrap">
    <nav class="nav">
      <a href="/" class="brand">💎 ${esc(SERVICE_NAME)}</a>
      <div class="nav-links">
        <a href="/guides/ton-dex-stonfi-dedust-swap-quote-api">Guides</a>
        <a href="/openapi.json">OpenAPI</a>
        <a href="/llms.txt">llms.txt</a>
        <a href="${esc(HUB_URL)}" target="_blank" rel="noopener">$59 Bundle</a>
        <a href="${esc(GITHUB_REPO_URL)}" target="_blank" rel="noopener">GitHub</a>
      </div>
    </nav>
    ${bodyHtml}
    <footer>
      <div>
        Built by <a href="https://github.com/gewenbo01-debug" target="_blank" rel="noopener">gewenbo.eth</a> ·
        <a href="${esc(PAYMENT_PORTAL)}" target="_blank" rel="noopener">Payment Portal</a> ·
        <a href="${esc(GLAMA_CONNECTOR_URL)}" target="_blank" rel="noopener">Glama MCP Connector</a>
      </div>
      <a href="${esc(GLAMA_CONNECTOR_URL)}" target="_blank" rel="noopener">
        <img src="${esc(GLAMA_BADGE_URL)}" alt="TonPulse x402 MCP connector" height="24" />
      </a>
    </footer>
  </div>
</body>
</html>`;
}

export function renderHomePage(baseUrl = CANONICAL_URL) {
  const manifest = getKitManifest();
  const chainOptions = Object.entries(EVM_PAYMENT_CHAINS)
    .map(([k, v]) => `<option value="${k}">${esc(v.name)} (${Object.keys(v.tokens).join(" / ")})</option>`)
    .join("");

  const bodyHtml = `
    <section class="card">
      <span class="pill">x402 Base USDC · From $0.002/call</span>
      <span class="pill">Zero TON API Keys · Ston.fi + DeDust</span>
      <span class="pill">Jetton Mint/Admin Rug Audit + Wallet Spam Filter</span>
      <h1>Stop Losing 110 bps on TON DEX Swaps &amp; $99/mo Indexer Subscriptions</h1>
      <p>
        Across 40 live Ston.fi and DeDust pools tested over 14 days, unverified Jettons and jUSDT mixups bled 110+ bps per swap —
        but legacy TON indexers charge $99/mo before your bot quotes one trade, so we built <strong>TonPulse x402</strong> ($0.002/call):
        Ston.fi v1 swap simulation, DeDust liquidity comparison, Jetton mint/admin rug audits, and scam-jetton wallet filtering with zero keys.
      </p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">
        <a href="#sandbox" class="btn">Run Free TON Swap &amp; Rug Probe</a>
        <a href="#pro-kit" class="btn btn-ghost">Get $19 TON Guard Kit (${manifest.totalFiles} Files)</a>
        <a href="/api/sample-kit" class="btn btn-ghost">Download Free 2-File Sample ZIP</a>
      </div>
    </section>

    <section class="grid">
      <div class="card">
        <h2>1. Ston.fi + DeDust Swap Quote</h2>
        <p class="mono">GET /api/ton/swap-quote · <strong>$0.002 USDC</strong></p>
        <p>Live Ston.fi v1 <code>swap/simulate</code> quote, native <code>USD₮</code> vs bridged jUSDT resolution, <code>minReceivedAtomic</code> &amp; DeDust vs Ston.fi pool depth.</p>
      </div>
      <div class="card">
        <h2>2. Jetton Mint &amp; Rug-Pull Audit</h2>
        <p class="mono">GET /api/ton/jetton-audit · <strong>$0.003 USDC</strong></p>
        <p>Checks TonAPI v2 <code>mintable</code> &amp; revoked zero-address admin, whitelist status, holder count, DeDust recognition &amp; DexScreener USD depth.</p>
      </div>
      <div class="card">
        <h2>3. Wallet Balance &amp; Spam Filter</h2>
        <p class="mono">GET /api/ton/wallet-intel · <strong>$0.002 USDC</strong></p>
        <p>TonAPI v2 + TonCenter failover balance, USD spot value, contract interfaces (<code>wallet_v4r2</code>/<code>v5r1</code>) &amp; automatic <code>is_scam</code> airdrop filtering.</p>
      </div>
    </section>

    <section class="card" id="sandbox">
      <h2>Live Zero-Key TON Intelligence Sandbox</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:12px;">
        <div>
          <label class="mono">Mode</label>
          <select id="tp-mode">
            <option value="swap-quote">Ston.fi + DeDust Swap Quote</option>
            <option value="jetton-audit">Jetton Mint &amp; Rug Audit</option>
            <option value="wallet-intel">Wallet &amp; Scam-Jetton Filter</option>
          </select>
        </div>
        <div>
          <label class="mono">Offer Token / Jetton / Wallet</label>
          <input id="tp-primary" value="TON" placeholder="TON or EQ... address" />
        </div>
        <div>
          <label class="mono">Ask Token (for Swap Quote)</label>
          <input id="tp-ask" value="USDT" placeholder="USDT, NOT, DOGS, STON..." />
        </div>
        <div>
          <label class="mono">Atomic Units (1 TON = 1e9)</label>
          <input id="tp-units" value="${DEFAULT_SWAP_UNITS}" />
        </div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
        <button id="tp-run">Run Live TON Probe</button>
        <button id="tp-sample-jetton" class="btn-ghost" type="button">Audit NOT Jetton</button>
        <button id="tp-sample-wallet" class="btn-ghost" type="button">Inspect TON Foundation Wallet</button>
      </div>
      <pre id="tp-output">Click "Run Live TON Probe" to fetch live Ston.fi, TonAPI &amp; DexScreener data.</pre>
    </section>

    <section class="card" id="pro-kit">
      <h2>$19 TonPulse TON Guard Kit (${manifest.totalFiles} Production Files)</h2>
      <p>Self-host Ston.fi swap simulation, Jetton admin/mint rug gates, scam-airdrop filtering &amp; TonCenter failover without per-call fees. Send <strong>$19 USDC or USDT</strong> on any of 5 chains to <code class="mono">${PAY_TO_ADDRESS}</code> (<code>gewenbo.eth</code>), or pay via <a href="${PAYPAL_URL}" target="_blank" rel="noopener">PayPal ($19)</a>, then paste your txHash below.</p>
      <div style="display:grid;grid-template-columns:220px 1fr auto;gap:10px;margin-bottom:12px;">
        <select id="tp-chain">${chainOptions}</select>
        <input id="tp-tx" placeholder="0x... 64-hex EVM transaction hash" />
        <button id="tp-verify">Verify &amp; Unlock ZIP</button>
      </div>
      <div id="tp-verify-status" class="mono"></div>
      <p class="mono" style="margin-top:12px;">Or unlock all 57+ kits for $59 at <a href="${HUB_URL}" target="_blank" rel="noopener">${HUB_URL}</a> · <a href="${PAYMENT_PORTAL}" target="_blank" rel="noopener">All Payment Methods</a></p>
    </section>

    <section class="card">
      <h2>Connect via MCP or CLI</h2>
      <pre>{
  "mcpServers": {
    "tonpulse": {
      "url": "${esc(baseUrl)}/mcp"
    }
  }
}</pre>
      <pre>npx -y github:gewenbo01-debug/tonpulse-x402 --quote TON USDT 1000000000
npx -y github:gewenbo01-debug/tonpulse-x402 --audit ${DEFAULT_JETTON_ADDRESS}
npx -y github:gewenbo01-debug/tonpulse-x402 --wallet ${DEFAULT_WALLET_ADDRESS}</pre>
    </section>

    <section class="card">
      <h2>TON Execution Guides</h2>
      <ul>
        ${TONPULSE_GUIDES.map((g) => `<li><a href="/guides/${esc(g.slug)}">${esc(g.title)}</a></li>`).join("")}
      </ul>
    </section>

    <script>
      const out = document.getElementById("tp-output");
      async function runProbe(payload) {
        out.textContent = "Querying live TON APIs...";
        try {
          const r = await fetch("/api/preview", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          out.textContent = JSON.stringify(await r.json(), null, 2);
        } catch (e) {
          out.textContent = "Error: " + e.message;
        }
      }
      document.getElementById("tp-run").onclick = () => {
        const mode = document.getElementById("tp-mode").value;
        const primary = document.getElementById("tp-primary").value.trim();
        const ask = document.getElementById("tp-ask").value.trim();
        const units = document.getElementById("tp-units").value.trim();
        if (mode === "jetton-audit") return runProbe({ mode, jetton: primary || "USDT" });
        if (mode === "wallet-intel") return runProbe({ mode, address: primary || "${DEFAULT_WALLET_ADDRESS}" });
        return runProbe({ mode, offerToken: primary || "TON", askToken: ask || "USDT", units });
      };
      document.getElementById("tp-sample-jetton").onclick = () => {
        document.getElementById("tp-mode").value = "jetton-audit";
        document.getElementById("tp-primary").value = "NOT";
        runProbe({ mode: "jetton-audit", jetton: "NOT" });
      };
      document.getElementById("tp-sample-wallet").onclick = () => {
        document.getElementById("tp-mode").value = "wallet-intel";
        document.getElementById("tp-primary").value = "${DEFAULT_WALLET_ADDRESS}";
        runProbe({ mode: "wallet-intel", address: "${DEFAULT_WALLET_ADDRESS}" });
      };
      document.getElementById("tp-verify").onclick = async () => {
        const status = document.getElementById("tp-verify-status");
        status.textContent = "Verifying on-chain receipt...";
        const r = await fetch("/api/verify-tx", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chain: document.getElementById("tp-chain").value,
            txHash: document.getElementById("tp-tx").value.trim(),
          }),
        });
        const j = await r.json();
        status.innerHTML = j.ok
          ? '<a href="' + j.downloadUrl + '">Verified ($' + j.amountUsd + ' ' + j.tokenSymbol + ') — Download ZIP</a>'
          : "Error: " + (j.error || "Verification failed");
      };
    </script>
  `;

  return layoutHtml({
    title: "TonPulse x402 — Zero-Key TON DEX Swap Quotes, Jetton Rug Audit & Wallet Intel",
    description:
      "Live Ston.fi v1 + DeDust TON DEX swap simulation, Jetton mint/admin rug-pull audits, and scam-jetton wallet intelligence via Base USDC x402 & MCP.",
    canonicalUrl: `${baseUrl}/`,
    bodyHtml,
  });
}

export function renderReportPage(sample, baseUrl = CANONICAL_URL) {
  return layoutHtml({
    title: "TonPulse x402 — Deterministic TON Execution Report",
    description: "Shareable TON DEX swap simulation, Jetton rug audit, and wallet intelligence JSON report.",
    canonicalUrl: `${baseUrl}/report`,
    bodyHtml: `
      <section class="card">
        <h1>TonPulse Execution &amp; Safety Snapshot</h1>
        <p>Deterministic read-only report generated by TonPulse x402 (<a href="/">Run your own probe</a>).</p>
        <pre>${esc(JSON.stringify(sample, null, 2))}</pre>
      </section>
    `,
  });
}

export function renderGuidePage(guide, baseUrl = CANONICAL_URL) {
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return layoutHtml({
    title: `${guide.title} | TonPulse x402`,
    description: guide.description,
    canonicalUrl: `${baseUrl}/guides/${guide.slug}`,
    extraHead: `<script type="application/ld+json">${JSON.stringify(faqLd)}</script>`,
    bodyHtml: `
      <section class="card">
        <span class="pill">TON Execution Guide</span>
        <h1>${esc(guide.title)}</h1>
        <p>${esc(guide.summary)}</p>
        <a href="/" class="btn">Try TonPulse Live Sandbox</a>
      </section>
      <section class="card">
        <h2>Frequently Asked Questions</h2>
        ${guide.faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("")}
      </section>
    `,
  });
}

export function renderBadgeSvg(label = "TonPulse x402", status = "TON DEX Ready") {
  const w1 = 104;
  const w2 = 128;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w1 + w2}" height="20" role="img" aria-label="${esc(label)}: ${esc(status)}">
  <rect width="${w1}" height="20" fill="#07111e"/>
  <rect x="${w1}" width="${w2}" height="20" fill="#0098ea"/>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,sans-serif" font-size="11">
    <text x="${w1 / 2}" y="14">${esc(label)}</text>
    <text x="${w1 + w2 / 2}" y="14" font-weight="bold">${esc(status)}</text>
  </g>
</svg>`;
}
