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
  ToolbarButton,
  makeStyles,
  teamsDarkTheme,
  tokens,
  webLightTheme,
  type Theme,
} from '@fluentui/react-components';
import { Activity as ActivityIcon, Building, Hammer, LayoutDashboard, ReceiptText, Target, Users, Wrench } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AccountsView, useAccounts } from './components/AccountsView';
import { ActivityView } from './components/ActivityView';
import { CommandBar } from './components/CommandBar';
import { ContactsView } from './components/ContactsView';
import { DealsView } from './components/DealsView';
import { OpportunityForm } from './components/forms/OpportunityForm';
import { NewDealDialog } from './components/NewDealDialog';
import { NewRequestDialog } from './components/requests/NewRequestDialog';
import { InvoicesView, WorkOrdersView } from './components/requests/OperationsViews';
import { RequestForm } from './components/requests/RequestForm';
import { RequestsView } from './components/requests/RequestsView';
import { VwoDashboard } from './components/requests/VwoDashboard';
import { Sidebar, type NavLink, type NavSection } from './components/shell/Sidebar';
import { TopBar, type SearchHit } from './components/shell/TopBar';
import { PageHeader } from './components/ui';
import { exportCsv } from './lib/csv';
import { TOASTER_ID, useNotify } from './lib/toast';
import type { TabKey } from './lib/vr';
import { CrmProvider, useCrm } from './state/CrmContext';
import type { VRStage } from './types/crm';

type Page = 'dashboard' | 'requests' | 'deals' | 'accounts' | 'contacts' | 'workorders' | 'invoices' | 'activity';
type RecordRef = { kind: 'request' | 'deal'; id: string; tab?: TabKey };

const THEME_KEY = 'm365-crm-prototype:theme';

/**
 * App themes. Primary buttons are dark charcoal (matching Log activity / New lead) and controls
 * use slightly rounder corners. Dark mode keeps its own brand colour so primary buttons stay visible.
 */
/** Inter everywhere, including numbers and IDs (no monospace). */
const INTER = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
const FONTS = { fontFamilyBase: INTER, fontFamilyNumeric: INTER, fontFamilyMonospace: INTER };

