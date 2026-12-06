# UFL Bank

A Discord server economy and banking bot built with **JavaScript**, **Node.js**, **discord.js v14**, and **MongoDB**. UFL Bank provides a multi-currency economy, player-to-player payments, a configurable shop, club treasuries, transaction records, and giveaways with automatic winner selection.

## Features

### Economy and balances
- Individual user accounts are created automatically when a user first accesses the wallet.
- Three currencies are tracked:
  - **Cash**
  - **Community Points (CP)**
  - **Training Tokens (TT)**
- Check your own balance or view another member's balance.
- Send Cash or Training Tokens to other members.
- Redeem Community Points for Cash at the configured conversion rate.
- View the richest users leaderboard.

### Shop
- Browse available shop items.
- Purchase items with Cash or Community Points.
- Select an item using command autocomplete and specify a quantity.
- Administrators can add, edit, remove, list, and enable/disable shop items.
- Shop purchases are recorded in the transaction history.

### Clubs
- Create and manage your own club in a server.
- View club information and treasury balance.
- Deposit Cash into and withdraw Cash from the club treasury.
- Add or remove club managers.
- Review recent club treasury transactions.
- Each user can own one club per server.

### Administration
- Administrators can add, remove, or set a member's Cash, Community Points, and Training Tokens.
- Server administrators can view and configure economy, shop, and purchase availability.
- Admin commands are restricted using Discord Administrator permissions.

### Giveaways
- Start a giveaway with a prize, number of winners, and duration.
- Members enter using the giveaway button.
- The bot checks active giveaways and ends them automatically.
- Winners are selected from the participants and announced in the giveaway channel.
- Automatic prize distribution is implemented for prizes written as `N Training Token` or `N Training Tokens`. Other prize types are announced but are not automatically granted.

### Other
- `/ping` responds with `Pong!`.
- MongoDB stores user wallets, transactions, shop items, club data, server settings, and giveaway data.

## Commands

Commands are registered as Discord slash commands.

### Member commands

| Command | Description |
|---|---|
| `/balance` | View your balance. |
| `/balance user:<member>` | View another member's balance. |
| `/pay user:<member> currency:<cash\|trainingTokens> amount:<amount>` | Send Cash or Training Tokens to another member. |
| `/redeemcp amount:<amount>` | Convert Community Points into Cash. |
| `/leaderboard` | View the top 10 richest users by Cash. |
| `/shop` | View the shop and its available items. |
| `/buy item:<item> quantity:<number>` | Purchase an item from the shop. |
| `/transactions` | View your recent transaction history. |
| `/transactions user:<member>` | View another member's recent transaction history. |
| `/club create name:<name>` | Create your club. |
| `/club info` | View your club information. |
| `/club deposit amount:<amount>` | Deposit Cash into your club treasury. |
| `/club withdraw amount:<amount>` | Withdraw Cash from your club treasury. |
| `/club manager action:<add\|remove> user:<member>` | Add or remove a manager for your club. |
| `/clubhistory` | View recent club treasury transactions. |
| `/ping` | Check whether the bot responds. |

### Administrator commands

These commands require the Discord **Administrator** permission.

| Command | Subcommand / usage | Description |
|---|---|---|
| `/manage add user currency amount` | Add currency to a member. |
| `/manage remove user currency amount` | Remove currency from a member. |
| `/manage set user currency amount` | Set a member's currency balance. |
| `/settings view` | View the server's economy settings. |
| `/settings economy enabled` | Enable or disable the economy. |
| `/settings shop enabled` | Enable or disable the shop. |
| `/settings purchases enabled` | Enable or disable shop purchases. |
| `/shopadmin list` | List shop items. |
| `/shopadmin add` | Add a shop item. |
| `/shopadmin edit` | Edit an existing shop item. |
| `/shopadmin remove` | Remove a shop item. |
| `/shopadmin toggle` | Enable or disable a shop item. |
| `/giveaway start prize winners duration` | Start a giveaway. |

For `/manage`, the currency choices are `cash`, `cp`, and `tt`. For `/shopadmin add` and `/shopadmin edit`, shop purchase currencies are `cash` and `communityPoints`.

## Tech stack

- **JavaScript** — application language
- **Node.js** — JavaScript runtime
- **discord.js 14** — Discord bot API library
- **MongoDB** — persistent data storage
- **Mongoose 8** — MongoDB object modelling
- **dotenv** — environment variable loading
- **Nodemon** — development auto-restart

## Project structure

