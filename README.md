# <img src="https://freesvg.org/img/ftpackage-games.png" width="30" height="30"/> EpicJulius

How about being notified about new free games on the Epic Games Store?
:robot: EpicJulius watches the Epic store and posts the free games to your server.

![executing](/imgs/executing.gif)

Built with **discord.js v14**.

## :fast_forward: Commands

Prefix: `$`

> `$help` - Get all the available commands
> `$speak` - The bot says something
> `$ping` - Bot latency
> `$free` - Show free games. You can use `$free now` (free this week) or `$free next` (free next week).

> Create a channel called **`julius`** in your server to receive new free games automatically.

## :floppy_disk: Requirements

- **Node.js 18+**

## :arrow_down_small: Setup

1. Clone the repository and install the dependencies:

   ```sh
   npm install
   ```

2. Create a `.env` file from the example and fill it in:

   ```sh
   cp .env.example .env
   ```

   ```env
   TOKEN=your_bot_token_here
   PORT=3333
   ```

   The token comes from the [Discord Developer Portal](https://discord.com/developers/applications).
   Keep it secret.

3. In the Developer Portal, under **Bot → Privileged Gateway Intents**, enable
   **Server Members Intent** and **Message Content Intent** (the bot needs them
   to read commands and greet new members).

4. Run the bot:

   ```sh
   npm start
   ```

## :globe_with_meridians: Adding the bot to a server

Create your application in the portal, copy its **Client ID**, and open:

```
https://discord.com/oauth2/authorize?client_id=INSERT_CLIENT_ID_HERE&scope=bot&permissions=8
```

## :information_source: Notes

- The bot exposes a small HTTP endpoint (`/`) used as a keep-alive ping. Every
  request also triggers a check for new free games — handy if you host it on a
  free platform and ping it with an uptime service.
