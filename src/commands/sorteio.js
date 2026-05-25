// src/commands/sorteio.js

const {
    SlashCommandBuilder,
    EmbedBuilder,
    PermissionFlagsBits
} = require('discord.js');

const db = require('../database/database');

module.exports = {

    data: new SlashCommandBuilder()

        .setName('sorteio')
        .setDescription('Sistema de sorteios')

        // 🎟 CRIAR
        .addSubcommand(sub =>
            sub
                .setName('criar')
                .setDescription('Criar sorteio')

                .addStringOption(opt =>
                    opt
                        .setName('premio')
                        .setDescription('Prêmio')
                        .setRequired(true)
                )

                .addIntegerOption(opt =>
                    opt
                        .setName('preco_ticket')
                        .setDescription('Preço do ticket')
                        .setRequired(true)
                )

                .addStringOption(opt =>
                    opt
                        .setName('data')
                        .setDescription('Data (dd/mm/aaaa)')
                        .setRequired(true)
                )

                .addStringOption(opt =>
                    opt
                        .setName('hora')
                        .setDescription('Hora (HH:MM)')
                        .setRequired(true)
                )
        )

        // ❌ ENCERRAR
        .addSubcommand(sub =>
            sub
                .setName('encerrar')
                .setDescription('Encerrar sorteio')
        )

        // ℹ INFO
        .addSubcommand(sub =>
            sub
                .setName('info')
                .setDescription('Informações do sorteio')
        ),

    async execute(interaction) {

        const sub =
            interaction.options.getSubcommand();

        const guildId =
            interaction.guild.id;

        // 🎟 CRIAR
        if (sub === 'criar') {

            if (
                !interaction.member.permissions.has(
                    PermissionFlagsBits.ManageGuild
                )
            ) {

                return interaction.reply({
                    content:
                        '❌ Você não tem permissão.',
                    ephemeral: true
                });
            }

            const active =
                await db.get(`lottery_${guildId}`);

            if (active?.active) {

                return interaction.reply({
                    content:
                        '❌ Já existe um sorteio ativo.',
                    ephemeral: true
                });
            }

            const premio =
                interaction.options.getString('premio');

            const preco =
                interaction.options.getInteger(
                    'preco_ticket'
                );

            const data =
                interaction.options.getString('data');

            const hora =
                interaction.options.getString('hora');

            const [dia, mes, ano] =
                data.split('/');

            const [hh, mm] =
                hora.split(':');

            const endDate =
                new Date(
                    ano,
                    mes - 1,
                    dia,
                    hh,
                    mm
                );

            const timestamp =
                endDate.getTime();

            if (isNaN(timestamp)) {

                return interaction.reply({
                    content:
                        '❌ Data inválida.',
                    ephemeral: true
                });
            }

            if (timestamp < Date.now()) {

                return interaction.reply({
                    content:
                        '❌ Não é possível criar sorteio no passado.',
                    ephemeral: true
                });
            }

            const lottery = {

                active: true,

                prize: premio,

                ticketPrice: preco,

                createdAt: Date.now(),

                endAt: timestamp,

                tickets: []
            };

            await db.set(
                `lottery_${guildId}`,
                lottery
            );

            // 📢 canal configurado
            const configuredChannelId =
                await db.get(
                    `sorteios_channel_${guildId}`
                );

            let targetChannel = null;

            if (configuredChannelId) {

                targetChannel =
                    interaction.guild.channels.cache.get(
                        configuredChannelId
                    );
            }

            // fallback
            if (!targetChannel) {

                targetChannel =
                    interaction.guild.systemChannel;
            }

            const embed =
                new EmbedBuilder()

                    .setColor('#FFD700')

                    .setTitle('🎟 Novo Sorteio')

                    .setDescription(

                        `🏆 Prêmio: **${premio}**\n` +

                        `🎫 Ticket: **${preco}**\n\n` +

                        `⏳ Termina <t:${Math.floor(timestamp / 1000)}:R>`
                    );

            if (targetChannel) {

                await targetChannel.send({
                    embeds: [embed]
                });
            }

            return interaction.reply({

                content:
                    '✅ Sorteio criado com sucesso.',

                ephemeral: true
            });
        }

        // ❌ ENCERRAR
        if (sub === 'encerrar') {

            if (
                !interaction.member.permissions.has(
                    PermissionFlagsBits.ManageGuild
                )
            ) {

                return interaction.reply({
                    content:
                        '❌ Você não tem permissão.',
                    ephemeral: true
                });
            }

            const lottery =
                await db.get(`lottery_${guildId}`);

            if (!lottery || !lottery.active) {

                return interaction.reply({
                    content:
                        '❌ Não existe sorteio ativo.',
                    ephemeral: true
                });
            }

            await db.delete(`lottery_${guildId}`);
            await db.delete(`requests_${guildId}`);
            await db.delete(`last_ticket_${guildId}`);

            return interaction.reply({

                embeds: [

                    new EmbedBuilder()

                        .setColor('#FF0000')

                        .setTitle('❌ Sorteio Encerrado')

                        .setDescription(
                            'O sorteio foi encerrado manualmente.'
                        )
                ]
            });
        }

        // ℹ INFO
        if (sub === 'info') {

            const lottery =
                await db.get(`lottery_${guildId}`);

            if (!lottery || !lottery.active) {

                return interaction.reply({
                    content:
                        '❌ Não existe sorteio ativo.',
                    ephemeral: true
                });
            }

            const totalTickets =
                lottery.tickets.length;

            const uniqueUsers =
                [
                    ...new Set(
                        lottery.tickets.map(
                            t => t.userId
                        )
                    )
                ].length;

            return interaction.reply({

                embeds: [

                    new EmbedBuilder()

                        .setColor('#00BFFF')

                        .setTitle('🎟 Sorteio Atual')

                        .setDescription(

                            `🏆 Prêmio: **${lottery.prize}**\n` +

                            `🎫 Valor ticket: **${lottery.ticketPrice}**\n` +

                            `🎟 Tickets vendidos: **${totalTickets}**\n` +

                            `👥 Participantes: **${uniqueUsers}**\n\n` +

                            `⏳ Termina <t:${Math.floor(lottery.endAt / 1000)}:R>`
                        )
                ]
            });
        }
    }
};