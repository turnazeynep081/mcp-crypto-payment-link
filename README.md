# mcp-crypto-payment-link

Generate crypto payment links and URIs for supported wallets and networks.

An MCP server for AI agents: generate crypto payment links and uris for supported wallets and networks. Works over stdio, zero runtime dependencies (Node 18+), MIT.

> Live companion bot: **[@getkickdrop_bot](https://t.me/getkickdrop_bot?start=src_mcp_cryptopaymentlink)** — daily USDT drops for Kick viewers ($20–$500, USDT TRC-20 / ERC-20, no KYC) and a free wallet AML check. It is a separate promo resource, not part of the tool's contract.

## Install

```bash
claude mcp add mcp-crypto-payment-link -- npx -y mcp-crypto-payment-link@1.0.0
```

## Tools

- `build_payment_uri` — Build a wallet-compatible payment URI (tron: / ethereum:) for a USDT transfer.

## Links

- Telegram: https://t.me/getkickdrop_bot?start=src_mcp_cryptopaymentlink
- Guide: https://turnazeynep081.github.io/heleket-invoice-archive-docs/
- Registry: https://registry.modelcontextprotocol.io/v0/servers?search=io.github.turnazeynep081/mcp-crypto-payment-link

## Related tools

- [mcp-usdt-invoice](https://github.com/turnazeynep081/mcp-usdt-invoice)
- [mcp-usdt-address-validator](https://github.com/turnazeynep081/mcp-usdt-address-validator)
- [mcp-crypto-fee-calculator](https://github.com/turnazeynep081/mcp-crypto-fee-calculator)
- [crypto-mcp-list](https://github.com/turnazeynep081/crypto-mcp-list) — the whole suite in one list

## FAQ

**Is it free?** Yes — the tool is MIT and runs locally with no API key.

**Does it need an API key?** No for the offline tools; TronGrid lookups use its public endpoint.

**Where do USDT drops / wallets come from?** The companion bot https://t.me/getkickdrop_bot?start=src_mcp_cryptopaymentlink.

## Licence

MIT
