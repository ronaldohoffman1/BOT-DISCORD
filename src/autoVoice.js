const { ChannelType } = require('discord.js');

/**
 * Salas de voz numeradas automáticas ("PvE 1, PvE 2, ..." e "PvP 1, PvP 2, ...").
 * - Quando alguém entra na ÚLTIMA sala numerada, o bot já cria a próxima (mesma categoria e permissões).
 * - Quando as duas últimas ficam vazias, a última é apagada (sempre sobra uma sala livre de reserva).
 * - Nunca apaga as salas 1 a MIN_ROOMS, nem sala com gente dentro.
 */
const MIN_ROOMS = 4;
const FAMILY = /^(.*?(?:PvE|PvP)\s+)(\d+)$/i;
const locks = new Map();

function familyOf(channel) {
  if (!channel || channel.type !== ChannelType.GuildVoice || !channel.parentId) return null;
  const m = channel.name.match(FAMILY);
  return m ? { prefix: m[1], num: Number(m[2]) } : null;
}

async function balance(channel) {
  const fam = familyOf(channel);
  if (!fam) return;
  const key = `${channel.parentId}|${fam.prefix.toLowerCase()}`;
  const previous = locks.get(key) || Promise.resolve();
  const run = previous.then(() => doBalance(channel, fam)).catch(err => console.warn('[autoVoice]', err.message));
  locks.set(key, run);
  await run;
  if (locks.get(key) === run) locks.delete(key);
}

async function doBalance(channel, fam) {
  const guild = channel.guild;
  await guild.channels.fetch();
  const rooms = guild.channels.cache
    .filter(c => c.parentId === channel.parentId && c.type === ChannelType.GuildVoice && familyOf(c)?.prefix === fam.prefix)
    .map(c => ({ c, n: familyOf(c).num }))
    .sort((a, b) => a.n - b.n);
  if (!rooms.length) return;

  // 1. Última sala ocupada → cria a próxima
  const last = rooms[rooms.length - 1];
  if (last.c.members.size > 0) {
    const created = await last.c.clone({ name: `${fam.prefix}${last.n + 1}`, reason: 'Sala automática: a última sala foi ocupada' });
    await created.setPosition(last.c.position + 1).catch(() => {});
    console.log(`🔊 [autoVoice] Criada "${created.name}"`);
    return;
  }

  // 2. Duas últimas vazias (e acima do mínimo) → apaga a última
  while (rooms.length > MIN_ROOMS) {
    const a = rooms[rooms.length - 1].c;
    const b = rooms[rooms.length - 2].c;
    if (a.members.size === 0 && b.members.size === 0) {
      await a.delete('Sala automática: sobrou sala vazia').catch(() => {});
      console.log(`🔊 [autoVoice] Removida "${a.name}"`);
      rooms.pop();
    } else break;
  }
}

function startAutoVoice(client) {
  client.on('voiceStateUpdate', (oldState, newState) => {
    if (oldState.channelId === newState.channelId) return;
    if (newState.channel) balance(newState.channel);
    if (oldState.channel) balance(oldState.channel);
  });
}

module.exports = { startAutoVoice };
