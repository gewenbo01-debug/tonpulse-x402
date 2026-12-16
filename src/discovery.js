/**
 * Discovery descriptors for TonPulse x402: /.well-known/x402.json, /.well-known/mcp.json, /openapi.json, /llms.txt
 */

import {
  BASE_USDC_ADDRESS,
  CANONICAL_URL,
  DEFAULT_ASK_TOKEN,
  DEFAULT_JETTON_ADDRESS,
  DEFAULT_OFFER_TOKEN,
  DEFAULT_SWAP_UNITS,
  DEFAULT_WALLET_ADDRESS,
  GITHUB_REPO_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAY_TO_ADDRESS,
  PRICING,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import { getSampleJettonAudit, getSampleSwapQuote, getSampleWalletIntel } from "./tonEngine.js";

function buildAccept(amountAtomic, description, resourceUrl) {
  return [
    {
      scheme: "exact",
      network: "eip155:8453",
      amount: String(amountAtomic),
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      maxTimeoutSeconds: 120,
      extra: {
        name: "USD Coin",
        version: "2",
        resource: resourceUrl,
        description,
      },
    },
  ];
}

export function buildX402Catalog(baseUrl = CANONICAL_URL) {
  const endpoints = [
    {
      method: "GET",
      url: `${baseUrl}/api/ton/swap-quote`,
      pricing: "$0.002 USDC (Base)",
      description:
        "Live TON DEX swap quote via Ston.fi v1 simulation + DeDust/DexScreener pool depth comparison ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.swapQuoteAtomic,
        "Live TON Ston.fi/DeDust DEX swap quote & slippage guard ($0.002 Base USDC)",
        `${baseUrl}/api/ton/swap-quote`
      ),
    },
    {
      method: "GET",
      url: `${baseUrl}/api/ton/jetton-audit`,
      pricing: "$0.003 USDC (Base)",
      description:
        "TON Jetton mintability, admin revocation, whitelist verification & Ston.fi/DeDust liquidity rug-pull audit ($0.003 Base USDC)",
      accepts: buildAccept(
        PRICING.jettonAuditAtomic,
        "TON Jetton mint/admin rug-pull & liquidity safety audit ($0.003 Base USDC)",
        `${baseUrl}/api/ton/jetton-audit`
      ),
    },
    {
      method: "GET",
      url: `${baseUrl}/api/ton/wallet-intel`,
      pricing: "$0.002 USDC (Base)",
      description:
        "TON wallet balance, contract interfaces & scam-jetton airdrop spam filter via TonAPI + TonCenter ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.walletIntelAtomic,
        "TON wallet balance & scam-jetton spam filter ($0.002 Base USDC)",
        `${baseUrl}/api/ton/wallet-intel`
      ),
    },
  ];

  return {
    version: "x402/2",
    x402Version: 2,
    service: `${SERVICE_NAME} — TON DEX Ston.fi/DeDust Swap Quote, Jetton Rug Audit & Wallet Intel`,
    payTo: PAY_TO_ADDRESS,
    network: "eip155:8453",
    sampleUrl: `${baseUrl}/api/sample/quote`,
    resources: [
      `${baseUrl}/api/ton/swap-quote`,
      `${baseUrl}/api/ton/jetton-audit`,
      `${baseUrl}/api/ton/wallet-intel`,
    ],
    accepts: endpoints[0].accepts,
    provider: {
      name: SERVICE_NAME,
      description:
        "Zero-API-key TON DEX Ston.fi/DeDust swap simulation, Jetton mint/admin rug-pull audit & wallet scam-token intelligence via Base USDC x402 or MCP.",
      ens: "gewenbo.eth",
      wallet: PAY_TO_ADDRESS,
      url: baseUrl,
      github: GITHUB_REPO_URL,
      paymentPortal: PAYMENT_PORTAL,
      bundleHub: HUB_URL,
    },
    mcp: {
      transport: "streamable-http",
      url: `${baseUrl}/mcp`,
      tools: [
        "get_ton_swap_quote",
        "audit_ton_jetton",
        "inspect_ton_wallet",
        "get_ton_swap_quote_paid",
        "audit_ton_jetton_paid",
        "inspect_ton_wallet_paid",
      ],
    },
    endpoints,
  };
}

