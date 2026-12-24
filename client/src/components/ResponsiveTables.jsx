import { useEffect } from 'react';

/**
 * On phones, every `.table` is shown as stacked cards (see index.css).
 * This copies each column heading onto its cells as `data-label`, so each value
 * in a card can show which column it belongs to. Runs again whenever tables change.
 */
export default function ResponsiveTables() {
  useEffect(() => {
    const label = () => {
      document.querySelectorAll('table.table').forEach((table) => {
        const heads = [...table.querySelectorAll('thead th')].map((th) => th.textContent.trim());
        table.querySelectorAll('tbody tr').forEach((tr) => {
          [...tr.children].forEach((td, i) => {
            const l = td.colSpan > 1 ? '' : heads[i] || '';
            if (td.getAttribute('data-label') !== l) td.setAttribute('data-label', l);
          });
        });
      });
    };
    label();
    let raf;
    const mo = new MutationObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(label); });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { mo.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  return null;
}
