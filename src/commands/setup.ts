import { PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';

import { workspaceConfig } from '../config/workspace.js';
import { createWorkspaceRoles } from '../services/role.service.js';
import { createWorkspaceChannels } from '../services/channel.service.js';
import type { Command } from '../types.js';

const command: Command = {
  data: new SlashCommandBuilder()
    .setName('setup')
    .setDescription('Create the workspace roles, categories, and channels')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interaction) {
    const guild = interaction.guild;

    if (!guild) return;

    await interaction.deferReply({
      ephemeral: true,
    });

    try {
      await guild.roles.fetch();
      await guild.channels.fetch();

      // 1. Create Roles
      const roles = await createWorkspaceRoles(guild, workspaceConfig.roles);

      // 2. Create Categories and Channels
      await createWorkspaceChannels(guild, workspaceConfig.categories, roles);

      await interaction.editReply('Workspace setup completed successfully!');
    } catch (error) {
      console.error(error);

      await interaction.editReply('Workspace setup failed. Please check bot permissions.');
    }
  },
};

export default command;
