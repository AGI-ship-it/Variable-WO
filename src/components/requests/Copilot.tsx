/** Shared look for Varia answers: the purple panel, its heading, waiting and error states. */
import { Button, Spinner, makeStyles, mergeClasses } from '@fluentui/react-components';
import { RotateCw, X } from 'lucide-react';
import { VariaIcon } from './VariaIcon';
import type { ReactNode } from 'react';
import { copilotMode } from '../../lib/copilot.functions';
import { ds } from '../../design/colors';

export const useCopilotStyles = makeStyles({
  panel: { display: 'flex', flexDirection: 'column', gap: '10px', padding: '12px 14px', borderRadius: '10px', backgroundImage: `linear-gradient(135deg, ${ds.purple50} 0%, ${ds.magenta25} 100%)`, minWidth: 0 },
  head: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', fontSize: '13px', fontWeight: 600, color: ds.purple800 },
  note: { fontSize: '11px', fontWeight: 400, color: ds.neutral600 },
  headTitle: { flex: 1, minWidth: '140px' },
  tail: { marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: '4px', flexShrink: 0 },
  row: { display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '8px 10px', borderRadius: '8px', backgroundColor: ds.white, fontSize: '13px', lineHeight: '19px', color: ds.neutral1000, minWidth: 0 },
  rowText: { flex: 1, minWidth: 0 },
  key: { fontWeight: 600 },
  muted: { fontSize: '12px', lineHeight: '17px', color: ds.neutral600 },
  error: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', padding: '8px 10px', borderRadius: '8px', backgroundColor: ds.orange50, color: ds.orange800, fontSize: '13px' },
  btn: {
    flexShrink: 0, height: '32px', borderRadius: '8px', fontWeight: 600, color: ds.neutral1000,
    border: 'none', backgroundImage: `linear-gradient(135deg, ${ds.purple50} 0%, ${ds.magenta25} 100%)`,
    ':hover': { border: 'none', color: ds.neutral1000, backgroundImage: `linear-gradient(135deg, ${ds.purple100} 0%, ${ds.magenta50} 100%)` },
  },
  actions: { display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' },
  pre: { margin: 0, padding: '10px 12px', borderRadius: '8px', backgroundColor: ds.white, fontSize: '13px', lineHeight: '21px', color: ds.neutral1000, whiteSpace: 'pre-wrap', fontFamily: 'inherit', overflowWrap: 'anywhere' },
  tag: { flexShrink: 0, padding: '2px 8px', borderRadius: '999px', fontSize: '11px', fontWeight: 700, backgroundColor: ds.magenta50, color: ds.neutral1000, whiteSpace: 'nowrap' },
  tagWarn: { backgroundColor: ds.orange50, color: ds.orange800 },
  tagBad: { backgroundColor: ds.magenta25, color: ds.magenta600 },
  tagGood: { backgroundColor: ds.neutral300, color: ds.green800 },
});

/** A button that asks Varia something. */
export function AiButton({ busy, busyLabel = 'Working…', children, ...rest }: { busy?: boolean; busyLabel?: string; children: ReactNode; disabled?: boolean; title?: string; onClick: () => void; className?: string }) {
  const s = useCopilotStyles();
  return (
    <Button {...rest} className={mergeClasses(s.btn, rest.className)} disabled={rest.disabled || busy} icon={busy ? <Spinner size="extra-tiny" /> : <VariaIcon size={20} />}>
      {busy ? busyLabel : children}
    </Button>
  );
}

/** The purple Varia panel, with its waiting and error states. */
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
        <span className={s.head}><Spinner size="extra-tiny" />{busyText ?? 'Varia is working…'}</span>
      ) : (
        <>
          <span className={s.head}>
            <VariaIcon size={20} />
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
