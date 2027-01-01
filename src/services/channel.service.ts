import {
  ChannelType,
  PermissionFlagsBits,
  type Guild,
  type GuildBasedChannel,
  type OverwriteResolvable,
  type Role,
} from 'discord.js';
import { CategoryConfig } from '../types.js';

export async function createChannel(
  guild: Guild,
  name: string,
  type: ChannelType.GuildText | ChannelType.GuildVoice,
) {
  const existing = guild.channels.cache.find(
    (channel) => channel.name.toLowerCase() === name.toLowerCase(),
  );
  if (existing) throw new Error(`Channel **${existing.name}** already exists.`);
  return guild.channels.create({ name, type, reason: 'Created by /channels' });
}

export async function deleteChannel(guild: Guild, name: string): Promise<GuildBasedChannel> {
  const channel = guild.channels.cache.find(
    (item) => item.name.toLowerCase() === name.toLowerCase(),
  );
  if (!channel) throw new Error(`Channel **${name}** was not found.`);
  await channel.delete('Deleted by /channels');
  return channel;
}

export async function createWorkspaceChannels(
  guild: Guild,
  categories: CategoryConfig[],
  roles: Map<string, Role>,
) {
  for (const config of categories) {
    // Permission: Everyone cannot see
    const permissionOverwrites: OverwriteResolvable[] = [
      {
        id: guild.id,
        deny: [PermissionFlagsBits.ViewChannel],
      },
    ];

    // Public category
    if (config.access.includes('everyone')) {
      permissionOverwrites[0].allow = [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
      ];
    }

    // Allow specific roles
    for (const roleName of config.access) {
      if (roleName === 'everyone') continue;

      const role = roles.get(roleName);

      if (!role) {
        throw new Error(`Role not found: ${roleName}`);
      }

      permissionOverwrites.push({
        id: role.id,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory,
        ],
      });
    }

    // Find or create category
    let category = guild.channels.cache.find(
      (channel) => channel.type === ChannelType.GuildCategory && channel.name === config.name,
    );

    if (!category) {
      category = await guild.channels.create({
        name: config.name,
        type: ChannelType.GuildCategory,
        permissionOverwrites,
      });

      console.log(`Created category: ${config.name}`);
    }

    // Create text and voice channels
    const channelDefinitions: {
      name: string;
      type: ChannelType.GuildText | ChannelType.GuildVoice;
    }[] = [
      ...config.channels.map((name) => ({ name, type: ChannelType.GuildText as const })),
      ...config.voiceChannels.map((name) => ({ name, type: ChannelType.GuildVoice as const })),
    ];

    for (const { name: channelName, type } of channelDefinitions) {
      let channel = guild.channels.cache.find(
        (ch) =>
          ch.type === type &&
          ch.name === channelName &&
          ch.parentId === category.id,
      );

      if (!channel) {
        channel = await guild.channels.create({
          name: channelName,
          type,
          parent: category.id,
        });

        console.log(`Created channel: ${channelName}`);
      }

      // Synchronize channel permissions with category
      if (
        channel.type === ChannelType.GuildText ||
        channel.type === ChannelType.GuildVoice
      ) {
        await channel.lockPermissions();
      }
    }
  }
}