const lightTheme: Theme = {
  ...webLightTheme,
  ...FONTS,
  colorBrandBackground: '#242424',
  colorBrandBackgroundHover: '#3d3d3d',
  colorBrandBackgroundPressed: '#141414',
  colorBrandBackgroundSelected: '#2e2e2e',
  borderRadiusMedium: '8px',
};
const darkTheme: Theme = { ...teamsDarkTheme, ...FONTS, borderRadiusMedium: '8px' };
const NARROW_QUERY = '(max-width: 768px)';
const PINNED_IDS = ['vr-00431', 'vr-00398'];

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
  const { deals, contacts, activities, requests, resetDemo } = useCrm();
  const accounts = useAccounts();
  const notify = useNotify();
  const isNarrow = useIsNarrow();

  const [page, setPage] = useState<Page>('dashboard');
  const [navOpen, setNavOpen] = useState(true);
  const [mobileNav, setMobileNav] = useState(false);
  const [openRecord, setOpenRecord] = useState<RecordRef | null>(null);
  const [recent, setRecent] = useState<RecordRef[]>([]);
  const [stageFilter, setStageFilter] = useState<VRStage | null>(null);
  const [newRequestOpen, setNewRequestOpen] = useState(false);
  const [newDealOpen, setNewDealOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  const open = useCallback((ref: RecordRef) => {
    setOpenRecord(ref);
    setRecent((r) => [ref, ...r.filter((x) => x.id !== ref.id)].slice(0, 6));
    setMobileNav(false);
  }, []);
  const openRequest = useCallback((id: string, tab?: TabKey) => open({ kind: 'request', id, tab }), [open]);
  const openDeal = useCallback((id: string) => open({ kind: 'deal', id }), [open]);
  const openAny = (id: string) => (id.startsWith('vr-') ? openRequest(id) : openDeal(id));

  const go = (p: Page) => {
    setPage(p);
    setOpenRecord(null);
    setStageFilter(null);
    setMobileNav(false);
  };

  const label = (id: string): NavLink | null => {
    const r = requests.find((x) => x.id === id);
    if (r) return { key: `rec:${id}`, label: `${r.ref} · ${r.client}`, sub: r.title };
    const d = deals.find((x) => x.id === id);
    return d ? { key: `rec:${id}`, label: d.title, sub: d.company } : null;
  };

  const liveRequests = requests.filter((r) => !r.consolidatedInto);
  const sections: NavSection[] = [
    { top: true, items: [
      { key: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard /> },
    ] },
    { title: 'Sales', items: [
      { key: 'requests', label: 'Leads', icon: <Wrench />, count: liveRequests.filter((r) => r.invoice.status !== 'Posted').length },
      { key: 'deals', label: 'Opportunities', icon: <Target />, count: deals.filter((d) => d.stage !== 'Closed Won').length },
      { key: 'accounts', label: 'Accounts', icon: <Building /> },
      { key: 'contacts', label: 'Contacts', icon: <Users /> },
    ] },
    { title: 'Operations', items: [
      { key: 'workorders', label: 'Work orders', icon: <Hammer />, count: liveRequests.filter((r) => (r.stage === 'Job code' || r.workOrder.number) && !r.workOrder.completedOn).length },
      { key: 'invoices', label: 'Invoices', icon: <ReceiptText />, count: liveRequests.filter((r) => r.workOrder.completedOn && !r.invoice.number).length },
    ] },
    { title: 'My work', items: [{ key: 'activity', label: 'Activities', icon: <ActivityIcon /> }] },
  ];
  // While a record is open, highlight its list in the sidebar.
  const active = openRecord ? (openRecord.kind === 'request' ? 'requests' : 'deals') : page;

  const search = useCallback(
    (q: string): SearchHit[] => {
      const t = q.toLowerCase();
      const has = (...f: (string | undefined)[]) => f.some((x) => x?.toLowerCase().includes(t));
      return [
        ...requests.filter((r) => has(r.ref, r.leadId, r.client, r.site, r.location, r.contract, r.title, r.quote.number, r.po.number, r.workOrder.number, r.invoice.number)).slice(0, 6)
          .map((r) => ({ key: r.id, group: 'Leads', title: `${r.ref} · ${r.client}`, sub: `${r.stage} · ${r.site} · ${r.title}`, icon: <Wrench />, run: () => openRequest(r.id) })),
        ...deals.filter((d) => has(d.title, d.company, d.contactName)).slice(0, 4)
          .map((d) => ({ key: d.id, group: 'Opportunities', title: d.title, sub: `${d.company} · ${d.stage}`, icon: <Target />, run: () => openDeal(d.id) })),
        ...contacts.filter((c) => has(c.name, c.company, c.email, c.phone)).slice(0, 4)
          .map((c) => ({ key: c.id, group: 'Contacts', title: c.name, sub: `${c.role}, ${c.company}`, icon: <Users />, run: () => go('contacts') })),
      ];
    },
    [requests, deals, contacts, openRequest, openDeal], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const notifications = useMemo(() => [...activities].sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, 8), [activities]);

  const exportBtn = (name: string, rows: Record<string, string | number>[]) => (
    <ToolbarButton
     
      onClick={() => { exportCsv(`${name}.csv`, rows); notify('Exported to Excel', `${rows.length} rows saved as CSV.`); }}
    >
      Export to Excel
    </ToolbarButton>
  );

  const sidebar = (inDrawer: boolean) => (
    <Sidebar
      open={inDrawer || navOpen}
      hideToggle={inDrawer}
      onToggle={() => setNavOpen((o) => !o)}
      sections={sections}
      active={active}
      onSelect={(k) => go(k as Page)}
      recent={recent.map((r) => label(r.id)).filter((x): x is NavLink => !!x)}
      pinned={PINNED_IDS.map(label).filter((x): x is NavLink => !!x)}
      onOpenLink={(k) => openAny(k.slice(4))}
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
        onNewRequest={() => setNewRequestOpen(true)}
        onNewOpportunity={() => setNewDealOpen(true)}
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
            <RequestForm requestId={openRecord.id} initialTab={openRecord.tab} onClose={() => setOpenRecord(null)} onOpen={openRequest} onNew={() => setNewRequestOpen(true)} />
          )}
          {openRecord?.kind === 'deal' && (
            <OpportunityForm dealId={openRecord.id} onClose={() => setOpenRecord(null)} onNewDeal={() => setNewDealOpen(true)} />
          )}

          {!openRecord && page === 'dashboard' && (
            <VwoDashboard onOpen={openRequest} onNew={() => setNewRequestOpen(true)} />
          )}
          {!openRecord && page === 'requests' && (
            <RequestsView stageFilter={stageFilter} onClearStageFilter={() => setStageFilter(null)} onOpen={openRequest} onNew={() => setNewRequestOpen(true)} onBack={back} />
          )}
          {!openRecord && page === 'workorders' && <WorkOrdersView onOpen={openRequest} onBack={back} />}
          {!openRecord && page === 'invoices' && <InvoicesView onOpen={openRequest} onBack={back} />}

          {!openRecord && page === 'deals' && (
            <>
              <CommandBar onBack={back} shareLabel="Open opportunities">
                <ToolbarButton onClick={() => setNewDealOpen(true)}>New opportunity</ToolbarButton>
                {exportBtn('Opportunities', deals.map((d) => ({ Title: d.title, Company: d.company, Contact: d.contactName, Stage: d.stage, Value: d.value, 'Close Date': d.closeDate, Owner: d.owner })))}
              </CommandBar>
              <PageHeader title="Opportunities" count={`${deals.length} opportunities`} />
              <DealsView onOpenDeal={openDeal} onNew={() => setNewDealOpen(true)} />
            </>
          )}
          {!openRecord && page === 'accounts' && (
            <>
              <CommandBar onBack={back} shareLabel="Accounts">
                {exportBtn('Accounts', accounts.map((a) => ({ Account: a.name, 'Open requests': a.openRequests, 'Open opportunities': a.openOpps, Contacts: a.contacts, Owner: a.owner })))}
              </CommandBar>
              <PageHeader title="Accounts" count={`${accounts.length} accounts`} />
              <AccountsView />
            </>
          )}
          {!openRecord && page === 'contacts' && (
            <>
              <CommandBar onBack={back} shareLabel="Contacts">
                {exportBtn('Contacts', contacts.map((c) => ({ Name: c.name, Role: c.role, Company: c.company, Email: c.email, Phone: c.phone, Status: c.status })))}
              </CommandBar>
              <PageHeader title="Contacts" count={`${contacts.length} contacts`} />
              <ContactsView onOpenDeal={openDeal} />
            </>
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
          notify(r.duplicateOfRef ? 'Lead created · possible duplicate' : 'Lead created', r.duplicateOfRef ? `${r.ref} may duplicate ${r.duplicateOfRef} at ${r.site}.` : `${r.ref} · ${r.client}`, { intent: r.duplicateOfRef ? 'warning' : 'success' });
          openRequest(r.id);
        }}
      />
      <NewDealDialog
        open={newDealOpen}
        onOpenChange={setNewDealOpen}
        onCreated={(deal) => {
          setNewDealOpen(false);
          notify('Opportunity created', `${deal.title} · ${deal.company}`);
          openDeal(deal.id);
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
    <FluentProvider theme={isDark ? darkTheme : lightTheme}>
      <div className={s.app} style={{ backgroundColor: isDark ? tokens.colorNeutralBackground2 : '#ffffff', ['--page-bg' as string]: isDark ? tokens.colorNeutralBackground2 : '#ffffff' }}>
        <CrmProvider>
          <Shell isDark={isDark} onToggleTheme={() => setIsDark((v) => !v)} />
        </CrmProvider>
      </div>
    </FluentProvider>
  );
}
