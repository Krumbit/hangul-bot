import { Collection, type Client } from "discord.js";
import fs from "node:fs";
import path from "node:path";
import {
  isCommand,
  isEvent,
  type Command,
  type GeneratedQNA,
  type UserSettings,
} from "./types";
import pronunciation from "@/config/pronunciation.json";
import names from "@/config/names.json";

export async function getCommands() {
  const commands: Command[] = [];

  const foldersPath = path.join(__dirname, "..", "commands");
  const commandFolders = fs.readdirSync(foldersPath);
  for (const folder of commandFolders) {
    const commandsPath = path.join(foldersPath, folder);
    const commandFiles = fs
      .readdirSync(commandsPath)
      .filter((file) => file.endsWith(".ts"));
    for (const file of commandFiles) {
      const filePath = path.join(commandsPath, file);
      const command = (await import(filePath)).default;
      // Set a new item in the Collection with the key as the command name and the value as the exported module
      if (isCommand(command)) {
        commands.push(command);
      } else {
        console.warn(
          `[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`,
        );
      }
    }
  }

  return commands;
}

export async function registerCommands(client: Client) {
  client.commands = new Collection();

  const commands = await getCommands();
  for (const command of commands) {
    client.commands.set(command.data.name, command);
  }
}

export async function registerEvents(client: Client) {
  const eventsPath = path.join(__dirname, "..", "events");
  const eventFiles = fs
    .readdirSync(eventsPath)
    .filter((file) => file.endsWith(".ts"));
  for (const file of eventFiles) {
    const filePath = path.join(eventsPath, file);
    const event = (await import(filePath)).default;
    if (isEvent(event)) {
      if (event.once) {
        client.once(event.name, (...args) => event.execute(...args));
      } else {
        client.on(event.name, (...args) => event.execute(...args));
      }
    } else {
      console.warn(
        `[WARNING] The event at ${filePath} is missing a required "name" or "execute" property.`,
      );
    }
  }
}

export function buildJsonCollection(userSettings: UserSettings) {
  const rawJson = userSettings.mode === "pronunciation" ? pronunciation : names;
  const result = new Collection<string, string | string[]>();

  const objectKeys = Object.keys(rawJson) as (keyof typeof rawJson)[];
  for (const key of objectKeys) {
    if (!userSettings[key]) continue;
    for (const [hangul, romanized] of Object.entries(rawJson[key])) {
      result.set(hangul, romanized);
    }
  }

  return result;
}

export function generateRandomQuestion(
  jsonCollection: Collection<string, string | string[]>,
  previous: GeneratedQNA | null,
) {
  const question = jsonCollection.randomKey();
  if (!question) {
    return null;
  }
  if (question === previous?.question) {
    return generateRandomQuestion(jsonCollection, previous);
  }

  const jsonAnswers = jsonCollection.get(question);
  if (!jsonAnswers) {
    return {
      question,
      answers: [],
    };
  }

  return {
    question,
    answers: Array.isArray(jsonAnswers) ? jsonAnswers : [jsonAnswers],
  } as GeneratedQNA;
}

export function toTitleCase(str: string): string {
  return str
    .toLowerCase()
    .replace(/(?:^|\s)\w/g, (match) => match.toUpperCase());
}
