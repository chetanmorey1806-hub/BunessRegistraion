import { useSite } from '../context/SiteContext';
import { CATEGORIES } from '../lib/categories';

/** <option>s for a service dropdown, grouped by category. Use inside a <select>. */
export default function ServiceOptions() {
  const { services } = useSite();
  return CATEGORIES.map((c) => {
    const list = services.filter((s) => s.category === c);
    return list.length > 0 && (
      <optgroup key={c} label={c}>
        {list.map((s) => <option key={s.slug} value={s.title}>{s.title}</option>)}
      </optgroup>
    );
  });
}
