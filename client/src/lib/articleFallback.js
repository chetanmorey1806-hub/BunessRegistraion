// Built-in copy of the articles (src/data/articles.json), used when the API cannot be reached,
// e.g. on a static host. Mirrors the shapes of GET /api/articles and GET /api/articles/:slug.
const load = () => import('../data/articles.json').then((m) => m.default);
const brief = ({ content, ...a }) => a;
const byDate = (a, b) => b.is_featured - a.is_featured || String(b.published_at).localeCompare(String(a.published_at));

export async function fallbackArticleList({ category, q } = {}) {
  const all = (await load()).slice().sort(byDate);
  const t = (q || '').toLowerCase();
  const articles = all.filter((a) => (!category || a.category === category) && (!t || `${a.title} ${a.excerpt}`.toLowerCase().includes(t))).map(brief);
  const counts = {};
  all.forEach((a) => { counts[a.category] = (counts[a.category] || 0) + 1; });
  const categories = Object.keys(counts).sort().map((c) => ({ category: c, n: counts[c] }));
  return { articles, categories };
}

export async function fallbackArticle(slug) {
  const all = await load();
  const article = all.find((a) => a.slug === slug);
  if (!article) return null;
  const related = all.filter((a) => a.slug !== slug)
    .sort((a, b) => (b.category === article.category) - (a.category === article.category) || String(b.published_at).localeCompare(String(a.published_at)))
    .slice(0, 3).map(brief);
  return { article, related };
}
