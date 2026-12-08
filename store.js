const fs = require('node:fs/promises');
const path = require('node:path');
const DATA_DIR = path.join(process.cwd(), 'data');
const FILE = path.join(DATA_DIR, 'store.json');
const initial = { queue: [], matches: {}, players: {}, config: { channelId: null, panelMessageId: null } };
let state = structuredClone(initial);
let writeChain = Promise.resolve();

async function load() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try { state = { ...structuredClone(initial), ...JSON.parse(await fs.readFile(FILE, 'utf8')) }; }
  catch (e) { if (e.code !== 'ENOENT') console.error('Falha lendo banco:', e); await persist(); }
}
function persist() {
  writeChain = writeChain.then(async () => {
    const temp = `${FILE}.tmp`;
    await fs.writeFile(temp, JSON.stringify(state, null, 2));
    await fs.rename(temp, FILE);
  });
  return writeChain;
}
function get() { return state; }
function player(id) {
  if (!state.players[id]) state.players[id] = { wins: 0, losses: 0, played: 0, createdAt: new Date().toISOString() };
  return state.players[id];
}
module.exports = { load, persist, get, player };
