import type {
  ChatInputCommandInteraction,
  ClientEvents,
  SlashCommandBuilder,
  SlashCommandOptionsOnlyBuilder,
} from "discord.js";

export interface Command {
  data: SlashCommandBuilder | SlashCommandOptionsOnlyBuilder;
  execute: (
    interaction: ChatInputCommandInteraction<"cached">,
  ) => Promise<void>;
}

export interface Event<K extends keyof ClientEvents> {
  name: K;
  once?: boolean;
  execute: (...args: ClientEvents[K]) => void;
}

export function isCommand(value: unknown): value is Command {
  return (
    value !== null &&
    typeof value === "object" &&
    "data" in value &&
    value.data !== "null" &&
    "execute" in value &&
    typeof value.execute === "function"
  );
}

export function isEvent<K extends keyof ClientEvents>(
  value: unknown,
): value is Event<K> {
  return (
    value !== null &&
    typeof value === "object" &&
    "name" in value &&
    typeof value.name === "string" &&
    "execute" in value &&
    typeof value.execute === "function"
  );
}

export type Mode = "pronunciation" | "name";

export type UserSettings = {
  id: string;
  consonants: boolean;
  vowels: boolean;
  double_consonants: boolean;
  diphthongs: boolean;
  mode: Mode;
};

export interface GeneratedQNA {
  question: string;
  answers: string[];
}
