import {
  Avatar,
  Body1,
  Button,
  Caption1,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  Subtitle2,
  makeStyles,
  tokens,
} from '@fluentui/react-components';
import { Mail } from 'lucide-react';
import { useMemo } from 'react';
import { getMockEmailThread } from '../data/mockM365Data';
import { formatDateTime } from '../lib/format';
import type { EmailContext } from '../data/mockM365Data';
import type { EmailThread } from '../types/crm';
import { ds } from '../design/colors';
import { personInitial } from '../lib/avatar';

const useStyles = makeStyles({
  surface: { maxWidth: '680px', width: 'calc(100vw - 32px)' },
  titleRow: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalS },
  outlookIcon: { color: ds.teal600, fontSize: '22px' },
  subject: { display: 'block', marginBottom: tokens.spacingVerticalM },
  thread: { display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalM, maxHeight: '55vh', overflowY: 'auto', paddingRight: '4px' },
  message: {
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
    padding: tokens.spacingHorizontalM,
    backgroundColor: tokens.colorNeutralBackground1,
  },
  msgHeader: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalS, marginBottom: tokens.spacingVerticalS },
  msgFrom: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' },
  muted: { color: tokens.colorNeutralForeground3 },
  body: { whiteSpace: 'pre-wrap' },
});

interface Props {
  deal: EmailContext & { id: string };
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAttach: (subject: string) => void;
  /** Override the generated sales thread (used by variable requests). */
  thread?: EmailThread;
}

export function OutlookEmailDialog({ deal, open, onOpenChange, onAttach, thread: threadOverride }: Props) {
  const s = useStyles();
  // Regenerate only when the dialog opens for a given deal.
  const thread = useMemo(() => threadOverride ?? getMockEmailThread(deal), [deal.id, deal.stage, open, threadOverride]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Dialog open={open} onOpenChange={(_, d) => onOpenChange(d.open)}>
      <DialogSurface className={s.surface}>
        <DialogBody>
          <DialogTitle>
            <span className={s.titleRow}>
              <Mail className={s.outlookIcon} /> Outlook · Inbox
            </span>
          </DialogTitle>
          <DialogContent>
            <Subtitle2 className={s.subject}>{thread.subject}</Subtitle2>
            <div className={s.thread}>
              {thread.messages.map((m, i) => (
                <div key={i} className={s.message}>
                  <div className={s.msgHeader}>
                    <Avatar name={m.from} initials={personInitial(m.from)} size={32} color="colorful" />
                    <div className={s.msgFrom}>
                      <Body1><strong>{m.from}</strong> <span className={s.muted}>&lt;{m.fromEmail}&gt;</span></Body1>
                      <Caption1 className={s.muted}>To: {m.to}</Caption1>
                    </div>
                    <Caption1 className={s.muted}>{formatDateTime(m.sentAt)}</Caption1>
                  </div>
                  <Body1 className={s.body}>{m.body}</Body1>
                </div>
              ))}
            </div>
          </DialogContent>
          <DialogActions>
            <Button appearance="secondary" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button appearance="primary" onClick={() => onAttach(thread.subject)}>
              Attach to Deal
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
}
