import type {
  ChatInputCommandInteraction,
  PermissionResolvable,
  SlashCommandBuilder,
  SlashCommandSubcommandsOnlyBuilder,
} from 'discord.js';

export interface Command {
  data: SlashCommandBuilder | SlashCommandSubcommandsOnlyBuilder;
  execute(interaction: ChatInputCommandInteraction): Promise<void>;
}

export interface CategoryConfig {
  name: string;
  previousNames?: string[];
  access: string[];
  channels: (string | WorkspaceChannelConfig)[];
  voiceChannels: (string | WorkspaceChannelConfig)[];
}

export interface WorkspaceRoleConfig {
  name: string;
  previousNames?: string[];
  color?: number;
  hoist?: boolean;
  mentionable?: boolean;
  permissions?: PermissionResolvable;
}

export interface WorkspaceChannelConfig {
  name: string;
  previousNames?: string[];
  topic?: string;
  nsfw?: boolean;
  bitrate?: number;
  userLimit?: number;
}
