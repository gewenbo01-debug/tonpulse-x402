# Installing TonPulse x402 MCP Server

Add zero-API-key TON DEX swap quotes (Ston.fi + DeDust), Jetton mint/admin rug-pull audits, and TON wallet scam-jetton filtering to Claude Desktop, Cursor, Cline, or any MCP client.

## Option 1: Remote Streamable HTTP (Zero Install)

```json
{
  "mcpServers": {
    "tonpulse": {
      "url": "https://tonpulse.psyverse.fun/mcp"
    }
  }
}
```

## Option 2: Local `stdio` via `npx`

```json
{
  "mcpServers": {
    "tonpulse": {
      "command": "npx",
      "args": ["-y", "github:gewenbo01-debug/tonpulse-x402", "--stdio"]
    }
  }
}
```

## CLI Quick Test

```bash
npx -y github:gewenbo01-debug/tonpulse-x402 --quote TON USDT 1000000000
npx -y github:gewenbo01-debug/tonpulse-x402 --audit EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs
npx -y github:gewenbo01-debug/tonpulse-x402 --wallet EQCD39VS5jcptHL8vMjEXrzGaRcCVYto7HUn4bpAOg8xqB2N
```
