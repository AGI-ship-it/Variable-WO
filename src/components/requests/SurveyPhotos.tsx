import { Button, Dialog, DialogBody, DialogSurface, DialogTitle, makeStyles, mergeClasses, Spinner, tokens } from '@fluentui/react-components';
import { ImageOff, ChevronLeft, ChevronRight, ImagePlus, Trash2, X } from 'lucide-react';
import { EmptyState } from '../EmptyState';
import { useRef, useState, type DragEvent } from 'react';
import { formatDate } from '../../lib/format';
import { resizeImage } from '../../lib/photos';
import type { SurveyPhoto } from '../../types/crm';
import { ds } from '../../design/colors';

const useStyles = makeStyles({
  wrap: { display: 'flex', flexDirection: 'column', gap: '8px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(112px, 1fr))', gap: '10px' },
  thumb: {
    position: 'relative', aspectRatio: '4 / 3', borderRadius: '8px', overflow: 'hidden', padding: 0, cursor: 'zoom-in',
    border: `1px solid ${tokens.colorNeutralStroke2}`, backgroundColor: ds.neutral300,
    width: '100%', display: 'block',
    ':focus-visible': { outline: `2px solid ${tokens.colorStrokeFocus2}`, outlineOffset: '2px' },
  },
  cell: { position: 'relative', ':hover .ph-remove': { opacity: 1 }, ':focus-within .ph-remove': { opacity: 1 } },
  img: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' },
  remove: {
    position: 'absolute', top: '4px', right: '4px', width: '24px', height: '24px', borderRadius: '50%', border: 'none', padding: 0, cursor: 'pointer',
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 0, 0, 0.6)', color: ds.white, opacity: 0,
    transitionProperty: 'opacity', transitionDuration: '120ms',
    ':focus-visible': { opacity: 1 },
  },
  add: {
    aspectRatio: '4 / 3', borderRadius: '8px', border: `1.5px dashed ${tokens.colorNeutralStroke1}`, backgroundColor: ds.neutral200, cursor: 'pointer',
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px', padding: '6px', font: 'inherit',
    fontSize: '12px', fontWeight: 600, color: ds.neutral800, textAlign: 'center',
    ':hover': { backgroundColor: ds.magenta25, border: `1.5px dashed ${ds.neutral1000}` },
  },
  bigDrop: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', width: '100%', padding: '26px 16px', borderRadius: '10px', cursor: 'pointer', font: 'inherit',
    border: `1.5px dashed ${tokens.colorNeutralStroke1}`, backgroundColor: ds.neutral200, textAlign: 'center',
    ':hover': { backgroundColor: ds.magenta25, border: `1.5px dashed ${ds.neutral1000}` },
  },
  bigDropOn: { backgroundColor: ds.magenta25, border: `1.5px dashed ${ds.neutral1000}` },
  bigIcon: { width: '44px', height: '44px', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: ds.magenta50, color: ds.ink, marginBottom: '2px' },
  bigTitle: { fontSize: '14px', fontWeight: 600, color: ds.ink },
  bigText: { fontSize: '12px', color: ds.inkMuted },
  addHint: { fontSize: '11px', fontWeight: 400, color: ds.inkMuted },
  dragOn: { outline: `2px dashed ${ds.neutral1000}`, outlineOffset: '4px', borderRadius: '10px', backgroundColor: ds.magenta25 },
  foot: { fontSize: '12px', color: ds.inkMuted },

  // Viewer
  viewer: { width: 'min(920px, 94vw)', maxWidth: 'none', padding: 0, overflow: 'hidden', borderRadius: '12px', backgroundColor: ds.neutral1000 },
  vBody: { display: 'flex', flexDirection: 'column', gap: 0 },
  vHead: { display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px 10px 16px', color: ds.white },
  vTitle: { fontSize: '14px', fontWeight: 600, margin: 0, color: ds.white },
  vMeta: { fontSize: '12px', color: ds.inkMuted },
  vClose: { marginLeft: 'auto', color: ds.white },
  stage: { position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: ds.neutral1000, height: 'min(70vh, 560px)' },
  big: { maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', display: 'block' },
  nav: {
    position: 'absolute', top: '50%', transform: 'translateY(-50%)', width: '40px', height: '40px', borderRadius: '50%', border: 'none', cursor: 'pointer',
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255, 255, 255, 0.85)', color: ds.ink,
    ':disabled': { opacity: 0.3, cursor: 'default' },
  },
  strip: { display: 'flex', gap: '6px', padding: '10px 12px', overflowX: 'auto' },
  stripThumb: { width: '64px', height: '48px', flexShrink: 0, borderRadius: '4px', overflow: 'hidden', padding: 0, border: '2px solid transparent', cursor: 'pointer', opacity: 0.6, backgroundColor: 'transparent' },
  stripOn: { border: `2px solid ${ds.white}`, opacity: 1 },
});

