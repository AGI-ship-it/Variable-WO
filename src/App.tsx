import {
  Button,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  FluentProvider,
  OverlayDrawer,
  Toaster,
  makeStyles,
  teamsDarkTheme,
  tokens,
  webLightTheme,
  type Theme,
} from '@fluentui/react-components';
import { LayoutDashboard, Target } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityView } from './components/ActivityView';
import { CommandBar } from './components/CommandBar';
import { NewRequestDialog } from './components/requests/NewRequestDialog';
import { RequestForm } from './components/requests/RequestForm';
import { RequestsView } from './components/requests/RequestsView';
import { VwoDashboard } from './components/requests/VwoDashboard';
import { Sidebar, type NavLink, type NavSection } from './components/shell/Sidebar';
import { TopBar, type SearchHit } from './components/shell/TopBar';
import { PageHeader } from './components/ui';
import { TOASTER_ID, useNotify } from './lib/toast';
import type { TabKey } from './lib/vr';
import { CrmProvider, useCrm } from './state/CrmContext';
import type { VRStage } from './types/crm';
import { ds } from './design/colors';
import { secondaryButtonHooks } from './design/secondaryButton';

type Page = 'dashboard' | 'requests' | 'activity';
type RecordRef = { kind: 'request'; id: string; tab?: TabKey };

const THEME_KEY = 'm365-crm-prototype:theme';

/**
 * App themes. Primary buttons are dark charcoal (matching Log activity / New lead) and controls
 * use slightly rounder corners. Dark mode keeps its own brand colour so primary buttons stay visible.
 */
/** Inter everywhere, including numbers and IDs (no monospace). */
const INTER = "'Dirham', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
const FONTS = { fontFamilyBase: INTER, fontFamilyNumeric: INTER, fontFamilyMonospace: INTER };

/** Corner radii on Orbit's scale, the same as Tenders: 6 small, 10 controls, 14 cards, 18 dialogs. */
const RADII = { borderRadiusSmall: '6px', borderRadiusMedium: '10px', borderRadiusLarge: '14px', borderRadiusXLarge: '18px' };

const lightTheme: Theme = {
  ...webLightTheme,
  ...FONTS,
  // Primary buttons use Purple 800, the same as the top bar
  colorBrandBackground: ds.purple800,
  colorBrandBackgroundHover: ds.purple1000,
  colorBrandBackgroundPressed: ds.purple1000,
  colorBrandBackgroundSelected: ds.purple800,
  // Design system (Mode 1 tokens): purple brand for links, focus and selected states
  colorBrandForeground1: ds.purple600,
  colorBrandForeground2: ds.purple800,
  colorBrandForegroundLink: ds.purple600,
  colorBrandForegroundLinkHover: ds.purple800,
  colorBrandForegroundLinkPressed: ds.purple1000,
  colorBrandStroke1: ds.purple400,
  colorBrandStroke2: ds.purple200,
  colorCompoundBrandStroke: ds.purple800,
  colorCompoundBrandStrokeHover: ds.purple1000,
  colorCompoundBrandStrokePressed: ds.purple800,
  colorCompoundBrandForeground1: ds.purple600,
  colorCompoundBrandBackground: ds.purple800,
  colorCompoundBrandBackgroundHover: ds.purple1000,
  colorCompoundBrandBackgroundPressed: ds.purple1000,
  colorBrandBackground2: ds.purple50,
  // Text, error and radius follow Orbit, shared with the Tenders prototype
  colorNeutralForeground1: ds.ink,
  colorNeutralForeground1Hover: ds.ink,
  colorNeutralForeground1Pressed: ds.ink,
  colorNeutralForeground1Selected: ds.ink,
  colorNeutralForeground2: ds.inkSecondary,
  colorNeutralForeground3: ds.inkMuted,
  colorNeutralForeground4: ds.inkMuted,
  colorNeutralStroke1: ds.neutral400,
  colorNeutralStroke2: ds.neutral300,
  colorNeutralBackground2: ds.neutral200,
  colorNeutralBackground3: ds.neutral200,
  colorStrokeFocus2: ds.purple400,
  colorPaletteRedForeground1: ds.danger,
  colorPaletteRedForeground3: ds.danger,
  colorPaletteRedBorder2: ds.danger,
  colorPaletteRedBackground1: ds.dangerTint,
  colorStatusDangerForeground1: ds.danger,
  colorStatusDangerForeground3: ds.danger,
  colorStatusDangerBorder2: ds.danger,
  colorStatusDangerBackground1: ds.dangerTint,
  colorStatusDangerBackground3: ds.danger,
  colorPaletteGreenForeground1: ds.green600,
  // No green backgrounds: success states sit on neutral greys, with green text only
  colorStatusSuccessBackground1: ds.neutral200,
  colorStatusSuccessBackground2: ds.neutral300,
  colorStatusSuccessBackground3: ds.green600,
  colorStatusSuccessBorder1: ds.neutral400,
  colorPaletteGreenBackground1: ds.neutral200,
  colorPaletteGreenBackground2: ds.neutral300,
  colorPaletteLightGreenBackground1: ds.neutral200,
  ...RADII,
};
const darkTheme: Theme = {
  ...teamsDarkTheme,
  ...FONTS,
  ...RADII,
  // Orbit dark mode text and error colours, as in Tenders
  colorNeutralForeground1: '#EDE7E3',
  colorNeutralForeground2: '#CCC2BC',
  colorNeutralForeground3: '#AA9D95',
  colorPaletteRedForeground1: '#FF9EA1',
  colorStatusDangerForeground1: '#FF9EA1',
};
const NARROW_QUERY = '(max-width: 768px)';

