import { Seo } from './ui';

/** Centred card on the dark photo background, for the forgot / reset password pages. */
export default function AuthCard({ icon: Icon, title, subtitle, children }) {
  return (
    <>
      <Seo title={title} />
      <section className="relative isolate flex min-h-[75vh] items-center overflow-hidden bg-navy py-10 md:py-16">
        <img src="/images/login-side.jpg" alt="" className="absolute inset-0 -z-10 h-full w-full animate-kenburns object-cover opacity-40" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-950 via-brand-950/90 to-brand-900/70" />
        <div className="container-x">
          <div className="card form-card mx-auto w-full max-w-md animate-fade-up space-y-5 p-6 shadow-2xl sm:p-8">
            <div className="text-center">
              <div className="animate-pop-in mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-600/30"><Icon className="h-7 w-7" /></div>
              <h1 className="text-2xl font-bold">{title}</h1>
              {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
            </div>
            {children}
          </div>
        </div>
      </section>
    </>
  );
}
