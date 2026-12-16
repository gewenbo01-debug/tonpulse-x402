/**
 * Core configuration for TonPulse x402.
 */

export const SERVICE_ID = "tonpulse-x402";
export const SERVICE_NAME = "TonPulse x402";
export const SERVICE_VERSION = "1.0.0";
export const CANONICAL_URL = "https://tonpulse.psyverse.fun";
export const GITHUB_REPO_URL = "https://github.com/gewenbo01-debug/tonpulse-x402";
export const GLAMA_CONNECTOR_URL =
  "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/tonpulse-x402";
export const GLAMA_BADGE_URL =
  "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/tonpulse-x402/badges/score.svg";
export const HUB_URL = "https://sovereign-ai.psyverse.fun";

export const PAY_TO_ADDRESS = "0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C";
export const BASE_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const FACILITATOR_URL = process.env.X402_FACILITATOR_URL || "https://facilitator.payai.network";
export const PAYMENT_PORTAL = "https://psyverse.fun/payment";
export const PAYPAL_URL = "https://paypal.me/gewenbo888/19";

export const LICENSE_SIGNING_SECRET =
  process.env.TONPULSE_LICENSE_SECRET || "tonpulse-x402-ton-guard-kit-secret-2026";

export const PRICING = {
  swapQuoteAtomic: "2000", // $0.002 USDC on Base
  jettonAuditAtomic: "3000", // $0.003 USDC on Base
  walletIntelAtomic: "2000", // $0.002 USDC on Base
  kitUsd: 19,
  kitAtomic: 19_000_000,
};

export const STONFI_SIMULATE_URL = "https://api.ston.fi/v1/swap/simulate";
export const STONFI_POOLS_URL = "https://api.ston.fi/v1/pools/by_market";
export const DEDUST_JETTON_META_URL = "https://api.dedust.io/v2/jettons";
export const TONAPI_BASE_URL = "https://tonapi.io/v2";
export const TONCENTER_ADDR_URL = "https://toncenter.com/api/v2/getAddressInformation";
export const DEXSCREENER_TOKENS_URL = "https://api.dexscreener.com/latest/dex/tokens/";

export const NATIVE_TON_STONFI = "EQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM9c";

export const KNOWN_TON_TOKENS = {
  TON: { address: NATIVE_TON_STONFI, decimals: 9, symbol: "TON", isNative: true },
  USDT: { address: "EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs", decimals: 6, symbol: "USD₮" },
  "USD₮": { address: "EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs", decimals: 6, symbol: "USD₮" },
  NOT: { address: "EQAvlWFDxGF2lXm67y4yzC17wYKD9A0guwPkMs1gOsM__NOT", decimals: 9, symbol: "NOT" },
  DOGS: { address: "EQCvxJy4eG8hyHBFsZ7eePxrRsUQSFE_jpptRAYBmcG_DOGS", decimals: 9, symbol: "DOGS" },
  STON: { address: "EQA2kCVNwVsil2EM2mB0SkXytxCqQjS4mttjDpnXmwG9T6bO", decimals: 9, symbol: "STON" },
  SCALE: { address: "EQAY4YCMJHL8BPwrwYg0l6ywkTrXmf1YJALG9BLQTCW61cXT", decimals: 9, symbol: "SCALE" },
  HMSTR: { address: "EQAJ8uWd7EBqsmpSWaRdf_I-8R8-XHwh3gsNKhy-UrdrPcUo", decimals: 9, symbol: "HMSTR" },
  CATI: { address: "EQD-cvR0Nz6XAyRBvbhz-abTrRC6sI5tvHvvpeQraV9UAAD7", decimals: 9, symbol: "CATI" },
  MAJOR: { address: "EQCuPm01HldiduQ55xaBF_1kaW_WAUy5DHey8suqzU_MAJOR", decimals: 9, symbol: "MAJOR" },
  PX: { address: "EQB420yQsZobGcy0VYDfSKHpG2QQlw-j1f_tPu1J488I__PX", decimals: 9, symbol: "PX" },
};

