import { Client, type Collection, GatewayIntentBits } from "discord.js";
import type { Command } from "./lib/types";
import { registerCommands, registerEvents } from "./lib/utils";
import "./lib/db";

declare module "discord.js" {
  interface Client {
    commands: Collection<string, Command>;
  }
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

await registerEvents(client);
await registerCommands(client);

client.login(process.env.BOT_TOKEN);
