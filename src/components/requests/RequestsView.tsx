import {
  Button,
  Caption1,
  Checkbox,
  Input,
  Menu,
  MenuItemRadio,
  MenuList,
  MenuPopover,
  MenuTrigger,
  Popover,
  PopoverSurface,
  PopoverTrigger,
  Subtitle2,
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
import { ChevronLeft, ChevronRight, CopyCheck, ExternalLink, FileSpreadsheet, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { SITE_SUPERVISORS } from '../../data/mockM365Data';
import { exportCsv } from '../../lib/csv';
import { formatAED, formatAEDCompact, formatDate } from '../../lib/format';
import { useNotify } from '../../lib/toast';
import { reminders, requestValue, slaState, stageIndex } from '../../lib/vr';
import { useCrm } from '../../state/CrmContext';
import type { VRChannel, VRRequestType, VRStage, VariableRequest } from '../../types/crm';
import { CommandBar } from '../CommandBar';
import { Chip, Mono, PageHeader, PersonAvatar, Pills, SlaChip, StageChip, useListTableStyles } from '../ui';

export type RequestGroup = 'all' | 'triage' | 'approval' | 'po' | 'delivery' | 'invoiced';

const GROUPS: Record<RequestGroup, { label: string; stages: VRStage[] }> = {
  all: { label: 'All', stages: [] },
  triage: { label: 'New', stages: ['New', 'Consolidated'] },
  approval: { label: 'Pricing & approval', stages: ['Priced', 'Approved'] },
  po: { label: 'Awaiting PO', stages: ['Quote sent'] },
  delivery: { label: 'Delivery', stages: ['PO received', 'Job code', 'In progress'] },
  invoiced: { label: 'Invoiced', stages: ['Invoiced'] },
};

type SortKey = 'urgency' | 'newest' | 'oldest' | 'value';
const SORTS: Record<SortKey, string> = { urgency: 'SLA urgency', newest: 'Newest first', oldest: 'Oldest first', value: 'Value: high to low' };

const PAGE_SIZE = 10;

const useStyles = makeStyles({
  searchInput: { width: '240px' },
  filterPop: { display: 'flex', flexDirection: 'column', gap: '2px', minWidth: '220px' },
  filterSection: { marginTop: tokens.spacingVerticalS },
  pager: { marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '2px' },
  muted: { color: tokens.colorNeutralForeground3 },
  dup: { color: tokens.colorStatusWarningForeground1, display: 'inline-flex', marginLeft: '6px', verticalAlign: 'middle' },
  stageFilter: { display: 'inline-flex', alignItems: 'center', gap: '4px' },
  checkCol: { width: '44px' },
  oneLine: { display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  scopeCell: { display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 },
  scopeText: { fontWeight: tokens.fontWeightRegular, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  clientCell: { display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 },
  row: { height: '48px', fontSize: '13px', '& td': { fontSize: '13px' } },
  leadId: { fontSize: '13px', fontWeight: tokens.fontWeightSemibold, color: tokens.colorNeutralForeground1 },
});

interface Props {
  stageFilter: VRStage | null;
  onClearStageFilter: () => void;
  onOpen: (id: string) => void;
  onNew: () => void;
  onBack: () => void;
}

export function RequestsView({ stageFilter, onClearStageFilter, onOpen, onNew, onBack }: Props) {
  const s = useStyles();
  const t = useListTableStyles();
  const { requests } = useCrm();
  const notify = useNotify();

  const [group, setGroup] = useState<RequestGroup>('all');
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [sort, setSort] = useState<SortKey>('urgency');
  const [channels, setChannels] = useState<Set<VRChannel>>(new Set());
  const [types, setTypes] = useState<Set<VRRequestType>>(new Set());
  const [supervisors, setSupervisors] = useState<Set<string>>(new Set());
  const [breachedOnly, setBreachedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => { setPage(1); }, [group, query, channels, types, supervisors, breachedOnly, stageFilter]);

  const active = requests.filter((r) => !r.consolidatedInto);
  const inGroup = (r: VariableRequest, g: RequestGroup) => g === 'all' || GROUPS[g].stages.includes(r.stage);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = active.filter((r) => {
      if (stageFilter ? r.stage !== stageFilter : !inGroup(r, group)) return false;
      if (channels.size && !channels.has(r.channel)) return false;
      if (types.size && !types.has(r.requestType)) return false;
      if (supervisors.size && !supervisors.has(r.supervisor)) return false;
      if (breachedOnly && slaState(r).tone !== 'bad') return false;
      if (!q) return true;
      return [r.ref, r.leadId, r.title, r.client, r.site, r.supervisor, r.quote.number, r.po.number, r.workOrder.number, r.invoice.number]
        .some((f) => f?.toLowerCase().includes(q));
    });
    const urgency = (r: VariableRequest) => {
      const st = slaState(r);
      const rank = st.tone === 'bad' ? 0 : st.tone === 'warn' ? 1 : 2;
      return `${rank}-${reminders(r)[0]?.due ?? '9999'}`;
    };
    return list.sort((a, b) => {
      if (sort === 'newest') return b.createdOn.localeCompare(a.createdOn);
      if (sort === 'oldest') return a.createdOn.localeCompare(b.createdOn);
      if (sort === 'value') return requestValue(b) - requestValue(a);
      return urgency(a).localeCompare(urgency(b)) || stageIndex(a.stage) - stageIndex(b.stage);
    });
  }, [active, group, query, channels, types, supervisors, breachedOnly, sort, stageFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageRows = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const allOnPage = pageRows.length > 0 && pageRows.every((r) => selected.has(r.id));
  const someOnPage = pageRows.some((r) => selected.has(r.id));
  const filterCount = channels.size + types.size + supervisors.size + (breachedOnly ? 1 : 0);

  const toggle = <T,>(set: Set<T>, v: T) => {
    const n = new Set(set);
    if (n.has(v)) n.delete(v); else n.add(v);
    return n;
  };

  const doExport = () => {
    const src = selected.size ? rows.filter((r) => selected.has(r.id)) : rows;
    exportCsv('Variable_Requests.csv', src.map((r) => ({
      Lead: r.leadId ?? '', Reference: r.ref, Client: r.client, Site: r.site, Title: r.title, Channel: r.channel, 'Request Type': r.requestType,
      Stage: r.stage, 'Value (AED)': requestValue(r), SLA: slaState(r).label, Supervisor: r.supervisor,
      Quote: r.quote.number ?? '', PO: r.po.number ?? '', 'Work Order': r.workOrder.number ?? '', Invoice: r.invoice.number ?? '',
      'Created On': r.createdOn.slice(0, 10),
    })));
    notify('Exported to Excel', `${src.length} requests saved as CSV.`, { media: <FileSpreadsheet style={{ color: '#107C41' }} /> });
  };

  return (
    <>
      <CommandBar onBack={onBack} shareLabel="Active leads">
        <ToolbarButton onClick={onNew}>New lead</ToolbarButton>
        <ToolbarButton onClick={doExport}>{selected.size ? `Export ${selected.size} selected` : 'Export to Excel'}</ToolbarButton>
      </CommandBar>

      <PageHeader title={stageFilter ? `Leads at ${stageFilter}` : 'Active Leads'} count={`${rows.length} lead${rows.length === 1 ? '' : 's'}`} />

      <div className={t.toolbar}>
        {stageFilter ? (
          <span className={s.stageFilter}>
            <Chip tone="info">Stage: {stageFilter}</Chip>
            <Button size="small" appearance="subtle" icon={<X />} aria-label="Clear stage filter" onClick={onClearStageFilter} />
          </span>
        ) : (
          <Pills
            label="Request groups"
            value={group}
            onChange={setGroup}
            options={(Object.keys(GROUPS) as RequestGroup[]).map((k) => ({ key: k, label: GROUPS[k].label, count: active.filter((r) => inGroup(r, k)).length }))}
          />
        )}
        <div className={t.tools}>
          {searchOpen || query ? (
            <Input
              className={s.searchInput}
              autoFocus
              placeholder="Filter by keyword"
              contentBefore={<Search />}
              contentAfter={<Button size="small" appearance="transparent" icon={<X />} aria-label="Clear keyword" onClick={() => { setQuery(''); setSearchOpen(false); }} />}
              value={query}
              onChange={(_, d) => setQuery(d.value)}
              onBlur={() => !query && setSearchOpen(false)}
            />
          ) : (
            <Button icon={<Search />} aria-label="Filter by keyword" onClick={() => setSearchOpen(true)} />
          )}
          <Popover positioning="below-end">
            <PopoverTrigger disableButtonEnhancement>
              <Button>Filter{filterCount ? ` (${filterCount})` : ''}</Button>
            </PopoverTrigger>
            <PopoverSurface>
              <div className={s.filterPop}>
                <Subtitle2>Channel</Subtitle2>
                {(['Client form', 'Site app'] as VRChannel[]).map((c) => <Checkbox key={c} label={c} checked={channels.has(c)} onChange={() => setChannels((x) => toggle(x, c))} />)}
                <Subtitle2 className={s.filterSection}>Request type</Subtitle2>
                {(['Full project', 'Additional service'] as VRRequestType[]).map((c) => <Checkbox key={c} label={c} checked={types.has(c)} onChange={() => setTypes((x) => toggle(x, c))} />)}
                <Subtitle2 className={s.filterSection}>Site supervisor</Subtitle2>
                {SITE_SUPERVISORS.map((p) => <Checkbox key={p.name} label={p.name} checked={supervisors.has(p.name)} onChange={() => setSupervisors((x) => toggle(x, p.name))} />)}
                <Subtitle2 className={s.filterSection}>SLA</Subtitle2>
                <Checkbox label="Breached or escalated only" checked={breachedOnly} onChange={() => setBreachedOnly((v) => !v)} />
                <Button className={s.filterSection} size="small" disabled={!filterCount} onClick={() => { setChannels(new Set()); setTypes(new Set()); setSupervisors(new Set()); setBreachedOnly(false); }}>
                  Clear filters
                </Button>
              </div>
            </PopoverSurface>
          </Popover>
          <Menu checkedValues={{ sort: [sort] }} onCheckedValueChange={(_, d) => setSort(d.checkedItems[0] as SortKey)}>
            <MenuTrigger disableButtonEnhancement>
              <Button>Sort</Button>
            </MenuTrigger>
            <MenuPopover>
              <MenuList>
                {(Object.keys(SORTS) as SortKey[]).map((k) => <MenuItemRadio key={k} name="sort" value={k}>{SORTS[k]}</MenuItemRadio>)}
              </MenuList>
            </MenuPopover>
          </Menu>
          <Button appearance="primary" onClick={onNew}>New lead</Button>
        </div>
      </div>

      <div className={t.wrap}>
        <Table className={t.table} aria-label="Leads" style={{ minWidth: 1080, tableLayout: 'fixed' }}>
          <TableHeader>
            <TableRow>
              <TableHeaderCell className={mergeClasses(t.th, s.checkCol)}>
                <Checkbox
                  aria-label="Select all rows on this page"
                  checked={allOnPage ? true : someOnPage ? 'mixed' : false}
                  onChange={() => setSelected((sel) => {
                    const n = new Set(sel);
                    pageRows.forEach((r) => (allOnPage ? n.delete(r.id) : n.add(r.id)));
                    return n;
                  })}
                />
              </TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 132 }}>Lead</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: '14%' }}>Client</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: '24%' }}>Request</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 112 }}>Channel</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: '13%' }}>Site</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 92 }}>Value</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 112 }}>SLA</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 118 }}>Stage</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 118 }}>Owner</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 44 }}><span className="visually-hidden">Open</span></TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageRows.map((r) => {
              const sla = slaState(r);
              const value = requestValue(r);
              return (
                <TableRow key={r.id} className={mergeClasses(t.row, s.row, sla.tone === 'bad' && t.rowBad)} onClick={() => onOpen(r.id)}>
                  <TableCell className={s.checkCol} onClick={(e) => e.stopPropagation()}>
                    <Checkbox aria-label={`Select ${r.ref}`} checked={selected.has(r.id)} onChange={() => setSelected((x) => toggle(x, r.id))} />
                  </TableCell>
                  <TableCell>
                    <Mono className={mergeClasses(s.oneLine, s.leadId)}><span title={`Request ${r.ref}`}>{r.leadId ?? r.ref}</span></Mono>
                  </TableCell>
                  <TableCell>
                    <span className={s.clientCell} title={r.client}>
                      <span className={s.oneLine}>{r.client.replace(/\s+(LLC|L\.L\.C\.|Ltd\.?)$/i, '')}</span>
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className={s.scopeCell} title={r.title}>
                      <span className={s.scopeText}>{r.title}</span>
                      {r.duplicateOfRef && <span className={s.dup} title={`Possible duplicate of ${r.duplicateOfRef}`}><CopyCheck /></span>}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className={s.oneLine}>{r.channel === 'Site app' ? 'Site team app' : 'Client form'}</span>
                  </TableCell>
                  <TableCell><span className={s.oneLine} title={r.site}>{r.site}</span></TableCell>
                  <TableCell><span className={s.oneLine} title={value ? formatAED(value) : 'Not priced'}>{value ? formatAEDCompact(value) : <span className={s.muted}>—</span>}</span></TableCell>
                  <TableCell><SlaChip label={sla.label} tone={sla.tone} /></TableCell>
                  <TableCell><StageChip stage={r.stage} /></TableCell>
                  <TableCell><PersonAvatar name={r.supervisor} label={`${r.supervisor.split(' ')[0]} ${r.supervisor.split(' ').slice(-1)[0][0]}.`} /></TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      appearance="subtle"
                      icon={<ExternalLink />}
                      aria-label={`Open ${r.ref}`}
                      onClick={(e) => { e.stopPropagation(); onOpen(r.id); }}
                    />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {pageRows.length === 0 && <div className={t.empty}>No leads match. Try another group or clear filters.</div>}
        <div className={t.footer}>
          <Caption1>{rows.length ? `${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(safePage * PAGE_SIZE, rows.length)} of ${rows.length}` : '0 of 0'} · {selected.size} selected</Caption1>
          <div className={s.pager}>
            <Button size="small" appearance="subtle" icon={<ChevronLeft />} aria-label="Previous page" disabled={safePage === 1} onClick={() => setPage(safePage - 1)} />
            <Caption1>Page {safePage} of {pageCount}</Caption1>
            <Button size="small" appearance="subtle" icon={<ChevronRight />} aria-label="Next page" disabled={safePage === pageCount} onClick={() => setPage(safePage + 1)} />
          </div>
        </div>
      </div>
      <Caption1 className={s.muted} style={{ display: 'block', marginTop: 8 }}>
        Created dates range {rows.length ? `${formatDate(rows.reduce((m, r) => (r.createdOn < m ? r.createdOn : m), rows[0].createdOn))} to ${formatDate(rows.reduce((m, r) => (r.createdOn > m ? r.createdOn : m), rows[0].createdOn))}` : 'n/a'}. Value excludes VAT.
      </Caption1>
    </>
  );
}
