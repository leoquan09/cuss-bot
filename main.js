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
  dang: 1, darn: 1, heck: 1, crap: 1, sucks: 1, hell: 3,

  damn: 1, damnit: 1, goddamnit: 1, godamnit: 1, damned: 1, dmn: 1, goddamn: 1, dayum: 1, zamn: 1,
  lmao: 1, lmfao: 1, lmao: 1, imao: 1, 'lm@o': 1,
  wtf: 1, tf: 1, dafuq: 1, wdf: 1, watafak: 1, dafuck: 1, watafakie: 1, wadafuk: 1, wtaf: 1,
  fw: 1, bs: 1, idgaf: 1, pmo: 1, dyk: 1, omfg: 1, fml: 1, ffs: 1,
  sygau: 1, syfm: 1, gtfo: 1, fym: 1, syau: 1, bffr: 1, bsffr: 1, bsffrrn: 1,
  idfk: 1, asf: 1, tfym: 1, gaf: 1, gfy: 1, idfc: 1, gfys: 1, dgaf: 1, wtbf: 1,
  piss: 1, pisses: 1, pissed: 1, pissing: 1, pisskink: 1,
  shart: 1, shiz: 1, effing: 1, bugger: 1, buggar: 1,
  '🖕': 1, ':middle_finger:': 1,
  maldita: 1, maldito: 1, takte: 1, bosta: 1,

  ass: 3, '@$$': 3, fatass: 3, asshole: 3, azz: 3, jackass: 3, deadass: 3,
  dumbass: 3, assface: 3, asshat: 3, assbag: 3, assholes: 3, shitass: 3,
  asses: 3, bitchass: 3, jerkass: 3, badass: 3, dumbasses: 3,
  bitch: 3, bxtch: 3, bitches: 3, bihh: 3, bxxxh: 3, bitching: 3, bitchhead: 3,
  dick: 3, dickriding: 3, dickride: 3, dickhead: 3, dickrider: 3, dicking: 3,
  dickwad: 3, dih: 3, dicks: 3, dickweed: 3,
  cock: 3, cocksucker: 3, cocks: 3, cockface: 3, cockwaffle: 3, 'cøčk': 3,
  cockwomble: 3, cocker: 3,
  pussy: 3, puh: 3,
  whore: 3, wh0re: 3, 'whºrę': 3, whœre: 3, 'whørė': 3, whores: 3,
  slut: 3, slvt: 3, sluts: 3, slet: 3,
  bastard: 3, bastardo: 3, bastarda: 3, bâtard: 3,
  wanker: 3, twat: 3, bollocks: 3, bollocking: 3,
  coño: 3, mierda: 3, puñeta: 3, pendejo: 3, cabrona: 3, cabrón: 3, culo: 3,
  cabron: 3, cabronazo: 3, guarra: 3, guarro: 3, putilla: 3, zampabollos: 3, zorra: 3,
  pétasse: 3, salope: 3, putain: 3, enfoiré: 3, connard: 3, pute: 3, merde: 3,
  pouffiasse: 3, trouduc: 3, niqué: 3, enculer: 3, encule: 3, enculé: 3, chatte: 3,
  tabarnak: 3, calisse: 3, caliss: 3, câlisse: 3, crisse: 3, ciboire: 3, cawlisse: 3, simonaque: 3,
  cazzo: 3, puttana: 3, minchia: 3, coglione: 3, vaffanculo: 3,
  jävla: 3, javla: 3,
  manyak: 3, khawal: 3,
  kurwa: 3, chuj: 3, japierdole: 3, jebać: 3, pierdolić: 3, pierdole: 3, pizda: 3,
  hurensohn: 3, wichser: 3, arsch: 3, scheiße: 3, miststuck: 3,
  putangina: 3, tarantado: 3, kupal: 3, walanghiya: 3,
  caralho: 3, porra: 3, merda: 3, cacete: 3, caceta: 3, foda: 3, fode: 3,
  fodasse: 3, fodendo: 3, fodido: 3, buceta: 3, arrombado: 3, arrombada: 3, cagado: 3, xoxota: 3,
  knnccb: 3, kaninabei: 3, knn: 3, cheebai: 3,
  eikel: 3, godverdomme: 3, klootzak: 3, kanker: 3, kut: 3,
  '5ara': 3, sha5et: 3, sha5a: 3, sha5: 3, shakheit: 3, sharmouta: 3, tabban: 3,
  tiiz: 3, '7mar': 3, khanzeer: 3, khanzir: 3, '6anzeer': 3, '6anzir': 3, '9inan': 3, '9nan': 3,

  // --- 5 Points: Heavy Profanity & Variants ---
  fuck: 5, fuuck: 5, fxck: 5, fck: 5, fack: 5, fk: 5, fucking: 5, frucking: 5,
  motherfucker: 5, fockin: 5, fucker: 5, fuckers: 5, fuckin: 5, fxckin: 5,
  fuxk: 5, fuxkin: 5, fucked: 5, fuckity: 5, fucky: 5, mf: 5, fucc: 5, fucl: 5,
  brotherfucker: 5, fvck: 5, fuqq: 5, fook: 5, fak: 5, fuk: 5, fucke: 5,
  fucks: 5, fuckery: 5, fuckometer: 5, fucken: 5, phucking: 5, phuck: 5,
  fuckage: 5, fuckening: 5, fuckened: 5, fuvk: 5, fuckass: 5, fkin: 5, fking: 5,
  kcuf: 5, fuggin: 5, feck: 5, fuhh: 5, fxxk: 5, fmsggl: 5, fuh: 5, fawk: 5,
  fah: 5, fahk: 5, fuckface: 5, fuckles: 5, sofaking: 5, fucknut: 5,
  chucklefucks: 5, mindfuck: 5, motherfucking: 5, fuckie: 5, fuckies: 5,
  motherfuckie: 5, motherfuckies: 5, fuckboy: 5, brainfuck: 5, motherfuckers: 5,
  facking: 5, fackies: 5, fooking: 5, fuckwad: 5, fuckload: 5, fuckwit: 5,
  dumbfuck: 5, buttfuck: 5,

  shit: 5, shxt: 5, shite: 5, shittin: 5, bullshit: 5, shitty: 5, siht: 5,
  'sh!t': 5, shyt: 5, fyneshyt: 5, horseshit: 5, typeshit: 5, batshit: 5,
  ratshit: 5, poopshit: 5, jackshit: 5, apeshit: 5, fineshit: 5,
  chickenshit: 5, clownshit: 5, cowshit: 5, dogshit: 5, dumbshit: 5,
  eagleshit: 5, goatshit: 5, lambshit: 5, lizardshit: 5, monkeyshit: 5,
  mooseshit: 5, orangutanshit: 5, owlshit: 5, pigeonshit: 5, pigshit: 5,
  possumshit: 5, rabbitshit: 5, squirrelshit: 5, toadshit: 5, turkeyshit: 5,
  wolfshit: 5, antshit: 5, baboonshit: 5, bearshit: 5, beetleshit: 5,
  birdshit: 5, catshit: 5, chimpshit: 5, crabshit: 5, deershit: 5,
  donkeyshit: 5, duckshit: 5, ferretshit: 5, fishshit: 5, foxshit: 5,
  frogshit: 5, gerbilshit: 5, gooseshit: 5, hamstershit: 5, kangarooshit: 5,
  miceshit: 5, panthershit: 5, parrotshit: 5, peacockshit: 5, penguinshit: 5,
  raccoonshit: 5, roachshit: 5, scorpionshit: 5, sheepshit: 5, skunkshit: 5,
  snailshit: 5, snakeshit: 5, spidershit: 5, turtleshit: 5, vultureshit: 5,
  wombatshit: 5, shitfuckery: 5, shat: 5, shii: 5, 's#it': 5, shitter: 5,
  giggleshitter: 5, shits: 5, shitless: 5, dipshit: 5, shitting: 5,
  thingshit: 5, fuckshit: 5, shithead: 5, shittings: 5, shitballs: 5,
  shitcunt: 5, shitstorm: 5, shitbrain: 5, shithole: 5, shitload: 5,
  shitbag: 5, giggleshitters: 5, bullshitting: 5, gobshite: 5,

  cunt: 5,
  madarchod: 5, behenchod: 5, bhenchod: 5, phuddi: 5, phudi: 5, gashti: 5,
};

