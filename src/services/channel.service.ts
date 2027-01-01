import {
  ChannelType,
  PermissionFlagsBits,
  type Guild,
  type GuildBasedChannel,
  type OverwriteData,
  type Role,
} from 'discord.js';
import type { CategoryConfig, WorkspaceChannelConfig } from '../types.js';

export async function createChannel(
  guild: Guild,
  name: string,
  type: ChannelType.GuildText | ChannelType.GuildVoice,
) {
  const normalizedName = name.trim();
  const existing = guild.channels.cache.find(
    (channel) => channel.name.toLowerCase() === normalizedName.toLowerCase(),
  );
  if (existing) throw new Error(`Channel **${existing.name}** already exists.`);
  return guild.channels.create({ name: normalizedName, type, reason: 'Created by /channels' });
}

export async function deleteChannel(guild: Guild, name: string): Promise<GuildBasedChannel> {
  const channel = guild.channels.cache.find(
    (item) => item.name.toLowerCase() === name.trim().toLowerCase(),
  );
  if (!channel) throw new Error(`Channel **${name}** was not found.`);
  await channel.delete('Deleted by /channels');
  return channel;
}

export async function createWorkspaceChannels(
  guild: Guild,
  categories: CategoryConfig[],
  roles: Map<string, Role>,
): Promise<void> {
  const botMember = guild.members.me ?? (await guild.members.fetchMe());

  for (const config of categories) {
    const permissionOverwrites: OverwriteData[] = [
      {
        id: guild.id,
        deny: [PermissionFlagsBits.ViewChannel],
      },
      {
        id: botMember.id,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory,
          PermissionFlagsBits.Connect,
          PermissionFlagsBits.Speak,
        ],
      },
    ];

    if (config.access.includes('everyone')) {
      permissionOverwrites[0].allow = [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.Connect,
        PermissionFlagsBits.Speak,
      ];
    }

    for (const roleName of config.access) {
      if (roleName === 'everyone') continue;

      const role = roles.get(roleName);
      if (!role) throw new Error(`Role not found: ${roleName}`);

      permissionOverwrites.push({
        id: role.id,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory,
          PermissionFlagsBits.Connect,
          PermissionFlagsBits.Speak,
        ],
      });
    }

    const categoryNames = [config.name, ...(config.previousNames ?? [])];
    const existingCategory = guild.channels.cache.find(
      (channel) =>
        channel.type === ChannelType.GuildCategory && categoryNames.includes(channel.name),
    );
    let category;

    if (existingCategory?.type === ChannelType.GuildCategory) {
      category = existingCategory;
      if (category.name !== config.name) {
        await category.setName(config.name, 'Updated by the workspace setup command');
      }
      await category.permissionOverwrites.set(
        permissionOverwrites,
        'Updated by the workspace setup command',
      );
    } else {
      category = await guild.channels.create({
        name: config.name,
        type: ChannelType.GuildCategory,
        permissionOverwrites,
        reason: 'Created by the workspace setup command',
      });
      console.log(`Created category: ${config.name}`);
    }

    const channelDefinitions: {
      config: WorkspaceChannelConfig;
      type: ChannelType.GuildText | ChannelType.GuildVoice;
    }[] = [
      ...config.channels.map((channel) => ({
        config: typeof channel === 'string' ? { name: channel } : channel,
        type: ChannelType.GuildText as const,
      })),
      ...config.voiceChannels.map((channel) => ({
        config: typeof channel === 'string' ? { name: channel } : channel,
        type: ChannelType.GuildVoice as const,
      })),
    ];

    for (const { config: channelConfig, type } of channelDefinitions) {
      const validNames = [channelConfig.name, ...(channelConfig.previousNames ?? [])];
      let channel = guild.channels.cache.find(
        (item) =>
          item.type === type &&
          validNames.includes(item.name) &&
          item.parentId === category.id,
      );

      if (!channel) {
        if (type === ChannelType.GuildText) {
          channel = await guild.channels.create({
            name: channelConfig.name,
            type,
            parent: category.id,
            ...(channelConfig.topic === undefined ? {} : { topic: channelConfig.topic }),
            ...(channelConfig.nsfw === undefined ? {} : { nsfw: channelConfig.nsfw }),
            reason: 'Created by the workspace setup command',
          });
        } else {
          channel = await guild.channels.create({
            name: channelConfig.name,
            type,
            parent: category.id,
            ...(channelConfig.bitrate === undefined ? {} : { bitrate: channelConfig.bitrate }),
            ...(channelConfig.userLimit === undefined
              ? {}
              : { userLimit: channelConfig.userLimit }),
            reason: 'Created by the workspace setup command',
          });
        }
        console.log(`Created channel: ${channelConfig.name}`);
      } else if (channel.type === ChannelType.GuildText) {
        await channel.edit({
          name: channelConfig.name,
          ...(channelConfig.topic === undefined ? {} : { topic: channelConfig.topic }),
          ...(channelConfig.nsfw === undefined ? {} : { nsfw: channelConfig.nsfw }),
          reason: 'Updated by the workspace setup command',
        });
      } else if (channel.type === ChannelType.GuildVoice) {
        await channel.edit({
          name: channelConfig.name,
          ...(channelConfig.bitrate === undefined ? {} : { bitrate: channelConfig.bitrate }),
          ...(channelConfig.userLimit === undefined
            ? {}
            : { userLimit: channelConfig.userLimit }),
          reason: 'Updated by the workspace setup command',
        });
      }

      if (channel.type === ChannelType.GuildText || channel.type === ChannelType.GuildVoice) {
        await channel.lockPermissions();
      }
    }
  }
}
