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

/** Brand-adjacent accent per M365 surface. */
export const ACTIVITY_META: Record<ActivityType, { label: string; color: string; icon: ReactElement }> = {
  'Outlook Email': { label: 'Outlook', color: '#0F6CBD', icon: <Mail /> },
  'Teams Call': { label: 'Teams call', color: '#5B5FC7', icon: <PhoneCall /> },
  'Teams Message': { label: 'Teams', color: '#5B5FC7', icon: <MessagesSquare /> },
  'SharePoint Doc': { label: 'SharePoint', color: '#038387', icon: <FileText /> },
  Note: { label: 'Note', color: '#616161', icon: <StickyNote /> },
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
  'New Lead': '#8a8886',
  Qualified: '#0F6CBD',
  'Proposal Sent': '#C19C00',
  Negotiation: '#CA5010',
  'Closed Won': '#107C10',
};

export function ContactStatusBadge({ status }: { status: ContactStatus }) {
  const color = status === 'Champion' ? 'success' : status === 'Active' ? 'brand' : 'informative';
  return (
    <Badge appearance="tint" shape="rounded" color={color}>
      {status}
    </Badge>
  );
}

