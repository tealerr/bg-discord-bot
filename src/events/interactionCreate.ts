import type { Client, Interaction } from 'discord.js';
import setupCommand from '../commands/setup.js';
import rolesCommand from '../commands/roles.js';
import channelsCommand from '../commands/channels.js';
import jiraTaskCommand, { handleJiraTaskInteraction } from '../commands/jira-task.js';

const commands = new Map([
  [setupCommand.data.name, setupCommand],
  [rolesCommand.data.name, rolesCommand],
  [channelsCommand.data.name, channelsCommand],
  [jiraTaskCommand.data.name, jiraTaskCommand],
]);

export async function onInteractionCreate(
  _client: Client,
  interaction: Interaction,
): Promise<void> {
  try {
    if (interaction.isChatInputCommand()) {
      const command = commands.get(interaction.commandName);
      if (command) await command.execute(interaction);
      return;
    }

    await handleJiraTaskInteraction(interaction);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unexpected error while running the command.';
    console.error('Discord interaction failed:', error);
    if (!interaction.isRepliable()) return;
    if (interaction.deferred || interaction.replied) {
      await interaction.followUp({ content: message, ephemeral: true }).catch(() => undefined);
    } else {
      await interaction.reply({ content: message, ephemeral: true }).catch(() => undefined);
    }
  }
}
