import { REST, Routes, type Client } from 'discord.js';
import setupCommand from '../commands/setup.js';
import rolesCommand from '../commands/roles.js';
import channelsCommand from '../commands/channels.js';
import jiraTaskCommand from '../commands/jira-task.js';

const commands = [setupCommand, rolesCommand, channelsCommand, jiraTaskCommand];

export async function onReady(client: Client<true>): Promise<void> {
  const token = process.env.DISCORD_TOKEN;
  const applicationId = process.env.DISCORD_CLIENT_ID;
  if (!token || !applicationId) throw new Error('DISCORD_TOKEN and DISCORD_CLIENT_ID must be set.');

  const rest = new REST({ version: '10' }).setToken(token);
  const payload = commands.map((command) => command.data.toJSON());
  const guildId = process.env.DISCORD_GUILD_ID;
  if (guildId) {
    await rest.put(Routes.applicationGuildCommands(applicationId, guildId), { body: payload });
    console.log(`Registered ${payload.length} slash commands for guild ${guildId}.`);
  } else {
    await rest.put(Routes.applicationCommands(applicationId), { body: payload });
    console.log(`Registered ${payload.length} global slash commands.`);
  }
  console.log(`Logged in as ${client.user.tag}.`);
}
