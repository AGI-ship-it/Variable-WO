import {
  Button,
  Caption1,
  Checkbox,
  Input,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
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
  ToolbarDivider,
  makeStyles,
  mergeClasses,
  tokens,
} from '@fluentui/react-components';
import { ClipboardList, SearchX, ArrowDownWideNarrow, ChevronLeft, ChevronRight, Copy, FileSpreadsheet, ListFilter, Pin, PinOff, Plus, Search, SquareArrowOutUpRight, Trash2, X } from 'lucide-react';
import { EmptyState } from '../EmptyState';
import { useEffect, useMemo, useRef, useState } from 'react';
import { SITE_SUPERVISORS } from '../../data/mockM365Data';
import { exportCsv } from '../../lib/csv';
import { formatAED, formatAEDCompact, formatDate } from '../../lib/format';
import { useNotify } from '../../lib/toast';
import { reminders, requestValue, slaState, stageIndex } from '../../lib/vr';
import { avatarTone, clientInitials } from '../../lib/avatar';
import { useCrm } from '../../state/CrmContext';
import type { VRChannel, VRRequestType, VRStage, VariableRequest } from '../../types/crm';
import { CommandBar } from '../CommandBar';
import { Chip, Mono, PageHeader, Pills, SlaChip, useListTableStyles } from '../ui';
import { ds } from '../../design/colors';
import { SECONDARY } from '../../design/secondaryButton';

export type RequestGroup = 'all' | 'triage' | 'approval' | 'po';

const GROUPS: Record<RequestGroup, { label: string; stages: VRStage[] }> = {
  all: { label: 'All', stages: [] },
  triage: { label: 'New', stages: ['New', 'Survey & Qualify'] },
  approval: { label: 'Pricing & approval', stages: ['Pricing & Quotation'] },
  po: { label: 'PO & Job Code', stages: ['PO & Job Code'] },
};

type SortKey = 'urgency' | 'newest' | 'oldest' | 'value';
const SORTS: Record<SortKey, string> = { urgency: 'SLA urgency', newest: 'Newest first', oldest: 'Oldest first', value: 'Value: high to low' };

const PAGE_SIZE = 25;

/** Soft stage pills, like the Dynamics status reasons. */
const STAGE_PILL: Record<VRStage, { bg: string; fg: string }> = {
  New: { bg: ds.magenta50, fg: ds.ink },
  'Survey & Qualify': { bg: ds.magenta50, fg: ds.teal800 },
  'Pricing & Quotation': { bg: ds.neutral300, fg: ds.green800 },
  'PO & Job Code': { bg: ds.orange50, fg: ds.orange800 },
};

