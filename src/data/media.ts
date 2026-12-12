import media from './media.json';
import localFiles from './local-media.json';

export { media };
export type MediaKey = keyof typeof media;

function isLocal(file: string) {
  return (localFiles as string[]).includes(file);
}

function localUrl(file: string) {
  return `${import.meta.env.BASE_URL}media/${file}`;
}

export function mediaUrl(key: MediaKey) {
  const item = media[key];
  return isLocal(item.file) ? localUrl(item.file) : item.url;
}

export function ambienceSources(): string[] {
  const { file, url, fallbackFile, fallbackUrl } = media.ambience;
  return [
    ...(isLocal(file) ? [localUrl(file)] : []),
    ...(isLocal(fallbackFile) ? [localUrl(fallbackFile)] : []),
    url,
    fallbackUrl,
  ];
}
