require('dotenv').config({ quiet: true });
const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const { posts } = require('./conteudo-gs');

/**
 * Publica a progressão de GS e os guias nas salas da GUIA & EVOLUÇÃO.
 *   node scripts/v2/postar-guias.js          → mostra onde vai postar (não envia)
 *   node scripts/v2/postar-guias.js --enviar → apaga as mensagens antigas DO BOT nessas salas e posta
 */
const SEND = process.argv.includes('--enviar');
const ONLY = (process.argv.find(a => a.startsWith('--so=')) || '').slice(5); // ex: --so=guialudrasantuario
const slug = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });

client.once('clientReady', async () => {
  try {
    const guild = await client.guilds.fetch(process.env.GUILD_ID);
    await guild.channels.fetch();
    for (const p of posts) {
      if (ONLY && p.channelSlug !== ONLY) continue;
      const slugs = [p.channelSlug, ...(p.alt || [])];
      const ch = guild.channels.cache.find(c => c.isTextBased() && !c.isVoiceBased() && slugs.includes(slug(c.name)));
      if (!ch) { console.log(`⚠️ Sala não encontrada para "${p.channelSlug}" — rode reorganizar.js --apply primeiro`); continue; }
      console.log(`${SEND ? '📤' : '👀'} #${ch.name}: ${p.messages.length} mensagem(ns)`);
      if (!SEND) continue;
      const old = await ch.messages.fetch({ limit: 50 });
      for (const m of old.filter(m => m.author.id === client.user.id).values()) await m.delete().catch(() => {});
      for (const m of p.messages) {
        await ch.send({ embeds: [new EmbedBuilder().setColor(m.color).setTitle(m.title).setDescription(m.description)] });
        await sleep(700);
      }
    }
    if (!SEND) console.log('\nℹ️ Nada enviado. Para postar: node scripts/v2/postar-guias.js --enviar');
  } catch (err) {
    console.error('Erro:', err.message);
    process.exitCode = 1;
  } finally {
    client.destroy();
  }
});
client.login(process.env.DISCORD_TOKEN);
