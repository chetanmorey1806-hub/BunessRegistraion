import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Google Search Console + Google Analytics 4, switched on by env variables
 * (in client/.env or in Vercel → Settings → Environment Variables):
 *   VITE_GSC_VERIFICATION = the "content" value of Search Console's HTML-tag method
 *   VITE_GA_ID            = GA4 measurement ID, e.g. G-XXXXXXX
 * Nothing is added to the page when they are empty.
 */
function googleTags(env) {
  const clean = (v) => String(v || '').replace(/[^\w.-]/g, '');
  const gsc = clean(env.VITE_GSC_VERIFICATION);
  const ga = clean(env.VITE_GA_ID);
  return {
    name: 'google-tags',
    transformIndexHtml() {
      const tags = [];
      if (gsc) tags.push({ tag: 'meta', attrs: { name: 'google-site-verification', content: gsc }, injectTo: 'head' });
      if (ga) {
        tags.push({ tag: 'script', attrs: { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${ga}` }, injectTo: 'head' });
        // Page views are sent by the app on every route change (see usePageViews in App.jsx).
        tags.push({ tag: 'script', children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}',{send_page_view:false});`, injectTo: 'head' });
      }
      return tags;
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return {
    plugins: [react(), tailwindcss(), googleTags(env)],
    server: {
      port: 5173,
      proxy: { '/api': 'http://localhost:5000' },
    },
  };
});
