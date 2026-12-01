import { useEffect } from 'react';

interface PublicMetadataProps {
  title: string;
  description: string;
  image?: string;
  noIndex?: boolean;
}

export function PublicMetadata({
  title,
  description,
  image,
  noIndex,
}: PublicMetadataProps) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title;

    const updates: [string, string, string][] = [
      ['name', 'description', description],
      ['property', 'og:title', title],
      ['property', 'og:description', description],
    ];
    if (image) {
      updates.push([
        'property',
        'og:image',
        new URL(image, window.location.origin).href,
      ]);
    }
    if (noIndex) updates.push(['name', 'robots', 'noindex']);

    const restore = updates.map(([attribute, name, value]) => {
      const existing = document.head.querySelector<HTMLMetaElement>(
        `meta[${attribute}="${name}"]`,
      );
      const element = existing ?? document.createElement('meta');
      const previous = element.content;
      element.setAttribute(attribute, name);
      element.content = value;
      if (!existing) document.head.append(element);
      return () => {
        if (existing) existing.content = previous;
        else element.remove();
      };
    });

    return () => {
      for (const reset of restore) reset();
      document.title = previousTitle;
    };
  }, [description, image, noIndex, title]);

  return null;
}
