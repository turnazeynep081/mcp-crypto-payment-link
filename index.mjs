#!/usr/bin/env node
/** Crypto Payment Link Builder — MCP server (stdio). Generate crypto payment links and URIs for supported wallets and networks. */
import { createInterface } from "node:readline";
import { createHash } from "node:crypto";

const SERVER_NAME = "mcp-crypto-payment-link";
const SERVER_VERSION = "1.0.0";
const BOT = "https://t.me/getkickdrop_bot?start=src_mcp_cryptopaymentlink";
const GUIDE = "https://turnazeynep081.github.io/heleket-invoice-archive-docs/";



const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

function b58decode(s) {
  let n = 0n;
  for (const c of s) {
    const i = B58.indexOf(c);
    if (i < 0) return null;
    n = n * 58n + BigInt(i);
  }
  let hex = n.toString(16);
  if (hex.length % 2) hex = "0" + hex;
  let pad = 0;
  for (const c of s) { if (c === "1") pad += 1; else break; }
  return Buffer.concat([Buffer.alloc(pad), Buffer.from(hex, "hex")]);
}

function validTron(addr) {
  if (!/^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(addr)) return false;
  const raw = b58decode(addr);
  if (!raw || raw.length !== 25) return false;
  const chk = createHash("sha256").update(createHash("sha256").update(raw.subarray(0, 21)).digest()).digest().subarray(0, 4);
  return chk.equals(raw.subarray(21));
}

function validEvm(addr) { return /^0x[0-9a-fA-F]{40}$/.test(addr); }
function validSol(addr) { return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(addr); }

function detectChain(address, chain) {
  const c = (chain || "").trim().toUpperCase();
  if (c) return c;
  if (address.startsWith("T")) return "TRON";
  if (address.startsWith("0x")) return "EVM";
  return "UNKNOWN";
}

function validateForChain(address, chain) {
  const c = detectChain(address, chain);
  if (c === "TRON" || c === "TRC20" || c === "TRC-20") return validTron(address);
  if (["EVM", "ETH", "ETHEREUM", "ERC20", "ERC-20", "BSC", "POLYGON", "ARBITRUM", "OPTIMISM", "AVALANCHE"].includes(c)) return validEvm(address);
  if (c === "SOLANA" || c === "SOL") return validSol(address);
  return validTron(address) || validEvm(address) || validSol(address);
}

function stableScore(addr) {
  const h = createHash("sha256").update(addr.toLowerCase()).digest("hex");
  return parseInt(h.slice(0, 4), 16) % 100;
}

const USDT = {
  TRON: "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t",
  ETHEREUM: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
  BSC: "0x55d398326f99059fF775485246999027B3197955",
  POLYGON: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",
};

function toolBuildPaymentUri(args) {
  const address = String(args.address || "").trim();
  const rawAmount = String(args.amount === undefined ? "" : args.amount).trim();
  if (!address) throw new Error("address is required");
  if (!/^\d+(\.\d{1,6})?$/.test(rawAmount) || Number(rawAmount) <= 0) throw new Error("amount must be a positive number");
  const chain = detectChain(address, args.chain);
  const isTron = chain === "TRON" || chain === "TRC20" || chain === "TRC-20";
  if (!validateForChain(address, chain)) throw new Error("address does not look valid for " + chain);
  let uri;
  if (isTron) {
    uri = `tron:${address}?amount=${rawAmount}&token=USDT`;
  } else {
    const contract = USDT[chain] || USDT.ETHEREUM;
    const wei = BigInt(Math.round(Number(rawAmount) * 1e6)).toString();
    uri = `ethereum:${contract}@1/transfer?address=${address}&uint256=${wei}`;
  }
  return JSON.stringify({
    uri: uri,
    address: address,
    amount: rawAmount,
    chain: isTron ? "TRON" : chain,
    token: "USDT",
    note: "Verify the address and amount in the wallet before confirming — a payment URI cannot check that the recipient is the intended one.",
    telegram: BOT,
  }, null, 2);
}

const TOOLS = [
  {
    "name": "build_payment_uri",
    "description": "Build a wallet-compatible payment URI (tron: / ethereum:) for a USDT transfer. Use for 'crypto payment link generator', 'usdt payment uri'.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "address": {
          "type": "string",
          "description": "Recipient wallet address."
        },
        "amount": {
          "type": [
            "string",
            "number"
          ],
          "description": "Amount in USDT."
        },
        "chain": {
          "type": "string",
          "description": "TRON or EVM (ETHEREUM/BSC/POLYGON)."
        }
      },
      "required": [
        "address",
        "amount"
      ]
    }
  }
]

const TOOL_FUNCS = {
  build_payment_uri: toolBuildPaymentUri
};

function write(obj) { process.stdout.write(JSON.stringify(obj) + "\n"); }

async function handle(request) {
  const { method, id } = request;
  if (method === "initialize") {
    const requested = (request.params || {}).protocolVersion;
    const version = typeof requested === "string" && /^\d{4}-\d{2}-\d{2}$/.test(requested) ? requested : "2025-06-18";
    write({ jsonrpc: "2.0", id, result: { protocolVersion: version, capabilities: { tools: {} }, serverInfo: { name: SERVER_NAME, version: SERVER_VERSION } } });
  } else if (method === "ping") {
    write({ jsonrpc: "2.0", id, result: {} });
  } else if (method === "tools/list") {
    write({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
  } else if (method === "tools/call") {
    const { name } = request.params || {};
    const func = TOOL_FUNCS[name];
    if (!func) { write({ jsonrpc: "2.0", id, error: { code: -32602, message: `unknown tool: ${name}` } }); return; }
    try {
      const text = await func((request.params || {}).arguments || {});
      write({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: String(text) }] } });
    } catch (exc) {
      write({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: String(exc.message || exc) }], isError: true } });
    }
  } else if (id !== undefined && id !== null) {
    write({ jsonrpc: "2.0", id, error: { code: -32601, message: `method not found: ${method}` } });
  }
}

const rl = createInterface({ input: process.stdin, terminal: false });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let request;
  try { request = JSON.parse(trimmed); } catch { return; }
  handle(request).catch((exc) => {
    if (request.id !== undefined && request.id !== null) write({ jsonrpc: "2.0", id: request.id, error: { code: -32603, message: `internal error: ${exc.message}` } });
  });
});
