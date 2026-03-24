"use client";

function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|ogg)(\?|$)/i.test(url) || url.includes("video/");
}

/** Aperçu carte — mêmes classes que le frontend /actualites (liste). */
export function ArticleListPreview({
  title,
  excerpt,
  content,
  coverImage,
  published,
}: {
  title: string;
  excerpt?: string;
  content: string;
  coverImage: string;
  published: boolean;
}) {
  const snippet = (excerpt && excerpt.trim()) || content.slice(0, 120);
  return (
    <div className="block group kitika-form-card overflow-hidden max-w-md mx-auto">
      <div className="relative h-56 overflow-hidden">
        {coverImage ? (
          isVideoUrl(coverImage) ? (
            <video src={coverImage} className="absolute inset-0 w-full h-full object-cover" muted playsInline controls />
          ) : (
            <img src={coverImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
          )
        ) : (
          <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
            <span className="text-gray-400">Aperçu sans visuel</span>
          </div>
        )}
      </div>
      <div className="p-6 border-t border-kitika-gold/25 bg-white">
        <h3 className="font-(--font-title) text-lg mb-2 text-gray-900 line-clamp-2 group-hover:text-kitika-gold transition-colors">
          {title || "Titre de l’article"}
        </h3>
        <p className="text-gray-600 text-sm line-clamp-2">{snippet || "Résumé ou contenu…"}</p>
        <p className="text-xs text-gray-400 mt-2">{published ? "Publié (visible sur le site)" : "Brouillon"}</p>
      </div>
    </div>
  );
}
