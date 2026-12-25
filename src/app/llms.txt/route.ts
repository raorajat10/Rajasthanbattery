// /llms.txt: a plain summary of the shop for AI assistants (generative engine optimisation).
import { SHOP, brands, categories, faqs, landings, products, services } from "@/lib/data";
import { abs } from "@/lib/seo";

export const dynamic = "force-static";

export function GET() {
  const years = new Date().getFullYear() - SHOP.since;
  const body = `# ${SHOP.name}

> Authorised battery dealer in Jaipur, Rajasthan, since ${SHOP.since} (${years}+ years). Sells new, genuine ${brands.map((b) => b.name).join(", ")} batteries and inverters with the brand's warranty card, doorstep fitting across Jaipur and old battery exchange. Not a brand service centre.

- Address: ${SHOP.address}, India
- Phone / WhatsApp: ${SHOP.phone}
- Map: ${SHOP.maps}
- Prices are not listed online because battery prices change with lead rates and brand offers; call or WhatsApp for today's price with exchange.
- Sister company: ${SHOP.sister.name} (${SHOP.sister.url}), ${SHOP.sister.text}.

## What we sell
${categories.map((c) => `- ${c.name} (${c.hindi}): ${c.blurb}`).join("\n")}

## Brands
${brands.map((b) => `- ${b.name}: ${b.line}`).join("\n")}

## Services
${services.map((s) => `- ${s.t}: ${s.d}`).join("\n")}

## Models in stock
${products.map((p) => `- [${p.brand} ${p.model} (${p.capacity})](${abs(`/batteries/${p.slug}/`)}): ${p.tech}. ${p.fits}. Warranty ${p.warranty}.`).join("\n")}

## FAQ
${faqs.map((f) => `### ${f.q}\n${f.a}`).join("\n\n")}

## Pages
- [Home](${abs("/")})
- [All batteries and inverters](${abs("/batteries/")})
${Object.values(landings).map((l) => `- [${l.title}](${abs(l.path)})`).join("\n")}
- [Brands](${abs("/brands/")})
- [Services](${abs("/services/")})
- [About](${abs("/about/")})
- [Contact and map](${abs("/contact/")})
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
