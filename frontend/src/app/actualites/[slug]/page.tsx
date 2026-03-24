"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";

function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|ogg)(\?|$)/i.test(url) || url.includes("/video/");
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatContent(text: string): string {
  return escapeHtml(text).replace(/\n/g, "<br />");
}

interface ArticleMedia {
  id: number;
  url: string;
  type: string;
  publicId: string | null;
}

interface Article {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  createdAt: string;
  media?: ArticleMedia[];
}

export default function ArticlePage() {
  const { t, locale } = useLanguage();
  const params = useParams();
  const slug = params.slug as string;
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/api/articles?published=true&slug=${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then(setArticle)
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="min-h-[50vh] flex items-center justify-center">{t("news.loading")}</div>;
  if (!article) return <div className="min-h-[50vh] flex items-center justify-center">{t("news.articleNotFound")}</div>;

  return (
    <div className="kitika-section-y">
      <div className="kitika-page">
        <div className="max-w-3xl mx-auto w-full">
        <Link href="/actualites" className="text-kitika-gold hover:underline mb-8 inline-block">
          ← {t("news.backToNews")}
        </Link>
        {article.coverImage && (
          <div className="relative h-80 mb-8 overflow-hidden kitika-media-surface">
            {isVideoUrl(article.coverImage) ? (
              <video
                src={article.coverImage}
                controls
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <Image
                src={article.coverImage}
                alt={article.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 768px"
                priority
              />
            )}
          </div>
        )}
        <h1 className="font-(--font-title) text-3xl md:text-4xl mb-4">{article.title}</h1>
        <p className="text-gray-500 text-sm mb-8">
          {new Date(article.createdAt).toLocaleDateString(locale, {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
        <div
          className="prose prose-lg max-w-none"
          dangerouslySetInnerHTML={{ __html: formatContent(article.content) }}
        />
        {article.media && article.media.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-10">
            {article.media.map((m, i) => (
              <div key={`${m.id}-${i}`} className="relative aspect-video overflow-hidden kitika-media-surface">
                {m.type === "video" ? (
                  <video
                    src={m.url}
                    className="absolute inset-0 w-full h-full object-cover"
                    controls
                    playsInline
                  />
                ) : (
                  <Image
                    src={m.url}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 384px"
                  />
                )}
              </div>
            ))}
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
