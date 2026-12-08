# 👑 SUPREMACY — Bot Discord de X1

Bot em Node.js + discord.js v14 para organizar filas e confrontos X1 de Free Fire em um servidor Discord. Inclui painel com botões, pareamento automático, perfis, ranking e validação de resultados pela staff.

> **Escopo:** ferramenta de competição e organização. Não implementa apostas, depósitos, pagamentos, carteiras ou premiações em dinheiro.

## Requisitos
- Node.js 20 ou superior
- Um servidor Discord onde você tenha permissão para adicionar bots
- Aplicação criada no [Discord Developer Portal](https://discord.com/developers/applications)

## 1. Criar e convidar o bot
1. Crie uma aplicação no Developer Portal e abra **Bot**.
2. Crie/reset o token e guarde-o em segurança. Nunca envie o token para ninguém.
3. Em **OAuth2 > URL Generator**, marque `bot` e `applications.commands`.
4. Nas permissões do bot, marque `View Channels`, `Send Messages`, `Embed Links`, `Read Message History` e `Use Slash Commands`.
5. Abra o link gerado e adicione o bot ao seu servidor.

## 2. Configurar
1. Extraia o ZIP.
2. Renomeie `.env.example` para `.env`.
3. Preencha `DISCORD_TOKEN`, `CLIENT_ID` e `GUILD_ID`.
4. Opcional: preencha `STAFF_ROLE_ID` com o ID do cargo da staff.
5. Instale dependências e registre comandos:

```bash
npm install
npm run deploy
npm start
```

Para obter IDs no Discord, ative **Configurações > Avançado > Modo desenvolvedor** e use **Copiar ID**.

## 3. Usar no servidor
- `/setup` — publica o painel no canal atual (requer Gerenciar servidor).
- Botão **Entrar na fila** — coloca o jogador na fila; a cada dois jogadores, cria um confronto.
- Botão **Sair da fila** — remove o jogador.
- `/fila` — consulta a fila.
- `/perfil` — estatísticas pessoais ou de outro jogador.
- `/ranking` — top 10 por vitórias.
- `/resultado partida:ID vencedor:@jogador` — staff valida e atualiza estatísticas.
- `/cancelarpartida partida:ID` — staff cancela uma partida pendente.

O ID da partida aparece na mensagem de confronto criada pelo bot.

## 4. Hospedagem
Mantenha o processo Node.js ativo em um host que aceite aplicações Node. Configure as variáveis de ambiente no painel do host (não publique o `.env`). Execute `npm install`, `npm run deploy` uma vez após alterações nos comandos e mantenha `npm start` como comando de inicialização.

**Persistência:** os dados são salvos em `data/store.json`. Em hospedagens com disco efêmero, configure volume/disco persistente ou os dados podem ser perdidos ao reiniciar/reimplantar.

## Observações
- O pareamento é global no servidor/canal em que o painel está instalado.
- Combine regras, mapa e criação de sala entre os jogadores; o bot não acessa o Free Fire.
- A validação do resultado é manual pela staff.
- Faça backup periódico de `data/store.json`.
