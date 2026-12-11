# Free DMARC Record Generator

A static, browser-only DMARC TXT record generator with a staged rollout guide. Enter a domain, choose a policy and optional tags, then copy the exact DNS host and value. No account, API key, paid service, runtime dependencies, analytics, or server-side processing is required. Inputs stay in the browser.

Use the live generator at [dmarc-record-generator.pages.dev](https://dmarc-record-generator.pages.dev/).

## Run locally

Serve the folder with any static HTTP server, for example:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000`. The app uses local ES modules; no bundler is needed.

## Deploy

Run `npm run build` and deploy the `dist` folder as static assets. The build copies only the site files and public metadata; it does not bundle or install dependencies. This project uses Cloudflare Pages Direct Upload. To publish with authorized Wrangler access, run:

```sh
npx wrangler pages deploy dist --project-name dmarc-record-generator --branch main
```

Set `CLOUDFLARE_ACCOUNT_ID` to the account that owns the Pages project if Wrangler chooses a different account. The canonical URL, sitemap and robots.txt currently point to the Pages address. If a custom domain becomes active, update those URLs together before redeploying.

## How to use

1. Enter the domain in the visible From address. The output host is `_dmarc.example.com`; DNS editors that append the zone usually want the relative name `_dmarc`.
2. Start with `p=none` and a working aggregate report inbox (`rua`). Publish one TXT record at the output host. If a record exists, update it instead of adding a second.
3. Review reports over a representative mail cycle and make sure every legitimate sender passes aligned SPF or DKIM. Check low-volume senders and forwarding flows.
4. Move to `p=quarantine`, optionally using `pct` for a staged rollout, then to `p=reject` after mail flows are healthy. Continue monitoring as sending services change. Receiver handling is discretionary, and `pct` is a requested sampling rate, not a delivery guarantee.

`sp` overrides the policy for subdomains when applicable. `adkim` and `aspf` default to relaxed alignment; strict alignment requires exact domain matching. `pct` defaults to 100. `rua` receives aggregate XML reports and is optional; the generator does not offer forensic `ruf` reports.

If the report mailbox is hosted by another organization, the destination may have to authorize reports using a TXT record at `<source-domain>._report._dmarc.<destination-host>` with value `v=DMARC1`. The app shows that name for an apparently external destination. It cannot determine organizational domains from the public suffix list or verify DNS, so confirm the reporting provider's exact instructions and authorization status before relying on reports.

## Validation

```sh
npm test
```

The tests use Node's built-in runner and install nothing. Input validation rejects malformed DNS labels, invalid email addresses, unsupported tag choices, and percentages outside 0–100. Internationalized domains need their ASCII Punycode form. This tool generates a candidate record; it does not query DNS, test SPF/DKIM alignment, or interpret aggregate reports.

## References

- [RFC 7489: DMARC](https://datatracker.ietf.org/doc/html/rfc7489/), especially sections 6.3, 6.6.4, and 7.1.
- [Google Workspace DMARC setup guidance](https://support.google.com/a/answer/2466580).

Existing generators include [MxToolbox](https://mxtoolbox.com/dmarc/dmarc-email-tools), [EasyDMARC](https://easydmarc.com/tools/dmarc-record-generator/), and [dmarcian](https://dmarcian.com/dmarc-tools/). This project focuses on a locally generated record, explicit DNS fields, and a careful path from monitoring to enforcement.

MIT licensed. See [LICENSE](LICENSE).
