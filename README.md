# hangul-bot

`hangul-bot` is a small Discord bot for practicing Hangul romanization, based off the website https://hangul.gay/

It serves slash commands that quiz users on Hangul characters, supports different study modes such as pronunciation vs. letter names, and stores each user's practice settings in a local SQLite database.

The project is built with Bun, TypeScript, and `discord.js`.

## Personal Setup

1. Create a Discord application and bot in the Discord developer portal.
2. Copy `.env.example` to `.env.local` and fill in:
   - `BOT_TOKEN`: your bot token
   - `CLIENT_ID`: your Discord application ID
   - `GUILD_ID`: your personal server ID for guild-scoped slash commands
3. Install dependencies with `bun install`.
4. Register commands in your server with `bun run deploy:guild`.
5. Start the bot with `bun run dev`.
