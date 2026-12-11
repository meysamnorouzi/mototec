import { LabShell } from "@/components/moto-lab/lab-shell";
import { hiddenMeta } from "@/lib/seo";

// Private page: not linked from any menu, the sitemap, llms.txt or robots.txt.
export const metadata = hiddenMeta("آزمایشگاه موتور");

export default function MotoLabPage() {
  return <LabShell />;
}
