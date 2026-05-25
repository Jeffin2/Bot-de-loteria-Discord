// index.js

require('dotenv').config();

const express = require('express');
const app = express();

const fs = require('fs');
const path = require('path');

const {
    Client,
    Collection,
    GatewayIntentBits
} = require('discord.js');

// 🎟 TASK AUTOMÁTICA
const lotteryChecker =
    require('./src/tasks/lotteryChecker');

const client = new Client({

    intents: [
        GatewayIntentBits.Guilds
    ]
});

client.commands = new Collection();

// 📂 CARREGAR COMANDOS
const commandsPath =
    path.join(__dirname, 'src', 'commands');

const commandFiles =
    fs.readdirSync(commandsPath);

console.log('🔄 Carregando comandos...');

for (const file of commandFiles) {

    if (!file.endsWith('.js'))
        continue;

    const filePath =
        path.join(commandsPath, file);

    const command =
        require(filePath);

    if (!command.data || !command.data.name) {

        console.log(
            `⚠️ Comando inválido: ${file}`
        );

        continue;
    }

    client.commands.set(
        command.data.name,
        command
    );

    console.log(
        `✅ Carregado: ${command.data.name}`
    );
}

// 🤖 READY
client.once('ready', () => {

    console.log(
        `🤖 Bot online como ${client.user.tag}`
    );

    // 🚀 inicia verificações automáticas
    lotteryChecker(client);
});

// 🎯 INTERAÇÕES
client.on('interactionCreate', async interaction => {

    if (!interaction.isChatInputCommand())
        return;

    const command =
        client.commands.get(
            interaction.commandName
        );

    if (!command)
        return;

    try {

        await command.execute(interaction);

    } catch (err) {

        console.error(err);

        if (
            interaction.replied ||
            interaction.deferred
        ) return;

        await interaction.reply({

            content:
                '❌ Erro ao executar comando.',

            ephemeral: true
        });
    }
});

// 🔑 LOGIN
client.login(process.env.TOKEN);

// 🌐 WEB SERVER
app.get('/', (req, res) => {

    res.send('LottoVerse online!');
});

const PORT =
    process.env.PORT || 3000;

app.listen(PORT, () => {

    console.log(
        `🌐 Servidor web iniciado na porta ${PORT}`
    );
});

// 🚨 ERROS
process.on(
    'unhandledRejection',
    console.error
);

process.on(
    'uncaughtException',
    console.error
);