import type { Command } from "@/lib/types";
import { SlashCommandBuilder } from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Simple ping command"),
  async execute(interaction) {
    await interaction.reply("Pong!");
  },
} satisfies Command;
