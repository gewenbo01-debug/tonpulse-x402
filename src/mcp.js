/**
 * Streamable HTTP & stdio MCP Server for TonPulse x402.
 */

import { CANONICAL_URL, PRICING, SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";
import {
  getSampleJettonAudit,
  getSampleSwapQuote,
  getSampleWalletIntel,
  getTonJettonAudit,
  getTonSwapQuote,
  getTonWalletIntel,
  validateJettonParams,
  validateSwapParams,
  validateWalletParams,
} from "./tonEngine.js";
import { buildPaymentRequiredBody, extractPaymentHeader, verifyAndSettleX402 } from "./x402.js";

const TOOL_LIST = [
  {
    name: "get_ton_swap_quote",
    description:
      "Simulate a live TON DEX swap via Ston.fi v1 and compare DeDust vs Ston.fi pool liquidity (or pass sample=true).",
    annotations: {
      title: "TON DEX Swap Quote (Ston.fi & DeDust)",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        offerToken: { type: "string", minLength: 2, maxLength: 68, description: "Symbol (TON, USDT, NOT, DOGS, STON) or TON address" },
        askToken: { type: "string", minLength: 2, maxLength: 68, description: "Symbol or TON Jetton address" },
        units: { type: "string", pattern: "^[0-9]{1,24}$", description: "Input amount in atomic units (e.g. 1000000000 for 1 TON)" },
        slippageBps: { type: "integer", minimum: 1, maximum: 2500, description: "Slippage tolerance in bps (default 100)" },
        sample: { type: "boolean", description: "Return calibrated offline sample without network calls" },
      },
    },
  },
  {
    name: "audit_ton_jetton",
    description:
      "Audit a TON Jetton master contract via TonAPI v2, DeDust & DexScreener for mintability, active admin keys, verification & LP depth.",
    annotations: {
      title: "TON Jetton Mint & Rug-Pull Audit",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        jetton: { type: "string", minLength: 2, maxLength: 68, description: "Jetton symbol (USDT, NOT, DOGS, STON) or EQ... master address" },
        sample: { type: "boolean", description: "Return calibrated offline sample without network calls" },
      },
    },
  },
  {
    name: "inspect_ton_wallet",
    description:
      "Inspect a TON wallet's live TON balance, USD value, contract interfaces & clean Jettons with scam-airdrop spam filtered.",
    annotations: {
      title: "TON Wallet Balance & Scam-Jetton Filter",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        address: { type: "string", minLength: 48, maxLength: 68, description: "TON wallet address (EQ.../UQ.../0:...)" },
        sample: { type: "boolean", description: "Return calibrated offline sample without network calls" },
      },
    },
  },
  {
    name: "get_ton_swap_quote_paid",
    description:
      "Paid x402 endpoint ($0.002 Base USDC): live Ston.fi v1 swap quote + DeDust pool comparison & SHA-256 auditReceipt.",
    annotations: {
      title: "Paid TON Swap Quote (x402)",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        offerToken: { type: "string", minLength: 2, maxLength: 68 },
        askToken: { type: "string", minLength: 2, maxLength: 68 },
        units: { type: "string", pattern: "^[0-9]{1,24}$" },
        slippageBps: { type: "integer", minimum: 1, maximum: 2500 },
      },
    },
  },
  {
    name: "audit_ton_jetton_paid",
    description:
      "Paid x402 endpoint ($0.003 Base USDC): TON Jetton mint/admin rug audit & DEX liquidity check with SHA-256 auditReceipt.",
    annotations: {
      title: "Paid TON Jetton Rug Audit (x402)",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        jetton: { type: "string", minLength: 2, maxLength: 68 },
      },
    },
  },
  {
    name: "inspect_ton_wallet_paid",
    description:
      "Paid x402 endpoint ($0.002 Base USDC): TON wallet balance, interfaces & scam-jetton spam filter with SHA-256 auditReceipt.",
    annotations: {
      title: "Paid TON Wallet Intelligence (x402)",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        address: { type: "string", minLength: 48, maxLength: 68 },
      },
    },
  },
];

export const MCP_TOOLS = TOOL_LIST;

function jsonRpcError(id, code, message) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message } };
}

function toolResult(data, isError = false) {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    structuredContent: data,
    isError,
  };
}

async function runPaidMcpTool({ headers, baseUrl, pathname, amountAtomic, description, runner }) {
  const resourceUrl = `${baseUrl}${pathname}`;
  const paymentPayload = extractPaymentHeader(headers);
  if (!paymentPayload) {
    return toolResult(buildPaymentRequiredBody({ amountAtomic, resourceUrl, description }), true);
  }
  const settled = await verifyAndSettleX402({ paymentPayload, amountAtomic, resourceUrl, description });
  if (!settled.ok) {
    return toolResult(
      {
        ...buildPaymentRequiredBody({ amountAtomic, resourceUrl, description }),
        verificationFailedReason: settled.reason,
      },
      true
    );
  }
  const out = await runner();
  return toolResult({ ...out, x402_settlement: settled.settlement }, false);
}

