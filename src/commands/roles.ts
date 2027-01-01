import { PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { createRole, deleteRole } from '../services/role.service.js';
import type { Command } from '../types.js';

const command: Command = {
  data: new SlashCommandBuilder()
    .setName('roles')
    .setDescription('Manage server roles')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addSubcommand((sub) => sub.setName('list').setDescription('List server roles'))
    .addSubcommand((sub) =>
      sub
        .setName('create')
        .setDescription('Create a role')
        .addStringOption((option) =>
          option.setName('name').setDescription('Role name').setRequired(true).setMaxLength(100),
        )
        .addStringOption((option) =>
          option
            .setName('color')
            .setDescription('Hex color, for example #5865F2')
            .setMinLength(7)
            .setMaxLength(7),
        ),
    )
    .addSubcommand((sub) =>
      sub
        .setName('delete')
        .setDescription('Delete a role by name')
        .addStringOption((option) =>
          option.setName('name').setDescription('Role name').setRequired(true).setMaxLength(100),
        ),
    ),
  async execute(interaction) {
    const guild = interaction.guild;
    if (!guild)
      return void (await interaction.reply({
        content: 'This command can only be used in a server.',
        ephemeral: true,
      }));
    const action = interaction.options.getSubcommand();
    if (action === 'list') {
      const roles = guild.roles.cache
        .filter((role) => role.id !== guild.id)
        .sort((a, b) => b.position - a.position);
      return void (await interaction.reply({
        content: roles.map((role) => `• ${role.name}`).join('\n') || 'No roles found.',
        ephemeral: true,
      }));
    }
    if (action === 'create') {
      const name = interaction.options.getString('name', true).trim();
      const rawColor = interaction.options.getString('color');
      if (rawColor && !/^#[0-9a-fA-F]{6}$/.test(rawColor)) {
        return void (await interaction.reply({
          content: 'Color must use the format `#RRGGBB`.',
          ephemeral: true,
        }));
      }
      const role = await createRole(
        guild,
        name,
        rawColor ? Number.parseInt(rawColor.slice(1), 16) : undefined,
      );
      return void (await interaction.reply({
        content: `Created role **${role.name}**.`,
        ephemeral: true,
      }));
    }
    const role = await deleteRole(guild, interaction.options.getString('name', true).trim());
    await interaction.reply({
      content: `Deleted role **${role.name}**.`,
      ephemeral: true,
    });
  },
};

export default command;
