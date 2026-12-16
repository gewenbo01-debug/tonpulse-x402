#!/usr/bin/env node
/**
 * TonPulse x402 CLI & local stdio MCP server.
 */

import readline from "node:readline";
import { CANONICAL_URL, DEFAULT_JETTON_ADDRESS, DEFAULT_WALLET_ADDRESS } from "../src/config.js";
import { handleMcpRequest } from "../src/mcp.js";
import {
  getSampleJettonAudit,
  getSampleSwapQuote,
  getSampleWalletIntel,
  getTonJettonAudit,
  getTonSwapQuote,
  getTonWalletIntel,
} from "../src/tonEngine.js";

function runStdioMcp() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const rpc = JSON.parse(trimmed);
      const res = await handleMcpRequest(rpc, { baseUrl: CANONICAL_URL, headers: {} });
      if (res !== null) process.stdout.write(`${JSON.stringify(res)}\n`);
    } catch (err) {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } })}\n`
      );
    }
  });
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--stdio")) {
    runStdioMcp();
    return;
  }

  if (args.includes("--sample")) {
    console.log(
      JSON.stringify(
        {
          quote: getSampleSwapQuote(),
          jettonAudit: getSampleJettonAudit(),
          walletIntel: getSampleWalletIntel(),
        },
        null,
        2
      )
    );
    return;
  }

  const quoteIdx = args.indexOf("--quote");
  if (quoteIdx >= 0) {
    const offerToken = args[quoteIdx + 1] || "TON";
    const askToken = args[quoteIdx + 2] || "USDT";
    const units = args[quoteIdx + 3] || "1000000000";
    const out = await getTonSwapQuote({ offerToken, askToken, units });
    console.log(JSON.stringify(out, null, 2));
    return;
  }

  const auditIdx = args.indexOf("--audit");
  if (auditIdx >= 0) {
    const jetton = args[auditIdx + 1] || DEFAULT_JETTON_ADDRESS;
    const out = await getTonJettonAudit({ jetton });
    console.log(JSON.stringify(out, null, 2));
    return;
  }

  const walletIdx = args.indexOf("--wallet");
  if (walletIdx >= 0) {
    const address = args[walletIdx + 1] || DEFAULT_WALLET_ADDRESS;
    const out = await getTonWalletIntel({ address });
    console.log(JSON.stringify(out, null, 2));
    return;
  }

  console.log(`TonPulse x402 CLI (${CANONICAL_URL})
Usage:
  tonpulse-x402 --sample
  tonpulse-x402 --quote <TON|addr> <USDT|NOT|addr> [atomicUnits]
  tonpulse-x402 --audit <USDT|NOT|DOGS|EQ...addr>
  tonpulse-x402 --wallet <EQ...|UQ...|0:...addr>
  tonpulse-x402 --stdio`);
}

main().catch((err) => {
  console.error(JSON.stringify({ error: err.message }));
  process.exit(1);
});
