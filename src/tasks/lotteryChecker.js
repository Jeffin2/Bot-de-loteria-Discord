
const db = require('../database/database');

async function lotteryChecker(client) {

    console.log('🚀 lotteryChecker iniciado');

    setInterval(async () => {

        console.log('🔍 Verificando sorteios...');

        try {

            const all = await db.all();

            for (const entry of all) {

                const key = entry.id || entry.ID;
                const value = entry.value || entry.data;

                if (!key) continue;
                if (!key.startsWith('lottery_')) continue;

                const lottery = value;

                if (!lottery?.active) continue;

                const guildId = key.replace('lottery_', '');

                if (Date.now() < lottery.endAt) continue;

                console.log(`⏰ Sorteio expirado em ${guildId}`);

                const guild = client.guilds.cache.get(guildId);

                if (!guild) {
                    console.log('❌ Guild não encontrada:', guildId);
                    continue;
                }

                // 📢 CANAL DO SORTEIO
                const channelId =
                    await db.get(`sorteios_channel_${guildId}`);

                let channel = null;

                try {

                    if (channelId) {
                        channel = await guild.channels.fetch(channelId);
                    }

                    if (!channel) {
                        channel = guild.systemChannel;
                    }

                } catch (err) {
                    console.log('❌ Erro ao buscar canal do sorteio:', err.message);
                }

                // 🎲 vencedor
                let winner = null;

                if (lottery.tickets?.length > 0) {

                    winner =
                        lottery.tickets[
                            Math.floor(Math.random() * lottery.tickets.length)
                        ];
                }

                // 📢 anúncio
                if (channel) {

                    try {

                        await channel.send({

                            embeds: [{

                                color: winner ? 0x00FF7F : 0xFF0000,

                                title: '🎉 Sorteio Encerrado',

                                description: winner
                                    ? `🏆 Prêmio: **${lottery.prize}**\n\n👤 Ganhador: <@${winner.userId}>\n🎟 Ticket #${winner.number}`
                                    : '❌ Nenhum participante entrou no sorteio.'
                            }]
                        });

                    } catch (err) {
                        console.error('Erro anúncio:', err);
                    }
                }

                // 📜 histórico
                let history =
                    await db.get(`history_${guildId}`) || [];

                if (winner) {

                    history.push({
                        prize: lottery.prize,
                        userId: winner.userId,
                        ticket: winner.number,
                        date: Date.now()
                    });

                    await db.set(`history_${guildId}`, history);
                }

                // 📋 LOGS (CORRIGIDO E LIMPO)
                const logsChannelId =
                    await db.get(`logs_channel_${guildId}`);

                console.log('LOG CHANNEL ID:', logsChannelId);

                if (logsChannelId) {

                    let logsChannel = null;

                    try {
                        logsChannel = await guild.channels.fetch(logsChannelId);
                    } catch (err) {
                        console.log('❌ erro fetch logs:', err.message);
                    }

                    if (logsChannel) {

                        const participants = lottery.tickets || [];
                        const totalTickets = participants.length;
                        const uniqueUsers = [...new Set(participants.map(t => t.userId))].length;
                        const endedAt = new Date().toLocaleString('pt-BR');

                        try {

                            await logsChannel.send({

                                embeds: [{

                                    color: winner ? 0x00FF7F : 0xFF0000,

                                    title: '📋 LOG DO SORTEIO',

                                    description:

                                        `🎟 **Sorteio ID:** ${guildId}\n` +
                                        `🏆 **Prêmio:** ${lottery.prize}\n` +
                                        `🎫 **Tickets totais:** ${totalTickets}\n` +
                                        `👥 **Participantes únicos:** ${uniqueUsers}\n\n` +

                                        (winner
                                            ? `👤 **Vencedor:** <@${winner.userId}>\n` +
                                              `🎲 **Ticket vencedor:** #${winner.number}\n`
                                            : `❌ **Sem vencedor**\n`) +

                                        `⏰ **Finalizado em:** ${endedAt}`
                                }]
                            });

                            console.log(`📋 Logs enviados em ${guild.name}`);

                        } catch (err) {
                            console.error('Erro logs send:', err);
                        }

                    } else {
                        console.log(`❌ Canal de logs inválido em ${guild.name}`);
                    }

                } else {
                    console.log(`⚠️ Nenhum canal de logs configurado em ${guild.name}`);
                }

                // 🧹 limpeza
                await db.delete(`lottery_${guildId}`);
                await db.delete(`requests_${guildId}`);
                await db.delete(`last_ticket_${guildId}`);

                console.log(`🎟 Sorteio encerrado em ${guild.name}`);
            }

        } catch (err) {
            console.error('❌ Erro geral lotteryChecker:', err);
        }

    }, 5000);
}

module.exports = lotteryChecker;