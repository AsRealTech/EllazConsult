import { useLocation } from 'react-router-dom';
import { useEffect } from 'react';

function setMeta(attr: string, value: string) {
  // let el = document.head.querySelector(`meta[${attr}]`);
  let el = document.getElementsByTagName('meta')[2];
  if (!el) {
    el = document.createElement('meta');
    if (attr.startsWith('property:')) el.setAttribute('property', attr.split(':')[1]);
    else el.setAttribute('name', attr.split(':')[1]);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
}

export function setSeo(opts: { title: string; description: string }) {
  document.title = opts.title;
  setMeta('name:description', opts.description);
  setMeta('property:og:title', opts.title);
  setMeta('property:og:description', opts.description);
  setMeta('name:twitter:title', opts.title);
  setMeta('name:twitter:description', opts.description);
}

/** Sets page title/description and scrolls to top on route change. */
export function usePageSeo(title: string, description: string) {
  const location = useLocation();
  useEffect(() => {
    setSeo({ title: `${title} | Ellazconsult CAC Agents`, description });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, description, location.pathname]);
}
