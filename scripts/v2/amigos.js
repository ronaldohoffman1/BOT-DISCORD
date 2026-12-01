require('dotenv').config({ quiet: true });
const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits } = require('discord.js');

/**
 * Cargo 🤝┃Amigos: tira de todo mundo, MENOS quem tem "feevil" no nick/usuário.
 *   node scripts/v2/amigos.js            → só LISTA quem perde e quem fica (nada é alterado)
 *   node scripts/v2/amigos.js --remover  → remove (salva a lista em backups/ para poder desfazer)
 */
const REMOVER = process.argv.includes('--remover');
const KEEP = 'feevil';
const slug = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] });
client.once('clientReady', async () => {
  try {
    const guild = await client.guilds.fetch(process.env.GUILD_ID);
    await guild.roles.fetch();
    await guild.members.fetch();
    const role = guild.roles.cache.find(r => slug(r.name) === 'amigos');
    if (!role) throw new Error('Cargo Amigos não encontrado');

    const holders = guild.members.cache.filter(m => m.roles.cache.has(role.id) && !m.user.bot);
    const isKeep = m => [m.displayName, m.user.username, m.user.globalName, m.nickname].some(n => slug(n).includes(KEEP));
    const keep = holders.filter(isKeep);
    const remove = holders.filter(m => !isKeep(m));

    console.log(`Cargo: ${role.name} — ${holders.size} pessoa(s)\n`);
    console.log(`✅ FICAM (${keep.size}):`);
    keep.forEach(m => console.log(`   - ${m.displayName} (${m.user.tag})`));
    console.log(`\n🗑️ PERDEM o cargo (${remove.size}):`);
    remove.forEach(m => console.log(`   - ${m.displayName} (${m.user.tag})`));
    if (keep.size !== 1) console.log(`\n⚠️ Esperava exatamente 1 pessoa "${KEEP}" e achei ${keep.size}. Confira antes de remover.`);

    if (!REMOVER) return console.log('\nℹ️ Nada foi alterado. Para remover: node scripts/v2/amigos.js --remover');

    const dir = path.join(__dirname, '..', '..', 'backups');
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `amigos-removidos-${Date.now()}.json`);
    fs.writeFileSync(file, JSON.stringify({ roleId: role.id, removed: remove.map(m => ({ id: m.id, tag: m.user.tag })) }, null, 2));
    for (const m of remove.values()) {
      await m.roles.remove(role, 'Limpeza do cargo Amigos (novo layout)').catch(e => console.log(`   ⚠️ ${m.user.tag}: ${e.message}`));
      await new Promise(r => setTimeout(r, 400));
    }
    console.log(`\n✅ Removido de ${remove.size}. Lista salva em ${file}`);
  } catch (err) {
    console.error('Erro:', err.message);
    process.exitCode = 1;
  } finally {
    client.destroy();
  }
});
client.login(process.env.DISCORD_TOKEN);
