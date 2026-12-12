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
import { Bell, CircleHelp, FileSpreadsheet, FolderOpen, Grip, Mail, Menu as MenuIcon, MessagesSquare, Moon, RotateCcw, Search, Settings, Sun, Target, Users } from 'lucide-react';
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
    backgroundImage: 'linear-gradient(90deg, #111723 0%, #1B2433 100%)',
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
  app: { fontWeight: tokens.fontWeightSemibold, fontSize: '17px', whiteSpace: 'nowrap', color: '#fff', letterSpacing: '-0.01em' },
  area: {
    color: 'rgba(255,255,255,0.85)', whiteSpace: 'nowrap', paddingLeft: tokens.spacingHorizontalM,
    borderLeft: '1px solid rgba(255,255,255,0.3)', '@media (max-width: 900px)': { display: 'none' },
  },
  searchWrap: { position: 'relative', flex: '1 1 520px', maxWidth: '560px', marginLeft: tokens.spacingHorizontalL, minWidth: 0, '@media (max-width: 600px)': { marginLeft: 0 } },
  search: {
    display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalS, padding: `0 ${tokens.spacingHorizontalM}`,
    borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.08)', height: '36px',
    ':hover': { backgroundColor: 'rgba(255,255,255,0.13)' },
    ':focus-within': { backgroundColor: '#fff', color: tokens.colorNeutralForeground1, border: '1px solid #fff' },
  },
  input: {
    flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', color: 'inherit', font: 'inherit', fontSize: tokens.fontSizeBase300,
    '::placeholder': { color: 'rgba(255,255,255,0.65)' },
    ':focus::placeholder': { color: tokens.colorNeutralForeground4 },
  },
  kbd: {
    fontSize: '12px', lineHeight: '18px', minWidth: '20px', textAlign: 'center', padding: '0 5px', borderRadius: '5px', border: '1px solid rgba(255,255,255,0.45)', opacity: 0.9,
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
  right: { display: 'flex', alignItems: 'center', gap: '6px', marginLeft: 'auto' },
  lang: { display: 'flex', alignItems: 'center', gap: '10px', margin: '0 10px 0 20px', '@media (max-width: 1100px)': { display: 'none' } },
  langBtn: {
    border: 'none', background: 'none', padding: '4px 0', cursor: 'pointer', font: 'inherit', fontSize: '15px', color: 'rgba(255,255,255,0.75)',
    borderBottom: '2px solid transparent', ':hover': { color: '#fff' },
  },
  langOn: { color: '#fff', fontWeight: tokens.fontWeightSemibold, borderBottom: '2px solid #fff' },
  langSep: { width: '1px', height: '18px', backgroundColor: 'rgba(255,255,255,0.3)' },
  me: {
    width: '34px', height: '34px', borderRadius: '50%', border: 'none', padding: 0, cursor: 'pointer', marginLeft: '4px',
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#3A4456', color: '#fff', font: 'inherit', fontSize: '13px', fontWeight: tokens.fontWeightSemibold,
    ':hover': { backgroundColor: '#4A5568' },
  },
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
  onReset: () => void;
  search: (q: string) => SearchHit[];
  notifications: Activity[];
  onOpenRecord: (id: string) => void;
  onHome: () => void;
}

export function TopBar({ isNarrow, isDark, onToggleTheme, onOpenNav, onReset, search, notifications, onOpenRecord, onHome }: Props) {
  const s = useStyles();
  const notify = useNotify();
  const inputRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState('');
  const [focused, setFocused] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [lang, setLang] = useState<'en' | 'ar'>('en');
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
        <Text className={s.app}>Dynamics 365</Text>
      </button>
      <Text className={s.area}>AGFS Variable Work Orders</Text>

      <div className={s.searchWrap}>
        <div className={s.search}>
          <Search style={{ fontSize: 16, opacity: 0.8 }} />
          <input
            ref={inputRef}
            className={s.input}
            placeholder={isNarrow ? 'Search' : 'Search leads, sites, contracts, quote, PO…'}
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
        {/* Language */}
        <span className={s.lang} role="group" aria-label="Language">
          <button type="button" className={mergeClasses(s.langBtn, lang === 'en' && s.langOn)} aria-pressed={lang === 'en'} onClick={() => setLang('en')}>English</button>
          <span className={s.langSep} aria-hidden />
          <button type="button" lang="ar" className={mergeClasses(s.langBtn, lang === 'ar' && s.langOn)} aria-pressed={lang === 'ar'} onClick={() => { setLang('ar'); notify('العربية', 'Simulated: the Arabic layout is not part of this prototype.', { intent: 'info' }); }}>العربية</button>
        </span>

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

        <Tooltip content="Help" relationship="label">
          <Button appearance="transparent" className={mergeClasses(s.btn, s.hideNarrow)} icon={<CircleHelp />} onClick={() => notify('Help', 'Simulated: opens the user guide.', { intent: 'info' })} />
        </Tooltip>

        <Popover positioning="below-end">
          <PopoverTrigger disableButtonEnhancement>
            <button type="button" className={s.me} aria-label={`Signed in as ${CURRENT_USER.name}`}>{CURRENT_USER.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</button>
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
