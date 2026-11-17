import { Checkbox, Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow, mergeClasses } from '@fluentui/react-components';
import { useEffect, useMemo, useState } from 'react';
import { formatCompactCurrency, formatCurrency } from '../lib/format';
import { useCrm } from '../state/CrmContext';
import { KeywordSearch, PAGE_SIZE, Pager, SortMenu, shortName, useListKitStyles } from './listKit';
import { PersonAvatar, Pills, useListTableStyles } from './ui';

export interface AccountRow {
  name: string;
  primaryContact: string;
  contacts: number;
  openRequests: number;
  openOpps: number;
  pipeline: number;
  owner: string;
}

/** Accounts are derived from the companies referenced by deals, variable requests and contacts. */
export function useAccounts(): AccountRow[] {
  const { deals, requests, contacts } = useCrm();
  return useMemo(() => {
    const names = new Set([...deals.map((d) => d.company), ...requests.map((r) => r.client), ...contacts.map((c) => c.company)]);
    return [...names].map((name) => {
      const cs = contacts.filter((c) => c.company === name);
      const ds = deals.filter((d) => d.company === name);
      const open = ds.filter((d) => d.stage !== 'Closed Won');
      return {
        name,
        primaryContact: cs.find((c) => c.status === 'Champion')?.name ?? cs[0]?.name ?? ds[0]?.contactName ?? requests.find((r) => r.client === name)?.requestedBy.split(' · ')[0] ?? '—',
        contacts: cs.length,
        openRequests: requests.filter((r) => r.client === name && !r.consolidatedInto && r.invoice.status !== 'Posted').length,
        openOpps: open.length,
        pipeline: open.reduce((n, d) => n + d.value, 0),
        owner: ds[0]?.owner ?? requests.find((r) => r.client === name)?.supervisor ?? '—',
      };
    }).sort((a, b) => b.pipeline - a.pipeline || a.name.localeCompare(b.name));
  }, [deals, requests, contacts]);
}

type Group = 'all' | 'leads' | 'opps';
const GROUPS: Record<Group, string> = { all: 'All', leads: 'With open leads', opps: 'With opportunities' };
const inGroup = (a: AccountRow, g: Group) => g === 'all' || (g === 'leads' ? a.openRequests > 0 : a.openOpps > 0);

type SortKey = 'pipeline' | 'leads' | 'name';
const SORTS: Record<SortKey, string> = { pipeline: 'Pipeline: high to low', leads: 'Open leads: most first', name: 'Name: A to Z' };

export function AccountsView() {
  const s = useListKitStyles();
  const t = useListTableStyles();
  const accounts = useAccounts();
  const [group, setGroup] = useState<Group>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('pipeline');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  useEffect(() => { setPage(1); }, [group, query]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return accounts
      .filter((a) => inGroup(a, group) && (!q || [a.name, a.primaryContact, a.owner].some((f) => f.toLowerCase().includes(q))))
      .sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : sort === 'leads' ? b.openRequests - a.openRequests : b.pipeline - a.pipeline) || a.name.localeCompare(b.name));
  }, [accounts, group, query, sort]);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageRows = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const allOnPage = pageRows.length > 0 && pageRows.every((a) => selected.has(a.name));
  const someOnPage = pageRows.some((a) => selected.has(a.name));
  const toggle = (k: string) => setSelected((x) => { const n = new Set(x); if (n.has(k)) n.delete(k); else n.add(k); return n; });

  return (
    <>
      <div className={t.toolbar}>
        <Pills label="Account groups" value={group} onChange={setGroup}
          options={(Object.keys(GROUPS) as Group[]).map((k) => ({ key: k, label: GROUPS[k], count: accounts.filter((a) => inGroup(a, k)).length }))} />
        <div className={t.tools}>
          <KeywordSearch value={query} onChange={setQuery} />
          <SortMenu value={sort} options={SORTS} onChange={setSort} />
        </div>
      </div>

      <div className={t.wrap}>
        <Table className={t.table} aria-label="Accounts" style={{ minWidth: 980, tableLayout: 'fixed' }}>
          <TableHeader>
            <TableRow>
              <TableHeaderCell className={mergeClasses(t.th, s.checkCol)}>
                <Checkbox aria-label="Select all rows on this page" checked={allOnPage ? true : someOnPage ? 'mixed' : false}
                  onChange={() => setSelected((sel) => { const n = new Set(sel); pageRows.forEach((a) => (allOnPage ? n.delete(a.name) : n.add(a.name))); return n; })} />
              </TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: '26%' }}>Account</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: '18%' }}>Primary contact</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 96 }}>Contacts</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 110 }}>Open leads</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 130 }}>Opportunities</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 110 }}>Pipeline</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 140 }}>Owner</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageRows.map((a) => (
              <TableRow key={a.name} className={mergeClasses(t.row, s.row)}>
                <TableCell className={s.checkCol}>
                  <Checkbox aria-label={`Select ${a.name}`} checked={selected.has(a.name)} onChange={() => toggle(a.name)} />
                </TableCell>
                <TableCell><span className={mergeClasses(s.oneLine, s.strong)} title={a.name}>{a.name}</span></TableCell>
                <TableCell><span className={s.oneLine} title={a.primaryContact}>{a.primaryContact}</span></TableCell>
                <TableCell><span className={s.num}>{a.contacts || <span className={s.muted}>—</span>}</span></TableCell>
                <TableCell><span className={s.num}>{a.openRequests || <span className={s.muted}>—</span>}</span></TableCell>
                <TableCell><span className={s.num}>{a.openOpps || <span className={s.muted}>—</span>}</span></TableCell>
                <TableCell><span className={s.num} title={a.pipeline ? formatCurrency(a.pipeline) : undefined}>{a.pipeline ? formatCompactCurrency(a.pipeline) : <span className={s.muted}>—</span>}</span></TableCell>
                <TableCell>{a.owner === '—' ? <span className={s.muted}>—</span> : <PersonAvatar name={a.owner} label={shortName(a.owner)} />}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {pageRows.length === 0 && <div className={t.empty}>No accounts match. Try another group or clear the keyword.</div>}
        <div className={t.footer}><Pager total={rows.length} page={safePage} onPage={setPage} selected={selected.size} /></div>
      </div>
    </>
  );
}