export async function handleMcpRequest(rpc, { baseUrl = CANONICAL_URL, headers = {} } = {}) {
  if (!rpc || typeof rpc !== "object") {
    return jsonRpcError(null, -32600, "Invalid JSON-RPC request");
  }
  const { id = null, method, params = {} } = rpc;

  if (method === "notifications/initialized") {
    return null;
  }

  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: params?.protocolVersion || "2025-03-26",
        serverInfo: { name: SERVICE_ID, title: SERVICE_NAME, version: SERVICE_VERSION },
        capabilities: { tools: { listChanged: false } },
      },
    };
  }

  if (method === "ping") {
    return { jsonrpc: "2.0", id, result: {} };
  }

  if (method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: TOOL_LIST } };
  }

  if (method === "tools/call") {
    const name = params?.name;
    const args = params?.arguments || {};

    try {
      if (name === "get_ton_swap_quote") {
        if (args.sample) return { jsonrpc: "2.0", id, result: toolResult(getSampleSwapQuote()) };
        const chk = validateSwapParams(args);
        if (!chk.ok) return { jsonrpc: "2.0", id, result: toolResult({ error: chk.error }, true) };
        const data = await getTonSwapQuote(args);
        return { jsonrpc: "2.0", id, result: toolResult(data) };
      }

      if (name === "audit_ton_jetton") {
        if (args.sample) return { jsonrpc: "2.0", id, result: toolResult(getSampleJettonAudit()) };
        const chk = validateJettonParams(args);
        if (!chk.ok) return { jsonrpc: "2.0", id, result: toolResult({ error: chk.error }, true) };
        const data = await getTonJettonAudit(args);
        return { jsonrpc: "2.0", id, result: toolResult(data) };
      }

      if (name === "inspect_ton_wallet") {
        if (args.sample) return { jsonrpc: "2.0", id, result: toolResult(getSampleWalletIntel()) };
        const chk = validateWalletParams(args);
        if (!chk.ok) return { jsonrpc: "2.0", id, result: toolResult({ error: chk.error }, true) };
        const data = await getTonWalletIntel(args);
        return { jsonrpc: "2.0", id, result: toolResult(data) };
      }

      if (name === "get_ton_swap_quote_paid") {
        const chk = validateSwapParams(args);
        if (!chk.ok) return { jsonrpc: "2.0", id, result: toolResult({ error: chk.error }, true) };
        const res = await runPaidMcpTool({
          headers,
          baseUrl,
          pathname: "/api/ton/swap-quote",
          amountAtomic: PRICING.swapQuoteAtomic,
          description: "Live TON Ston.fi/DeDust swap quote ($0.002 Base USDC)",
          runner: () => getTonSwapQuote(args),
        });
        return { jsonrpc: "2.0", id, result: res };
      }

      if (name === "audit_ton_jetton_paid") {
        const chk = validateJettonParams(args);
        if (!chk.ok) return { jsonrpc: "2.0", id, result: toolResult({ error: chk.error }, true) };
        const res = await runPaidMcpTool({
          headers,
          baseUrl,
          pathname: "/api/ton/jetton-audit",
          amountAtomic: PRICING.jettonAuditAtomic,
          description: "TON Jetton mint/admin rug audit ($0.003 Base USDC)",
          runner: () => getTonJettonAudit(args),
        });
        return { jsonrpc: "2.0", id, result: res };
      }

      if (name === "inspect_ton_wallet_paid") {
        const chk = validateWalletParams(args);
        if (!chk.ok) return { jsonrpc: "2.0", id, result: toolResult({ error: chk.error }, true) };
        const res = await runPaidMcpTool({
          headers,
          baseUrl,
          pathname: "/api/ton/wallet-intel",
          amountAtomic: PRICING.walletIntelAtomic,
          description: "TON wallet balance & scam-jetton filter ($0.002 Base USDC)",
          runner: () => getTonWalletIntel(args),
        });
        return { jsonrpc: "2.0", id, result: res };
      }

      return jsonRpcError(id, -32601, `Unknown tool: ${name}`);
    } catch (err) {
      return { jsonrpc: "2.0", id, result: toolResult({ error: err?.message || String(err) }, true) };
    }
  }

  return jsonRpcError(id, -32601, `Method not found: ${method}`);
}