const useStyles = makeStyles({
  // Full-width list: runs to the edges of the page like a D365 grid, header row on a light grey band.
  // Command bar, heading, tabs and tools stay put while the rows scroll; the column header sticks just under them.
  stickyTop: {
    position: 'sticky', top: 0, zIndex: 3, backgroundColor: tokens.colorNeutralBackground1,
    marginLeft: `calc(-1 * ${tokens.spacingHorizontalXXL})`, marginRight: `calc(-1 * ${tokens.spacingHorizontalXXL})`,
    paddingLeft: tokens.spacingHorizontalXXL, paddingRight: tokens.spacingHorizontalXXL,
  },
  bleed: {
    overflowX: 'visible',
    '& thead th': { position: 'sticky', top: 'var(--lead-head-top, 0px)', zIndex: 2, backgroundColor: ds.neutral200, boxShadow: `inset 0 -1px 0 ${ds.neutral300}` },
    marginLeft: `calc(-1 * ${tokens.spacingHorizontalXXL})`, marginRight: `calc(-1 * ${tokens.spacingHorizontalXXL})`,
    borderRadius: 0, borderLeft: 'none', borderRight: 'none',
    '& thead tr': { backgroundColor: ds.neutral200 },
    '& th:first-child, & td:first-child': { paddingLeft: tokens.spacingHorizontalXXL },
    '& th:last-child, & td:last-child': { paddingRight: tokens.spacingHorizontalXXL },
    '& > div:last-child': { paddingLeft: tokens.spacingHorizontalXXL, paddingRight: tokens.spacingHorizontalXXL },
  },
  searchInput: { width: '240px' },
  filterPop: { display: 'flex', flexDirection: 'column', gap: '2px', minWidth: '220px' },
  filterSection: { marginTop: tokens.spacingVerticalS },
  pager: { marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '2px' },
  muted: { color: tokens.colorNeutralForeground3 },
  stageFilter: { display: 'inline-flex', alignItems: 'center', gap: '4px' },
  checkCol: { width: '68px' },
  oneLine: { display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  scopeCell: { display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 },
  scopeText: { fontWeight: tokens.fontWeightRegular, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  clientCell: { display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 },
  row: { height: '46px', fontSize: '13px', '& td': { fontSize: '13px' }, ':hover .copy-btn': { opacity: 1 } },
  th: { backgroundColor: ds.neutral200, fontSize: '12px', letterSpacing: '0.08em', color: ds.inkMuted },
  toolBtn: {
    height: '32px', minWidth: '32px', padding: '0 12px', borderRadius: '8px', fontSize: '13px', fontWeight: tokens.fontWeightRegular,
    ...SECONDARY,
    '& .fui-Button__icon': { marginRight: '6px', fontSize: '14px', color: 'inherit' },
  },
  iconBtn: { padding: 0, width: '32px', borderRadius: '50%', '& .fui-Button__icon': { marginRight: 0 } },
  newBtn: {
    backgroundColor: ds.purple800, color: ds.white, border: 'none', fontWeight: tokens.fontWeightRegular, padding: '0 14px', boxShadow: '0 1px 2px rgba(24,24,27,0.2)',
    '& .fui-Button__icon': { color: ds.white, marginRight: '6px' },
    ':hover': { backgroundColor: ds.purple1000, color: ds.white }, ':hover:active': { backgroundColor: ds.purple1000, color: ds.white },
  },
  lead: { display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 },
  avatar: { width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 600 },
  danger: { color: ds.danger, ':hover': { color: ds.danger }, '& svg': { color: ds.danger } },
  dangerBtn: { backgroundColor: ds.danger, color: ds.white, border: 'none', ':hover': { backgroundColor: ds.danger, color: ds.white }, ':hover:active': { backgroundColor: ds.dangerHover, color: ds.white } },
  pinMark: { flexShrink: 0, color: ds.inkMuted, transform: 'rotate(30deg)' },
  clientName: { minWidth: 0, color: ds.neutral800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  leadName: { minWidth: 0, fontSize: '13px', fontWeight: 600, color: ds.ink, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  idCell: { display: 'inline-flex', alignItems: 'center', gap: '2px', whiteSpace: 'nowrap', '& .copy-btn': { opacity: 0 } },
  copy: { minWidth: '24px', color: ds.inkMuted },
  source: { display: 'inline-flex', alignItems: 'center', gap: '8px', minWidth: 0, color: ds.ink },
  srcTile: { width: '18px', height: '18px', borderRadius: '4px', flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: ds.white, fontSize: '10px', fontWeight: 700 },
  cellText: { color: ds.ink },
  stage: { display: 'inline-block', padding: '3px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 600, whiteSpace: 'nowrap', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' },
  openBtn: {
    display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 8px', border: 'none', borderRadius: '6px', backgroundColor: 'transparent', cursor: 'pointer',
    font: 'inherit', fontSize: '13px', color: ds.neutral800, ':hover': { backgroundColor: ds.magenta50, color: ds.ink },
  },
  leadId: { fontSize: '13px', fontWeight: tokens.fontWeightRegular, color: ds.neutral800, whiteSpace: 'nowrap', letterSpacing: 0 },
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
  const { requests, pinned, setPinned, deleteRequests } = useCrm();
  const [confirmDelete, setConfirmDelete] = useState(false);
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

  const active = requests;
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

  const clearAll = () => {
    setQuery(''); setSearchOpen(false); setChannels(new Set()); setTypes(new Set()); setSupervisors(new Set()); setBreachedOnly(false);
  };

  const toggle = <T,>(set: Set<T>, v: T) => {
    const n = new Set(set);
    if (n.has(v)) n.delete(v); else n.add(v);
    return n;
  };

  const pinnedSet = new Set(pinned);
  const allPinned = selected.size > 0 && [...selected].every((id) => pinnedSet.has(id));
  const pinSelected = (pin: boolean) => {
    setPinned([...selected], pin);
    notify(pin ? `Pinned ${selected.size} lead${selected.size === 1 ? '' : 's'}` : `Unpinned ${selected.size} lead${selected.size === 1 ? '' : 's'}`, pin ? 'They are in Pinned in the sidebar.' : undefined);
    setSelected(new Set());
  };
  const deleteSelected = () => {
    const n = selected.size;
    deleteRequests([...selected]);
    setSelected(new Set());
    setConfirmDelete(false);
    notify(`Deleted ${n} lead${n === 1 ? '' : 's'}`);
  };

  const doExport = () => {
    const src = selected.size ? rows.filter((r) => selected.has(r.id)) : rows;
    exportCsv('Variable_Requests.csv', src.map((r) => ({
      Lead: r.leadId ?? '', Reference: r.ref, Client: r.client, Site: r.site, Title: r.title, Channel: r.channel, 'Request Type': r.requestType,
      Stage: r.stage, 'Value (AED)': requestValue(r), SLA: slaState(r).label, Supervisor: r.supervisor,
      Quote: r.quote.number ?? '', PO: r.po.number ?? '', 'Work Order': r.workOrder.number ?? '', Invoice: r.invoice.number ?? '',
      'Created On': r.createdOn.slice(0, 10),
    })));
    notify('Exported to Excel', `${src.length} requests saved as CSV.`, { media: <FileSpreadsheet style={{ color: ds.green800 }} /> });
  };

  // Height of the sticky top block, so the column header can stick right under it.
  const topRef = useRef<HTMLDivElement>(null);
  const [topH, setTopH] = useState(0);
  useEffect(() => {
    const el = topRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setTopH(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <>
      <div ref={topRef} className={s.stickyTop}>
      <CommandBar onBack={onBack} shareLabel="Active leads">
        <ToolbarButton appearance="primary" icon={<Plus />} onClick={onNew}>New lead</ToolbarButton>
        <ToolbarButton icon={<FileSpreadsheet />} onClick={doExport}>{selected.size ? `Export (${selected.size})` : 'Export to Excel'}</ToolbarButton>
        {selected.size > 0 && (
          <>
            <ToolbarDivider />
            {allPinned ? (
              <ToolbarButton icon={<PinOff />} onClick={() => pinSelected(false)}>Unpin ({selected.size})</ToolbarButton>
            ) : (
              <ToolbarButton icon={<Pin />} onClick={() => pinSelected(true)}>Pin ({selected.size})</ToolbarButton>
            )}
            <ToolbarButton className={s.danger} icon={<Trash2 />} onClick={() => setConfirmDelete(true)}>Delete ({selected.size})</ToolbarButton>
            <ToolbarButton icon={<X />} onClick={() => setSelected(new Set())}>Clear</ToolbarButton>
          </>
        )}
      </CommandBar>

      <Dialog open={confirmDelete} onOpenChange={(_, d) => setConfirmDelete(d.open)}>
        <DialogSurface style={{ maxWidth: 440 }}>
          <DialogBody>
            <DialogTitle>Delete {selected.size} lead{selected.size === 1 ? '' : 's'}?</DialogTitle>
            <DialogContent>
              {rows.filter((r) => selected.has(r.id)).slice(0, 5).map((r) => <div key={r.id}><b>{r.leadId ?? r.ref}</b> · {r.title}</div>)}
              {selected.size > 5 && <div>and {selected.size - 5} more</div>}
              <p style={{ marginBottom: 0 }}>Their quotes, survey and activity log are removed too. Reset demo data brings them back.</p>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setConfirmDelete(false)}>Cancel</Button>
              <Button className={s.dangerBtn} onClick={deleteSelected}>Delete</Button>
            </DialogActions>
          </DialogBody>
        </DialogSurface>
      </Dialog>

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
            <Input appearance="filled-darker"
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
            <Button className={mergeClasses(s.toolBtn, s.iconBtn)} icon={<Search size={15} />} aria-label="Filter by keyword" onClick={() => setSearchOpen(true)} />
          )}
          <Popover positioning="below-end">
            <PopoverTrigger disableButtonEnhancement>
              <Button className={s.toolBtn} icon={<ListFilter size={16} />}>Filter{filterCount ? ` (${filterCount})` : ''}</Button>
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
                <Checkbox label="Breached only" checked={breachedOnly} onChange={() => setBreachedOnly((v) => !v)} />
                <Button className={s.filterSection} size="small" disabled={!filterCount} onClick={() => { setChannels(new Set()); setTypes(new Set()); setSupervisors(new Set()); setBreachedOnly(false); }}>
                  Clear filters
                </Button>
              </div>
            </PopoverSurface>
          </Popover>
          <Menu checkedValues={{ sort: [sort] }} onCheckedValueChange={(_, d) => setSort(d.checkedItems[0] as SortKey)}>
            <MenuTrigger disableButtonEnhancement>
              <Button className={s.toolBtn} icon={<ArrowDownWideNarrow size={16} />}>Sort</Button>
            </MenuTrigger>
            <MenuPopover>
              <MenuList>
                {(Object.keys(SORTS) as SortKey[]).map((k) => <MenuItemRadio key={k} name="sort" value={k}>{SORTS[k]}</MenuItemRadio>)}
              </MenuList>
            </MenuPopover>
          </Menu>
          <Button className={mergeClasses(s.toolBtn, s.newBtn)} icon={<Plus size={15} />} onClick={onNew}>New lead</Button>
        </div>
      </div>

      </div>

      <div className={mergeClasses(t.wrap, s.bleed)} style={{ ['--lead-head-top' as string]: `${topH}px` }}>
        <Table className={t.table} aria-label="Leads" style={{ minWidth: 1000, tableLayout: 'fixed' }}>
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
              <TableHeaderCell className={mergeClasses(t.th, s.th)}>Title</TableHeaderCell>
              <TableHeaderCell className={mergeClasses(t.th, s.th)} style={{ width: 190 }}>Client</TableHeaderCell>
              <TableHeaderCell className={mergeClasses(t.th, s.th)} style={{ width: 138 }}>Lead ID</TableHeaderCell>
              <TableHeaderCell className={mergeClasses(t.th, s.th)} style={{ width: 116 }}>Source</TableHeaderCell>
              <TableHeaderCell className={mergeClasses(t.th, s.th)} style={{ width: 86 }}>Value</TableHeaderCell>
              <TableHeaderCell className={mergeClasses(t.th, s.th)} style={{ width: 112 }}>SLA</TableHeaderCell>
              <TableHeaderCell className={mergeClasses(t.th, s.th)} style={{ width: 150 }}>Stage</TableHeaderCell>
              <TableHeaderCell className={mergeClasses(t.th, s.th)} style={{ width: 94 }}>Owner</TableHeaderCell>
              <TableHeaderCell className={mergeClasses(t.th, s.th)} style={{ width: 48 }}><span className="visually-hidden">Open</span></TableHeaderCell>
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
                    <span className={s.lead} title={`${r.title} · ${r.site}`}>
                      <span className={s.leadName}>{r.title}</span>
                      {pinnedSet.has(r.id) && <Pin size={13} className={s.pinMark} aria-label="Pinned" />}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className={s.lead} title={r.client}>
                      <span className={s.avatar} style={avatarTone(r.client)}>{clientInitials(r.client)}</span>
                      <span className={s.clientName}>{r.client}</span>
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className={s.idCell}>
                      <Mono className={s.leadId}><span title={`Request ${r.ref}`}>{r.leadId ?? r.ref}</span></Mono>
                      <Button
                        className={mergeClasses(s.copy, 'copy-btn')}
                        size="small"
                        appearance="transparent"
                        icon={<Copy size={14} />}
                        aria-label={`Copy ${r.leadId ?? r.ref}`}
                        onClick={(e) => { e.stopPropagation(); void navigator.clipboard?.writeText(r.leadId ?? r.ref); notify('Copied', r.leadId ?? r.ref); }}
                      />
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className={s.source}>
                      <span className={s.srcTile} style={r.channel === 'Site app' ? { backgroundColor: ds.neutral800 } : { backgroundColor: ds.neutral1000 }}>{r.channel === 'Site app' ? 'S' : 'C'}</span>
                      <span className={s.oneLine}>{r.channel === 'Site app' ? 'Site app' : 'Client form'}</span>
                    </span>
                  </TableCell>
                  <TableCell><span className={mergeClasses(s.oneLine, s.cellText)} title={value ? formatAED(value) : 'Not priced'}>{value ? formatAEDCompact(value) : <span className={s.muted}>—</span>}</span></TableCell>
                  <TableCell><SlaChip label={sla.label} tone={sla.tone} /></TableCell>
                  <TableCell>
                    <span className={s.stage} style={{ backgroundColor: STAGE_PILL[r.stage].bg, color: STAGE_PILL[r.stage].fg }}>{r.stage}</span>
                  </TableCell>
                  <TableCell><span className={mergeClasses(s.oneLine, s.cellText)}>{`${r.supervisor.split(' ')[0]} ${r.supervisor.split(' ').slice(-1)[0][0]}.`}</span></TableCell>
                  <TableCell>
                    <button type="button" className={s.openBtn} aria-label={`Open ${r.ref}`} title="Open" onClick={(e) => { e.stopPropagation(); onOpen(r.id); }}>
                      <SquareArrowOutUpRight size={16} />
                    </button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {pageRows.length === 0 && (
          active.length === 0 ? (
            <EmptyState size="lg" icon={ClipboardList} title="No leads yet"
              actions={<Button appearance="primary" icon={<Plus size={16} />} iconPosition="after" onClick={onNew}>New lead</Button>}>
              Create a lead when a client asks for work outside the contract. Requests from the site app appear here too.
            </EmptyState>
          ) : query.trim() || filterCount > 0 ? (
            <EmptyState size="lg" announce icon={SearchX} title={query.trim() ? <>No leads match “{query.trim()}”</> : 'No leads match these filters'}
              actions={<Button appearance="primary" onClick={clearAll}>{query.trim() && filterCount ? 'Clear search and filters' : query.trim() ? 'Clear search' : 'Clear filters'}</Button>}>
              {query.trim() ? 'Check the spelling, or try a client, site, lead ID or quote number.' : `${filterCount} filter${filterCount === 1 ? ' is' : 's are'} on. Remove some to see more leads.`}
            </EmptyState>
          ) : (
            <EmptyState size="lg" announce icon={ClipboardList} title={`No leads at ${stageFilter ?? GROUPS[group].label}`}
              actions={<Button appearance="primary" onClick={() => { setGroup('all'); if (stageFilter) onClearStageFilter(); }}>Show all leads</Button>}>
              Leads appear here when they reach this step.
            </EmptyState>
          )
        )}
        <div className={t.footer}>
          <Caption1>{rows.length ? `${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(safePage * PAGE_SIZE, rows.length)} of ${rows.length}` : '0 of 0'} · {selected.size} selected</Caption1>
          <div className={s.pager}>
            <Button size="small" appearance="subtle" icon={<ChevronLeft />} aria-label="Previous page" disabled={safePage === 1} onClick={() => setPage(safePage - 1)} />
            <Caption1>Page {safePage} of {pageCount}</Caption1>
            <Button size="small" appearance="subtle" icon={<ChevronRight />} aria-label="Next page" disabled={safePage === pageCount} onClick={() => setPage(safePage + 1)} />
          </div>
        </div>
      </div>
      {rows.length > 0 && (
        <Caption1 className={s.muted} style={{ display: 'block', marginTop: 10 }}>
          Created dates range {`${formatDate(rows.reduce((m, r) => (r.createdOn < m ? r.createdOn : m), rows[0].createdOn))} to ${formatDate(rows.reduce((m, r) => (r.createdOn > m ? r.createdOn : m), rows[0].createdOn))}`}. Value excludes VAT.
        </Caption1>
      )}
    </>
  );
}
