/**
 * Production code files included in the $19 TonPulse TON Guard Kit ZIP & Free 2-File Sample Kit.
 */

export function buildSampleKitFiles() {
  return [
    {
      name: "README.txt",
      content: `TonPulse Free Sample Kit (2 Files)
Live Service: https://tonpulse.psyverse.fun
MCP Endpoint: https://tonpulse.psyverse.fun/mcp

Upgrade to the $19 8-file TonPulse TON Guard Kit or $59 Sovereign AI Bundle (https://sovereign-ai.psyverse.fun)
for Ston.fi/DeDust routing, Jetton mint/admin rug guards, wallet scam-airdrop filtering, and x402 Base USDC helpers.
`,
    },
    {
      name: "quick-ton-probe.mjs",
      content: `// Zero-dependency TON Ston.fi v1 swap simulation quick probe
const url = "https://api.ston.fi/v1/swap/simulate?offer_address=EQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM9c&ask_address=EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs&units=1000000000&slippage_tolerance=0.01";
const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
console.log(await res.json());
`,
    },
  ];
}

export function buildTonPulseKitFiles() {
  return [
    {
      name: "README.md",
      content: `# TonPulse TON Guard Kit (v1.0)
Zero-dependency Node.js + Python toolkit for TON DEX swap simulation (Ston.fi + DeDust),
Jetton mint/admin rug-pull prevention, scam-jetton wallet filtering, and x402 Base USDC calls.
`,
    },
    {
      name: "ton-token-registry.mjs",
      content: `export const NATIVE_TON_STONFI = "EQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM9c";
export const TON_TOKENS = {
  TON: { address: NATIVE_TON_STONFI, decimals: 9 },
  USDT: { address: "EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs", decimals: 6 },
  NOT: { address: "EQAvlWFDxGF2lXm67y4yzC17wYKD9A0guwPkMs1gOsM__NOT", decimals: 9 },
  DOGS: { address: "EQCvxJy4eG8hyHBFsZ7eePxrRsUQSFE_jpptRAYBmcG_DOGS", decimals: 9 },
  STON: { address: "EQA2kCVNwVsil2EM2mB0SkXytxCqQjS4mttjDpnXmwG9T6bO", decimals: 9 },
};
`,
    },
    {
      name: "stonfi-quote-guard.mjs",
      content: `export async function simulateStonfiSwap({ offerAddress, askAddress, units, slippageTolerance = 0.01 }) {
  const url = \`https://api.ston.fi/v1/swap/simulate?offer_address=\${encodeURIComponent(offerAddress)}&ask_address=\${encodeURIComponent(askAddress)}&units=\${encodeURIComponent(units)}&slippage_tolerance=\${slippageTolerance}\`;
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
  if (!res.ok) throw new Error(\`Ston.fi error \${res.status}\`);
  const data = await res.json();
  if (Number(data.price_impact || 0) >= 0.02) throw new Error("Price impact >= 2% abort threshold");
  return data;
}
`,
    },
    {
      name: "jetton-rug-gate.mjs",
      content: `const ZERO_RAW = "0:0000000000000000000000000000000000000000000000000000000000000000";
export async function checkJettonSafe(jettonAddress) {
  const res = await fetch(\`https://tonapi.io/v2/jettons/\${encodeURIComponent(jettonAddress)}\`);
  if (!res.ok) throw new Error(\`TonAPI error \${res.status}\`);
  const j = await res.json();
  const adminRevoked = !j.admin?.address || j.admin.address === ZERO_RAW;
  return {
    symbol: j.metadata?.symbol,
    verification: j.verification,
    mintable: Boolean(j.mintable),
    adminRevoked,
    allowTrade: j.verification !== "blacklist" && (!j.mintable || adminRevoked || j.verification === "whitelist"),
  };
}
`,
    },
    {
      name: "wallet-scam-filter.mjs",
      content: `export async function getCleanWalletJettons(tonAddress) {
  const res = await fetch(\`https://tonapi.io/v2/accounts/\${encodeURIComponent(tonAddress)}/jettons\`);
  if (!res.ok) throw new Error(\`TonAPI jettons error \${res.status}\`);
  const data = await res.json();
  return (data.balances || []).filter((b) => !b.wallet_address?.is_scam && b.jetton?.verification !== "blacklist");
}
`,
    },
    {
      name: "toncenter-failover.mjs",
      content: `export async function getTonBalanceFailover(address) {
  const r1 = await fetch(\`https://tonapi.io/v2/accounts/\${encodeURIComponent(address)}\`);
  if (r1.ok) return r1.json();
  const r2 = await fetch(\`https://toncenter.com/api/v2/getAddressInformation?address=\${encodeURIComponent(address)}\`);
  if (!r2.ok) throw new Error("Both TonAPI and TonCenter failed");
  return r2.json();
}
`,
    },
    {
      name: "tonpulse_x402_client.py",
      content: `import urllib.request, json

def probe_tonpulse(endpoint="https://tonpulse.psyverse.fun/api/sample/quote"):
    with urllib.request.urlopen(endpoint, timeout=10) as r:
        return json.loads(r.read().decode())

if __name__ == "__main__":
    print(json.dumps(probe_tonpulse(), indent=2))
`,
    },
    {
      name: "mcp-claude-config.json",
      content: `{
  "mcpServers": {
    "tonpulse": {
      "url": "https://tonpulse.psyverse.fun/mcp"
    }
  }
}
`,
    },
  ];
}
