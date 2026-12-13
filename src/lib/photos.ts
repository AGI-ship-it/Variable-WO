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

// Sample site photos (CC0 / public domain, from Wikimedia Commons; see public/survey/CREDITS.md).
const PHOTOS = {
  pipes: 'pipes-corroded', ceiling: 'ceiling-water-stain', cooling: 'rooftop-cooling', lift: 'lift-doors', electrical: 'wall-electrical',
  alarm: 'fire-alarm-bell', sprinkler: 'sprinkler-head', stair: 'stair-core', landing: 'stair-landing', boxing: 'ceiling-boxing',
} as const;
type PhotoKey = keyof typeof PHOTOS;

// Which photos suit a job, by words in its title. The first match wins; the rest fill in after.
const TOPICS: [RegExp, PhotoKey[]][] = [
  [/fire|riser|sprinkler|penetration/i, ['sprinkler', 'boxing', 'alarm', 'pipes']],
  [/chiller|chw|ahu|\bac\b|air con|cooling|package/i, ['cooling', 'pipes', 'boxing', 'electrical']],
  [/leak|water|drain|valve|corrod|pipe/i, ['ceiling', 'pipes', 'boxing', 'cooling']],
  [/paint|stair|wall|handrail|reception/i, ['stair', 'landing', 'lift', 'ceiling']],
  [/lift|lobby|light|led/i, ['lift', 'boxing', 'landing', 'electrical']],
  [/cctv|charger|electr|nurse|panel|barrier/i, ['electrical', 'boxing', 'lift', 'landing']],
];
const ALL = Object.keys(PHOTOS) as PhotoKey[];

function photoOrder(title: string): PhotoKey[] {
  const first = TOPICS.find(([re]) => re.test(title))?.[1] ?? [];
  return [...first, ...ALL.filter((k) => !first.includes(k))];
}

/** A stand-in site photo for the sample data, chosen to suit the job. */
export function placeholderPhoto(title: string, i: number, addedOn: string): SurveyPhoto {
  const order = photoOrder(title);
  const key = order[i % order.length];
  return { id: `ph-${i}`, name: `IMG_${String(4100 + i * 7).padStart(4, '0')}.jpg`, url: `/survey/${PHOTOS[key]}.jpg`, addedOn };
}

export const placeholderPhotos = (title: string, n: number, addedOn: string) => Array.from({ length: n }, (_, i) => placeholderPhoto(title, i, addedOn));
