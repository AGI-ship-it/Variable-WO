import { Button, Checkbox, Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow, mergeClasses } from '@fluentui/react-components';
import { ExternalLink } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { formatCompactCurrency, formatCurrency, formatDate } from '../lib/format';
import { useCrm } from '../state/CrmContext';
import { DEAL_STAGES, type Deal, type DealStage } from '../types/crm';
import { KeywordSearch, PAGE_SIZE, Pager, SortMenu, shortName, useListKitStyles } from './listKit';
import { Chip, PersonAvatar, Pills, useListTableStyles, type Tone } from './ui';

type Group = 'all' | DealStage;
const GROUPS: Group[] = ['all', ...DEAL_STAGES];
const STAGE_TONE: Record<DealStage, Tone> = { 'New Lead': 'neutral', Qualified: 'info', 'Proposal Sent': 'warn', Negotiation: 'brand', 'Closed Won': 'good' };

type SortKey = 'activity' | 'value' | 'close' | 'stage';
const SORTS: Record<SortKey, string> = { activity: 'Last activity', value: 'Value: high to low', close: 'Close date: soonest', stage: 'Stage' };

const today = () => new Date().toISOString().slice(0, 10);

export function DealsView({ onOpenDeal, onNew }: { onOpenDeal: (id: string) => void; onNew: () => void }) {
  const s = useListKitStyles();
  const t = useListTableStyles();
  const { deals } = useCrm();
  const [group, setGroup] = useState<Group>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('activity');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  useEffect(() => { setPage(1); }, [group, query]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const cmp = (a: Deal, b: Deal) =>
      sort === 'value' ? b.value - a.value
        : sort === 'close' ? a.closeDate.localeCompare(b.closeDate)
          : sort === 'stage' ? DEAL_STAGES.indexOf(a.stage) - DEAL_STAGES.indexOf(b.stage)
            : b.lastActivity.localeCompare(a.lastActivity);
    return deals
      .filter((d) => (group === 'all' || d.stage === group) && (!q || [d.title, d.company, d.contactName, d.owner].some((f) => f.toLowerCase().includes(q))))
      .sort((a, b) => cmp(a, b) || a.title.localeCompare(b.title));
  }, [deals, group, query, sort]);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageRows = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const allOnPage = pageRows.length > 0 && pageRows.every((d) => selected.has(d.id));
  const someOnPage = pageRows.some((d) => selected.has(d.id));
  const toggle = (k: string) => setSelected((x) => { const n = new Set(x); if (n.has(k)) n.delete(k); else n.add(k); return n; });

  return (
    <>
      <div className={t.toolbar}>
        <Pills label="Opportunity stages" value={group} onChange={setGroup}
          options={GROUPS.map((k) => ({ key: k, label: k === 'all' ? 'All' : k, count: k === 'all' ? deals.length : deals.filter((d) => d.stage === k).length }))} />
        <div className={t.tools}>
          <KeywordSearch value={query} onChange={setQuery} />
          <SortMenu value={sort} options={SORTS} onChange={setSort} />
          <Button appearance="primary" onClick={onNew}>New opportunity</Button>
        </div>
      </div>

      <div className={t.wrap}>
        <Table className={t.table} aria-label="Opportunities" style={{ minWidth: 1040, tableLayout: 'fixed' }}>
          <TableHeader>
            <TableRow>
              <TableHeaderCell className={mergeClasses(t.th, s.checkCol)}>
                <Checkbox aria-label="Select all rows on this page" checked={allOnPage ? true : someOnPage ? 'mixed' : false}
                  onChange={() => setSelected((sel) => { const n = new Set(sel); pageRows.forEach((d) => (allOnPage ? n.delete(d.id) : n.add(d.id))); return n; })} />
              </TableHeaderCell>
              <TableHeaderCell className={t.th}>Opportunity</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: '15%' }}>Account</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: '15%' }}>Contact</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 92 }}>Value</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 112 }}>Close date</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 122 }}>Stage</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 118 }}>Owner</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 44 }}><span className="visually-hidden">Open</span></TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageRows.map((d) => {
              const overdue = d.stage !== 'Closed Won' && d.closeDate < today();
              return (
                <TableRow key={d.id} className={mergeClasses(t.row, s.row, overdue && t.rowBad)} onClick={() => onOpenDeal(d.id)}>
                  <TableCell className={s.checkCol} onClick={(e) => e.stopPropagation()}>
                    <Checkbox aria-label={`Select ${d.title}`} checked={selected.has(d.id)} onChange={() => toggle(d.id)} />
                  </TableCell>
                  <TableCell><span className={mergeClasses(s.oneLine, s.strong)} title={d.title}>{d.title}</span></TableCell>
                  <TableCell><span className={s.oneLine} title={d.company}>{d.company}</span></TableCell>
                  <TableCell><PersonAvatar name={d.contactName} label={d.contactName} /></TableCell>
                  <TableCell><span className={s.num} title={formatCurrency(d.value)}>{formatCompactCurrency(d.value)}</span></TableCell>
                  <TableCell>
                    {overdue ? <Chip tone="bad" dot>{formatDate(d.closeDate)}</Chip> : <span className={s.num}>{formatDate(d.closeDate)}</span>}
                  </TableCell>
                  <TableCell><Chip tone={STAGE_TONE[d.stage]}>{d.stage}</Chip></TableCell>
                  <TableCell><PersonAvatar name={d.owner} label={shortName(d.owner)} /></TableCell>
                  <TableCell>
                    <Button size="small" appearance="subtle" icon={<ExternalLink />} aria-label={`Open ${d.title}`} onClick={(e) => { e.stopPropagation(); onOpenDeal(d.id); }} />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {pageRows.length === 0 && <div className={t.empty}>No opportunities match. Try another stage or clear the keyword.</div>}
        <div className={t.footer}><Pager total={rows.length} page={safePage} onPage={setPage} selected={selected.size} /></div>
      </div>
    </>
  );
}
