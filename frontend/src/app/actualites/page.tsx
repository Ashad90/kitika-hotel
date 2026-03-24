"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";

interface Article {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  published: boolean;
  createdAt: string;
}

export default function ActualitesPage() {
  const { t, locale } = useLanguage();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/api/articles?published=true`, { cache: "no-store" })
      .then((r) => r.json())
      .then(setArticles)
      .catch(() => setArticles([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="relative h-[45vh] min-h-[300px] flex items-center justify-center">
        <Image
          src="https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1920&q=80"
          alt={t("news.heroImageAlt")}
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10 text-center text-white px-4">
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="font-(--font-title) text-4xl md:text-5xl mb-2"
          >
            {t("news.pageTitle")}
          </motion.h1>
        </div>
      </section>

      <section className="kitika-section-y bg-kitika-bg">
        <div className="kitika-page">
          {loading ? (
            <p className="text-center text-gray-600">{t("news.loading")}</p>
          ) : articles.length === 0 ? (
            <p className="text-center text-gray-600">{t("news.noArticles")}</p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {articles.map((article, i) => (
                <motion.article
                  key={article.id}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Link href={`/actualites/${article.slug}`} className="block group kitika-form-card overflow-hidden">
                    <div className="relative h-56 overflow-hidden">
                      {article.coverImage ? (
                        <Image
                          src={article.coverImage}
                          alt={article.title}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="(max-width: 768px) 100vw, 33vw"
                        />
                      ) : (
                        <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-400">{t("news.imageFallback")}</span>
                        </div>
                      )}
                    </div>
                    <div className="p-6 border-t border-kitika-gold/25 bg-white">
                      <h2 className="font-(--font-title) text-lg mb-2 group-hover:text-kitika-gold transition-colors">
                        {article.title}
                      </h2>
                      <p className="text-gray-600 text-sm line-clamp-2">
                        {article.excerpt || article.content.slice(0, 120)}...
                      </p>
                      <p className="text-xs text-gray-400 mt-2">
                        {new Date(article.createdAt).toLocaleDateString(locale)}
                      </p>
                    </div>
                  </Link>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
