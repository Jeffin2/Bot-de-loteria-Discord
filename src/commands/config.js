// src/commands/config.js

const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    ChannelType,
    EmbedBuilder
} = require('discord.js');

const db = require('../database/database');

module.exports = {

    data: new SlashCommandBuilder()

        .setName('config')
        .setDescription('Configurações do servidor')

        // 📢 CANAL SORTEIOS
        .addSubcommand(sub =>
            sub
                .setName('canal-sorteios')
                .setDescription('Definir canal de sorteios')

                .addChannelOption(opt =>
                    opt
                        .setName('canal')
                        .setDescription('Canal')
                        .addChannelTypes(
                            ChannelType.GuildText
                        )
                        .setRequired(true)
                )
        )

        // 📋 LOGS
        .addSubcommand(sub =>
            sub
                .setName('logs')
                .setDescription('Definir canal de logs')

                .addChannelOption(opt =>
                    opt
                        .setName('canal')
                        .setDescription('Canal')
                        .addChannelTypes(
                            ChannelType.GuildText
                        )
                        .setRequired(true)
                )
        )

        .setDefaultMemberPermissions(
            PermissionFlagsBits.ManageGuild
        ),

    async execute(interaction) {

        const sub =
            interaction.options.getSubcommand();

        const guildId =
            interaction.guild.id;

        // 📢 SORTEIOS
        if (sub === 'canal-sorteios') {

            const channel =
                interaction.options.getChannel('canal');

            await db.set(
                `sorteios_channel_${guildId}`,
                channel.id
            );

            return interaction.reply({

                embeds: [

                    new EmbedBuilder()

                        .setColor('#00FF7F')

                        .setTitle('✅ Canal Configurado')

                        .setDescription(
                            `📢 Canal de sorteios: ${channel}`
                        )
                ]
            });
        }

        // 📋 LOGS
        if (sub === 'logs') {

            const channel =
                interaction.options.getChannel('canal');

            await db.set(
                `logs_channel_${guildId}`,
                channel.id
            );

            return interaction.reply({

                embeds: [

                    new EmbedBuilder()

                        .setColor('#00BFFF')

                        .setTitle('✅ Logs Configurados')

                        .setDescription(
                            `📋 Canal de logs: ${channel}`
                        )
                ]
            });
        }
    }
};