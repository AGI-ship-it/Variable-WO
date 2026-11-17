/** Toolbar and pager pieces shared by the Accounts and Contacts tables (same look as the Leads list). */
import { Button, Caption1, Input, Menu, MenuItemRadio, MenuList, MenuPopover, MenuTrigger, makeStyles, tokens } from '@fluentui/react-components';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { useState } from 'react';

export const PAGE_SIZE = 10;

export const useListKitStyles = makeStyles({
  searchInput: { width: '240px' },
  pager: { marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '2px' },
  muted: { color: tokens.colorNeutralForeground3 },
  checkCol: { width: '44px' },
  oneLine: { display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  row: { height: '48px', fontSize: '13px', '& td': { fontSize: '13px' } },
  strong: { fontWeight: tokens.fontWeightSemibold, color: tokens.colorNeutralForeground1 },
  num: { fontVariantNumeric: 'tabular-nums' },
  actions: { display: 'flex', gap: '2px' },
});

export function KeywordSearch({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const s = useListKitStyles();
  const [open, setOpen] = useState(false);
  return open || value ? (
    <Input
      className={s.searchInput}
      autoFocus
      placeholder="Filter by keyword"
      contentBefore={<Search />}
      contentAfter={<Button size="small" appearance="transparent" icon={<X />} aria-label="Clear keyword" onClick={() => { onChange(''); setOpen(false); }} />}
      value={value}
      onChange={(_, d) => onChange(d.value)}
      onBlur={() => !value && setOpen(false)}
    />
  ) : (
    <Button icon={<Search />} aria-label="Filter by keyword" onClick={() => setOpen(true)} />
  );
}

export function SortMenu<K extends string>({ value, options, onChange }: { value: K; options: Record<K, string>; onChange: (k: K) => void }) {
  return (
    <Menu checkedValues={{ sort: [value] }} onCheckedValueChange={(_, d) => onChange(d.checkedItems[0] as K)}>
      <MenuTrigger disableButtonEnhancement><Button>Sort</Button></MenuTrigger>
      <MenuPopover>
        <MenuList>{(Object.keys(options) as K[]).map((k) => <MenuItemRadio key={k} name="sort" value={k}>{options[k]}</MenuItemRadio>)}</MenuList>
      </MenuPopover>
    </Menu>
  );
}

export function Pager({ total, page, onPage, selected }: { total: number; page: number; onPage: (p: number) => void; selected: number }) {
  const s = useListKitStyles();
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return (
    <>
      <Caption1>{total ? `${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, total)} of ${total}` : '0 of 0'} · {selected} selected</Caption1>
      <div className={s.pager}>
        <Button size="small" appearance="subtle" icon={<ChevronLeft />} aria-label="Previous page" disabled={page === 1} onClick={() => onPage(page - 1)} />
        <Caption1>Page {page} of {pageCount}</Caption1>
        <Button size="small" appearance="subtle" icon={<ChevronRight />} aria-label="Next page" disabled={page === pageCount} onClick={() => onPage(page + 1)} />
      </div>
    </>
  );
}

/** Short owner label: "Faisal A." */
export const shortName = (n: string) => { const p = n.trim().split(/\s+/); return p.length > 1 ? `${p[0]} ${p[p.length - 1][0]}.` : n; };
