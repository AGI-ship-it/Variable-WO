import type { SurveyPhoto } from '../types/crm';

/** Read an image file and shrink it to fit within `max` px, as a JPEG data URL small enough for local storage. */
export function resizeImage(file: File, max = 960, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Not an image'));
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

const SCENES = [
  { label: 'Overview', sky: ['#9DB4C8', '#D7E1EA'], ground: '#8C8C84', accent: '#C9B79C' },
  { label: 'Close-up', sky: ['#7F8C8D', '#BDC3C7'], ground: '#6B6B66', accent: '#B5651D' },
  { label: 'Access route', sky: ['#A9C2D6', '#E4ECF2'], ground: '#9A958C', accent: '#5D6D7E' },
  { label: 'Nameplate', sky: ['#5D6470', '#8E97A3'], ground: '#4A4F57', accent: '#D4D8DD' },
  { label: 'Surrounding area', sky: ['#B4C7D6', '#EDF2F6'], ground: '#A39E93', accent: '#7A8B6F' },
  { label: 'Measurements', sky: ['#8796A5', '#C5CED6'], ground: '#77736B', accent: '#E0B84C' },
];

/** A stand-in "site photo" for the sample data: a simple drawn scene with a caption. */
export function placeholderPhoto(title: string, i: number, addedOn: string): SurveyPhoto {
  const sc = SCENES[i % SCENES.length];
  const caption = `${sc.label} · ${title}`.replace(/&/g, 'and').replace(/[<>"]/g, '').slice(0, 48);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sc.sky[0]}"/><stop offset="1" stop-color="${sc.sky[1]}"/></linearGradient></defs>
<rect width="640" height="480" fill="url(#g)"/>
<rect x="0" y="${300 + (i % 3) * 12}" width="640" height="200" fill="${sc.ground}"/>
<rect x="${60 + (i * 37) % 120}" y="120" width="${220 + (i * 23) % 80}" height="${190 - (i % 3) * 12}" fill="${sc.accent}" opacity="0.9"/>
<rect x="${360 - (i * 19) % 60}" y="170" width="170" height="${140 - (i % 3) * 12}" fill="#FFFFFF" opacity="0.35"/>
<rect x="${100 + (i * 37) % 120}" y="160" width="60" height="40" fill="#2B2B2B" opacity="0.25"/>
<rect x="0" y="424" width="640" height="56" fill="#000000" opacity="0.45"/>
<text x="20" y="459" font-family="Segoe UI, Arial, sans-serif" font-size="22" fill="#FFFFFF">${caption}</text>
</svg>`;
  return { id: `ph-${i}`, name: `IMG_${String(4100 + i * 7).padStart(4, '0')}.jpg`, url: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, addedOn };
}

export const placeholderPhotos = (title: string, n: number, addedOn: string) => Array.from({ length: n }, (_, i) => placeholderPhoto(title, i, addedOn));