export const DEFAULT_OFFER_TOKEN = "TON";
export const DEFAULT_ASK_TOKEN = "USDT";
export const DEFAULT_SWAP_UNITS = "1000000000"; // 1 TON
export const DEFAULT_JETTON_ADDRESS = KNOWN_TON_TOKENS.USDT.address;
export const DEFAULT_WALLET_ADDRESS = "EQCD39VS5jcptHL8vMjEXrzGaRcCVYto7HUn4bpAOg8xqB2N"; // TON Foundation

export const EVM_PAYMENT_CHAINS = {
  base: {
    name: "Base Mainnet",
    chainId: 8453,
    rpcUrl: "https://mainnet.base.org",
    rpcUrls: ["https://mainnet.base.org", "https://base-rpc.publicnode.com", "https://1rpc.io/base"],
    tokens: { USDC: { address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", decimals: 6 } },
    explorer: "https://basescan.org/tx/",
  },
  arbitrum: {
    name: "Arbitrum One",
    chainId: 42161,
    rpcUrl: "https://arb1.arbitrum.io/rpc",
    rpcUrls: ["https://arb1.arbitrum.io/rpc", "https://arbitrum-one-rpc.publicnode.com", "https://1rpc.io/arb"],
    tokens: {
      USDC: { address: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831", decimals: 6 },
      USDT: { address: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9", decimals: 6 },
    },
    explorer: "https://arbiscan.io/tx/",
  },
  optimism: {
    name: "Optimism",
    chainId: 10,
    rpcUrl: "https://mainnet.optimism.io",
    rpcUrls: ["https://mainnet.optimism.io", "https://optimism-rpc.publicnode.com", "https://1rpc.io/op"],
    tokens: {
      USDC: { address: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85", decimals: 6 },
      USDT: { address: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58", decimals: 6 },
    },
    explorer: "https://optimistic.etherscan.io/tx/",
  },
  polygon: {
    name: "Polygon PoS",
    chainId: 137,
    rpcUrl: "https://polygon-bor-rpc.publicnode.com",
    rpcUrls: ["https://polygon-bor-rpc.publicnode.com", "https://1rpc.io/matic", "https://polygon-rpc.com"],
    tokens: {
      USDC: { address: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359", decimals: 6 },
      USDT: { address: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F", decimals: 6 },
    },
    explorer: "https://polygonscan.com/tx/",
  },
  ethereum: {
    name: "Ethereum Mainnet",
    chainId: 1,
    rpcUrl: "https://ethereum-rpc.publicnode.com",
    rpcUrls: ["https://ethereum-rpc.publicnode.com", "https://1rpc.io/eth", "https://cloudflare-eth.com"],
    tokens: {
      USDC: { address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", decimals: 6 },
      USDT: { address: "0xdAC17F958D2ee523a2206206994597C13D831ec7", decimals: 6 },
    },
    explorer: "https://etherscan.io/tx/",
  },
};

export const TONPULSE_GUIDES = [
  {
    slug: "ton-dex-stonfi-dedust-swap-quote-api",
    title: "Zero-Key TON DEX Swap Quotes: Comparing Ston.fi & DeDust Without $99/mo Plans",
    description:
      "How autonomous trading bots simulate Ston.fi v1 swaps, verify DeDust pool liquidity, and avoid jUSDT vs native USD₮ mixups over x402.",
    summary:
      "TON trading agents frequently quote the wrong bridged USDT or hit shallow DeDust/Ston.fi pools. Comparing Ston.fi swap simulation with live multi-DEX TVL prevents toxic slippage.",
    faqs: [
      {
        q: "Why does TonPulse distinguish native USD₮ from legacy bridged jUSDT?",
        a: "Native Tether USD₮ on TON (EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs) has 6 decimals and deepest liquidity, while legacy jUSDT (EQCQfEu9...) uses 9 decimals and separate pools.",
      },
      {
        q: "Can agents pass tickers like TON, USDT, NOT, DOGS, or STON?",
        a: "Yes. TonPulse resolves 10 major TON symbols automatically while validating arbitrary EQ.../UQ... user-friendly or 0:... raw TON addresses.",
      },
    ],
  },
  {
    slug: "ton-jetton-mintable-admin-rug-pull-audit",
    title: "Auditing TON Jettons Before Swapping: Mintability, Admin Revocation & Whitelists",
    description:
      "Inspect TonAPI v2 Jetton master state, DeDust metadata, and DexScreener pool liquidity before letting agents buy Telegram ecosystem tokens.",
    summary:
      "Unrevoked Jetton admin keys allow infinite supply minting even after LP looks healthy. Auditing admin_address and verification flags stops rug-pulls pre-trade.",
    faqs: [
      {
        q: "What does a revoked admin address look like on TON?",
        a: "A revoked Jetton master sets admin to 0:0000000000000000000000000000000000000000000000000000000000000000, preventing new minting even if mintable metadata was previously true.",
      },
      {
        q: "Why check both TonAPI verification and DexScreener liquidity?",
        a: "TonAPI whitelist status confirms community/explorer verification while DexScreener shows real-time Ston.fi and DeDust USD depth and 24h volume.",
      },
    ],
  },
  {
    slug: "filtering-scam-jetton-airdrops-ton-wallets",
    title: "Filtering Malicious Scam Jetton Airdrops in TON Wallet Monitoring Bots",
    description:
      "How TON wallet agents separate real Jetton balances from phishing airdrop spam flagged by TonAPI is_scam and unverified masters.",
    summary:
      "Active TON wallets receive dozens of spam Jettons advertising phishing URLs in token names. Filtering is_scam flags protects downstream LLM agents from prompt-injection links.",
    faqs: [
      {
        q: "Does TonPulse fall back if TonAPI is rate-limited?",
        a: "Yes. TonPulse queries TonAPI v2 first and automatically fails over to TonCenter v2 getAddressInformation for core TON balance and contract state.",
      },
      {
        q: "What wallet contract types are reported?",
        a: "TonPulse surfaces wallet interfaces such as wallet_v4r2, wallet_v5r1, highload_wallet_v3, plus active/uninit/frozen account status.",
      },
    ],
  },
  {
    slug: "ton-slippage-and-price-impact-protection",
    title: "Sizing Slippage Tolerance & Price Impact Bounds on TON AMM Pools",
    description:
      "Prevent MEV and thin-pool losses on Ston.fi v1 swaps by checking price_impact, fee_units, and minReceivedAtomic before signing BOCs.",
    summary:
      "Blind 5% slippage on Telegram mini-app meme pairs invites sandwich losses. Simulating exact ask_units and price_impact enforces deterministic execution bounds.",
    faqs: [
      {
        q: "How is slippage passed to TonPulse /api/ton/swap-quote?",
        a: "Pass slippageTolerance (e.g. 0.01 for 1%, default 0.01) or slippageBps (e.g. 100 for 1%). TonPulse returns exact minReceivedAtomic from Ston.fi v1 simulation.",
      },
      {
        q: "Does TonPulse ever ask for TON mnemonics or private keys?",
        a: "Never. TonPulse is 100% read-only and non-custodial across swap simulation, Jetton audits, and wallet inspection.",
      },
    ],
  },
  {
    slug: "mcp-and-x402-ton-agent-integration",
    title: "Connecting TON Trading & Treasury Agents via Streamable HTTP MCP & x402",
    description:
      "Run TonPulse in Claude Desktop, Cursor, or autonomous Node/Python bots via /mcp, npx --stdio, or pay-per-call Base USDC x402.",
    summary:
      "Replace $99/mo multi-chain indexer tiers with $0.002-$0.003 pay-per-call Base USDC x402 endpoints or the $19 self-hosted 8-file TON Guard Kit.",
    faqs: [
      {
        q: "Can I run TonPulse locally over MCP stdio?",
        a: "Yes. Run npx -y github:gewenbo01-debug/tonpulse-x402 --stdio to expose all 6 read-only TON tools locally.",
      },
      {
        q: "What is included in the $19 TonPulse TON Guard Kit?",
        a: "An 8-file zero-dependency Node.js + Python toolkit covering Ston.fi/DeDust swap simulation, Jetton rug screening, wallet spam filtering, and x402 client helpers.",
      },
    ],
  },
];
