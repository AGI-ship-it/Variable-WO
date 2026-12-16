// GENERATED: sample "Service requests" screen for the filters pattern. Replace with your data.
import { createFilterList } from './index.js';

const SERVICES = ['Cleaning & Hygiene', 'Facility Maintenance', 'IT Support', 'Landscaping', 'Pest Control', 'Security Services'];
const EMIRATES = ['Abu Dhabi', 'Ajman', 'Dubai', 'Fujairah', 'Ras Al Khaimah', 'Sharjah'];
const STATUS = ['review', 'created', 'dismissed'];
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
const diff = (s) => { const [y, m, d] = s.split('-').map(Number); const t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((new Date(y, m - 1, d) - t) / 864e5); };

export function demoRows(n = 120) {
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  return Array.from({ length: n }, (_, i) => ({
    id: `RFQ-${String(2401 + i)}`,
    title: ['Annual contract', 'Quarterly service', 'One-off job', 'Framework agreement', 'Emergency call-out'][i % 5] + ' · ' + ['Tower A', 'Head office', 'Warehouse 3', 'Clinic', 'School campus', 'Retail mall'][Math.floor(rnd() * 6)],
    service: SERVICES[Math.floor(rnd() * SERVICES.length)],
    emirate: EMIRATES[Math.floor(rnd() * EMIRATES.length)],
    status: STATUS[i % 7 === 0 ? 2 : i % 3 === 0 ? 1 : 0],
    closing: iso(addDays(Math.floor(rnd() * 60) - 12)),
    drafted: iso(addDays(-Math.floor(rnd() * 20))),
    value: Math.round(rnd() * 480 + 20) * 1000,
  }));
}

export const closingBucket = (s) => { const n = diff(s); return n < 0 ? 'Closed' : n <= 7 ? 'Next 7 days' : n <= 30 ? '8–30 days' : 'After 30 days'; };
export const draftedBucket = (s) => { const n = -diff(s); return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : n <= 7 ? 'Last 7 days' : 'Older'; };

export function demoConfig() {
  return {
    title: 'Service requests',
    items: 'requests',
    data: demoRows(),
    pageSize: 10,
    search: ['id', 'title', 'service', 'emirate'],
    facets: [
      { key: 'service', label: 'Service' },
      { key: 'emirate', label: 'Emirate' },
      { key: 'closing', label: 'Closing date', dateRange: true, buckets: ['Closed', 'Next 7 days', '8–30 days', 'After 30 days'], bucket: closingBucket },
      { key: 'drafted', label: 'Drafted', dateRange: true, buckets: ['Today', 'Yesterday', 'Last 7 days', 'Older'], bucket: draftedBucket },
    ],
    tabs: { key: 'status', label: 'Status', items: [
      { value: 'review', label: 'To review', icon: 'inbox' }, { value: 'created', label: 'Created', icon: 'circle-check' }, { value: 'dismissed', label: 'Dismissed', icon: 'circle-x' }] },
    columns: [
      { key: 'id', label: 'Request', sortable: true, render: (r, e) => `<b>${e(r.id)}</b><br><small style="color:var(--text-muted)">${e(r.title)}</small>` },
      { key: 'service', label: 'Service', sortable: true },
      { key: 'emirate', label: 'Emirate', sortable: true },
      { key: 'closing', label: 'Closing date', sortable: true, render: (r, e) => { const b = closingBucket(r.closing); const tone = b === 'Closed' ? 'neutral' : b === 'Next 7 days' ? 'warning' : 'success';
        return `<span class="vwo-badge vwo-badge--${tone}">${e(new Date(r.closing + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }))}</span>`; } },
      { key: 'value', label: 'Value', sortable: true, align: 'end', render: (r) => `⃃ ${r.value.toLocaleString('en-GB')}` },
    ],
    actions: '<button type="button" class="vwo-btn vwo-btn--sm"><i data-lucide="plus" style="width:16px;height:16px" aria-hidden="true"></i> New request</button>',
  };
}

export function mountFilterDemo(el) { return createFilterList(el, demoConfig()); }
