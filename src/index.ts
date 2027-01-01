import 'dotenv/config';
import { Client, GatewayIntentBits } from 'discord.js';
import { onReady } from './events/ready.js';
import { onInteractionCreate } from './events/interactionCreate.js';

const token = process.env.DISCORD_TOKEN;
if (!token) throw new Error('DISCORD_TOKEN is missing. Add it to your .env file.');

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
client.once('ready', async (readyClient) => {
  try {
    await onReady(readyClient);
  } catch (error) {
    console.error('Bot startup failed:', error);
    process.exitCode = 1;
    client.destroy();
  }
});
client.on('interactionCreate', (interaction) => onInteractionCreate(client, interaction));
client.on('error', (error) => console.error('Discord client error:', error));

await client.login(token);