export function buildMcpManifest(baseUrl = CANONICAL_URL) {
  return {
    name: SERVICE_NAME,
    id: `io.github.gewenbo01-debug/${SERVICE_ID}`,
    version: SERVICE_VERSION,
    description:
      "Zero-API-key TON Ston.fi/DeDust swap quotes, Jetton rug/mint audit, and wallet scam-jetton intelligence.",
    transport: "streamable-http",
    endpoint: `${baseUrl}/mcp`,
    registryName: `io.github.gewenbo01-debug/${SERVICE_ID}`,
    homepage: baseUrl,
    repository: GITHUB_REPO_URL,
  };
}

export function buildOpenApiSpec(baseUrl = CANONICAL_URL) {
  return {
    openapi: "3.1.0",
    info: {
      title: `${SERVICE_NAME} API`,
      version: SERVICE_VERSION,
      description:
        "Zero-API-key TON DEX Ston.fi/DeDust swap simulation, Jetton mint/admin rug-pull audit, and wallet scam-jetton intelligence via Base USDC x402 or MCP.",
      "x-guidance":
        "Use FREE /api/sample/quote, /api/sample/jetton-audit, and /api/sample/wallet-intel to inspect response schemas. Use PAID /api/ton/swap-quote ($0.002), /api/ton/jetton-audit ($0.003), or /api/ton/wallet-intel ($0.002) via Base USDC x402.",
      contact: { name: "Gewenbo", url: PAYMENT_PORTAL },
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: {
          operationId: "healthCheck",
          summary: "Service health & payment config",
          security: [],
          responses: { "200": { description: "Healthy service status" } },
        },
      },
      "/api/sample/quote": {
        get: {
          operationId: "sampleTonSwapQuote",
          summary: "Free TON Ston.fi/DeDust swap quote sample",
          security: [],
          responses: {
            "200": {
              description: "Sample TON swap quote",
              content: { "application/json": { example: getSampleSwapQuote() } },
            },
          },
        },
      },
      "/api/sample/jetton-audit": {
        get: {
          operationId: "sampleTonJettonAudit",
          summary: "Free TON Jetton mint/admin rug-pull audit sample",
          security: [],
          responses: {
            "200": {
              description: "Sample TON Jetton audit",
              content: { "application/json": { example: getSampleJettonAudit() } },
            },
          },
        },
      },
      "/api/sample/wallet-intel": {
        get: {
          operationId: "sampleTonWalletIntel",
          summary: "Free TON wallet balance & scam-jetton filter sample",
          security: [],
          responses: {
            "200": {
              description: "Sample TON wallet intelligence",
              content: { "application/json": { example: getSampleWalletIntel() } },
            },
          },
        },
      },
      "/api/ton/swap-quote": {
        get: {
          operationId: "getTonSwapQuoteX402",
          summary: "Live Ston.fi v1 + DeDust TON DEX swap quote ($0.002 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.002", currency: "USD" },
          },
          parameters: [
            { name: "offerToken", in: "query", required: false, schema: { type: "string", default: DEFAULT_OFFER_TOKEN } },
            { name: "askToken", in: "query", required: false, schema: { type: "string", default: DEFAULT_ASK_TOKEN } },
            { name: "units", in: "query", required: false, schema: { type: "string", default: DEFAULT_SWAP_UNITS } },
            { name: "slippageBps", in: "query", required: false, schema: { type: "string", default: "100" } },
          ],
          responses: {
            "200": {
              description: "TON DEX swap simulation & liquidity comparison",
              content: { "application/json": { example: getSampleSwapQuote() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
        post: {
          operationId: "postTonSwapQuoteX402",
          summary: "Live Ston.fi v1 + DeDust TON DEX swap quote via POST ($0.002 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.002", currency: "USD" },
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    offerToken: { type: "string", default: DEFAULT_OFFER_TOKEN },
                    askToken: { type: "string", default: DEFAULT_ASK_TOKEN },
                    units: { type: "string", default: DEFAULT_SWAP_UNITS },
                    slippageBps: { type: "number", default: 100 },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "TON DEX swap simulation",
              content: { "application/json": { example: getSampleSwapQuote() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
      },
      "/api/ton/jetton-audit": {
        get: {
          operationId: "getTonJettonAuditX402",
          summary: "TON Jetton mintability, admin & DEX liquidity rug audit ($0.003 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.003", currency: "USD" },
          },
          parameters: [
            { name: "jetton", in: "query", required: false, schema: { type: "string", default: DEFAULT_JETTON_ADDRESS } },
          ],
          responses: {
            "200": {
              description: "TON Jetton security audit",
              content: { "application/json": { example: getSampleJettonAudit() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
        post: {
          operationId: "postTonJettonAuditX402",
          summary: "TON Jetton rug audit via POST ($0.003 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.003", currency: "USD" },
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    jetton: { type: "string", default: DEFAULT_JETTON_ADDRESS },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "TON Jetton security audit",
              content: { "application/json": { example: getSampleJettonAudit() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
      },
      "/api/ton/wallet-intel": {
        get: {
          operationId: "getTonWalletIntelX402",
          summary: "TON wallet balance, interfaces & scam-jetton spam filter ($0.002 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.002", currency: "USD" },
          },
          parameters: [
            { name: "address", in: "query", required: false, schema: { type: "string", default: DEFAULT_WALLET_ADDRESS } },
          ],
          responses: {
            "200": {
              description: "TON wallet balance & scam-filtered Jettons",
              content: { "application/json": { example: getSampleWalletIntel() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
        post: {
          operationId: "postTonWalletIntelX402",
          summary: "TON wallet intelligence via POST ($0.002 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.002", currency: "USD" },
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    address: { type: "string", default: DEFAULT_WALLET_ADDRESS },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "TON wallet balance & scam-filtered Jettons",
              content: { "application/json": { example: getSampleWalletIntel() } },
            },
            "402": { description: "Payment Required (Base USDC x402)" },
          },
        },
      },
      "/mcp": {
        post: {
          operationId: "mcpEndpoint",
          summary: "Streamable HTTP MCP server (6 read-only tools)",
          security: [],
          responses: { "200": { description: "JSON-RPC 2.0 MCP response" } },
        },
      },
    },
  };
}

export function buildLlmsTxt(baseUrl = CANONICAL_URL) {
  return `# ${SERVICE_NAME}
> Zero-API-key TON DEX Ston.fi/DeDust swap quote, Jetton mint/admin rug-pull audit, and wallet scam-token intelligence via x402 Base USDC & MCP.

## Base URL
${baseUrl}

## Paid x402 Endpoints (Base USDC eip155:8453)
- GET/POST ${baseUrl}/api/ton/swap-quote ($0.002) — Live Ston.fi v1 swap simulation + DeDust/DexScreener pool comparison
- GET/POST ${baseUrl}/api/ton/jetton-audit ($0.003) — TonAPI v2 + DeDust + DexScreener Jetton mintability, admin revocation & rug safety
- GET/POST ${baseUrl}/api/ton/wallet-intel ($0.002) — TonAPI v2 + TonCenter failover wallet balance & scam-jetton spam filter

## Free Endpoints & MCP
- GET ${baseUrl}/api/sample/quote
- GET ${baseUrl}/api/sample/jetton-audit
- GET ${baseUrl}/api/sample/wallet-intel
- POST ${baseUrl}/mcp (Streamable HTTP MCP · 6 read-only tools)
- GET ${baseUrl}/api/sample-kit (Free 2-file starter ZIP)

## $19 TonPulse TON Guard Kit ZIP (8 production files)
Pay $19 USDC/USDT on Base, Arbitrum, Optimism, Polygon, or Ethereum to ${PAY_TO_ADDRESS} (gewenbo.eth), or $19 via PayPal (https://paypal.me/gewenbo888/19), then verify txHash at POST ${baseUrl}/api/verify-tx.
Or unlock all kits in the $59 Sovereign AI Bundle at ${HUB_URL}.
`;
}
