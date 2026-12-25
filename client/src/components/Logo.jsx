/**
 * RegisterNow logo ("Start. Register. Grow.").
 * light = white version for dark backgrounds. A light sweep runs across it every few seconds.
 */
export default function Logo({ light = false, className = 'h-10 md:h-12' }) {
  const src = light ? '/images/logo-light.png' : '/images/logo.png';
  return (
    <span className={`logo-shine relative inline-block ${className}`} style={{ '--logo': `url(${src})` }}>
      <img src={src} alt="RegisterNow — Start. Register. Grow." width="720" height="165" className="block h-full w-auto" />
    </span>
  );
}
