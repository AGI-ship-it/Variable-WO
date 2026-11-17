import {
  Avatar,
  Button,
  Caption1,
  CounterBadge,
  Menu,
  MenuDivider,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
  Popover,
  PopoverSurface,
  PopoverTrigger,
  Text,
  Tooltip,
  makeStyles,
  mergeClasses,
  tokens,
} from '@fluentui/react-components';
import { Bell, FileSpreadsheet, FolderOpen, Grip, Mail, Menu as MenuIcon, MessagesSquare, Moon, Plus, RotateCcw, Search, Settings, Sun, Target, Users, Wrench } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { CURRENT_USER } from '../../data/mockM365Data';
import { formatRelative } from '../../lib/format';
import { useNotify } from '../../lib/toast';
import type { Activity } from '../../types/crm';
import { ActivityIcon } from '../badges';

export const NAVY = '#0f1c36';

export interface SearchHit {
  key: string;
  group: string;
  title: string;
  sub: string;
  icon: ReactElement;
  run: () => void;
}

const useStyles = makeStyles({
  bar: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    height: '52px',
    flexShrink: 0,
    padding: `0 ${tokens.spacingHorizontalM}`,
    backgroundColor: NAVY,
    color: '#fff',
  },
  btn: {
    color: '#fff',
    minWidth: '36px',
    height: '36px',
    fontSize: '18px',
    ':hover': { color: '#fff', backgroundColor: 'rgba(255,255,255,0.1)' },
    ':hover:active': { color: '#fff', backgroundColor: 'rgba(255,255,255,0.18)' },
  },
  homeLink: { border: 'none', backgroundColor: 'transparent', color: 'inherit', font: 'inherit', cursor: 'pointer', borderRadius: tokens.borderRadiusMedium, padding: '2px 4px', ':hover': { backgroundColor: 'rgba(255,255,255,0.1)' }, ':focus-visible': { outline: '2px solid #fff' } },
  app: { fontWeight: tokens.fontWeightSemibold, fontSize: tokens.fontSizeBase400, whiteSpace: 'nowrap', color: '#fff' },
  area: {
    color: 'rgba(255,255,255,0.85)', whiteSpace: 'nowrap', paddingLeft: tokens.spacingHorizontalM,
    borderLeft: '1px solid rgba(255,255,255,0.3)', '@media (max-width: 900px)': { display: 'none' },
  },
  searchWrap: { position: 'relative', flex: '1 1 520px', maxWidth: '560px', marginLeft: tokens.spacingHorizontalL, minWidth: 0, '@media (max-width: 600px)': { marginLeft: 0 } },
  search: {
    display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalS, height: '34px', padding: `0 ${tokens.spacingHorizontalM}`,
    borderRadius: tokens.borderRadiusLarge, backgroundColor: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.16)',
    ':focus-within': { backgroundColor: '#fff', color: tokens.colorNeutralForeground1, border: '1px solid #fff' },
  },
  input: {
    flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', color: 'inherit', font: 'inherit', fontSize: tokens.fontSizeBase300,
    '::placeholder': { color: 'rgba(255,255,255,0.65)' },
    ':focus::placeholder': { color: tokens.colorNeutralForeground4 },
  },
  kbd: {
    fontSize: '11px', lineHeight: '16px', padding: '0 6px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.35)', opacity: 0.85,
    '@media (max-width: 600px)': { display: 'none' },
  },
  results: {
    position: 'absolute', top: '40px', left: 0, right: 0, zIndex: 1000, maxHeight: '420px', overflowY: 'auto',
    backgroundColor: tokens.colorNeutralBackground1, color: tokens.colorNeutralForeground1, borderRadius: tokens.borderRadiusLarge,
    boxShadow: tokens.shadow28, padding: tokens.spacingVerticalS,
  },
  group: { textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '11px', color: tokens.colorNeutralForeground3, padding: '8px 10px 4px', fontWeight: 600 },
  hit: {
    display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalM, width: '100%', textAlign: 'left', padding: '8px 10px',
    border: 'none', borderRadius: tokens.borderRadiusMedium, background: 'none', color: 'inherit', font: 'inherit', cursor: 'pointer',
  },
  hitActive: { backgroundColor: tokens.colorSubtleBackgroundHover },
  hitText: { display: 'flex', flexDirection: 'column', minWidth: 0 },
  muted: { color: tokens.colorNeutralForeground3 },
  right: { display: 'flex', alignItems: 'center', gap: '2px', marginLeft: 'auto' },
  hideNarrow: { '@media (max-width: 600px)': { display: 'none' } },
  bellWrap: { position: 'relative', display: 'inline-flex' },
  bellCount: { position: 'absolute', top: '2px', right: '0', pointerEvents: 'none' },
  avatarBtn: { minWidth: '36px', padding: 0, ':hover': { backgroundColor: 'transparent' } },
  popList: { display: 'flex', flexDirection: 'column', gap: '2px', width: '360px', maxWidth: 'calc(100vw - 48px)' },
  popItem: {
    display: 'flex', alignItems: 'flex-start', gap: tokens.spacingHorizontalS, textAlign: 'left', width: '100%',
    padding: tokens.spacingHorizontalS, borderRadius: tokens.borderRadiusMedium, border: 'none',
    background: 'none', cursor: 'pointer', color: 'inherit', font: 'inherit',
    ':hover': { backgroundColor: tokens.colorSubtleBackgroundHover },
  },
  waffle: { display: 'grid', gridTemplateColumns: 'repeat(3, 96px)', gap: tokens.spacingHorizontalS },
  waffleTile: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', padding: tokens.spacingVerticalM,
    border: 'none', background: 'none', borderRadius: tokens.borderRadiusMedium, cursor: 'pointer', color: 'inherit', font: 'inherit',
    fontSize: tokens.fontSizeBase200, ':hover': { backgroundColor: tokens.colorSubtleBackgroundHover },
  },
  profile: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalM, padding: tokens.spacingHorizontalS },
  profileText: { display: 'flex', flexDirection: 'column' },
});

