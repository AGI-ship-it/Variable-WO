/** Shared look for Copilot answers: the purple panel, its heading, waiting and error states. */
import { Button, Spinner, makeStyles, mergeClasses } from '@fluentui/react-components';
import { RotateCw, Sparkles, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { copilotMode } from '../../lib/copilot.functions';

export const useCopilotStyles = makeStyles({
  panel: { display: 'flex', flexDirection: 'column', gap: '10px', padding: '12px 14px', borderRadius: '10px', backgroundImage: 'linear-gradient(135deg, #F7F4FF 0%, #EEF4FF 100%)', minWidth: 0 },
  head: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', fontSize: '13px', fontWeight: 600, color: '#3B2F86' },
  note: { fontSize: '11px', fontWeight: 400, color: '#6B6B8A' },
  headTitle: { flex: 1, minWidth: '140px' },
  tail: { marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: '4px', flexShrink: 0 },
  row: { display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '8px 10px', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '13px', lineHeight: '19px', color: '#242424', minWidth: 0 },
  rowText: { flex: 1, minWidth: 0 },
  key: { fontWeight: 600 },
  muted: { fontSize: '12px', lineHeight: '17px', color: '#6B6B8A' },
  error: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', padding: '8px 10px', borderRadius: '8px', backgroundColor: '#FFF4E5', color: '#8A4B00', fontSize: '13px' },
  btn: {
    flexShrink: 0, height: '32px', borderRadius: '8px', fontWeight: 600, color: '#1B2433',
    border: '1px solid #D5DAE3', backgroundImage: 'linear-gradient(135deg, #F7F4FF 0%, #EEF4FF 100%)',
    ':hover': { border: '1px solid #A9B4C8', color: '#1B2433' },
  },
  actions: { display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' },
  pre: { margin: 0, padding: '10px 12px', borderRadius: '8px', backgroundColor: '#FFFFFF', fontSize: '13px', lineHeight: '21px', color: '#242424', whiteSpace: 'pre-wrap', fontFamily: 'inherit', overflowWrap: 'anywhere' },
  tag: { flexShrink: 0, padding: '2px 8px', borderRadius: '999px', fontSize: '11px', fontWeight: 700, backgroundColor: '#E8ECF2', color: '#1B2433', whiteSpace: 'nowrap' },
  tagWarn: { backgroundColor: '#FFF1DC', color: '#8A4B00' },
  tagBad: { backgroundColor: '#FDECEE', color: '#A4262C' },
  tagGood: { backgroundColor: '#E7F4EA', color: '#2E7D4F' },
});

/** A button that asks Copilot something. */
export function AiButton({ busy, busyLabel = 'Working…', children, ...rest }: { busy?: boolean; busyLabel?: string; children: ReactNode; disabled?: boolean; title?: string; onClick: () => void; className?: string }) {
  const s = useCopilotStyles();
  return (
    <Button {...rest} className={mergeClasses(s.btn, rest.className)} disabled={rest.disabled || busy} icon={busy ? <Spinner size="extra-tiny" /> : <Sparkles size={15} color="#7C5CFA" />}>
      {busy ? busyLabel : children}
    </Button>
  );
}

/** The purple Copilot panel, with its waiting and error states. */
export function AiPanel({ label, title, note: noteProp, busy, busyText, error, onRetry, onClose, children }: {
  label: string;
  title: ReactNode;
  note?: string;
  busy?: boolean;
  busyText?: string;
  error?: string;
  onRetry?: () => void;
  onClose?: () => void;
  children?: ReactNode;
}) {
  const s = useCopilotStyles();
  // Answers from the rules (no API key) say so; Claude's answers keep the AI note.
  const note = copilotMode() === 'rules' ? 'Rule-based suggestion, no AI · check before you use it' : noteProp ?? 'AI-generated · check before you use it';
  return (
    <div className={s.panel} aria-live="polite" aria-label={label}>
      {busy ? (
        <span className={s.head}><Spinner size="extra-tiny" />{busyText ?? 'Copilot is working…'}</span>
      ) : (
        <>
          <span className={s.head}>
            <Sparkles size={15} color="#7C5CFA" />
            <span className={s.headTitle}>{title}</span>
            <span className={s.tail}>
              {!error && <span className={s.note}>{note}</span>}
              {onClose && <Button appearance="subtle" size="small" icon={<X size={14} />} aria-label={`Close ${label}`} onClick={onClose} />}
            </span>
          </span>
          {error
            ? <span className={s.error} role="alert">{error}{onRetry && <Button size="small" icon={<RotateCw size={13} />} onClick={onRetry}>Try again</Button>}</span>
            : children}
        </>
      )}
    </div>
  );
}
