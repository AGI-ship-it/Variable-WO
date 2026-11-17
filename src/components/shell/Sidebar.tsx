import { Button, Caption1, CounterBadge, Text, Tooltip, makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import { ChevronDown, ChevronLeft, ChevronRight, Clock, Pin } from 'lucide-react';
import { useState, type ReactElement } from 'react';

export interface NavEntry {
  key: string;
  label: string;
  icon: ReactElement;
  count?: number;
}
export interface NavSection {
  title?: string;
  items: NavEntry[];
  /** Render above Recent and Pinned */
  top?: boolean;
}
export interface NavLink {
  key: string;
  label: string;
  sub?: string;
}

const useStyles = makeStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    minHeight: 0,
    backgroundColor: tokens.colorNeutralBackground1,
    borderRight: `1px solid ${tokens.colorNeutralStroke2}`,
    flexShrink: 0,
  },
  open: { width: '264px' },
  closed: { width: '60px' },
  brand: {
    cursor: 'pointer',
    boxSizing: 'border-box',
    border: 'none',
    backgroundColor: 'transparent',
    font: 'inherit',
    color: 'inherit',
    textAlign: 'left',
    ':hover': { backgroundColor: tokens.colorSubtleBackgroundHover },
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
    padding: `${tokens.spacingVerticalL} ${tokens.spacingHorizontalL}`,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    minHeight: '68px',
  },
  brandClosed: { justifyContent: 'center', paddingLeft: 0, paddingRight: 0 },
  tile: {
    width: '36px', height: '36px', borderRadius: tokens.borderRadiusLarge, flexShrink: 0,
    background: 'linear-gradient(135deg, #3b5bdb 0%, #0f1c36 100%)', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: tokens.fontWeightBold, fontSize: '16px',
  },
  brandText: { display: 'flex', flexDirection: 'column', minWidth: 0 },
  brandName: { fontWeight: tokens.fontWeightSemibold, fontSize: tokens.fontSizeBase400 },
  toggleRow: { display: 'flex', justifyContent: 'flex-end', padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM} 0` },
  toggleRowClosed: { justifyContent: 'center', paddingLeft: 0, paddingRight: 0 },
  toggle: {
    minWidth: '32px', width: '32px', height: '32px', borderRadius: '50%',
    border: `1px solid ${tokens.colorNeutralStroke1}`, boxShadow: tokens.shadow2, backgroundColor: tokens.colorNeutralBackground1,
  },
  scroll: { flex: 1, minHeight: 0, overflowY: 'auto', padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalS} ${tokens.spacingVerticalL}` },
  section: {
    textTransform: 'uppercase', letterSpacing: '0.07em', fontSize: '11px', fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground3, padding: `${tokens.spacingVerticalL} ${tokens.spacingHorizontalM} ${tokens.spacingVerticalXS}`,
  },
  sectionRule: { height: '1px', backgroundColor: tokens.colorNeutralStroke2, margin: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalS}` },
  item: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
    width: '100%',
    height: '38px',
    padding: `0 ${tokens.spacingHorizontalM}`,
    border: 'none',
    borderRadius: tokens.borderRadiusLarge,
    background: 'none',
    color: tokens.colorNeutralForeground2,
    font: 'inherit',
    fontSize: tokens.fontSizeBase300,
    textAlign: 'left',
    cursor: 'pointer',
    ':hover': { backgroundColor: tokens.colorSubtleBackgroundHover, color: tokens.colorNeutralForeground1 },
  },
  itemClosed: { justifyContent: 'center', padding: 0 },
  itemActive: {
    backgroundColor: tokens.colorBrandBackground2,
    color: tokens.colorNeutralForeground1,
    fontWeight: tokens.fontWeightSemibold,
    ':hover': { backgroundColor: tokens.colorBrandBackground2Hover },
    '::before': {
      content: '""', position: 'absolute', left: '0', top: '8px', bottom: '8px', width: '3px',
      borderRadius: '2px', backgroundColor: tokens.colorBrandForeground1,
    },
  },
  icon: { fontSize: '18px', display: 'inline-flex', flexShrink: 0 },
  label: { flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  subItem: { height: '32px', paddingLeft: '42px', fontSize: tokens.fontSizeBase200 },
  muted: { color: tokens.colorNeutralForeground3 },
});

interface Props {
  open: boolean;
  onToggle: () => void;
  sections: NavSection[];
  active: string;
  onSelect: (key: string) => void;
  recent: NavLink[];
  pinned: NavLink[];
  onOpenLink: (key: string) => void;
  /** Hide the collapse control (used inside the mobile overlay). */
  hideToggle?: boolean;
  onHome: () => void;
}

export function Sidebar({ open, onToggle, sections, active, onSelect, recent, pinned, onOpenLink, hideToggle, onHome }: Props) {
  const s = useStyles();
  const [recentOpen, setRecentOpen] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(true);

  const item = (e: NavEntry) => {
    const isActive = active === e.key;
    const btn = (
      <button
        key={e.key}
        className={mergeClasses(s.item, !open && s.itemClosed, isActive && s.itemActive)}
        aria-current={isActive ? 'page' : undefined}
        aria-label={open ? undefined : e.label}
        onClick={() => onSelect(e.key)}
      >
        <span className={s.icon}>{e.icon}</span>
        {open && <span className={s.label}>{e.label}</span>}
        {open && e.count !== undefined && e.count > 0 && <CounterBadge count={e.count} size="small" appearance="ghost" color="informative" />}
      </button>
    );
    return open ? btn : <Tooltip key={e.key} content={e.label} relationship="label" positioning="after">{btn}</Tooltip>;
  };

  const group = (label: string, icon: ReactElement, links: NavLink[], expanded: boolean, setExpanded: (v: boolean) => void, empty: string) =>
    open && (
      <>
        <button className={s.item} aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          <span className={s.icon}>{icon}</span>
          <span className={s.label}>{label}</span>
          {expanded ? <ChevronDown className={s.muted} /> : <ChevronRight className={s.muted} />}
        </button>
        {expanded && (links.length === 0
          ? <Caption1 className={s.muted} style={{ display: 'block', padding: '4px 0 6px 42px' }}>{empty}</Caption1>
          : links.map((l) => (
            <button key={l.key} className={mergeClasses(s.item, s.subItem)} onClick={() => onOpenLink(l.key)} title={l.sub}>
              <span className={s.label}>{l.label}</span>
            </button>
          )))}
      </>
    );

  return (
    <nav className={mergeClasses(s.root, open ? s.open : s.closed)} aria-label="Main navigation">
      <button type="button" className={mergeClasses(s.brand, !open && s.brandClosed)} onClick={onHome} aria-label="Go to the dashboard">
        <span className={s.tile} aria-hidden>AG</span>
        {open && (
          <span className={s.brandText}>
            <Text className={s.brandName}>Al Ghurair FM</Text>
            <Caption1 className={s.muted}>Variable work orders</Caption1>
          </span>
        )}
      </button>
      {!hideToggle && (
        <div className={mergeClasses(s.toggleRow, !open && s.toggleRowClosed)}>
          <Button
            className={s.toggle}
            appearance="secondary"
            icon={open ? <ChevronLeft /> : <ChevronRight />}
            aria-label={open ? 'Collapse navigation' : 'Expand navigation'}
            aria-expanded={open}
            onClick={onToggle}
          />
        </div>
      )}
      <div className={s.scroll}>
        {sections.filter((sec) => sec.top).map((sec, i) => (
          <div key={sec.title ?? `top-${i}`}>
            {sec.title && open && <div className={s.section}>{sec.title}</div>}
            {sec.items.map(item)}
          </div>
        ))}
        {sections.some((sec) => sec.top) && (open ? <div className={s.section}>Quick access</div> : <div className={s.sectionRule} />)}
        {group('Recent', <Clock />, recent, recentOpen, setRecentOpen, 'Records you open appear here')}
        {group('Pinned', <Pin />, pinned, pinnedOpen, setPinnedOpen, 'Nothing pinned')}
        {sections.filter((sec) => !sec.top).map((sec, i) => (
          <div key={sec.title ?? i}>
            {sec.title && (open ? <div className={s.section}>{sec.title}</div> : <div className={s.sectionRule} />)}
            {sec.items.map(item)}
          </div>
        ))}
      </div>
    </nav>
  );
}
