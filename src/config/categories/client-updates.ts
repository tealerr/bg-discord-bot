import { customers } from '../customers/customers.js';
import type { CategoryConfig } from '../../types.js';

export const clientUpdatesCategory: CategoryConfig = {
  name: '🏢 CLIENT UPDATES',
  previousNames: ['CLIENT UPDATES', 'CLIENTS'],
  access: [
    'DevSecOps',
    'Cloud & Infrastructure',
    'Digital Operation',
    'Finance & Admin',
    'Management',
    'Platform & AI',
    'Sales & Marketing',
    'Solution Architect',
  ],
  channels: customers.map((customer) => ({
    name: `📌-${customer.name.toLowerCase().replace(/\s+/g, '-')}`,
    topic: `เคสและอัปเดตเหตุการณ์ต่าง ๆ ของ ${customer.name}`,
  })),
  voiceChannels: [],
};
