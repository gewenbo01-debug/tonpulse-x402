/**
 * Zero-API-key TON DEX swap simulation (Ston.fi v1 + DeDust/DexScreener),
 * Jetton mint/admin rug audit (TonAPI v2 + DeDust), and wallet intelligence.
 */

import crypto from "node:crypto";
import {
  DEDUST_JETTON_META_URL,
  DEFAULT_ASK_TOKEN,
  DEFAULT_JETTON_ADDRESS,
  DEFAULT_OFFER_TOKEN,
  DEFAULT_SWAP_UNITS,
  DEFAULT_WALLET_ADDRESS,
  DEXSCREENER_TOKENS_URL,
  KNOWN_TON_TOKENS,
  NATIVE_TON_STONFI,
  STONFI_POOLS_URL,
  STONFI_SIMULATE_URL,
  TONAPI_BASE_URL,
  TONCENTER_ADDR_URL,
} from "./config.js";

const FRIENDLY_TON_RE = /^[EUk0]Q[A-Za-z0-9_-]{46}$/;
const RAW_TON_RE = /^-?[0-9]+:[0-9a-fA-F]{64}$/;
const ZERO_RAW_ADDR = "0:0000000000000000000000000000000000000000000000000000000000000000";

function sha256Receipt(payload) {
  return crypto.createHash("sha256").update(JSON.stringify(payload)).digest("hex");
}

export function isValidTonAddress(addr) {
  if (typeof addr !== "string") return false;
  const s = addr.trim();
  return FRIENDLY_TON_RE.test(s) || RAW_TON_RE.test(s);
}

export function resolveTonToken(tokenInput) {
  if (!tokenInput || typeof tokenInput !== "string") return null;
  const trimmed = tokenInput.trim();
  const upper = trimmed.toUpperCase();
  if (KNOWN_TON_TOKENS[upper]) {
    return { ...KNOWN_TON_TOKENS[upper], resolvedFrom: upper };
  }
  if (KNOWN_TON_TOKENS[trimmed]) {
    return { ...KNOWN_TON_TOKENS[trimmed], resolvedFrom: trimmed };
  }
  if (isValidTonAddress(trimmed)) {
    return {
      address: trimmed,
      decimals: null,
      symbol: trimmed.slice(0, 6) + "..." + trimmed.slice(-4),
      isNative: trimmed === NATIVE_TON_STONFI,
      resolvedFrom: "address",
    };
  }
  return null;
}

export function validateSwapParams(params = {}) {
  const offerInput = params.offerToken || params.offerAddress || params.from || DEFAULT_OFFER_TOKEN;
  const askInput = params.askToken || params.askAddress || params.to || DEFAULT_ASK_TOKEN;
  const offer = resolveTonToken(offerInput);
  const ask = resolveTonToken(askInput);
  if (!offer) return { ok: false, error: `Invalid offerToken: ${offerInput}` };
  if (!ask) return { ok: false, error: `Invalid askToken: ${askInput}` };
  if (offer.address === ask.address) {
    return { ok: false, error: "offerToken and askToken must be different assets." };
  }

  let units = String(params.units ?? params.amount ?? DEFAULT_SWAP_UNITS).trim();
  if (params.amountUi !== undefined && params.amountUi !== null && params.amountUi !== "") {
    const uiNum = Number(params.amountUi);
    if (!Number.isFinite(uiNum) || uiNum <= 0 || uiNum > 1e9) {
      return { ok: false, error: "amountUi must be a positive number <= 1e9." };
    }
    const dec = offer.decimals ?? 9;
    units = String(Math.round(uiNum * 10 ** dec));
  }
  if (!/^[0-9]{1,24}$/.test(units) || BigInt(units) <= 0n) {
    return { ok: false, error: "units must be a positive integer string in atomic units." };
  }

  let slippageTolerance = 0.01;
  if (params.slippageBps !== undefined && params.slippageBps !== null && params.slippageBps !== "") {
    const bps = Number(params.slippageBps);
    if (!Number.isFinite(bps) || bps < 1 || bps > 2500) {
      return { ok: false, error: "slippageBps must be between 1 and 2500." };
    }
    slippageTolerance = Number((bps / 10000).toFixed(4));
  } else if (
    params.slippageTolerance !== undefined &&
    params.slippageTolerance !== null &&
    params.slippageTolerance !== ""
  ) {
    const tol = Number(params.slippageTolerance);
    if (!Number.isFinite(tol) || tol <= 0 || tol > 0.25) {
      return { ok: false, error: "slippageTolerance must be > 0 and <= 0.25." };
    }
    slippageTolerance = tol;
  }

  return { ok: true, offer, ask, units, slippageTolerance };
}

