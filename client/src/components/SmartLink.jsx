import { Link } from 'react-router-dom';

/** Link typed in Admin: "/page" stays in the app, "https://…" opens in a new tab, anything else goes to Contact. */
export default function SmartLink({ to, ...props }) {
  const url = String(to || '').trim();
  if (/^https?:\/\//i.test(url)) return <a href={url} target="_blank" rel="noopener noreferrer" {...props} />;
  return <Link to={/^\/(?!\/)/.test(url) ? url : '/contact'} {...props} />;
}
