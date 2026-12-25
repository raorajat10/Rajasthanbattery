import type { Metadata } from "next";
import CategoryLanding from "@/components/site/CategoryLanding";
import { landings } from "@/lib/data";
import { pageMeta } from "@/lib/seo";

const l = landings.inverter;
export const metadata: Metadata = pageMeta(l.path, l.title, l.description);

export default function InverterPage() {
  return <CategoryLanding landing={l} />;
}