export function validateJettonParams(params = {}) {
  const raw = params.jetton || params.address || params.token || DEFAULT_JETTON_ADDRESS;
  const resolved = resolveTonToken(raw);
  if (!resolved) {
    return { ok: false, error: `Invalid TON Jetton symbol or address: ${raw}` };
  }
  if (resolved.isNative) {
    return {
      ok: false,
      error: "Native TON has no Jetton master contract; pass a Jetton symbol (USDT, NOT, DOGS, STON) or EQ... address.",
    };
  }
  return { ok: true, jetton: resolved };
}

export function validateWalletParams(params = {}) {
  const addr = String(params.address || params.wallet || DEFAULT_WALLET_ADDRESS).trim();
  if (!isValidTonAddress(addr)) {
    return { ok: false, error: `Invalid TON wallet address: ${addr}` };
  }
  return { ok: true, address: addr };
}

async function fetchJsonSafe(url, { method = "GET", body = null, timeoutMs = 6500, fetchFn = fetch } = {}) {
  try {
    const res = await fetchFn(url, {
      method,
      headers: {
        "User-Agent": "TonPulse-x402/1.0 (+https://tonpulse.psyverse.fun)",
        ...(body !== null ? { "Content-Type": "application/json" } : {}),
      },
      ...(body !== null ? { body: typeof body === "string" ? body : JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return { ok: false, status: res.status, data: null };
    const data = await res.json();
    return { ok: true, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, error: err?.message || "fetch error", data: null };
  }
}

export async function getTonSwapQuote(params = {}, fetchFn = fetch) {
  const chk = validateSwapParams(params);
  if (!chk.ok) throw new Error(chk.error);

  const { offer, ask, units, slippageTolerance } = chk;
  const targetJetton = !ask.isNative ? ask.address : offer.address;

  const simUrl =
    `${STONFI_SIMULATE_URL}?offer_address=${encodeURIComponent(offer.address)}` +
    `&ask_address=${encodeURIComponent(ask.address)}` +
    `&units=${encodeURIComponent(units)}` +
    `&slippage_tolerance=${encodeURIComponent(String(slippageTolerance))}`;
  const poolsUrl = `${STONFI_POOLS_URL}/${encodeURIComponent(offer.address)}/${encodeURIComponent(ask.address)}`;
  const dexUrl = `${DEXSCREENER_TOKENS_URL}${encodeURIComponent(targetJetton)}`;
  const rateUrl = `${TONAPI_BASE_URL}/rates?tokens=ton,${encodeURIComponent(targetJetton)}&currencies=usd`;

  const [simRes, poolRes, dexRes, rateRes] = await Promise.all([
    fetchJsonSafe(simUrl, { method: "POST", body: {}, fetchFn }),
    fetchJsonSafe(poolsUrl, { fetchFn }),
    fetchJsonSafe(dexUrl, { fetchFn }),
    fetchJsonSafe(rateUrl, { fetchFn }),
  ]);

  if (!simRes.ok || !simRes.data?.ask_units) {
    throw new Error(`Ston.fi swap simulation unavailable (HTTP ${simRes.status || 0})`);
  }

  const sim = simRes.data;
  const pools = poolRes.ok && Array.isArray(poolRes.data?.pool_list) ? poolRes.data.pool_list : [];
  const topPool = pools[0] || null;

  const tonPairs = (dexRes.ok && Array.isArray(dexRes.data?.pairs) ? dexRes.data.pairs : []).filter(
    (p) => p.chainId === "ton"
  );
  const stonfiPair = tonPairs.find((p) => p.dexId === "stonfi");
  const dedustPair = tonPairs.find((p) => p.dexId === "dedust");

  const tonUsdSpot = rateRes.ok ? Number(rateRes.data?.rates?.TON?.prices?.USD || 0) : null;
  const priceImpactNum = Number(sim.price_impact || 0);
  const impactPct = Number((priceImpactNum * 100).toFixed(4));

  const dedustLiqUsd = Number(dedustPair?.liquidity?.usd || 0);
  const stonfiLiqUsd = Number(stonfiPair?.liquidity?.usd || 0);
  const recommendedDex =
    dedustLiqUsd > stonfiLiqUsd * 1.35 && dedustLiqUsd > 50000 ? "dedust_check_depth" : "stonfi";
  const executionVerdict =
    impactPct >= 2.0 ? "HIGH_SLIPPAGE_SPLIT" : recommendedDex === "stonfi" ? "EXECUTE_STONFI" : "COMPARE_DEDUST";

  const payload = {
    network: "ton-mainnet",
    pair: `${offer.symbol}->${ask.symbol}`,
    offerAddress: sim.offer_address,
    askAddress: sim.ask_address,
    offerUnits: String(sim.offer_units || units),
    expectedOutputAtomic: String(sim.ask_units),
    minReceivedAtomic: String(sim.min_ask_units),
    slippageTolerance,
    swapRate: sim.swap_rate,
    priceImpactPct: impactPct,
    feeUnits: String(sim.fee_units || "0"),
    feePercent: sim.fee_percent || null,
    poolAddress: sim.pool_address || topPool?.address || null,
    routerAddress: sim.router_address || topPool?.router_address || null,
    tonUsdSpot,
    dexComparison: {
      recommendedDex,
      stonfiLiquidityUsd: stonfiLiqUsd || null,
      stonfiVolume24hUsd: Number(stonfiPair?.volume?.h24 || 0) || null,
      dedustLiquidityUsd: dedustLiqUsd || null,
      dedustVolume24hUsd: Number(dedustPair?.volume?.h24 || 0) || null,
    },
    executionVerdict,
    custodialSigning: false,
    sources: ["api.ston.fi/v1", "api.dexscreener.com", "tonapi.io/v2"],
    auditedAt: new Date().toISOString(),
  };

  return { ...payload, auditReceipt: sha256Receipt(payload) };
}

export async function getTonJettonAudit(params = {}, fetchFn = fetch) {
  const chk = validateJettonParams(params);
  if (!chk.ok) throw new Error(chk.error);

  const { jetton } = chk;
  const tonApiUrl = `${TONAPI_BASE_URL}/jettons/${encodeURIComponent(jetton.address)}`;
  const dedustUrl = `${DEDUST_JETTON_META_URL}/${encodeURIComponent(jetton.address)}/metadata`;
  const dexUrl = `${DEXSCREENER_TOKENS_URL}${encodeURIComponent(jetton.address)}`;

  const [tonRes, dedustRes, dexRes] = await Promise.all([
    fetchJsonSafe(tonApiUrl, { fetchFn }),
    fetchJsonSafe(dedustUrl, { fetchFn }),
    fetchJsonSafe(dexUrl, { fetchFn }),
  ]);

  if (!tonRes.ok || !tonRes.data?.metadata) {
    throw new Error(`TonAPI Jetton lookup failed (HTTP ${tonRes.status || 0})`);
  }

  const info = tonRes.data;
  const meta = info.metadata || {};
  const adminAddr = info.admin?.address || null;
  const adminRevoked = !adminAddr || adminAddr === ZERO_RAW_ADDR;
  const mintable = Boolean(info.mintable);
  const verification = info.verification || "none";
  const holdersCount = Number(info.holders_count || 0);

  const tonPairs = (dexRes.ok && Array.isArray(dexRes.data?.pairs) ? dexRes.data.pairs : []).filter(
    (p) => p.chainId === "ton"
  );
  const topPairs = [...tonPairs]
    .sort((a, b) => Number(b.liquidity?.usd || 0) - Number(a.liquidity?.usd || 0))
    .slice(0, 4)
    .map((p) => ({
      dexId: p.dexId,
      pairAddress: p.pairAddress,
      quoteSymbol: p.quoteToken?.symbol || null,
      liquidityUsd: Number(p.liquidity?.usd || 0),
      volume24hUsd: Number(p.volume?.h24 || 0),
      priceUsd: p.priceUsd ? Number(p.priceUsd) : null,
    }));

  const maxLiquidityUsd = topPairs[0]?.liquidityUsd || 0;
  const riskFlags = [];
  let score = 100;

  if (verification === "blacklist") {
    score -= 80;
    riskFlags.push("TONAPI_BLACKLISTED");
  } else if (verification !== "whitelist") {
    score -= 22;
    riskFlags.push("UNVERIFIED_JETTON_MASTER");
  }
  if (mintable && !adminRevoked) {
    score -= 18;
    riskFlags.push("MINTABLE_WITH_ACTIVE_ADMIN");
  }
  if (holdersCount < 100) {
    score -= 18;
    riskFlags.push("LOW_HOLDER_COUNT");
  }
  if (maxLiquidityUsd < 10000) {
    score -= 22;
    riskFlags.push("THIN_DEX_LIQUIDITY_UNDER_10K");
  }

  score = Math.max(0, Math.min(100, score));
  const riskGrade = score >= 80 ? "A" : score >= 60 ? "B" : score >= 40 ? "C" : "D";
  const executionVerdict =
    verification === "blacklist" || score < 45
      ? "BLOCK_HIGH_RISK"
      : verification === "whitelist" && (!mintable || adminRevoked)
        ? "ALLOW_VERIFIED_SAFE"
        : "CAUTION_ACTIVE_ADMIN_OR_UNVERIFIED";

  const payload = {
    network: "ton-mainnet",
    address: meta.address || jetton.address,
    symbol: meta.symbol || jetton.symbol,
    name: meta.name || null,
    decimals: Number(meta.decimals ?? jetton.decimals ?? 9),
    totalSupplyAtomic: String(info.total_supply || "0"),
    holdersCount,
    verification,
    mintable,
    adminAddress: adminAddr,
    adminRevoked,
    dedustRecognized: Boolean(dedustRes.ok && dedustRes.data?.symbol),
    topDexLiquidityUsd: maxLiquidityUsd,
    topPools: topPairs,
    safetyScore: score,
    riskGrade,
    riskFlags,
    executionVerdict,
    sources: ["tonapi.io/v2", "api.dedust.io/v2", "api.dexscreener.com"],
    auditedAt: new Date().toISOString(),
  };

  return { ...payload, auditReceipt: sha256Receipt(payload) };
}

export async function getTonWalletIntel(params = {}, fetchFn = fetch) {
  const chk = validateWalletParams(params);
  if (!chk.ok) throw new Error(chk.error);

  const { address } = chk;
  const [accRes, jettonsRes, rateRes] = await Promise.all([
    fetchJsonSafe(`${TONAPI_BASE_URL}/accounts/${encodeURIComponent(address)}`, { fetchFn }),
    fetchJsonSafe(`${TONAPI_BASE_URL}/accounts/${encodeURIComponent(address)}/jettons`, { fetchFn }),
    fetchJsonSafe(`${TONAPI_BASE_URL}/rates?tokens=ton&currencies=usd`, { fetchFn }),
  ]);

  let accountData = accRes.ok ? accRes.data : null;
  let sourceUsed = "tonapi.io/v2";

  if (!accountData) {
    const tcRes = await fetchJsonSafe(`${TONCENTER_ADDR_URL}?address=${encodeURIComponent(address)}`, { fetchFn });
    if (!tcRes.ok || !tcRes.data?.ok) {
      throw new Error(`TON account lookup failed across TonAPI and TonCenter`);
    }
    const r = tcRes.data.result || {};
    accountData = {
      address,
      balance: Number(r.balance || 0),
      status: r.state || "unknown",
      interfaces: [],
      last_activity: null,
    };
    sourceUsed = "toncenter.com/api/v2";
  }

  const tonBalanceNano = String(accountData.balance ?? "0");
  const tonBalance = Number((Number(tonBalanceNano) / 1e9).toFixed(6));
  const tonUsdSpot = rateRes.ok ? Number(rateRes.data?.rates?.TON?.prices?.USD || 0) : null;
  const tonBalanceUsd = tonUsdSpot ? Number((tonBalance * tonUsdSpot).toFixed(2)) : null;

  const rawBalances = jettonsRes.ok && Array.isArray(jettonsRes.data?.balances) ? jettonsRes.data.balances : [];
  let scamJettonsFiltered = 0;
  const cleanJettons = [];

  for (const item of rawBalances) {
    const isScam = Boolean(item.wallet_address?.is_scam) || item.jetton?.verification === "blacklist";
    if (isScam) {
      scamJettonsFiltered += 1;
      continue;
    }
    const dec = Number(item.jetton?.decimals ?? 9);
    const rawAmt = BigInt(item.balance || "0");
    if (rawAmt <= 0n) continue;
    cleanJettons.push({
      symbol: item.jetton?.symbol || "UNKNOWN",
      name: item.jetton?.name || null,
      masterAddress: item.jetton?.address || null,
      verification: item.jetton?.verification || "none",
      balanceAtomic: String(item.balance),
      balanceFormatted: Number((Number(rawAmt) / 10 ** dec).toFixed(4)),
    });
  }

  cleanJettons.sort((a, b) => (a.verification === "whitelist" ? -1 : 1) - (b.verification === "whitelist" ? -1 : 1));

  const payload = {
    network: "ton-mainnet",
    inputAddress: address,
    rawAddress: accountData.address || address,
    status: accountData.status || "unknown",
    interfaces: Array.isArray(accountData.interfaces) ? accountData.interfaces : [],
    tonBalanceNano,
    tonBalance,
    tonUsdSpot,
    tonBalanceUsd,
    cleanJettonsCount: cleanJettons.length,
    scamJettonsFiltered,
    cleanJettons: cleanJettons.slice(0, 20),
    lastActivityIso: accountData.last_activity
      ? new Date(Number(accountData.last_activity) * 1000).toISOString()
      : null,
    sources: [sourceUsed, "tonapi.io/v2/jettons"],
    auditedAt: new Date().toISOString(),
  };

  return { ...payload, auditReceipt: sha256Receipt(payload) };
}

export function getSampleSwapQuote() {
  return {
    network: "ton-mainnet",
    pair: "TON->USD₮",
    offerAddress: NATIVE_TON_STONFI,
    askAddress: KNOWN_TON_TOKENS.USDT.address,
    offerUnits: "1000000000",
    expectedOutputAtomic: "711240",
    minReceivedAtomic: "704128",
    slippageTolerance: 0.01,
    swapRate: "0.000711",
    priceImpactPct: 0.02,
    feeUnits: "1425",
    feePercent: "0.002",
    poolAddress: "EQCGScrZe1xbyWqWDvdI6mzP-GAcAWFv6ZXuaJOuSqemxku4",
    routerAddress: "EQCS4UEa5UaJLzOyyKieqQOQ2P9M-7kXpkO5HnP3Bv250cN3",
    tonUsdSpot: 0.712,
    dexComparison: {
      recommendedDex: "stonfi",
      stonfiLiquidityUsd: 4250000,
      stonfiVolume24hUsd: 890000,
      dedustLiquidityUsd: 1940000,
      dedustVolume24hUsd: 410000,
    },
    executionVerdict: "EXECUTE_STONFI",
    custodialSigning: false,
    sources: ["api.ston.fi/v1", "api.dexscreener.com", "tonapi.io/v2"],
    auditedAt: "2026-12-17T00:00:00.000Z",
    auditReceipt: "sample-tonpulse-swap-quote-receipt",
  };
}

export function getSampleJettonAudit() {
  return {
    network: "ton-mainnet",
    address: "0:b113a994b5024a16719f69139328eb759596c38a25f59028b146fecdc3621dfe",
    symbol: "USD₮",
    name: "Tether USD",
    decimals: 6,
    totalSupplyAtomic: "1429976002510000",
    holdersCount: 3123159,
    verification: "whitelist",
    mintable: true,
    adminAddress: "0:6440fe3c69410383963945173c4b11479bf0b9b4d7090e58777bda581c2f9998",
    adminRevoked: false,
    dedustRecognized: true,
    topDexLiquidityUsd: 4250000,
    topPools: [
      {
        dexId: "stonfi",
        pairAddress: "EQCGScrZe1xbyWqWDvdI6mzP-GAcAWFv6ZXuaJOuSqemxku4",
        quoteSymbol: "TON",
        liquidityUsd: 4250000,
        volume24hUsd: 890000,
        priceUsd: 1.0,
      },
    ],
    safetyScore: 82,
    riskGrade: "A",
    riskFlags: ["MINTABLE_WITH_ACTIVE_ADMIN"],
    executionVerdict: "CAUTION_ACTIVE_ADMIN_OR_UNVERIFIED",
    sources: ["tonapi.io/v2", "api.dedust.io/v2", "api.dexscreener.com"],
    auditedAt: "2026-12-17T00:00:00.000Z",
    auditReceipt: "sample-tonpulse-jetton-audit-receipt",
  };
}

export function getSampleWalletIntel() {
  return {
    network: "ton-mainnet",
    inputAddress: DEFAULT_WALLET_ADDRESS,
    rawAddress: "0:83dfd552e63729b472fcbcc8c45ebcc6691702558b68ec7527e1ba403a0f31a8",
    status: "active",
    interfaces: ["wallet_v4r2"],
    tonBalanceNano: "1593484631265269",
    tonBalance: 1593484.631265,
    tonUsdSpot: 0.712,
    tonBalanceUsd: 1134561.06,
    cleanJettonsCount: 2,
    scamJettonsFiltered: 3,
    cleanJettons: [
      {
        symbol: "USD₮",
        name: "Tether USD",
        masterAddress: "0:b113a994b5024a16719f69139328eb759596c38a25f59028b146fecdc3621dfe",
        verification: "whitelist",
        balanceAtomic: "7770000000",
        balanceFormatted: 7770,
      },
    ],
    lastActivityIso: "2026-12-16T18:00:00.000Z",
    sources: ["tonapi.io/v2", "tonapi.io/v2/jettons"],
    auditedAt: "2026-12-17T00:00:00.000Z",
    auditReceipt: "sample-tonpulse-wallet-intel-receipt",
  };
}
