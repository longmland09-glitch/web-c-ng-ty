import ArticleView from "@/components/ArticleView";
import { guide } from "@/lib/guide";
import { articleMetadata } from "@/lib/seo";

export const metadata = articleMetadata(guide);

export default function Page() {
  return <ArticleView a={guide} />;
}
