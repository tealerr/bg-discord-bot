import type { CategoryConfig } from '../../types.js';

export const generalCategory: CategoryConfig = {
  name: '🌐 GENERAL',
  previousNames: ['GENERAL'],
  access: ['everyone', 'Management'],
  channels: [
    '📢-announcements',
    '💬-general-chat',
    '📅-all-team-meetings',
    '📜-rules',
    '👋-introductions',
    '☕-off-topic',
  ],
  voiceChannels: ['🔊-all-team-voice'],
};