const useStyles = makeStyles({
  app: { height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  body: { flex: 1, display: 'flex', minHeight: 0 },
  main: {
    flex: 1,
    minWidth: 0,
    overflowY: 'auto',
    padding: `0 ${tokens.spacingHorizontalXXL} ${tokens.spacingVerticalXXL}`,
    '@media (max-width: 768px)': { padding: `0 ${tokens.spacingHorizontalM} ${tokens.spacingVerticalXL}` },
  },
  drawer: { width: '280px' },
  // The record page slides in from the right when it opens.
  slideIn: {
    animationName: { from: { opacity: 0, transform: 'translateX(48px)' }, to: { opacity: 1, transform: 'translateX(0)' } },
    animationDuration: '320ms', animationTimingFunction: 'cubic-bezier(0.2, 0.8, 0.2, 1)', animationFillMode: 'backwards',
    '@media (prefers-reduced-motion: reduce)': { animationName: 'none' },
  },
});

function useIsNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(NARROW_QUERY);
    const onChange = () => setNarrow(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return narrow;
}

function Shell({ isDark, onToggleTheme }: { isDark: boolean; onToggleTheme: () => void }) {
  const s = useStyles();
  const { activities, requests, pinned, setPinned, resetDemo } = useCrm();
  const notify = useNotify();
  const isNarrow = useIsNarrow();

  const [page, setPage] = useState<Page>('dashboard');
  const [navOpen, setNavOpen] = useState(true);
  const [mobileNav, setMobileNav] = useState(false);
  const [openRecord, setOpenRecord] = useState<RecordRef | null>(null);
  const [recent, setRecent] = useState<RecordRef[]>([]);
  const [stageFilter, setStageFilter] = useState<VRStage | null>(null);
  const [newRequestOpen, setNewRequestOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  const open = useCallback((ref: RecordRef) => {
    setOpenRecord(ref);
    setRecent((r) => [ref, ...r.filter((x) => x.id !== ref.id)].slice(0, 6));
    setMobileNav(false);
  }, []);
  const openRequest = useCallback((id: string, tab?: TabKey) => open({ kind: 'request', id, tab }), [open]);
  const openAny = (id: string) => { if (requests.some((r) => r.id === id)) openRequest(id); };

  const go = (p: Page) => {
    setPage(p);
    setOpenRecord(null);
    setStageFilter(null);
    setMobileNav(false);
  };

  const label = (id: string): NavLink | null => {
    const r = requests.find((x) => x.id === id);
    return r ? { key: `rec:${id}`, label: `${r.ref} · ${r.client}`, sub: r.title, client: r.client } : null;
  };

  const liveRequests = requests;
  const sections: NavSection[] = [
    { top: true, items: [
      { key: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard /> },
    ] },
    { title: 'Sales', items: [
      { key: 'requests', label: 'Leads', icon: <Target />, count: liveRequests.filter((r) => r.invoice.status !== 'Posted').length },
    ] },
  ];
  // While a record is open, highlight its list in the sidebar.
  const active = openRecord ? 'requests' : page;

  const search = useCallback(
    (q: string): SearchHit[] => {
      const t = q.toLowerCase();
      const has = (...f: (string | undefined)[]) => f.some((x) => x?.toLowerCase().includes(t));
      return [
        ...requests.filter((r) => has(r.ref, r.leadId, r.client, r.site, r.location, r.contract, r.title, r.quote.number, r.po.number, r.workOrder.number, r.invoice.number)).slice(0, 6)
          .map((r) => ({ key: r.id, group: 'Leads', title: `${r.ref} · ${r.client}`, sub: `${r.stage} · ${r.site} · ${r.title}`, icon: <Target />, run: () => openRequest(r.id) })),
      ];
    },
    [requests, openRequest],
  );

  const notifications = useMemo(() => [...activities].sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, 8), [activities]);

  const sidebar = (inDrawer: boolean) => (
    <Sidebar
      open={inDrawer || navOpen}
      hideToggle={inDrawer}
      onToggle={() => setNavOpen((o) => !o)}
      sections={sections}
      active={active}
      onSelect={(k) => go(k as Page)}
      recent={recent.map((r) => label(r.id)).filter((x): x is NavLink => !!x)}
      pinned={pinned.map(label).filter((x): x is NavLink => !!x)}
      onOpenLink={(k) => openAny(k.slice(4))}
      onUnpin={(k) => { setPinned([k.slice(4)], false); }}
      onHome={() => go('dashboard')}
    />
  );

  const back = () => go('dashboard');

  return (
    <>
      <TopBar
        isNarrow={isNarrow}
        isDark={isDark}
        onToggleTheme={onToggleTheme}
        onOpenNav={() => setMobileNav(true)}
        onReset={() => setResetOpen(true)}
        search={search}
        notifications={notifications}
        onOpenRecord={openAny}
        onHome={() => go('dashboard')}
      />

      <div className={s.body}>
        {isNarrow ? (
          <OverlayDrawer className={s.drawer} open={mobileNav} onOpenChange={(_, d) => setMobileNav(d.open)}>{sidebar(true)}</OverlayDrawer>
        ) : (
          sidebar(false)
        )}

        <main className={s.main}>
          {openRecord?.kind === 'request' && (
            <div className={s.slideIn} key={openRecord.id}>
              <RequestForm requestId={openRecord.id} initialTab={openRecord.tab} onClose={() => setOpenRecord(null)} onOpen={openRequest} onCancel={() => { setOpenRecord(null); setPage('dashboard'); }} />
            </div>
          )}

          {!openRecord && page === 'dashboard' && (
            <VwoDashboard onOpen={openRequest} onNew={() => setNewRequestOpen(true)} />
          )}
          {!openRecord && page === 'requests' && (
            <RequestsView stageFilter={stageFilter} onClearStageFilter={() => setStageFilter(null)} onOpen={openRequest} onNew={() => setNewRequestOpen(true)} onBack={back} />
          )}

          {!openRecord && page === 'activity' && (
            <>
              <CommandBar onBack={back} shareLabel="Activities" />
              <PageHeader title="Activities" count="Outlook, Teams and SharePoint activity" />
              <ActivityView recordLabel={(id) => label(id)?.label} onOpenRecord={openAny} />
            </>
          )}
        </main>
      </div>

      <NewRequestDialog
        open={newRequestOpen}
        onOpenChange={setNewRequestOpen}
        onCreated={(r) => {
          setNewRequestOpen(false);
          notify('Lead created', `${r.ref} · ${r.client}`, { intent: 'success' });
          openRequest(r.id);
        }}
      />
      <Dialog open={resetOpen} onOpenChange={(_, d) => setResetOpen(d.open)}>
        <DialogSurface>
          <DialogBody>
            <DialogTitle>Reset demo data?</DialogTitle>
            <DialogContent>This clears every request, opportunity, stage move and activity you've added, then restores the original seed data.</DialogContent>
            <DialogActions>
              <Button onClick={() => setResetOpen(false)}>Cancel</Button>
              <Button
                appearance="primary"
                onClick={() => {
                  resetDemo();
                  setOpenRecord(null);
                  setRecent([]);
                  setResetOpen(false);
                  notify('Demo data reset', 'Seed requests, opportunities, contacts and activities restored.', { intent: 'info' });
                }}
              >
                Reset
              </Button>
            </DialogActions>
          </DialogBody>
        </DialogSurface>
      </Dialog>
      <Toaster toasterId={TOASTER_ID} />
    </>
  );
}

function readTheme(): boolean {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark';
  } catch {
    return false;
  }
}

export default function App() {
  const s = useStyles();
  const [isDark, setIsDark] = useState(readTheme);

  useEffect(() => {
    try { localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light'); } catch { /* ignore */ }
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
  }, [isDark]);

  return (
    // Layout classes live on an inner div: FluentProvider copies its className onto
    // portal mount nodes, which would turn every popover/toast layer into a full-screen overlay.
    <FluentProvider
      theme={isDark ? darkTheme : lightTheme}
      customStyleHooks_unstable={secondaryButtonHooks(isDark)}
    >
      <div className={s.app} style={{ backgroundColor: isDark ? tokens.colorNeutralBackground2 : ds.white, ['--page-bg' as string]: isDark ? tokens.colorNeutralBackground2 : ds.white }}>
        <CrmProvider>
          <Shell isDark={isDark} onToggleTheme={() => setIsDark((v) => !v)} />
        </CrmProvider>
      </div>
    </FluentProvider>
  );
}
