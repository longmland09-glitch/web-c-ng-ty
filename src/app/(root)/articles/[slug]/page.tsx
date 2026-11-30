import { notFound } from "next/navigation";
import ArticleView from "@/components/ArticleView";
import { articleBySlug, articles } from "@/lib/articles";
import { articleMetadata } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => articles.filter((a) => a.path.startsWith("/articles/")).map((a) => ({ slug: a.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const a = articleBySlug((await params).slug);
  return a ? articleMetadata(a) : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const a = articleBySlug((await params).slug);
  if (!a || !a.path.startsWith("/articles/")) notFound();
  return <ArticleView a={a} />;
}
