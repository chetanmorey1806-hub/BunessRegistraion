/**
 * RegisterNow logo ("Start. Register. Grow.").
 * light = white version for dark backgrounds. A light sweep runs across it every few seconds.
 * The normal (dark-text) logo switches to the white one automatically in dark mode.
 */
export default function Logo({ light = false, className = 'h-10 md:h-12' }) {
  const src = light ? '/images/logo-light.png' : '/images/logo.png';
  return (
    <span className={`logo-shine relative inline-block ${light ? '' : 'logo-themed'} ${className}`} style={{ '--logo': `url(${src})`, '--logo-dark': 'url(/images/logo-light.png)' }} translate="no">
      <img src={src} alt="RegisterNow — Start. Register. Grow." width="720" height="165" className="logo-day block h-full w-auto" />
      {!light && <img src="/images/logo-light.png" alt="" aria-hidden="true" width="720" height="165" className="logo-night hidden h-full w-auto" />}
    </span>
  );
}
