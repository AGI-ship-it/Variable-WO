import { Button, Dialog, DialogBody, DialogSurface, DialogTitle, makeStyles, tokens } from '@fluentui/react-components';
import { Download, FileText, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { formatDate } from '../../lib/format';
import { buildQuotePdf } from '../../lib/quotePdf';
import type { Contract, VariableRequest } from '../../types/crm';
import { Chip } from '../ui';
import { ds } from '../../design/colors';
import { HEADING_FONT } from '../../design/type';

const useStyles = makeStyles({
  surface: { width: 'min(920px, 96vw)', maxWidth: 'none', height: '88vh', padding: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  body: { display: 'flex', flexDirection: 'column', height: '100%', gap: 0 },
  head: { display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', borderBottom: `1px solid ${tokens.colorNeutralStroke2}` },
  title: { fontFamily: HEADING_FONT, display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', fontWeight: 600, margin: 0 },
  sub: { fontSize: '12px', color: ds.inkMuted },
  right: { marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' },
  frame: { flex: 1, width: '100%', border: 'none', backgroundColor: ds.neutral800 },
  dark: { backgroundColor: ds.purple800, color: '#fff', ':hover': { backgroundColor: ds.purple1000, color: '#fff' } },
});

/** Shared by the Pricing and PO screens: download the client quotation PDF. */
export function downloadQuote(r: VariableRequest, contract?: Contract, fileName?: string) {
  const doc = buildQuotePdf(r, contract);
  const url = URL.createObjectURL(doc.blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName ?? doc.fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** The quotation as the client receives it, shown in the browser's PDF viewer. */
export function QuotePreview({ r, contract, open, onClose }: { r: VariableRequest; contract?: Contract; open: boolean; onClose: () => void }) {
  const s = useStyles();
  const doc = useMemo(() => (open ? buildQuotePdf(r, contract) : null), [open, r, contract]);
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!doc) return;
    const u = URL.createObjectURL(doc.blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [doc]);

  return (
    <Dialog open={open} onOpenChange={(_, d) => { if (!d.open) onClose(); }}>
      <DialogSurface className={s.surface} aria-label="Quotation preview">
        <DialogBody className={s.body}>
          <div className={s.head}>
            <DialogTitle as="h2" className={s.title}><FileText size={18} />{r.quote.number ?? 'Draft quotation'}</DialogTitle>
            {doc?.expired
              ? <Chip tone="bad" dot>Expired {doc.validUntil ? formatDate(doc.validUntil) : ''}</Chip>
              : <Chip tone="good" dot>Valid until {doc?.validUntil ? formatDate(doc.validUntil) : '—'}</Chip>}
            <span className={s.sub}>{r.client} · {r.site}</span>
            <span className={s.right}>
              <Button className={s.dark} icon={<Download size={16} />} onClick={() => downloadQuote(r, contract)} iconPosition="after">Download PDF</Button>
              <Button appearance="subtle" icon={<X size={18} />} aria-label="Close" onClick={onClose} />
            </span>
          </div>
          {url && <iframe className={s.frame} src={`${url}#view=FitH`} title={`Quotation ${r.quote.number ?? ''} PDF`} />}
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
}
