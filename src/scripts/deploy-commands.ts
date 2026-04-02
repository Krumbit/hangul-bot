import { getCommands } from "@/lib/utils";
import { REST, Routes } from "discord.js";

const commands = await getCommands();
const rest = new REST().setToken(process.env.BOT_TOKEN!);
const isGlobalScoped = process.env.COMMAND_SCOPE === "global";

try {
  console.log(
    `[${isGlobalScoped ? "GLOBAL" : "GUILD"}] Started refreshing ${commands.length} application (/) commands.`,
  );

  let data;
  if (isGlobalScoped) {
    data = await rest.put(Routes.applicationCommands(process.env.CLIENT_ID!), {
      body: commands.map((c) => c.data.toJSON()),
    });
  } else {
    data = await rest.put(
      Routes.applicationGuildCommands(
        process.env.CLIENT_ID!,
        process.env.GUILD_ID!,
      ),
      { body: commands.map((c) => c.data.toJSON()) },
    );
  }

  console.log(
    `[${isGlobalScoped ? "GLOBAL" : "GUILD"}] Successfully reloaded ${Array.isArray(data) ? data.length : 0} application (/) commands.`,
  );
} catch (error) {
  console.error(error);
}
