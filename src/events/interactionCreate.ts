import type { Client, Interaction } from 'discord.js';
import setupCommand from '../commands/setup.js';
import rolesCommand from '../commands/roles.js';
import channelsCommand from '../commands/channels.js';

const commands = new Map([
  [setupCommand.data.name, setupCommand],
  [rolesCommand.data.name, rolesCommand],
  [channelsCommand.data.name, channelsCommand],
]);

export async function onInteractionCreate(
  _client: Client,
  interaction: Interaction,
): Promise<void> {
  if (!interaction.isChatInputCommand()) return;
  const command = commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unexpected error while running the command.';
    console.error(`Command /${interaction.commandName} failed:`, error);
    if (interaction.deferred || interaction.replied) {
      await interaction.followUp({ content: message, ephemeral: true }).catch(() => undefined);
    } else {
      await interaction.reply({ content: message, ephemeral: true }).catch(() => undefined);
    }
  }
}
