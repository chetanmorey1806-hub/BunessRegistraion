import { Link } from 'react-router-dom';
import { Seo } from '../components/ui';

export default function NotFound() {
  return (
    <section className="flex min-h-[60vh] items-center">
      <Seo title="Page not found" />
      <div className="container-x text-center">
        <p className="text-7xl font-extrabold text-brand-600">404</p>
        <h1 className="mt-4 text-2xl font-bold">We couldn’t find that page</h1>
        <p className="mt-2 text-slate-500">The page may have moved or no longer exists.</p>
        <div className="mt-6 flex justify-center gap-3"><Link to="/" className="btn-primary">Go home</Link><Link to="/services" className="btn-outline">Browse services</Link></div>
      </div>
    </section>
  );
}
