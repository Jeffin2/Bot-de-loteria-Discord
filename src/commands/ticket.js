// src/commands/ticket.js

const {
    SlashCommandBuilder,
    EmbedBuilder,
    PermissionFlagsBits
} = require('discord.js');

const db = require('../database/database');

module.exports = {

    data: new SlashCommandBuilder()

        .setName('ticket')
        .setDescription('Sistema de tickets')

        // 🎟 ADD
        .addSubcommand(sub =>
            sub
                .setName('add')
                .setDescription('Adicionar tickets')

                .addUserOption(opt =>
                    opt
                        .setName('usuario')
                        .setDescription('Usuário')
                        .setRequired(true)
                )

                .addIntegerOption(opt =>
                    opt
                        .setName('quantidade')
                        .setDescription('Quantidade')
                        .setRequired(true)
                )
        )

        // ❌ REMOVE
        .addSubcommand(sub =>
            sub
                .setName('remove')
                .setDescription('Remover tickets')

                .addUserOption(opt =>
                    opt
                        .setName('usuario')
                        .setDescription('Usuário')
                        .setRequired(true)
                )

                .addIntegerOption(opt =>
                    opt
                        .setName('quantidade')
                        .setDescription('Quantidade')
                        .setRequired(true)
                )
        )

        // 👀 VIEW
        .addSubcommand(sub =>
            sub
                .setName('view')
                .setDescription('Ver seus tickets')
        )

        // 📩 SOLICITAR
        .addSubcommand(sub =>
            sub
                .setName('solicitar')
                .setDescription('Solicitar tickets')

                .addIntegerOption(opt =>
                    opt
                        .setName('quantidade')
                        .setDescription('Quantidade')
                        .setRequired(true)
                )
        )

        // 📋 SOLICITAÇÕES
        .addSubcommand(sub =>
            sub
                .setName('solicitacoes')
                .setDescription('Ver solicitações')
        ),

    async execute(interaction) {

        const sub =
            interaction.options.getSubcommand();

        const guildId =
            interaction.guild.id;

        // 🎟 ADD
        if (sub === 'add') {

            if (
                !interaction.member.permissions.has(
                    PermissionFlagsBits.ManageGuild
                )
            ) {
                return interaction.reply({
                    content: '❌ Sem permissão.',
                    ephemeral: true
                });
            }

            const user =
                interaction.options.getUser('usuario');

            const quantidade =
                interaction.options.getInteger('quantidade');

            const lottery =
                await db.get(`lottery_${guildId}`);

            if (!lottery || !lottery.active) {

                return interaction.reply({
                    content:
                        '❌ Não existe sorteio ativo.',
                    ephemeral: true
                });
            }

            let lastTicket =
                await db.get(`last_ticket_${guildId}`) || 0;

            const generated = [];

            for (let i = 0; i < quantidade; i++) {

                lastTicket++;

                lottery.tickets.push({
                    userId: user.id,
                    number: lastTicket
                });

                generated.push(`#${lastTicket}`);
            }

            await db.set(
                `lottery_${guildId}`,
                lottery
            );

            await db.set(
                `last_ticket_${guildId}`,
                lastTicket
            );

            // ✅ REMOVE SOLICITAÇÃO
            let requests =
                await db.get(`requests_${guildId}`) || [];

            requests = requests.filter(
                r => r.userId !== user.id
            );

            await db.set(
                `requests_${guildId}`,
                requests
            );

            return interaction.reply({

                embeds: [

                    new EmbedBuilder()

                        .setColor('#FFD700')

                        .setTitle('🎟 Tickets Adicionados')

                        .setDescription(

                            `👤 ${user}\n` +

                            `🎫 Quantidade: **${quantidade}**\n\n` +

                            generated.join(', ')
                        )
                ]
            });
        }

        // ❌ REMOVE
        if (sub === 'remove') {

            if (
                !interaction.member.permissions.has(
                    PermissionFlagsBits.ManageGuild
                )
            ) {
                return interaction.reply({
                    content: '❌ Sem permissão.',
                    ephemeral: true
                });
            }

            const user =
                interaction.options.getUser('usuario');

            const quantidade =
                interaction.options.getInteger('quantidade');

            const lottery =
                await db.get(`lottery_${guildId}`);

            if (!lottery || !lottery.active) {

                return interaction.reply({
                    content:
                        '❌ Não existe sorteio ativo.',
                    ephemeral: true
                });
            }

            const userTickets =
                lottery.tickets.filter(
                    t => t.userId === user.id
                );

            if (userTickets.length === 0) {

                return interaction.reply({
                    content:
                        '❌ Usuário não possui tickets.',
                    ephemeral: true
                });
            }

            let removed = 0;

            lottery.tickets =
                lottery.tickets.filter(ticket => {

                    if (
                        ticket.userId === user.id &&
                        removed < quantidade
                    ) {
                        removed++;
                        return false;
                    }

                    return true;
                });

            await db.set(
                `lottery_${guildId}`,
                lottery
            );

            return interaction.reply({

                embeds: [

                    new EmbedBuilder()

                        .setColor('#FF0000')

                        .setTitle('❌ Tickets Removidos')

                        .setDescription(

                            `👤 ${user}\n` +

                            `🎫 Removidos: **${removed}**`
                        )
                ]
            });
        }

        // 👀 VIEW
        if (sub === 'view') {

            const lottery =
                await db.get(`lottery_${guildId}`);

            if (!lottery || !lottery.active) {

                return interaction.reply({
                    content:
                        '❌ Não existe sorteio ativo.',
                    ephemeral: true
                });
            }

            const tickets =
                lottery.tickets.filter(
                    t => t.userId === interaction.user.id
                );

            if (tickets.length === 0) {

                return interaction.reply({
                    content:
                        '🎟 Você não possui tickets.',
                    ephemeral: true
                });
            }

            const numbers =
                tickets.map(t => `#${t.number}`);

            return interaction.reply({

                embeds: [

                    new EmbedBuilder()

                        .setColor('#00BFFF')

                        .setTitle('🎟 Seus Tickets')

                        .setDescription(

                            `🎫 Quantidade: **${tickets.length}**\n\n` +

                            numbers.join(', ')
                        )
                ],

                ephemeral: true
            });
        }

        // 📩 SOLICITAR
        if (sub === 'solicitar') {

            const quantidade =
                interaction.options.getInteger('quantidade');

            const lottery =
                await db.get(`lottery_${guildId}`);

            if (!lottery || !lottery.active) {

                return interaction.reply({
                    content:
                        '❌ Não existe sorteio ativo.',
                    ephemeral: true
                });
            }

            let requests =
                await db.get(`requests_${guildId}`) || [];

            // 🚫 Impede spam
            const alreadyRequested =
                requests.find(
                    r => r.userId === interaction.user.id
                );

            if (alreadyRequested) {

                return interaction.reply({
                    content:
                        '❌ Você já possui uma solicitação pendente.',
                    ephemeral: true
                });
            }

            requests.push({

                userId: interaction.user.id,

                amount: quantidade,

                createdAt: Date.now()
            });

            await db.set(
                `requests_${guildId}`,
                requests
            );

            return interaction.reply({

                embeds: [

                    new EmbedBuilder()

                        .setColor('#FFA500')

                        .setTitle('📩 Solicitação Enviada')

                        .setDescription(

                            `🎫 Quantidade solicitada: **${quantidade}**\n\n` +

                            `⏳ Aguarde a staff aprovar seus tickets.`
                        )
                ],

                ephemeral: true
            });
        }

        // 📋 SOLICITAÇÕES
        if (sub === 'solicitacoes') {

            if (
                !interaction.member.permissions.has(
                    PermissionFlagsBits.ManageGuild
                )
            ) {
                return interaction.reply({
                    content: '❌ Sem permissão.',
                    ephemeral: true
                });
            }

            const requests =
                await db.get(`requests_${guildId}`) || [];

            if (requests.length === 0) {

                return interaction.reply({
                    content:
                        '📭 Nenhuma solicitação pendente.',
                    ephemeral: true
                });
            }

            const text = requests.map((r, i) =>

                `#${i + 1}\n` +

                `👤 <@${r.userId}>\n` +

                `🎫 Quantidade: **${r.amount}**`
            ).join('\n\n');

            return interaction.reply({

                embeds: [

                    new EmbedBuilder()

                        .setColor('#00FF7F')

                        .setTitle('📋 Solicitações Pendentes')

                        .setDescription(text)
                ]
            });
        }
    }
};