require('dotenv').config();
const { REST, Routes } = require('discord.js');
const commands = require('./commands/definitions');
const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;
if (!DISCORD_TOKEN || !CLIENT_ID || !GUILD_ID) throw new Error('Preencha DISCORD_TOKEN, CLIENT_ID e GUILD_ID no arquivo .env');
const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN);
rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), { body: commands })
  .then(() => console.log('✅ Comandos SUPREMACY registrados no servidor.'))
  .catch(console.error);
