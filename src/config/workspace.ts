export const workspaceConfig = {
  roles: [
    'DevSecOps',
    'Cloud & Infrastructure',
    'Digital Operation',
    'Finance & Admin',
    'Management',
    'Platform & AI',
    'Sales & Marketing',
    'Solution Architect',
  ],

  categories: [
    {
      name: 'GENERAL',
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
    },
    {
      name: 'DEVSECOPS',
      access: ['DevSecOps', 'Management'],
      channels: ['💬-team-chat', '📤-work-submissions', '🔗-links'],
      voiceChannels: ['🔊-devsecops-voice'],
    },
    {
      name: 'CLOUD & INFRASTRUCTURE',
      access: ['Cloud & Infrastructure', 'Management'],
      channels: ['💬-team-chat', '📤-work-submissions', '🔗-links'],
      voiceChannels: ['🔊-cloud-infra-voice'],
    },
    {
      name: 'DIGITAL OPERATION',
      access: ['Digital Operation', 'Management'],
      channels: ['💬-team-chat', '📤-work-submissions', '🔗-links'],
      voiceChannels: ['🔊-digital-operations-voice'],
    },
    {
      name: 'FINANCE & ADMIN',
      access: ['Finance & Admin', 'Management'],
      channels: ['💬-team-chat', '📤-work-submissions', '🔗-links'],
      voiceChannels: ['🔊-finance-admin-voice'],
    },
    {
      name: 'MANAGEMENT',
      access: ['Management'],
      channels: ['💬-team-chat', '📤-work-submissions', '🔗-links'],
      voiceChannels: ['🔊-management-voice'],
    },
    {
      name: 'PLATFORM & AI',
      access: ['Platform & AI', 'Management'],
      channels: ['💬-team-chat', '📤-work-submissions', '🔗-links'],
      voiceChannels: ['🔊-platform-ai-voice'],
    },
    {
      name: 'SALES & MARKETING',
      access: ['Sales & Marketing', 'Management'],
      channels: ['💬-team-chat', '📤-work-submissions', '🔗-links'],
      voiceChannels: ['🔊-sales-marketing-voice'],
    },
    {
      name: 'SOLUTION ARCHITECT',
      access: ['Solution Architect', 'Management'],
      channels: ['💬-team-chat', '📤-work-submissions', '🔗-links'],
      voiceChannels: ['🔊-solution-architect-voice'],
    },
  ],
};
