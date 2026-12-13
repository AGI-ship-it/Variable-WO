/**
 * Varia, the Variable Work Order Copilot.
 * - "badge": the user's glowing book in a purple circle (floating button, panel header)
 * - "bullet": just the two sparkles, cyan to purple like the user's notebook icon (AI bullets and headings)
 * `size` is the width and height in pixels.
 */
import { useId } from 'react';
import { ds } from '../../design/colors';

export function VariaIcon({ size = 20, variant = 'bullet' }: { size?: number; variant?: 'badge' | 'bullet' }) {
  const id = useId().replace(/:/g, '');
  if (variant === 'badge') {
    return <img src="/varia/varia-fab.png" width={size} height={size} alt="" aria-hidden draggable={false} style={{ flexShrink: 0, display: 'block' }} />;
  }
  // Four-point star with softly curved sides
  const star = (cx: number, cy: number, r: number) => {
    const k = r * 0.2;
    return `M${cx} ${cy - r}Q${cx + k} ${cy - k} ${cx + r} ${cy}Q${cx + k} ${cy + k} ${cx} ${cy + r}Q${cx - k} ${cy + k} ${cx - r} ${cy}Q${cx - k} ${cy - k} ${cx} ${cy - r}Z`;
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden style={{ flexShrink: 0, display: 'block' }}>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor={ds.teal600} />
          <stop offset="55%" stopColor={ds.purple400} />
          <stop offset="100%" stopColor={ds.purple400} />
        </linearGradient>
      </defs>
      <path d={star(9.5, 14, 8.5)} fill={`url(#${id}g)`} />
      <path d={star(18.5, 5.5, 4.5)} fill={`url(#${id}g)`} />
    </svg>
  );
}
