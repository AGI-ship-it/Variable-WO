// Filters: pattern examples. Yours to edit: never overwritten.
import { mountFilterDemo } from '../filters/demo.js';

export default {
  title: 'Stories/Patterns/Search and filters',
  tags: ['!dev', '!autodocs'],
  parameters: { layout: 'padded' },
};

const mount = (setup) => { const el = document.createElement('div'); const api = mountFilterDemo(el); setup?.(api.filters); return el; };
export const ServiceRequests = { name: 'Service requests', render: () => mount() };
export const WithFilters = { name: 'With filters applied', render: () => mount((f) => { f.toggle('service', 'Cleaning & Hygiene'); f.toggle('service', 'IT Support'); f.toggle('closing', 'Next 7 days'); f.setOp('emirate', 'not'); f.toggle('emirate', 'Sharjah'); }) };
export const NoResults = { name: 'No results', render: () => mount((f) => { f.toggle('closing', 'Closed'); f.toggle('drafted', 'Today'); f.toggle('service', 'Pest Control'); f.toggle('emirate', 'Fujairah'); }) };
