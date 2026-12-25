import { Link } from 'react-router-dom';
import { Clock, ArrowRight, CalendarDays } from 'lucide-react';
import { articleDate, articleImage, categoryTone } from '../lib/articles';

export default function ArticleCard({ article: a, featured = false }) {
  if (featured) {
    return (
      <Link to={`/articles/${a.slug}`} className="card card-hover group grid overflow-hidden md:grid-cols-2">
        <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-80">
          <img src={articleImage(a)} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-950/50 to-transparent" />
          <span className="absolute left-4 top-4 rounded-full bg-accent-500 px-3 py-1 text-xs font-bold text-slate-900 shadow">★ Featured</span>
        </div>
        <div className="flex flex-col justify-center p-6 sm:p-8">
          <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ring-1 ${categoryTone(a.category)}`}>{a.category}</span>
          <h2 className="mt-4 text-2xl font-extrabold leading-snug text-slate-900 transition group-hover:text-brand-700 md:text-3xl">{a.title}</h2>
          <p className="mt-3 line-clamp-3 text-slate-500">{a.excerpt}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
            <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{articleDate(a.published_at)}</span>
            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{a.read_minutes} min read</span>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-brand-600">Read article <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
        </div>
      </Link>
    );
  }
  return (
    <Link to={`/articles/${a.slug}`} className="card card-hover group flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[16/9] overflow-hidden">
        <img src={articleImage(a)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm ring-1 backdrop-blur ${categoryTone(a.category)}`}>{a.category}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{articleDate(a.published_at)}</span>
          <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{a.read_minutes} min</span>
        </div>
        <h3 className="mt-2 text-lg font-bold leading-snug text-slate-900 transition group-hover:text-brand-700">{a.title}</h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm text-slate-500">{a.excerpt}</p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-600">Read more <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
      </div>
    </Link>
  );
}
