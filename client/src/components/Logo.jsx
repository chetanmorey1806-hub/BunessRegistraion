export default function Logo({ light = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 64 64" className="h-9 w-9 shrink-0" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill={light ? '#ffffff' : '#1e2b8a'} />
        <path d="M20 46V18h13c6 0 10 3.6 10 9 0 4-2.2 6.8-5.8 8l7 11h-7.6l-6.2-10H27v10zm7-16h5.6c2.6 0 4-1.3 4-3.3s-1.4-3.3-4-3.3H27z" fill={light ? '#1e2b8a' : '#ffffff'} />
        <circle cx="48" cy="18" r="5" fill="#f59e0b" />
      </svg>
      <span className={`text-xl font-extrabold tracking-tight ${light ? 'text-white' : 'text-slate-900'}`}>
        Register<span className="text-accent-500">Now</span>
      </span>
    </span>
  );
}
