require('dotenv').config();
const fs = require('fs');
const path = require('path');
const {
  Client,
  GatewayIntentBits,
  Events,
  EmbedBuilder,
  REST,
  Routes,
  SlashCommandBuilder,
} = require('discord.js');


const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

const wordWeights = {
  dang: 1,
  darn: 1,
  heck: 1,
  crap: 1,
  sucks: 1,
  damn: 3,
  hell: 3,
  ass: 3,
  piss: 3,
  bitch: 3,
  bastard: 3,
  shit: 5,
  fuck: 5,
  nig: 20
};

const ignoredWords = new Set([
  'hello',
  'helmet',
  'assume',
  'assumed',
  'assuming',
  'assumption',
  'assign',
  'assigned',
  'assignment',
  'asset',
  'assets',
  'assist',
  'assistant',
  'assistance',
  'associate',
  'associated',
  'assembly',
  'assemble',
  'assess',
  'assessment',
  'danger',
  'dangerous',
  'dangle',
  'dangling',
  'crape',
]);

const pattern = new RegExp(`\\b(${Object.keys(wordWeights).join('|')})([a-z]*)`, 'gi');

const LEADERBOARD_FILE = path.join(__dirname, 'leaderboard.txt');

const scores = {};

function loadLeaderboard() {
  if (!fs.existsSync(LEADERBOARD_FILE)) return;

  const lines = fs.readFileSync(LEADERBOARD_FILE, 'utf8').split('\n');
  for (const line of lines) {
    const match = line.match(/^\d+\.\s+(.+?)\s+\((\d+)\):\s+(\d+)\s+pts$/);
    if (match) {
      const [, username, userId, points] = match;
      scores[userId] = { username, points: Number(points) };
    }
  }
}

function saveLeaderboard() {
  const sorted = Object.entries(scores).sort((a, b) => b[1].points - a[1].points);

  const lines = sorted.map(([userId, data], index) => {
    return `${index + 1}. ${data.username} (${userId}): ${data.points} pts`;
  });

  fs.writeFileSync(LEADERBOARD_FILE, lines.join('\n'), 'utf8');
}

function calculatePoints(messageText) {
  let total = 0;

  for (const match of messageText.matchAll(pattern)) {
    const fullWord = match[0].toLowerCase(); 
    const baseWord = match[1].toLowerCase(); 

    if (ignoredWords.has(fullWord)) continue;

    total += wordWeights[baseWord] || 0;
  }

  return total;
}

client.once(Events.ClientReady, async (readyClient) => {
  loadLeaderboard();

  const commands = [
    new SlashCommandBuilder()
      .setName('cboard')
      .setDescription('View the server cuss leaderboard')
      .toJSON(),
  ];

  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
  await rest.put(Routes.applicationCommands(process.env.CLIENT_ID), { body: commands });

  console.log(`Logged in as ${readyClient.user.tag} and registered /cboard!`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand() || interaction.commandName !== 'cboard') return;

  const sorted = Object.entries(scores).sort((a, b) => b[1].points - a[1].points);
  if (sorted.length === 0) {
    return interaction.reply('The leaderboard is currently empty!');
  }

  const medals = ['🥇', '🥈', '🥉'];
  const description = sorted
    .slice(0, 10)
    .map(([userId, data], index) => {
      const rank = medals[index] || `**#${index + 1}**`;
      return `${rank} <@${userId}> — **${data.points.toLocaleString()} pts**`;
    })
    .join('\n');

  const embed = new EmbedBuilder()
    .setColor(0xff4757)
    .setTitle('🤬 Cuss Board 🤬')
    .setDescription(description)
    .setThumbnail(interaction.guild?.iconURL() || null)
    .setFooter({ text: `Total tracked users: ${sorted.length}` })
    .setTimestamp();

  return interaction.reply({ embeds: [embed] });
});

client.on(Events.MessageCreate, (message) => {
  if (message.author.bot) return;

  if (message.content === '!ping') {
    return message.reply('Pong!');
  }

  const earned = calculatePoints(message.content);

  if (earned > 0) {
    const userId = message.author.id;
    const username = message.author.username;
    const displayName =
      message.member?.displayName || message.author.displayName || message.author.username;

    if (!scores[userId]) {
      scores[userId] = { username, points: 0 };
    }

    scores[userId].username = username; 
    scores[userId].points += earned;

    saveLeaderboard();

    message.reply({ content: `<@${userId}> added **${earned}** points to themselves on the cussboard! Run \`/cboard\` to see the leaderboard.`, allowedMentions: { parse: [] } });
  }
});

client.login(process.env.DISCORD_TOKEN);