const ignoredWords = new Set([
  'hello', 'helmet', 'assume', 'assumed', 'assuming', 'assumption',
  'assign', 'assigned', 'assignment', 'asset', 'assets', 'assist',
  'assistant', 'assistance', 'associate', 'associated', 'assembly',
  'assemble', 'assess', 'assessment', 'danger', 'dangerous', 'dangle',
  'dangling', 'crape', 'puh-lease', 'cocktail', 'peacock', 'cockpit',
  'hancock', 'shuttlecock', 'woodcock', 'gamecock', 'weathercock',
  'dickens', 'benedict', 'predict', 'verdict', 'addict', 'contradict',
  'shiitake', 'mishit', 'pass', 'grass', 'class', 'glass', 'mass', 'bass',
]);

const escapedKeys = Object.keys(wordWeights)
  .sort((a, b) => b.length - a.length)
  .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

const pattern = new RegExp(`(?:^|\\s)(${escapedKeys.join('|')})(?=[\\s.,!?'"-]|$)`, 'gi');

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
    const matchedWord = match[1].toLowerCase();
    if (ignoredWords.has(matchedWord)) continue;
    total += wordWeights[matchedWord] || 0;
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

    if (!scores[userId]) {
      scores[userId] = { username, points: 0 };
    }
    scores[userId].username = username;
    scores[userId].points += earned;
    saveLeaderboard();

    message.reply({
      content: `<@${userId}> added **${earned}** points to themselves on the cussboard! Run \`/cboard\` to see the leaderboard.`,
      allowedMentions: { parse: [] },
    });
  }
});

client.login(process.env.DISCORD_TOKEN);
