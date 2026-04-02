import { getUserSettings, upsertUserSettings } from "@/lib/db";
import type { Command, UserSettings } from "@/lib/types";
import { buildJsonCollection, toTitleCase } from "@/lib/utils";
import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
  ContainerBuilder,
  Message,
  MessageFlags,
  SeparatorSpacingSize,
  SlashCommandBuilder,
} from "discord.js";

function getContainer(settings: UserSettings, disabled = false) {
  const jsonCollection = buildJsonCollection(settings);

  const container = new ContainerBuilder()
    .addTextDisplayComponents((textDisplay) =>
      textDisplay.setContent("## ⚙️ Settings"),
    )
    .addSeparatorComponents((separator) => separator.setDivider(false))
    .addActionRowComponents((builder) =>
      builder.addComponents(
        new ButtonBuilder()
          .setCustomId("toggle-mode")
          // .setEmoji("🎮")
          .setLabel(`Mode: ${toTitleCase(settings.mode)}`)
          .setStyle(ButtonStyle.Secondary)
          .setDisabled(disabled),
      ),
    )
    .addSeparatorComponents((separator) => separator)
    .addActionRowComponents((builder) =>
      builder.addComponents(
        new ButtonBuilder()
          .setCustomId("toggle-vowels")
          // .setEmoji("🇦")
          .setLabel(`Vowels: ${settings.vowels ? "On" : "Off"}`)
          .setStyle(settings.vowels ? ButtonStyle.Success : ButtonStyle.Danger)
          .setDisabled(disabled),
      ),
    )
    .addSeparatorComponents((separator) => separator)
    .addActionRowComponents((builder) =>
      builder.addComponents(
        new ButtonBuilder()
          .setCustomId("toggle-diphthongs")
          // .setEmoji("🆒")
          .setLabel(`Diphthongs: ${settings.diphthongs ? "On" : "Off"}`)
          .setStyle(
            settings.diphthongs ? ButtonStyle.Success : ButtonStyle.Danger,
          )
          .setDisabled(disabled),
      ),
    )
    .addSeparatorComponents((separator) => separator)
    .addActionRowComponents((builder) =>
      builder.addComponents(
        new ButtonBuilder()
          .setCustomId("toggle-double-consonants")
          // .setEmoji("🆑")
          .setLabel(
            `Double Consonants: ${settings.double_consonants ? "On" : "Off"}`,
          )
          .setStyle(
            settings.double_consonants
              ? ButtonStyle.Success
              : ButtonStyle.Danger,
          )
          .setDisabled(disabled),
      ),
    );

  if (jsonCollection.size === 0) {
    container
      .addSeparatorComponents((separator) => separator)
      .addTextDisplayComponents((textDisplay) =>
        textDisplay.setContent(
          "### ⚠️ Your settings combination is invalid. Please adjust them",
        ),
      )
      .addSeparatorComponents((separator) => separator);
  }

  return container;
}

export default {
  data: new SlashCommandBuilder()
    .setName("settings")
    .setDescription("Change your game settings"),
  async execute(interaction) {
    let settings =
      getUserSettings(interaction.user.id) ??
      upsertUserSettings(interaction.user.id);

    const message = await interaction
      .reply({
        components: [getContainer(settings)],
        flags: [MessageFlags.IsComponentsV2],
        withResponse: true,
      })
      // Fine to typecast here since we know we're in a cached guild
      // and are not ephemerally replying
      .then((res) => res.resource?.message as Message<true>);

    const collector = message.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: 15_000,
      filter: (i) => i.user.id === interaction.user.id,
    });

    collector.on("collect", async (i) => {
      i.deferUpdate();

      switch (i.customId) {
        case "toggle-mode":
          settings = upsertUserSettings(interaction.user.id, {
            mode: settings.mode === "name" ? "pronunciation" : "name",
          });
          break;
        case "toggle-vowels":
          settings = upsertUserSettings(interaction.user.id, {
            vowels: settings.vowels ? false : true,
          });
          break;
        case "toggle-diphthongs":
          settings = upsertUserSettings(interaction.user.id, {
            diphthongs: settings.diphthongs ? false : true,
          });
          break;
        case "toggle-double-consonants":
          settings = upsertUserSettings(interaction.user.id, {
            double_consonants: settings.double_consonants ? false : true,
          });
          break;
      }

      await message.edit({ components: [getContainer(settings)] });
      collector.resetTimer();
    });

    collector.on("end", async (_) => {
      await message.edit({ components: [getContainer(settings, true)] });
    });
  },
} satisfies Command;
