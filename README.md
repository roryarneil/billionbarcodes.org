# billionbarcodes.org

Vite + React + TypeScript, deployed on Vercel. One build serves four pages:

| Site | Source | Built to |
| --- | --- | --- |
| www.billionbarcodes.org | `index.html`, `src/App.tsx` | `dist/index.html` |
| www.billionbarcodes.org/naughtylist | `naughtylist/index.html`, `src/pages/NaughtyListPage.tsx` | `dist/naughtylist/` |
| www.billionbarcodes.org/disclosed-alternatives | `disclosed-alternatives/index.html`, `src/pages/DisclosedAlternativesPage.tsx` | `dist/disclosed-alternatives/` |
| originator.billionbarcodes.org | `originator/index.html`, `src/pages/OriginatorPage.tsx` | `dist/originator/` |

`vercel.json` rewrites `/naughtylist` and `/disclosed-alternatives` to their pages and routes the
originator subdomain to its page by host name. The old `naughtylist.` and `disclosed-alternatives.`
subdomains 301-redirect to the new paths, so keep both on this Vercel project (Settings → Domains)
with their DNS pointing at Vercel. `public/sitemap.xml` lists the indexable pages.

```bash
npm install
npm run dev     # http://localhost:5173, /naughtylist/, /disclosed-alternatives/ and /originator/
npm run build   # typecheck + production build
```

## Notes

- Product search uses sample data in `src/data/products.ts`. Replace `findProduct` with the live GS1 / Climate Savers lookup.
- Placeholders to set: `[LIVE COUNT]`, `[N]` scans to list, `[7]` day GS1 check, `[2]` business days for "update pending", `[300]` word right of reply, `[5]` day complaint response.
- Earthmark brand ratings are UK-only; they are not shown on these pages.
- Coco Gothic Bold (`public/fonts`) is used under Climate Fintech Limited's licence.