/** Survey photos: upload (pick or drag and drop), thumbnails, and a viewer to click through them. */
export function SurveyPhotos({ photos, editable, large, onChange, onError }: {
  photos: SurveyPhoto[];
  editable: boolean;
  /** A large drop zone while there are no photos */
  large?: boolean;
  onChange: (photos: SurveyPhoto[]) => void;
  onError: (message: string) => void;
}) {
  const s = useStyles();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [view, setView] = useState<number | null>(null);

  const addFiles = async (files: FileList | File[]) => {
    const list = [...files].filter((f) => f.type.startsWith('image/'));
    if (!list.length) { onError('Choose image files (JPG or PNG).'); return; }
    setBusy(true);
    try {
      const now = new Date().toISOString();
      const added = await Promise.all(list.map(async (f, i) => ({
        id: `ph-${Date.now().toString(36)}-${i}`, name: f.name, url: await resizeImage(f), addedOn: now,
      })));
      onChange([...photos, ...added]);
    } catch {
      onError('One of the photos could not be read.');
    } finally {
      setBusy(false);
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    if (editable && e.dataTransfer.files.length) void addFiles(e.dataTransfer.files);
  };

  const cur = view == null ? null : photos[view];

  return (
    <div
      className={mergeClasses(s.wrap, drag && s.dragOn)}
      onDragOver={(e) => { if (editable) { e.preventDefault(); setDrag(true); } }}
      onDragLeave={() => setDrag(false)}
      onDrop={onDrop}
    >
      {photos.length === 0 && !editable ? (
        <EmptyState size="sm" icon={ImageOff} title="No photos">None were added to this survey.</EmptyState>
      ) : photos.length === 0 && large ? (
        <button type="button" className={mergeClasses(s.bigDrop, drag && s.bigDropOn)} onClick={() => input.current?.click()} disabled={busy}>
          <span className={s.bigIcon}>{busy ? <Spinner size="tiny" /> : <ImagePlus size={22} />}</span>
          <span className={s.bigTitle}>{busy ? 'Adding photos…' : 'Drag photos here, or browse'}</span>
          <span className={s.bigText}>JPG or PNG. Several at once. Resized automatically.</span>
        </button>
      ) : (
        <div className={s.grid}>
          {photos.map((ph, i) => (
            <div key={ph.id} className={s.cell}>
              <button type="button" className={s.thumb} onClick={() => setView(i)} aria-label={`View photo ${i + 1}: ${ph.name}`}>
                <img className={s.img} src={ph.url} alt="" />
              </button>
              {editable && (
                <button
                  type="button"
                  className={mergeClasses(s.remove, 'ph-remove')}
                  aria-label={`Remove ${ph.name}`}
                  title="Remove"
                  onClick={() => onChange(photos.filter((x) => x.id !== ph.id))}
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          ))}
          {editable && (
            <button type="button" className={s.add} onClick={() => input.current?.click()} disabled={busy}>
              {busy ? <Spinner size="tiny" /> : <ImagePlus size={20} />}
              {busy ? 'Adding…' : 'Add photos'}
              {!busy && <span className={s.addHint}>or drop them here</span>}
            </button>
          )}
        </div>
      )}
      {photos.length > 0 && <span className={s.foot}>{photos.length} photo{photos.length === 1 ? '' : 's'} · click to view</span>}
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => { if (e.target.files?.length) void addFiles(e.target.files); e.target.value = ''; }}
      />

      <Dialog open={cur != null} onOpenChange={(_, d) => { if (!d.open) setView(null); }}>
        <DialogSurface
          className={s.viewer}
          aria-label="Survey photo"
          onKeyDown={(e) => {
            if (view == null) return;
            if (e.key === 'ArrowLeft' && view > 0) setView(view - 1);
            if (e.key === 'ArrowRight' && view < photos.length - 1) setView(view + 1);
          }}
        >
          {cur && view != null && (
            <DialogBody className={s.vBody}>
              <div className={s.vHead}>
                <DialogTitle as="h2" className={s.vTitle}>{cur.name}</DialogTitle>
                <span className={s.vMeta}>{view + 1} of {photos.length} · added {formatDate(cur.addedOn)}</span>
                <Button className={s.vClose} appearance="transparent" icon={<X size={18} color={ds.white} />} aria-label="Close" onClick={() => setView(null)} />
              </div>
              <div className={s.stage}>
                <img className={s.big} src={cur.url} alt={cur.name} />
                <button type="button" className={s.nav} style={{ left: 12 }} disabled={view === 0} aria-label="Previous photo" onClick={() => setView(view - 1)}><ChevronLeft size={20} /></button>
                <button type="button" className={s.nav} style={{ right: 12 }} disabled={view === photos.length - 1} aria-label="Next photo" onClick={() => setView(view + 1)}><ChevronRight size={20} /></button>
              </div>
              {photos.length > 1 && (
                <div className={s.strip}>
                  {photos.map((ph, i) => (
                    <button key={ph.id} type="button" className={mergeClasses(s.stripThumb, i === view && s.stripOn)} onClick={() => setView(i)} aria-label={`Photo ${i + 1}`}>
                      <img className={s.img} src={ph.url} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </DialogBody>
          )}
        </DialogSurface>
      </Dialog>
    </div>
  );
}
