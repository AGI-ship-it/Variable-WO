import {
  Avatar,
  Button,
  Caption1,
  ProgressBar,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  ToolbarButton,
  makeStyles,
  mergeClasses,
  tokens,
} from '@fluentui/react-components';
import { useState } from 'react';
import { exportCsv } from '../../lib/csv';
import { formatAED, formatDate, formatDue } from '../../lib/format';
import { useNotify } from '../../lib/toast';
import { daysFromToday, followUpEscalated, followUpOn, initials, requestValue, runReminder, type TabKey } from '../../lib/vr';
import { useCrm } from '../../state/CrmContext';
import type { VariableRequest } from '../../types/crm';
import { CommandBar } from '../CommandBar';
import { Chip, Mono, PageHeader, PersonAvatar, Pills, SlaChip, useListTableStyles, type Tone } from '../ui';

const useStyles = makeStyles({
  progress: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalS, minWidth: '140px' },
  muted: { color: tokens.colorNeutralForeground3 },
  tiles: {
    display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: tokens.spacingHorizontalM, marginBottom: tokens.spacingVerticalL,
    '@media (max-width: 1100px)': { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' },
    '@media (max-width: 600px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
  },
  tile: {
    display: 'flex', flexDirection: 'column', gap: '2px', padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalL}`,
    borderRadius: tokens.borderRadiusLarge, border: `1px solid ${tokens.colorNeutralStroke2}`, backgroundColor: tokens.colorNeutralBackground1,
  },
  tileValue: { fontSize: '26px', lineHeight: '32px', fontWeight: tokens.fontWeightSemibold },
});

interface Props {
  onOpen: (id: string, tab?: TabKey) => void;
  onBack: () => void;
}

function ClientCell({ r }: { r: VariableRequest }) {
  const t = useListTableStyles();
  return (
    <div className={t.primary}>
      <Avatar name={r.client} initials={initials(r.client)} color="colorful" size={32} />
      <div className={t.primaryText}>
        <span className={t.name}>{r.title}</span>
        <Caption1 className={t.sub}>{r.site}{r.location ? ` · ${r.location}` : ''}</Caption1>
      </div>
    </div>
  );
}

function OpenButton({ onClick, label }: { onClick: () => void; label: string }) {
  const t = useListTableStyles();
  return (
    <Button size="small" appearance="transparent" className={t.open} aria-label={label} onClick={(e) => { e.stopPropagation(); onClick(); }}>
      Open
    </Button>
  );
}

// ── Work orders (CAFM, charged to the variation job code) ─────────────────────
type WoFilter = 'all' | 'pending' | 'active' | 'complete';
const woStatus = (r: VariableRequest): { label: string; tone: Tone } => {
  if (r.invoice.number) return { label: 'Invoiced', tone: 'good' };
  if (r.workOrder.completedOn) return { label: r.po.number ? 'Invoice to be raised' : 'Completed, no PO', tone: r.po.number ? 'warn' : 'bad' };
  if (r.workOrder.number) return { label: 'In progress', tone: 'info' };
  return { label: r.jobCode.checked ? 'Job code released' : 'G3 check pending', tone: 'neutral' };
};

export function WorkOrdersView({ onOpen, onBack }: Props) {
  const s = useStyles();
  const t = useListTableStyles();
  const notify = useNotify();
  const { requests, contracts } = useCrm();
  const [filter, setFilter] = useState<WoFilter>('all');
  const all = requests.filter((r) => !r.consolidatedInto && (r.stage === 'Job code' || r.workOrder.number));
  const test: Record<WoFilter, (r: VariableRequest) => boolean> = {
    all: () => true,
    pending: (r) => !r.workOrder.number,
    active: (r) => !!r.workOrder.number && !r.workOrder.completedOn,
    complete: (r) => !!r.workOrder.completedOn,
  };
  const rows = all.filter(test[filter]).sort((a, b) => a.workOrder.progress - b.workOrder.progress);
  const varJob = (r: VariableRequest) => contracts.find((c) => c.code === r.contract)?.varJob;

  return (
    <>
      <CommandBar onBack={onBack} shareLabel="Work orders">
        <ToolbarButton
         
          onClick={() => {
            exportCsv('Work_Orders.csv', rows.map((r) => ({ 'Work Order': r.workOrder.number ?? '', 'Job Code': r.jobCode.checked ? varJob(r) ?? '' : '', Request: r.ref, Scope: r.title, Site: r.site, Supervisor: r.supervisor, PO: r.po.number ?? '', 'PO value (AED)': r.po.value ?? '', 'Progress %': r.workOrder.progress, Status: woStatus(r).label })));
            notify('Exported to Excel', `${rows.length} work orders saved as CSV.`);
          }}
        >
          Export to Excel
        </ToolbarButton>
      </CommandBar>
      <PageHeader title="Work Orders" count={`${rows.length} in view · CAFM, charged to variation job codes`} />
      <section className={s.tiles} aria-label="Work order snapshot">
        {(() => {
          const open = all.filter((r) => r.workOrder.number && !r.workOrder.completedOn);
          const avg = open.length ? Math.round(open.reduce((n, r) => n + r.workOrder.progress, 0) / open.length) : 0;
          const tiles: [string, string, string][] = [
            ['Awaiting job code or WO', String(all.filter(test.pending).length), 'G3 check or CAFM work order to create'],
            ['In progress', String(open.length), open.length ? `Average ${avg}% complete` : 'Nothing on site'],
            ['Value on site', formatAED(open.reduce((n, r) => n + (r.po.value ?? 0), 0)), 'PO value of open work orders'],
            ['Completed, invoice to raise', String(all.filter((r) => r.workOrder.completedOn && !r.invoice.number && r.po.number).length), 'Follow-ups every 3 working days'],
            ['Completed without PO', String(all.filter((r) => r.workOrder.completedOn && !r.po.number).length), 'Started before a PO (P6)'],
          ];
          return tiles.map(([label, value, hint]) => (
            <div key={label} className={s.tile}>
              <Caption1 className={s.muted}>{label}</Caption1>
              <span className={s.tileValue}>{value}</span>
              <Caption1 className={s.muted}>{hint}</Caption1>
            </div>
          ));
        })()}
      </section>
      <div className={t.toolbar}>
        <Pills label="Work order status" value={filter} onChange={setFilter} options={[
          { key: 'all', label: 'All', count: all.length },
          { key: 'pending', label: 'Awaiting job code or WO', count: all.filter(test.pending).length },
          { key: 'active', label: 'In progress', count: all.filter(test.active).length },
          { key: 'complete', label: 'Completed', count: all.filter(test.complete).length },
        ]} />
      </div>
      <div className={t.wrap}>
        <Table className={t.table} aria-label="Work orders">
          <TableHeader>
            <TableRow>
              <TableHeaderCell className={t.th} style={{ width: 140 }}>Work order</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 300 }}>Scope · site</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 170 }}>Job code</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 140 }}>Lead</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 150 }}>PO value</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 170 }}>Supervisor</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 170 }}>Progress</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 170 }}>Status</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 76 }}><span className="visually-hidden">Open</span></TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => {
              const st = woStatus(r);
              return (
                <TableRow key={r.id} className={mergeClasses(t.row, st.tone === 'bad' && t.rowBad)} onClick={() => onOpen(r.id, 'workorder')}>
                  <TableCell>{r.workOrder.number ? <Mono>{r.workOrder.number}</Mono> : <span className={s.muted}>Not raised</span>}</TableCell>
                  <TableCell><ClientCell r={r} /></TableCell>
                  <TableCell>{r.jobCode.checked ? <Mono>{varJob(r)}</Mono> : <span className={s.muted}>G3 pending</span>}</TableCell>
                  <TableCell><Mono>{r.ref}</Mono></TableCell>
                  <TableCell>{r.po.value ? formatAED(r.po.value) : <Chip tone="bad">No PO</Chip>}</TableCell>
                  <TableCell><PersonAvatar name={r.supervisor} label={r.supervisor} /></TableCell>
                  <TableCell>
                    <div className={s.progress}>
                      <ProgressBar value={r.workOrder.progress / 100} thickness="large" color={r.workOrder.completedOn ? 'success' : 'brand'} style={{ flex: 1 }} />
                      <Caption1>{r.workOrder.progress}%</Caption1>
                    </div>
                  </TableCell>
                  <TableCell><Chip tone={st.tone} dot>{st.label}</Chip></TableCell>
                  <TableCell><OpenButton label={`Open ${r.ref}`} onClick={() => onOpen(r.id, 'workorder')} /></TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {rows.length === 0 && <div className={t.empty}>No work orders in this view.</div>}
      </div>
    </>
  );
}

// ── Invoices (Billing Power App, posted in D365 Finance) ──────────────────────
type InvFilter = 'toraise' | 'nopo' | 'raised' | 'posted' | 'all';

export function InvoicesView({ onOpen, onBack }: Props) {
  const s = useStyles();
  const t = useListTableStyles();
  const notify = useNotify();
  const { requests, updateRequest } = useCrm();
  const [filter, setFilter] = useState<InvFilter>('toraise');
  const live = requests.filter((r) => !r.consolidatedInto && (r.workOrder.completedOn || r.invoice.number));
  const test: Record<InvFilter, (r: VariableRequest) => boolean> = {
    toraise: (r) => !!r.workOrder.completedOn && !r.invoice.number && !!r.po.number,
    nopo: (r) => !!r.workOrder.completedOn && !r.invoice.number && !r.po.number,
    raised: (r) => r.invoice.status === 'Raised',
    posted: (r) => r.invoice.status === 'Posted',
    all: () => true,
  };
  const rows = live.filter(test[filter]);

  const status = (r: VariableRequest): { label: string; tone: Tone } => {
    if (r.invoice.status === 'Posted') return { label: 'Posted', tone: 'good' };
    if (r.invoice.status === 'Raised') return { label: 'Raised · to post', tone: 'info' };
    if (followUpEscalated(r)) return { label: 'Escalated', tone: 'bad' };
    return r.po.number ? { label: 'To be raised', tone: 'warn' } : { label: 'No PO', tone: 'bad' };
  };

  const run = (r: VariableRequest) => {
    const res = runReminder(r, r.po.number ? 'followup-invoice' : 'followup-po');
    if (!res) return;
    updateRequest(r.id, res.patch ?? {}, { summary: res.summary, type: res.type });
    notify(res.toast, r.ref);
  };

  return (
    <>
      <CommandBar onBack={onBack} shareLabel="Invoices">
        <ToolbarButton
         
          onClick={() => {
            exportCsv('Invoices.csv', rows.map((r) => ({ Invoice: r.invoice.number ?? '', Request: r.ref, Scope: r.title, PO: r.po.number ?? '', 'Amount (AED)': r.invoice.amount ?? r.po.value ?? requestValue(r), Completed: r.workOrder.completedOn?.slice(0, 10) ?? '', Status: status(r).label, 'Follow-ups': r.followUps.count })));
            notify('Exported to Excel', `${rows.length} rows saved as CSV.`);
          }}
        >
          Export to Excel
        </ToolbarButton>
      </CommandBar>
      <PageHeader title="Invoices" count="Raised in the Billing Power App for the PO value · posted in D365 Finance" />
      <div className={t.toolbar}>
        <Pills label="Invoice status" value={filter} onChange={setFilter} options={[
          { key: 'toraise', label: 'Invoice to be raised', count: live.filter(test.toraise).length },
          { key: 'nopo', label: 'Completed, no PO', count: live.filter(test.nopo).length },
          { key: 'raised', label: 'Raised', count: live.filter(test.raised).length },
          { key: 'posted', label: 'Posted', count: live.filter(test.posted).length },
          { key: 'all', label: 'All', count: live.length },
        ]} />
        <Caption1 className={s.muted} style={{ marginLeft: 'auto' }}>Follow-ups every 3 working days after completion · escalate after 2</Caption1>
      </div>
      <div className={t.wrap}>
        <Table className={t.table} aria-label="Invoices">
          <TableHeader>
            <TableRow>
              <TableHeaderCell className={t.th} style={{ width: 140 }}>Invoice</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 300 }}>Scope · site</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 130 }}>Lead</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 130 }}>PO</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 130 }}>Amount</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 120 }}>Completed</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 140 }}>Status</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 170 }}>Next follow-up</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 170 }}>Action</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => {
              const st = status(r);
              const next = followUpOn(r);
              return (
                <TableRow key={r.id} className={mergeClasses(t.row, st.tone === 'bad' && t.rowBad)} onClick={() => onOpen(r.id, 'invoice')}>
                  <TableCell>{r.invoice.number ? <Mono>{r.invoice.number}</Mono> : <span className={s.muted}>Not raised</span>}</TableCell>
                  <TableCell><ClientCell r={r} /></TableCell>
                  <TableCell><Mono>{r.ref}</Mono></TableCell>
                  <TableCell>{r.po.number ? <Mono>{r.po.number}</Mono> : <span className={s.muted}>Missing</span>}</TableCell>
                  <TableCell>{formatAED(r.invoice.amount ?? r.po.value ?? requestValue(r))}</TableCell>
                  <TableCell>{r.workOrder.completedOn ? formatDate(r.workOrder.completedOn) : '—'}</TableCell>
                  <TableCell><Chip tone={st.tone} dot>{st.label}</Chip></TableCell>
                  <TableCell>
                    {next ? <SlaChip tone={followUpEscalated(r) || daysFromToday(next) < 0 ? 'bad' : daysFromToday(next) <= 1 ? 'warn' : 'good'} label={`${followUpEscalated(r) ? 'Escalate' : formatDue(next)} · ${r.followUps.count}/2`} /> : <span className={s.muted}>—</span>}
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    {!r.invoice.number ? (
                      <Button size="small" onClick={() => run(r)}>{followUpEscalated(r) ? 'Escalate' : r.po.number ? 'Remind site team' : 'Follow up client'}</Button>
                    ) : r.invoice.status === 'Raised' ? (
                      <Button size="small" onClick={() => onOpen(r.id, 'invoice')}>Post in Finance</Button>
                    ) : (
                      <span className={s.muted}>Closed</span>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {rows.length === 0 && <div className={t.empty}>Nothing in this view.</div>}
      </div>
    </>
  );
}