```text
ufl-bank/
├── commands/
│   ├── admin/
│   │   ├── giveaway.js
│   │   ├── manage.js
│   │   ├── settings.js
│   │   └── shopadmin.js
│   ├── economy/
│   │   ├── balance.js
│   │   ├── buy.js
│   │   ├── club.js
│   │   ├── clubhistory.js
│   │   ├── leaderboard.js
│   │   ├── pay.js
│   │   ├── redeemcp.js
│   │   ├── shop.js
│   │   └── transactions.js
│   └── utility/
│       └── ping.js
├── config/
│   ├── config.js
│   └── economy.js
├── database/
│   └── connect.js
├── events/
│   ├── interactionCreate.js
│   └── ready.js
├── handlers/
│   ├── commandHandler.js
│   └── eventHandler.js
├── models/
│   ├── Giveaway.js
│   ├── ShopItem.js
│   ├── Transaction.js
│   ├── club.js
│   ├── serverSettings.js
│   └── user.js
├── services/
│   ├── clubService.js
│   ├── giveawayManager.js
│   ├── giveawayService.js
│   ├── settingsService.js
│   ├── shopService.js
│   ├── transactionService.js
│   └── walletService.js
├── utils/
│   └── formatMoney.js
├── deploy-commands.js
├── index.js
├── package.json
├── seedShop.js
└── updateShop.js
```

## Requirements

- [Node.js](https://nodejs.org/) (LTS recommended)
- A MongoDB database, either local or hosted (for example, [MongoDB Atlas](https://www.mongodb.com/atlas))
- A Discord application and bot created in the [Discord Developer Portal](https://discord.com/developers/applications)
- A Discord server where you have permission to add the bot and register commands

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/Shaikh-Mohammad-Faizan/ufl-bank.git
cd ufl-bank
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
TOKEN=your_discord_bot_token
MONGO_URI=your_mongodb_connection_string
CLIENT_ID=your_discord_application_client_id
GUILD_ID=your_discord_server_id
```

| Variable | Purpose |
|---|---|
| `TOKEN` | Discord bot token |
| `MONGO_URI` | MongoDB connection URI |
| `CLIENT_ID` | Discord application/client ID used to register slash commands |
| `GUILD_ID` | Discord server ID where the commands are registered |

**Keep your `.env` file private. Never commit your bot token or database credentials to GitHub.**

### 4. Invite the bot

Use the Discord Developer Portal to generate an OAuth2 invite URL for your application. Select the `bot` and `applications.commands` scopes and grant the permissions the bot needs to send messages, embed links, and use interactions/buttons in your server.

### 5. Register slash commands

Run this after adding or changing commands:

```bash
node deploy-commands.js
```

The deployment script registers the commands to the server specified by `GUILD_ID`.

### 6. Start the bot

Production / normal start:

```bash
npm start
```

Development mode with Nodemon:

```bash
npm run dev
```

## Configuration

Economy conversion values are defined in the `config/` directory:

- `config/economy.js` defines the Community Point value used by `/redeemcp` (`COMMUNITY_POINT_VALUE`, currently `100000` Cash per CP).
- `config/config.js` contains `TOKEN_PRICE`, `CP_TO_CASH_RATE`, and the embed colour. Check the code paths that use these values before changing them.

The server settings stored in MongoDB include switches for the economy, shop, purchases, Cash, Community Points, and Training Tokens.

## Data and transaction records

Mongoose models are used for:
- User balances and currency holdings
- Transaction records
- Shop catalogue items
- Club treasuries and managers
- Per-server economy settings
- Giveaway details and participants

The transaction model records events such as payments, shop purchases, administrator balance changes, CP/TT redemptions, giveaway prizes, and club deposits/withdrawals.

## Notes

- Slash commands are guild-registered using the configured `GUILD_ID`.
- The bot connects to MongoDB using `MONGO_URI`.
- Giveaway completion is checked periodically by the giveaway manager.
- The current automatic giveaway reward handler only grants Training Token prizes when the prize text follows the supported format described above.
- This repository does not implement a conventional user-facing deposit/withdraw system for personal Cash balances; deposit and withdrawal commands apply to club treasuries.

## Contributing

Suggestions, bug reports, and improvements are welcome. For substantial changes, consider opening an issue before submitting a pull request.

## Author

**Faizan Shaikh**

GitHub: [@Shaikh-Mohammad-Faizan](https://github.com/Shaikh-Mohammad-Faizan)

---

Made with JavaScript and Discord.js.
