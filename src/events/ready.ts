import type { Event } from "@/lib/types";
import { Events } from "discord.js";

export default {
  name: Events.ClientReady,
  once: true,
  execute(client) {
    console.log(`Logged in as ${client.user.username}`);
  },
} satisfies Event<Events.ClientReady>;
