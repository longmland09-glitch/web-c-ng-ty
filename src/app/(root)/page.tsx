import Home from "@/components/Home";
import { pageMetadata } from "@/lib/seo";
import { defaultLocale } from "@/lib/i18n";

export const metadata = pageMetadata(defaultLocale);

export default function Page() {
  return <Home locale={defaultLocale} />;
}
