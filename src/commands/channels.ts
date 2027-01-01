import { ChannelType, PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { createChannel, deleteChannel } from '../services/channel.service.js';
import type { Command } from '../types.js';

const command: Command = {
  data: new SlashCommandBuilder()
    .setName('channels')
    .setDescription('Manage server channels')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addSubcommand((sub) => sub.setName('list').setDescription('List server channels'))
    .addSubcommand((sub) =>
      sub
        .setName('create')
        .setDescription('Create a text or voice channel')
        .addStringOption((option) =>
          option.setName('name').setDescription('Channel name').setRequired(true).setMaxLength(100),
        )
        .addStringOption((option) =>
          option
            .setName('type')
            .setDescription('Channel type')
            .setRequired(true)
            .addChoices({ name: 'Text', value: 'text' }, { name: 'Voice', value: 'voice' }),
        ),
    )
    .addSubcommand((sub) =>
      sub
        .setName('delete')
        .setDescription('Delete a channel by name')
        .addStringOption((option) =>
          option.setName('name').setDescription('Channel name').setRequired(true).setMaxLength(100),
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
      const channels = guild.channels.cache.sort(
        (a, b) => (a.isThread() ? 0 : a.rawPosition) - (b.isThread() ? 0 : b.rawPosition),
      );
      return void (await interaction.reply({
        content: channels.map((channel) => `• ${channel.name}`).join('\n') || 'No channels found.',
        ephemeral: true,
      }));
    }
    if (action === 'create') {
      const name = interaction.options.getString('name', true).trim();
      const type =
        interaction.options.getString('type', true) === 'voice'
          ? ChannelType.GuildVoice
          : ChannelType.GuildText;
      const channel = await createChannel(guild, name, type);
      return void (await interaction.reply({
        content: `Created channel <#${channel.id}>.`,
        ephemeral: true,
      }));
    }
    const channel = await deleteChannel(guild, interaction.options.getString('name', true).trim());
    await interaction.reply({
      content: `Deleted channel **${channel.name}**.`,
      ephemeral: true,
    });
  },
};

export default command;
