require('dotenv').config();

const fs = require('fs');
const path = require('path');

const {
    REST,
    Routes
} = require('discord.js');

const commands = [];

const commandsPath = path.join(__dirname, 'src', 'commands');

const commandFiles = fs.readdirSync(commandsPath, {
    recursive: true
});

console.log('🔄 Carregando comandos...');

for (const file of commandFiles) {

    if (!file.endsWith('.js')) continue;

    const filePath = path.join(commandsPath, file);

    const command = require(filePath);

    // ✅ verifica se possui data
    if (!command.data || !command.data.name) {

        console.log(`⚠️ Ignorado: ${file}`);

        continue;
    }

    commands.push(command.data.toJSON());

    console.log(`✅ Carregado: ${command.data.name}`);
}

const rest = new REST({
    version: '10'
}).setToken(process.env.TOKEN);

(async () => {

    try {

        console.log('🔄 Registrando comandos globais...');

        await rest.put(
            Routes.applicationCommands(process.env.CLIENT_ID),
            {
                body: commands
            }
        );

        console.log(`✅ ${commands.length} comandos registrados com sucesso!`);

    } catch (error) {

        console.error(error);
    }

})();