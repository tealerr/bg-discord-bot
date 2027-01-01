import type { CustomerConfig } from './customer.types.js';

export const customers = [
  { slug: 'acme-health', name: 'Acme Health', isActive: true },
  { slug: 'northstar-retail', name: 'Northstar Retail', isActive: true },
  { slug: 'sakura-logistics', name: 'Sakura Logistics', isActive: true },
  { slug: 'bluebird-finance', name: 'Bluebird Finance', isActive: true },
  { slug: 'ntl', name: 'เงินติดล้อ', isActive: true },
] as const satisfies readonly CustomerConfig[];
