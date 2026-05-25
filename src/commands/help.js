
const {
    SlashCommandBuilder,
    EmbedBuilder
} = require('discord.js');

module.exports = {

    data: new SlashCommandBuilder()
        .setName('help')
        .setDescription('Mostra todos os comandos do LottoVerse'),

    async execute(interaction) {

        const embed = new EmbedBuilder()
            .setColor('#FFD700')
            .setTitle('📖 Ajuda - LottoVerse')
            .setDescription('Lista de comandos disponíveis no bot')
            .addFields(

                {
                    name: '🎟 Sorteios (Admin)',
                    value:
                        '`/sorteio criar` - Criar sorteio\n' +
                        '`/sorteio encerrar` - Encerrar sorteio\n' +
                        '`/config logs` - Definir canal de logs\n' +
                        '`/config canal-sorteios` - Definir canal de sorteios'
                },

                {
                    name: '🎫 Tickets (Admin)',
                    value:
                        '`/ticket add` - Dar tickets\n' +
                        '`/ticket remove` - Remover tickets\n' +
                        '`/ticket solicitacoes` - Ver pedidos de tickets'
                },

                {
                    name: '👤 Usuário',
                    value:
                        '`/ticket view` - Ver seus tickets\n' +
                        '`/sorteio info` - Ver info do sorteio ativo'
                },

                {
                    name: '📊 Geral',
                    value:
                        '`/help` - Lista de comandos\n' +
                        '`/ping` - Ver latência do bot'
                }
            )
            .setFooter({
                text: 'LottoVerse • Sistema de sorteios'
            });

        return interaction.reply({
            embeds: [embed],
            ephemeral: true
        });
    }
};