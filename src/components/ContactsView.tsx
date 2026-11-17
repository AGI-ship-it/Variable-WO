import { Button, Checkbox, Link, Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow, Tooltip, mergeClasses } from '@fluentui/react-components';
import { Mail, MessageSquare, Phone } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNotify } from '../lib/toast';
import { useCrm } from '../state/CrmContext';
import type { ContactStatus } from '../types/crm';
import { KeywordSearch, PAGE_SIZE, Pager, SortMenu, useListKitStyles } from './listKit';
import { Chip, PersonAvatar, Pills, useListTableStyles, type Tone } from './ui';

type Group = 'all' | ContactStatus;
const GROUPS: Group[] = ['all', 'Champion', 'Active', 'Lead'];
const STATUS_TONE: Record<ContactStatus, Tone> = { Champion: 'good', Active: 'info', Lead: 'neutral' };

type SortKey = 'name' | 'account' | 'status';
const SORTS: Record<SortKey, string> = { name: 'Name: A to Z', account: 'Account: A to Z', status: 'Status' };

export function ContactsView({ onOpenDeal }: { onOpenDeal: (id: string) => void }) {
  const s = useListKitStyles();
  const t = useListTableStyles();
  const { contacts, deals } = useCrm();
  const notify = useNotify();
  const [group, setGroup] = useState<Group>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('name');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  useEffect(() => { setPage(1); }, [group, query]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return contacts
      .filter((c) => (group === 'all' || c.status === group) && (!q || [c.name, c.company, c.role, c.email, c.phone].some((f) => f.toLowerCase().includes(q))))
      .sort((a, b) => (sort === 'account' ? a.company.localeCompare(b.company) : sort === 'status' ? GROUPS.indexOf(a.status) - GROUPS.indexOf(b.status) : 0) || a.name.localeCompare(b.name));
  }, [contacts, group, query, sort]);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageRows = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const allOnPage = pageRows.length > 0 && pageRows.every((c) => selected.has(c.id));
  const someOnPage = pageRows.some((c) => selected.has(c.id));
  const toggle = (k: string) => setSelected((x) => { const n = new Set(x); if (n.has(k)) n.delete(k); else n.add(k); return n; });

  return (
    <>
      <div className={t.toolbar}>
        <Pills label="Contact status" value={group} onChange={setGroup}
          options={GROUPS.map((k) => ({ key: k, label: k === 'all' ? 'All' : k, count: k === 'all' ? contacts.length : contacts.filter((c) => c.status === k).length }))} />
        <div className={t.tools}>
          <KeywordSearch value={query} onChange={setQuery} />
          <SortMenu value={sort} options={SORTS} onChange={setSort} />
        </div>
      </div>

      <div className={t.wrap}>
        <Table className={t.table} aria-label="Contacts" style={{ minWidth: 1080, tableLayout: 'fixed' }}>
          <TableHeader>
            <TableRow>
              <TableHeaderCell className={mergeClasses(t.th, s.checkCol)}>
                <Checkbox aria-label="Select all rows on this page" checked={allOnPage ? true : someOnPage ? 'mixed' : false}
                  onChange={() => setSelected((sel) => { const n = new Set(sel); pageRows.forEach((c) => (allOnPage ? n.delete(c.id) : n.add(c.id))); return n; })} />
              </TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: '15%' }}>Name</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: '14%' }}>Role</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: '12%' }}>Account</TableHeaderCell>
              <TableHeaderCell className={t.th}>Email</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 150 }}>Phone</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 104 }}>Status</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 110 }}>Opportunities</TableHeaderCell>
              <TableHeaderCell className={t.th} style={{ width: 104 }}><span className="visually-hidden">Actions</span></TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageRows.map((c) => {
              const related = deals.filter((d) => d.contactEmail === c.email || d.company === c.company);
              return (
                <TableRow key={c.id} className={mergeClasses(t.row, s.row)}>
                  <TableCell className={s.checkCol}>
                    <Checkbox aria-label={`Select ${c.name}`} checked={selected.has(c.id)} onChange={() => toggle(c.id)} />
                  </TableCell>
                  <TableCell><PersonAvatar name={c.name} label={<span className={s.strong}>{c.name}</span>} /></TableCell>
                  <TableCell><span className={s.oneLine} title={c.role}>{c.role}</span></TableCell>
                  <TableCell><span className={s.oneLine} title={c.company}>{c.company}</span></TableCell>
                  <TableCell><span className={s.oneLine} title={c.email}>{c.email}</span></TableCell>
                  <TableCell><span className={mergeClasses(s.oneLine, s.num)}>{c.phone}</span></TableCell>
                  <TableCell><Chip tone={STATUS_TONE[c.status]}>{c.status}</Chip></TableCell>
                  <TableCell>
                    {related.length ? (
                      <Link className={s.num} title={related.map((d) => d.title).join(', ')} onClick={() => onOpenDeal(related[0].id)}>
                        {related.length} open
                      </Link>
                    ) : <span className={s.muted}>—</span>}
                  </TableCell>
                  <TableCell>
                    <span className={s.actions}>
                      <Tooltip content="Chat in Microsoft Teams" relationship="label">
                        <Button size="small" appearance="subtle" icon={<MessageSquare />} onClick={() => notify(`Opening Teams chat with ${c.name}`, 'Simulated: no message was sent.', { intent: 'info' })} />
                      </Tooltip>
                      <Tooltip content="Start a Teams call" relationship="label">
                        <Button size="small" appearance="subtle" icon={<Phone />} onClick={() => notify(`Calling ${c.name} in Teams…`, c.phone, { intent: 'info' })} />
                      </Tooltip>
                      <Tooltip content="New Outlook email" relationship="label">
                        <Button size="small" appearance="subtle" icon={<Mail />} onClick={() => notify('New Outlook draft created', `To: ${c.email}`, { intent: 'info' })} />
                      </Tooltip>
                    </span>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {pageRows.length === 0 && <div className={t.empty}>No contacts match. Try another status or clear the keyword.</div>}
        <div className={t.footer}><Pager total={rows.length} page={safePage} onPage={setPage} selected={selected.size} /></div>
      </div>
    </>
  );
}
