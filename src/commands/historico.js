// src/commands/historico.js

const {
    SlashCommandBuilder,
    EmbedBuilder
} = require('discord.js');

const db = require('../database/database');

module.exports = {

    data: new SlashCommandBuilder()

        .setName('historico')
        .setDescription('Ver histórico de sorteios'),

    async execute(interaction) {

        const guildId =
            interaction.guild.id;

        const history =
            await db.get(`history_${guildId}`) || [];

        if (history.length === 0) {

            return interaction.reply({
                content:
                    '📭 Nenhum sorteio finalizado.',
                ephemeral: true
            });
        }

        const text = history
            .slice(-10)
            .reverse()
            .map((h, i) =>

                `#${i + 1}\n` +

                `🏆 **${h.prize}**\n` +

                `👤 <@${h.userId}>\n` +

                `🎟 Ticket #${h.ticket}\n` +

                `📅 <t:${Math.floor(h.date / 1000)}:R>`
            )
            .join('\n\n');

        return interaction.reply({

            embeds: [

                new EmbedBuilder()

                    .setColor('#FFD700')

                    .setTitle('🏆 Histórico')

                    .setDescription(text)
            ]
        });
    }
};