interface Props {
  isNarrow: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenNav: () => void;
  onNewRequest: () => void;
  onNewOpportunity: () => void;
  onReset: () => void;
  search: (q: string) => SearchHit[];
  notifications: Activity[];
  onOpenRecord: (id: string) => void;
  onHome: () => void;
}

export function TopBar({ isNarrow, isDark, onToggleTheme, onOpenNav, onNewRequest, onNewOpportunity, onReset, search, notifications, onOpenRecord, onHome }: Props) {
  const s = useStyles();
  const notify = useNotify();
  const inputRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState('');
  const [focused, setFocused] = useState(false);
  const [cursor, setCursor] = useState(0);
  const hits = useMemo(() => (q.trim().length >= 2 ? search(q.trim()) : []), [q, search]);
  const unread = notifications.filter((a) => Date.now() - new Date(a.timestamp).getTime() < 24 * 3600_000).length;

  // "/" focuses search from anywhere (except while typing in a field).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName) && !t.isContentEditable) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const choose = (h: SearchHit) => {
    h.run();
    setQ('');
    inputRef.current?.blur();
  };

  let lastGroup = '';

  return (
    <header className={s.bar}>
      {isNarrow && <Button appearance="transparent" className={s.btn} icon={<MenuIcon />} aria-label="Open navigation" onClick={onOpenNav} />}
      <Popover positioning="below-start">
        <PopoverTrigger disableButtonEnhancement>
          <Button appearance="transparent" className={mergeClasses(s.btn, s.hideNarrow)} icon={<Grip />} aria-label="App launcher" />
        </PopoverTrigger>
        <PopoverSurface>
          <Text weight="semibold" block style={{ marginBottom: 8 }}>Microsoft 365 apps</Text>
          <div className={s.waffle}>
            {[
              { name: 'Outlook', icon: <Mail />, color: '#0F6CBD' },
              { name: 'Teams', icon: <MessagesSquare />, color: '#5B5FC7' },
              { name: 'SharePoint', icon: <FolderOpen />, color: '#038387' },
              { name: 'Excel', icon: <FileSpreadsheet />, color: '#107C41' },
              { name: 'Sales CRM', icon: <Target />, color: NAVY },
              { name: 'People', icon: <Users />, color: '#C239B3' },
            ].map((a) => (
              <button key={a.name} className={s.waffleTile} onClick={() => notify(`Opening ${a.name}`, 'Simulated: this prototype stays on this page.', { intent: 'info' })}>
                <span style={{ fontSize: 28, color: a.color, display: 'inline-flex' }}>{a.icon}</span>
                {a.name}
              </button>
            ))}
          </div>
        </PopoverSurface>
      </Popover>
      <button type="button" className={mergeClasses(s.homeLink, isNarrow && s.hideNarrow)} onClick={onHome} aria-label="Go to the dashboard">
        <Text className={s.app}>Sales Leads CRM</Text>
      </button>
      <Text className={s.area}>AGFS Variable Work Orders</Text>

      <div className={s.searchWrap}>
        <div className={s.search}>
          <Search style={{ fontSize: 16, opacity: 0.8 }} />
          <input
            ref={inputRef}
            className={s.input}
            placeholder={isNarrow ? 'Search' : 'Search requests, sites, contracts, REQ / LEAD / QUO / PO / WO / INV…'}
            aria-label="Search"
            role="combobox"
            aria-expanded={focused && hits.length > 0}
            aria-controls="global-search-results"
            value={q}
            onChange={(e) => { setQ(e.target.value); setCursor(0); }}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 150)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') { setQ(''); e.currentTarget.blur(); }
              if (e.key === 'ArrowDown') { e.preventDefault(); setCursor((c) => Math.min(c + 1, hits.length - 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setCursor((c) => Math.max(c - 1, 0)); }
              if (e.key === 'Enter' && hits[cursor]) choose(hits[cursor]);
            }}
          />
          {!q && <span className={s.kbd} aria-hidden>/</span>}
        </div>
        {focused && q.trim().length >= 2 && (
          <div className={s.results} id="global-search-results" role="listbox">
            {hits.length === 0 && <Caption1 className={s.muted} style={{ padding: 10, display: 'block' }}>No results for “{q}”.</Caption1>}
            {hits.map((h, i) => {
              const header = h.group !== lastGroup ? <div className={s.group}>{h.group}</div> : null;
              lastGroup = h.group;
              return (
                <div key={h.key}>
                  {header}
                  <button
                    role="option"
                    aria-selected={i === cursor}
                    className={mergeClasses(s.hit, i === cursor && s.hitActive)}
                    onMouseEnter={() => setCursor(i)}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => choose(h)}
                  >
                    <span style={{ fontSize: 18, display: 'inline-flex' }} className={s.muted}>{h.icon}</span>
                    <span className={s.hitText}>
                      <Text weight="semibold">{h.title}</Text>
                      <Caption1 className={s.muted}>{h.sub}</Caption1>
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className={s.right}>
        <Menu positioning="below-end">
          <MenuTrigger disableButtonEnhancement>
            <Tooltip content="New" relationship="label"><Button appearance="transparent" className={mergeClasses(s.btn, s.hideNarrow)} icon={<Plus />} /></Tooltip>
          </MenuTrigger>
          <MenuPopover>
            <MenuList>
              <MenuItem icon={<Wrench />} onClick={onNewRequest}>Lead</MenuItem>
              <MenuItem icon={<Target />} onClick={onNewOpportunity}>Opportunity</MenuItem>
            </MenuList>
          </MenuPopover>
        </Menu>

        <Popover positioning="below-end">
          <PopoverTrigger disableButtonEnhancement>
            <span className={s.bellWrap}>
              <Tooltip content="Notifications" relationship="label"><Button appearance="transparent" className={s.btn} icon={<Bell />} /></Tooltip>
              {unread > 0 && <CounterBadge className={s.bellCount} count={unread} size="small" color="danger" />}
            </span>
          </PopoverTrigger>
          <PopoverSurface>
            <div className={s.popList}>
              <Text weight="semibold">Notifications</Text>
              {notifications.map((a) => (
                <button key={a.id} className={s.popItem} onClick={() => onOpenRecord(a.dealId)}>
                  <ActivityIcon type={a.type} />
                  <span className={s.hitText}>
                    <Text size={200}>{a.summary}</Text>
                    <Caption1 className={s.muted}>{a.actor} · {formatRelative(a.timestamp)}</Caption1>
                  </span>
                </button>
              ))}
            </div>
          </PopoverSurface>
        </Popover>

        <Menu positioning="below-end">
          <MenuTrigger disableButtonEnhancement>
            <Tooltip content="Settings" relationship="label"><Button appearance="transparent" className={s.btn} icon={<Settings />} /></Tooltip>
          </MenuTrigger>
          <MenuPopover>
            <MenuList>
              <MenuItem icon={isDark ? <Sun /> : <Moon />} onClick={onToggleTheme}>{isDark ? 'Switch to light theme' : 'Switch to Teams dark theme'}</MenuItem>
              <MenuDivider />
              <MenuItem icon={<RotateCcw />} onClick={onReset}>Reset Demo Data</MenuItem>
            </MenuList>
          </MenuPopover>
        </Menu>

        <Popover positioning="below-end">
          <PopoverTrigger disableButtonEnhancement>
            <Button appearance="transparent" className={s.avatarBtn} aria-label={`Signed in as ${CURRENT_USER.name}`} icon={<Avatar name={CURRENT_USER.name} size={32} color="brand" />} />
          </PopoverTrigger>
          <PopoverSurface>
            <div className={s.profile}>
              <Avatar name={CURRENT_USER.name} size={48} color="brand" badge={{ status: 'available' }} />
              <div className={s.profileText}>
                <Text weight="semibold">{CURRENT_USER.name}</Text>
                <Caption1>{CURRENT_USER.title}</Caption1>
                <Caption1 className={s.muted}>{CURRENT_USER.email}</Caption1>
              </div>
            </div>
          </PopoverSurface>
        </Popover>
      </div>
    </header>
  );
}
