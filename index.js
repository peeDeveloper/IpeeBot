require('dotenv').config();
const { Client, GatewayIntentBits, Events, PermissionFlagsBits } = require('discord.js');
const store = require('./lib/store');
const { base, panelEmbed, panelButtons, matchEmbed } = require('./lib/ui');

if (!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN não definido. Copie .env.example para .env e configure o token.');
const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const isStaff = interaction => interaction.memberPermissions?.has(PermissionFlagsBits.Administrator) ||
  (process.env.STAFF_ROLE_ID && interaction.member?.roles?.cache?.has(process.env.STAFF_ROLE_ID));
const makeId = () => Math.random().toString(36).slice(2, 7).toUpperCase();

async function updatePanel(guild) {
  const db = store.get();
  if (!db.config.channelId || !db.config.panelMessageId) return;
  const channel = await guild.channels.fetch(db.config.channelId).catch(() => null);
  if (!channel?.isTextBased()) return;
  const msg = await channel.messages.fetch(db.config.panelMessageId).catch(() => null);
  if (msg) await msg.edit({ embeds: [panelEmbed(db.queue.length)], components: [panelButtons()] }).catch(console.error);
}
async function joinQueue(interaction) {
  const db = store.get(), id = interaction.user.id;
  if (db.queue.includes(id)) return interaction.reply({ content: 'Você já está aguardando na fila.', ephemeral: true });
  if (Object.values(db.matches).some(m => m.status === 'pending' && m.players.includes(id))) return interaction.reply({ content: 'Você já tem uma partida pendente.', ephemeral: true });
  db.queue.push(id); store.player(id);
  let created = null;
  if (db.queue.length >= 2) {
    const players = db.queue.splice(0, 2);
    const matchId = makeId();
    created = db.matches[matchId] = { id: matchId, players, status: 'pending', winnerId: null, createdAt: new Date().toISOString() };
  }
  await store.persist();
  await interaction.reply({ content: created ? `⚔️ Pareamento encontrado! Partida **#${created.id}** criada: ${created.players.map(x => `<@${x}>`).join(' vs ')}.` : '✅ Você entrou na fila SUPREMACY. Aguarde seu adversário.', ephemeral: true });
  if (created) await interaction.channel.send({ content: created.players.map(x => `<@${x}>`).join(' '), embeds: [matchEmbed(created)] });
  await updatePanel(interaction.guild);
}

client.once(Events.ClientReady, c => console.log(`👑 ${c.user.tag} está online.`));
client.on(Events.InteractionCreate, async interaction => {
  try {
    if (interaction.isButton()) {
      if (interaction.customId === 'sup_join') return joinQueue(interaction);
      if (interaction.customId === 'sup_leave') {
        const db = store.get(), before = db.queue.length;
        db.queue = db.queue.filter(id => id !== interaction.user.id);
        await store.persist();
        await interaction.reply({ content: before === db.queue.length ? 'Você não está na fila.' : 'Você saiu da fila.', ephemeral: true });
        return updatePanel(interaction.guild);
      }
      if (interaction.customId === 'sup_refresh') {
        await interaction.update({ embeds: [panelEmbed(store.get().queue.length)], components: [panelButtons()] });
        return;
      }
    }
    if (!interaction.isChatInputCommand()) return;
    const db = store.get();
    if (interaction.commandName === 'setup') {
      const message = await interaction.channel.send({ embeds: [panelEmbed(db.queue.length)], components: [panelButtons()] });
      db.config.channelId = interaction.channelId; db.config.panelMessageId = message.id; await store.persist();
      return interaction.reply({ content: '✅ Painel SUPREMACY criado e salvo neste canal.', ephemeral: true });
    }
    if (interaction.commandName === 'fila') {
      return interaction.reply({ embeds: [base('FILA ATUAL', db.queue.length ? db.queue.map((id, i) => `**${i+1}.** <@${id}>`).join('\n') : 'A fila está vazia.')], ephemeral: true });
    }
    if (interaction.commandName === 'perfil') {
      const user = interaction.options.getUser('jogador') || interaction.user;
      const p = store.player(user.id); await store.persist();
      return interaction.reply({ embeds: [base(`PERFIL DE ${user.username}`, `🏆 Vitórias: **${p.wins}**\n❌ Derrotas: **${p.losses}**\n⚔️ Partidas: **${p.played}**\n📈 Aproveitamento: **${p.played ? Math.round(p.wins/p.played*100) : 0}%**`).setThumbnail(user.displayAvatarURL())] });
    }
    if (interaction.commandName === 'ranking') {
      const top = Object.entries(db.players).sort((a,b) => b[1].wins-a[1].wins || b[1].played-a[1].played).slice(0,10);
      const text = top.length ? top.map(([id,p],i) => `**${i+1}.** <@${id}> — 🏆 ${p.wins} vitórias`).join('\n') : 'Ainda não há resultados validados.';
      return interaction.reply({ embeds: [base('RANKING TOP 10', text)] });
    }
    if (interaction.commandName === 'resultado') {
      if (!isStaff(interaction)) return interaction.reply({ content: '⛔ Apenas staff pode validar resultados.', ephemeral: true });
      const id = interaction.options.getString('partida').toUpperCase(), winner = interaction.options.getUser('vencedor'), match = db.matches[id];
      if (!match || match.status !== 'pending') return interaction.reply({ content: 'Partida não encontrada ou já finalizada.', ephemeral: true });
      if (!match.players.includes(winner.id)) return interaction.reply({ content: 'O vencedor precisa ser um dos jogadores da partida.', ephemeral: true });
      const loser = match.players.find(x => x !== winner.id);
      store.player(winner.id).wins++; store.player(winner.id).played++;
      store.player(loser).losses++; store.player(loser).played++;
      match.status = 'completed'; match.winnerId = winner.id; match.completedAt = new Date().toISOString();
      await store.persist();
      return interaction.reply({ embeds: [base('RESULTADO VALIDADO', `🏆 Vencedor: <@${winner.id}>\nPartida **#${id}** registrada no ranking.`)] });
    }
    if (interaction.commandName === 'cancelarpartida') {
      if (!isStaff(interaction)) return interaction.reply({ content: '⛔ Apenas staff pode cancelar partidas.', ephemeral: true });
      const id = interaction.options.getString('partida').toUpperCase(), match = db.matches[id];
      if (!match || match.status !== 'pending') return interaction.reply({ content: 'Partida não encontrada ou já finalizada.', ephemeral: true });
      match.status = 'cancelled'; await store.persist();
      return interaction.reply({ content: `Partida **#${id}** cancelada.` });
    }
  } catch (error) {
    console.error(error);
    const payload = { content: 'Ocorreu um erro ao executar esta ação. Confira os logs do bot.', ephemeral: true };
    if (interaction.replied || interaction.deferred) await interaction.followUp(payload).catch(() => {});
    else await interaction.reply(payload).catch(() => {});
  }
});

(async () => { await store.load(); await client.login(process.env.DISCORD_TOKEN); })();
