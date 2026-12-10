import { useState } from 'react';
import { Icon } from './Icon';
import { imageForTheme, localImageUrl } from '../lib/theme';
import type { Theme } from '../lib/theme';
import type { LayoutImage } from '../../api/models';
import './ThemedImage.css';

type ThemedImageProps = LayoutImage & {
  theme: Theme;
};

export function ThemedImage({ theme, darkUrl, lightUrl, alt }: ThemedImageProps) {
  const [failedUrls, setFailedUrls] = useState<string[]>([]);
  const image = imageForTheme(
    theme,
    darkUrl && failedUrls.includes(darkUrl) ? null : darkUrl,
    lightUrl && failedUrls.includes(lightUrl) ? null : lightUrl,
  );

  return (
    <div className="themed-image">
      {image ? (
        <img
          key={image}
          src={localImageUrl(image)}
          alt={alt ?? ''}
          width={1024}
          height={1024}
          loading="lazy"
          onError={() => setFailedUrls((urls) => [...urls, image])}
        />
      ) : (
        <>
          <div className="themed-image-line-1" />
          <div className="themed-image-line-2" />
          <div
            className="themed-image-fallback"
            role={alt ? 'img' : undefined}
            aria-label={alt ?? undefined}
          >
            <Icon name="fa-solid fa-image" className="fa-3x text-accent opacity-50" />
          </div>
        </>
      )}
    </div>
  );
}
