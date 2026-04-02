import { getUserSettings, upsertUserSettings } from "@/lib/db";
import type { Command, GeneratedQNA } from "@/lib/types";
import { buildJsonCollection, generateRandomQuestion } from "@/lib/utils";
import {
  Colors,
  ContainerBuilder,
  Message,
  MessageFlags,
  SlashCommandBuilder,
} from "discord.js";

function buildQuestionContainer(
  question: string,
  answers: string[],
  leech?: boolean,
) {
  const questionContainer = new ContainerBuilder().addTextDisplayComponents(
    (textDisplay) => textDisplay.setContent(`# ${question}`),
  );

  if (leech) {
    questionContainer
      .setAccentColor(Colors.Red)
      .addSeparatorComponents((separator) => separator)
      .addTextDisplayComponents((textDisplay) =>
        textDisplay.setContent(`-# ${answers.join(", ")}`),
      );
  }

  return questionContainer;
}

export default {
  data: new SlashCommandBuilder()
    .setName("hangul")
    .setDescription("Practice your Hangul romanization"),
  async execute(interaction) {
    const settings =
      getUserSettings(interaction.user.id) ??
      upsertUserSettings(interaction.user.id);

    const jsonCollection = buildJsonCollection(settings);
    let attempted = 0;
    let firstTry = 0;
    let leech = false;

    let prompt = generateRandomQuestion(jsonCollection, null);
    if (!prompt) {
      await interaction.reply({
        content:
          "Could not generate a question from your selected settings. Make sure they are valid.",
      });
      return;
    }

    const container = buildQuestionContainer(
      prompt.question,
      prompt.answers,
      false,
    );

    const message = await interaction
      .reply({
        components: [container],
        flags: MessageFlags.IsComponentsV2,
        withResponse: true,
      })
      // Fine to typecast here since we know we're in a cached guild
      // and are not ephemerally replying
      .then((res) => res.resource?.message as Message<true>);

    const collector = message.channel.createMessageCollector({
      filter: (message) => message.author.id === interaction.user.id,
      time: 10_000,
    });

    collector.on("collect", async (m) => {
      const correct = prompt!.answers.some(
        (a) => a.toLowerCase() === m.content.toLowerCase(),
      );
      await m.delete();

      if (correct) {
        if (!leech) {
          firstTry++;
        }

        prompt = generateRandomQuestion(jsonCollection, prompt);
        leech = false;
        attempted++;
      } else {
        leech = true;
      }

      if (!prompt) {
        await interaction.followUp({
          content:
            "Could not generate a question from your selected settings. Make sure they are valid.",
        });
        return;
      }

      const ctnr = buildQuestionContainer(
        prompt.question,
        prompt.answers,
        leech,
      );

      await message.edit({ components: [ctnr] });
      collector.resetTimer();
    });

    collector.on("end", async (_) => {
      if (leech) {
        // Since we only add attempts after correct answers, at the end, if there was no
        // correct answer given, we have to add one additional attempted
        attempted++;
      }
      await interaction.followUp(
        `Ran out of time! Your score: \`${firstTry}/${attempted}\``,
      );
    });
  },
} satisfies Command;
