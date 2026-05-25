// src/tasks/lotteryChecker.js

const db = require('../../database/database');

async function lotteryChecker(client) {

    console.log('🚀 lotteryChecker iniciado');

    setInterval(async () => {

        console.log('🔍 Verificando sorteios...');

        try {

            const all = await db.all();

            console.log(all);

            for (const entry of all) {

                // ⚠ quick.db pode usar ID ao invés de id
                const key =
                    entry.id || entry.ID;

                const value =
                    entry.value || entry.data;

                if (!key)
                    continue;

                // 🎟 apenas sorteios
                if (!key.startsWith('lottery_'))
                    continue;

                const lottery = value;

                if (!lottery?.active)
                    continue;

                const guildId =
                    key.replace(
                        'lottery_',
                        ''
                    );

                // ⏰ ainda não terminou
                if (
                    Date.now() <
                    lottery.endAt
                ) continue;

                console.log(
                    `⏰ Sorteio expirado em ${guildId}`
                );

                const guild =
                    client.guilds.cache.get(
                        guildId
                    );

                if (!guild) {

                    console.log(
                        '❌ Guild não encontrada'
                    );

                    continue;
                }

                // 📢 canal configurado
                const configuredChannelId =
                    await db.get(
                        `sorteios_channel_${guildId}`
                    );

                let channel = null;

                if (configuredChannelId) {

                    channel =
                        guild.channels.cache.get(
                            configuredChannelId
                        );
                }

                // fallback
                if (!channel) {

                    channel =
                        guild.systemChannel;
                }

                console.log(channel);

                let winner = null;

                // 🎲 escolhe vencedor
                if (
                    lottery.tickets &&
                    lottery.tickets.length > 0
                ) {

                    winner =
                        lottery.tickets[
                            Math.floor(
                                Math.random() *
                                lottery.tickets.length
                            )
                        ];
                }

                console.log(winner);

                // 📢 anúncio
                if (channel) {

                    try {

                        if (winner) {

                            await channel.send({

                                embeds: [

                                    {
                                        color: 0x00FF7F,

                                        title:
                                            '🎉 Sorteio Encerrado',

                                        description:

                                            `🏆 Prêmio: **${lottery.prize}**\n\n` +

                                            `👤 Ganhador: <@${winner.userId}>\n` +

                                            `🎟 Ticket vencedor: #${winner.number}`
                                    }
                                ]
                            });

                        } else {

                            await channel.send({

                                embeds: [

                                    {
                                        color: 0xFF0000,

                                        title:
                                            '❌ Sorteio Encerrado',

                                        description:
                                            'Nenhum participante entrou no sorteio.'
                                    }
                                ]
                            });
                        }

                    } catch (err) {

                        console.error(
                            'Erro ao enviar anúncio:',
                            err
                        );
                    }
                }

                // 📜 histórico
                let history =
                    await db.get(
                        `history_${guildId}`
                    ) || [];

                if (winner) {

                    history.push({

                        prize: lottery.prize,

                        userId: winner.userId,

                        ticket: winner.number,

                        date: Date.now()
                    });

                    await db.set(
                        `history_${guildId}`,
                        history
                    );
                }

                // 📋 logs
                const logsChannelId =
                    await db.get(
                        `logs_channel_${guildId}`
                    );

                if (logsChannelId) {

                    const logsChannel =
                        guild.channels.cache.get(
                            logsChannelId
                        );

                    if (logsChannel) {

                        try {

                            await logsChannel.send({

                                embeds: [

                                    {
                                        color: winner
                                            ? 0xFFD700
                                            : 0xFF0000,

                                        title:
                                            '📋 Sorteio Finalizado',

                                        description: winner

                                            ? `🏆 ${lottery.prize}\n` +
                                              `👤 <@${winner.userId}>\n` +
                                              `🎟 Ticket #${winner.number}`

                                            : '❌ Sorteio encerrado sem participantes.'
                                    }
                                ]
                            });

                            console.log(
                                `📋 Logs enviados em ${guild.name}`
                            );

                        } catch (err) {

                            console.error(
                                'Erro ao enviar logs:',
                                err
                            );
                        }

                    } else {

                        console.log(
                            `❌ Canal de logs não encontrado em ${guild.name}`
                        );
                    }

                } else {

                    console.log(
                        `⚠️ Nenhum canal de logs configurado em ${guild.name}`
                    );
                }

                // 🧹 limpar dados
                await db.delete(
                    `lottery_${guildId}`
                );

                await db.delete(
                    `requests_${guildId}`
                );

                await db.delete(
                    `last_ticket_${guildId}`
                );

                console.log(
                    `🎟 Sorteio encerrado automaticamente em ${guild.name}`
                );
            }

        } catch (err) {

            console.error(
                '❌ Erro no lotteryChecker:',
                err
            );
        }

    }, 5000); // verifica a cada 5 segundos
}

module.exports = lotteryChecker;