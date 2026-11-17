import { Card, Caption1, Subtitle2, ToggleButton, makeStyles, tokens } from '@fluentui/react-components';
import { useMemo, useState } from 'react';
import { useCrm } from '../state/CrmContext';
import type { ActivityType } from '../types/crm';
import { ActivityTimeline } from './ActivityTimeline';
import { ACTIVITY_META } from './badges';

const TYPES = Object.keys(ACTIVITY_META) as ActivityType[];

const useStyles = makeStyles({
  card: { maxWidth: '860px' },
  header: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalS, flexWrap: 'wrap' },
  filters: { display: 'flex', gap: tokens.spacingHorizontalXS, flexWrap: 'wrap', marginLeft: 'auto' },
  muted: { color: tokens.colorNeutralForeground3 },
});

export function ActivityView({ recordLabel, onOpenRecord }: { recordLabel: (id: string) => string | undefined; onOpenRecord: (id: string) => void }) {
  const s = useStyles();
  const { activities } = useCrm();
  const [filter, setFilter] = useState<ActivityType | null>(null);

  const items = useMemo(
    () => activities.filter((a) => !filter || a.type === filter).sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
    [activities, filter],
  );

  return (
    <Card className={s.card}>
      <div className={s.header}>
        <Subtitle2>Recent activity</Subtitle2>
        <Caption1 className={s.muted}>{items.length} events across Outlook, Teams & SharePoint</Caption1>
        <div className={s.filters}>
          {TYPES.map((t) => (
            <ToggleButton
              key={t}
              size="small"
              shape="circular"
             
              checked={filter === t}
              onClick={() => setFilter(filter === t ? null : t)}
            >
              {ACTIVITY_META[t].label}
            </ToggleButton>
          ))}
        </div>
      </div>
      <ActivityTimeline activities={items} recordLabel={recordLabel} onOpenRecord={onOpenRecord} />
    </Card>
  );
}
