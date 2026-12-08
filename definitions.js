const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const commands = [
  new SlashCommandBuilder().setName('setup').setDescription('Cria o painel oficial de filas SUPREMACY').setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName('fila').setDescription('Mostra o estado atual da fila'),
  new SlashCommandBuilder().setName('perfil').setDescription('Mostra estatísticas de um jogador').addUserOption(o => o.setName('jogador').setDescription('Jogador para consultar')),
  new SlashCommandBuilder().setName('ranking').setDescription('Mostra o ranking de vitórias'),
  new SlashCommandBuilder().setName('resultado').setDescription('Staff: valida o vencedor de uma partida')
    .addStringOption(o => o.setName('partida').setDescription('ID da partida').setRequired(true))
    .addUserOption(o => o.setName('vencedor').setDescription('Jogador vencedor').setRequired(true)),
  new SlashCommandBuilder().setName('cancelarpartida').setDescription('Staff: cancela uma partida pendente')
    .addStringOption(o => o.setName('partida').setDescription('ID da partida').setRequired(true))
].map(c => c.toJSON());
module.exports = commands;
