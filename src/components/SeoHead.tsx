import { useEffect } from 'react';
import { useApp } from '../contexts/AppContext';
import { BRAND_IMAGES } from '../data/defaultCatalog';

interface SeoHeadProps {
  pageSlug: string;
  title: string;
  description: string;
  ogType?: string;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SeoHead({ pageSlug, title, description, ogType = 'website' }: SeoHeadProps) {
  const { seoSettings } = useApp();
  const override = seoSettings[pageSlug];

  const finalTitle = override?.seoTitle?.trim() || title;
  const finalDesc = override?.seoDescription?.trim() || description;
  const finalOgTitle = override?.ogTitle?.trim() || finalTitle;
  const finalOgDesc = override?.ogDescription?.trim() || finalDesc;

  useEffect(() => {
    document.title = finalTitle;
    const currentUrl = window.location.origin + window.location.pathname;
    const ogImageUrl = `${window.location.origin}${BRAND_IMAGES.ogCard}`;

    upsertMeta('name', 'description', finalDesc);
    upsertMeta('property', 'og:title', finalOgTitle);
    upsertMeta('property', 'og:description', finalOgDesc);
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:url', currentUrl);
    upsertMeta('property', 'og:image', ogImageUrl);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', finalOgTitle);
    upsertMeta('name', 'twitter:description', finalOgDesc);
    upsertMeta('name', 'twitter:image', ogImageUrl);

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', currentUrl);
  }, [finalTitle, finalDesc, finalOgTitle, finalOgDesc, ogType]);

  return null;
}
