const { EmbedBuilder } = require("discord.js");
const config = require("../../config");

const norm = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const strip = (s) => norm(s).replace(/[^a-z0-9]/g, "");
const HAS_EMOJI = /^\s*\p{Extended_Pictographic}/u;

/** Emoji da classe do membro (pelo cargo de classe), usado só se o nick não começa com emoji. */
function classEmoji(member) {
  if (!member) return "";
  for (const cls of config.classes) {
    const names = [cls.name, ...(cls.aliases || [])].map(strip);
    if (member.roles.cache.some((r) => names.includes(strip(r.name)))) return cls.emoji;
  }
  return "";
}

/** Nick do servidor com emoji (o emoji do nick, ou o da classe quando o nick não tem). */
function nameWithEmoji(member, fallbackName) {
  const name = member?.displayName || fallbackName || "Desconhecido";
  if (HAS_EMOJI.test(name)) return name;
  const emoji = classEmoji(member);
  return emoji ? `${emoji} | ${name}` : name;
}

function nowBR() {
  const d = new Date();
  const date = d.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
  const time = d.toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" });
  return { date, time };
}

function chunkLines(lines, max = 3900) {
  const chunks = [];
  let cur = "";
  for (const l of lines) {
    if ((cur + l + "\n").length > max) { chunks.push(cur); cur = ""; }
    cur += l + "\n";
  }
  if (cur) chunks.push(cur);
  return chunks;
}

/**
 * Ao encerrar um evento: posta em #controle-de-presença qual evento foi finalizado,
 * quem participou (nick + emoji), data e horário. Nunca lança erro (não pode travar o encerramento).
 * Retorna true se publicou.
 */
async function announceEventClosure(guild, event, attendance, closedByName) {
  try {
    if (!guild) return false;
    // import tardio: evita dependência circular com guildGuides
    const { findChannelByKeywords } = require("../guildGuides");
    const channel = findChannelByKeywords(guild, ["controle-de-presenca", "presencas", "presenca"]);
    if (!channel) {
      console.warn("[closureReport] sala de controle de presença não encontrada");
      return false;
    }

    let members = new Map();
    if (attendance.length) {
      members = await guild.members.fetch({ user: attendance.map((a) => a.user_id) }).catch(() => new Map());
    }
    const lines = attendance.map((a, i) => {
      const m = members.get?.(a.user_id);
      return `\`${String(i + 1).padStart(2, "0")}.\` ${nameWithEmoji(m, a.username)}`;
    });

    const { date, time } = nowBR();
    const chunks = lines.length ? chunkLines(lines) : ["*Ninguém marcou presença neste evento.*"];
    const embeds = chunks.slice(0, 5).map((text, i) => {
      const e = new EmbedBuilder().setColor(0xed4245).setDescription(text);
      if (i === 0) {
        e.setTitle(`🔒 EVENTO ENCERRADO — ${event.name}`)
          .addFields(
            { name: "📂 Categoria", value: event.category || "Geral", inline: true },
            { name: "🗓 Evento marcado para", value: event.start_at || "Não informado", inline: true },
            { name: "🏁 Encerrado em", value: `${date} às ${time}`, inline: true },
            { name: "👑 Encerrado por", value: closedByName || "Liderança", inline: true },
            { name: `👥 Participantes (${attendance.length})`, value: "​" }
          );
      }
      if (i === Math.min(chunks.length, 5) - 1) e.setFooter({ text: `Kokushibo • Registro Oficial de Presenças • Evento #${event.id}` });
      return e;
    });

    await channel.send({ embeds, allowedMentions: { parse: [] } });
    return true;
  } catch (err) {
    console.warn("[closureReport] falha ao publicar relatório:", err.message);
    return false;
  }
}

module.exports = { announceEventClosure, nameWithEmoji };
