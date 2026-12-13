import { Badge, makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import {
  PhoneCall,
  MessagesSquare,
  FileText,
  Mail,
  StickyNote,
} from 'lucide-react';
import type { ReactElement } from 'react';
import type { ActivityType, ContactStatus, DealStage } from '../types/crm';
import { ds } from '../design/colors';

/** Brand-adjacent accent per M365 surface. */
export const ACTIVITY_META: Record<ActivityType, { label: string; color: string; icon: ReactElement }> = {
  'Outlook Email': { label: 'Outlook', color: ds.teal600, icon: <Mail /> },
  'Teams Call': { label: 'Teams call', color: ds.purple600, icon: <PhoneCall /> },
  'Teams Message': { label: 'Teams', color: ds.purple600, icon: <MessagesSquare /> },
  'SharePoint Doc': { label: 'SharePoint', color: ds.teal800, icon: <FileText /> },
  Note: { label: 'Note', color: ds.neutral600, icon: <StickyNote /> },
};

const useStyles = makeStyles({
  icon: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    borderRadius: tokens.borderRadiusCircular,
    color: '#fff',
    fontSize: '16px',
    flexShrink: 0,
  },
});

export function ActivityIcon({ type, className }: { type: ActivityType; className?: string }) {
  const s = useStyles();
  const meta = ACTIVITY_META[type];
  return (
    <span className={mergeClasses(s.icon, className)} style={{ backgroundColor: meta.color }} aria-hidden>
      {meta.icon}
    </span>
  );
}

export function ActivityTypeBadge({ type }: { type: ActivityType }) {
  const meta = ACTIVITY_META[type];
  return (
    <Badge appearance="tint" size="small" shape="rounded" icon={meta.icon} style={{ color: meta.color }}>
      {meta.label}
    </Badge>
  );
}

const STAGE_COLOR: Record<DealStage, 'informative' | 'brand' | 'warning' | 'important' | 'success'> = {
  'New Lead': 'informative',
  Qualified: 'brand',
  'Proposal Sent': 'warning',
  Negotiation: 'important',
  'Closed Won': 'success',
};

export function StageBadge({ stage }: { stage: DealStage }) {
  return (
    <Badge appearance="tint" shape="rounded" color={STAGE_COLOR[stage]}>
      {stage}
    </Badge>
  );
}

export const STAGE_ACCENT: Record<DealStage, string> = {
  'New Lead': ds.neutral600,
  Qualified: ds.teal600,
  'Proposal Sent': ds.orange600,
  Negotiation: ds.orange600,
  'Closed Won': ds.green800,
};

export function ContactStatusBadge({ status }: { status: ContactStatus }) {
  const color = status === 'Champion' ? 'success' : status === 'Active' ? 'brand' : 'informative';
  return (
    <Badge appearance="tint" shape="rounded" color={color}>
      {status}
    </Badge>
  );
}

