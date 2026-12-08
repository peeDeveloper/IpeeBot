const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const GOLD = 0xD6AD55;
const name = process.env.BOT_NAME || 'SUPREMACY';
function base(title, description) {
  return new EmbedBuilder().setColor(GOLD).setTitle(`👑 ${name} | ${title}`).setDescription(description).setFooter({ text: 'SUPREMACY • X1 Competitive Arena' }).setTimestamp();
}
function panelEmbed(queueCount = 0) {
  return base('CENTRAL DE FILAS', 'Entre na fila para encontrar automaticamente outro jogador e disputar um X1 amistoso/competitivo.\n\n**Como funciona**\n1. Clique em **Entrar na fila**.\n2. Aguarde o pareamento automático.\n3. Combine os detalhes da sala com seu adversário.\n4. A staff valida o resultado para atualizar o ranking.\n\n*Este bot não recebe apostas, depósitos ou pagamentos.*')
    .addFields({ name: '👥 Na fila', value: `**${queueCount}** jogador(es) aguardando`, inline: true }, { name: '⚔️ Modo', value: 'X1 • Pareamento automático', inline: true });
}
function panelButtons() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('sup_join').setLabel('Entrar na fila').setEmoji('⚔️').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId('sup_leave').setLabel('Sair da fila').setEmoji('🚪').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('sup_refresh').setLabel('Atualizar').setEmoji('🔄').setStyle(ButtonStyle.Primary)
  );
}
function matchEmbed(match) {
  return base(`NOVO CONFRONTO #${match.id}`, `⚔️ **${match.players.map(x => `<@${x}>`).join('  VS  ')}**\n\nOs jogadores devem combinar a sala e as regras nos canais do servidor. Quando terminar, solicite à staff a validação do resultado.`)
    .addFields({ name: 'Status', value: match.status === 'pending' ? '🟡 Aguardando resultado' : `✅ ${match.status}`, inline: true }, { name: 'Criado', value: `<t:${Math.floor(new Date(match.createdAt).getTime()/1000)}:R>`, inline: true });
}
module.exports = { base, panelEmbed, panelButtons, matchEmbed };
