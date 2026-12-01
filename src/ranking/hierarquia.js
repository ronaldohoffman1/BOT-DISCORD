const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle
} = require("discord.js");
const db = require("./database/db");
const config = require("../config");

/**
 * Quadro de membros da hierarquia (sala de hierarquia).
 * A liderança adiciona/remove membros pelos botões: escolhe o cargo, a classe e escreve o nome.
 * O bot reescreve o quadro sozinho.
 */
const TITLE = "🏛️ HIERARQUIA — QUADRO DE MEMBROS";

const RANKS = {
  comandante: { label: "Comandante", icon: "👑", desc: "Liderança suprema da legião" },
  subcomandante: { label: "Sub-Comandante", icon: "⚡", desc: "Braço direito do Comandante" },
  elite: { label: "Elite (Oficiais)", icon: "⭐", desc: "Oficiais e administração" },
  legionario: { label: "Legionário", icon: "🛡️", desc: "Membro efetivo da guilda" }
};

// Membros que já estavam na lista manual do canal (usado só na primeira vez, com o quadro vazio)
const SEED = [
  ["comandante", "gladiador", "Kokushibo"],
  ["subcomandante", "feiticeiro", "Ale"],
  ["elite", "invocador", "MastigaGL"],
  ["elite", "cantor", "CYCLONADOBR"],
  ["elite", "feiticeiro", "WG"],
  ["elite", "arqueiro", "HeeyGus"],
  ["elite", "assassino", "Indio0M4l"],
  ["legionario", "gladiador", "SH1NIGAMI"],
  ["legionario", "clerigo", "Fon"],
  ["legionario", "clerigo", "Nanashix"],
  ["legionario", "templario", "Luan"],
  ["legionario", "gladiador", "Rowan"],
  ["legionario", "arqueiro", "Jounk"],
  ["legionario", "arqueiro", "SoloLuh"],
  ["legionario", "feiticeiro", "HelenaHP (cocao)"],
  ["legionario", "clerigo", "Myzori"],
  ["legionario", "clerigo", "VickyPryena"],
  ["legionario", "feiticeiro", "Humanoide07"],
  ["legionario", "feiticeiro", "Rudeus"],
  ["legionario", "feiticeiro", "Molezinha"],
  ["legionario", "clerigo", "Homura"],
  ["legionario", "clerigo", "Heyle"],
  ["legionario", "assassino", "Merethy"],
  ["legionario", "gladiador", "Lívia"],
  ["legionario", "cantor", "Gnoma"],
  ["legionario", "gladiador", "danT"],
  ["legionario", "templario", "Salastiellaa"],
  ["legionario", "arqueiro", "Niobi"]
];

const classByKey = (key) => config.classes.find((c) => c.key === key);
const classLabel = (c) => (c.key === "cantor" ? "Chanter" : (c.name.split("┃")[1] || c.key));
const lineOf = (m) => `${classByKey(m.class_key)?.emoji || "▫️"} | ${m.name}`;

function chunkLines(lines, maxLen = 960) {
  const chunks = [];
  let cur = "";
  for (const l of lines) {
    if (cur && (cur + l + "\n").length > maxLen) {
      chunks.push(cur.trimEnd());
      cur = "";
    }
    cur += l + "\n";
  }
  if (cur) chunks.push(cur.trimEnd());
  return chunks;
}

/**
 * Agrupa somente os Legionários por categoria de classe, respeitando o limite de 1024 chars por field.
 */
function buildLegionarioChunks(members) {
  if (!members.length) return ["*Ninguém no momento.*"];

  const blocks = [];
  for (const cls of config.classes) {
    const group = members.filter((m) => m.class_key === cls.key);
    if (!group.length) continue;
    const header = `${cls.emoji} **${classLabel(cls)} (${group.length})**`;
    const body = group.map(lineOf);
    blocks.push([header, ...body].join("\n"));
  }

  const knownKeys = new Set(config.classes.map((c) => c.key));
  const others = members.filter((m) => !knownKeys.has(m.class_key));
  if (others.length) {
    blocks.push([`▫️ **Outros (${others.length})**`, ...others.map(lineOf)].join("\n"));
  }

  const chunks = [];
  let cur = "";
  for (const block of blocks) {
    const sep = cur ? "\n\n" : "";
    if (cur && (cur + sep + block).length > 960) {
      chunks.push(cur);
      cur = block;
    } else if (!cur && block.length > 960) {
      chunks.push(...chunkLines(block.split("\n"), 960));
    } else {
      cur += sep + block;
    }
  }
  if (cur) chunks.push(cur);
  return chunks.length ? chunks : ["*Ninguém no momento.*"];
}

function seedIfEmpty() {
  if (db.countHierarchy() > 0) return false;
  for (const [rank, cls, name] of SEED) {
    try { db.addHierarchyMember(rank, cls, name); } catch { /* nome repetido: ignora */ }
  }
  return true;
}

function buildEmbed() {
  const all = db.getHierarchy();
  const embed = new EmbedBuilder()
    .setColor(0xD4AF37)
    .setTitle(TITLE)
    .setDescription(
      "Estrutura de liderança e membros da legião **Fight Kings**.\n" +
      "A liderança atualiza a lista pelos botões abaixo.\n" +
      "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    );

  for (const key of db.HIERARCHY_RANKS) {
    const r = RANKS[key];
    const members = all.filter((m) => m.rank === key);
    const chunks = key === "legionario"
      ? buildLegionarioChunks(members)
      : (members.length ? chunkLines(members.map(lineOf), 960) : ["*Ninguém no momento.*"]);

    chunks.forEach((text, i) => {
      const prefix = i === 0 ? `*${r.desc}*\n` : "";
      embed.addFields({
        name: i === 0 ? `${r.icon} ${r.label} (${members.length})` : `${r.icon} ${r.label} (cont.)`,
        value: prefix + text
      });
    });
  }

  // Contagem de classes da guilda (todos os membros do quadro) sempre no final da lista
  const countLines = config.classes.map((cls) => {
    const count = all.filter((m) => m.class_key === cls.key).length;
    return `${cls.emoji} **${classLabel(cls)}:** ${count}`;
  });

  embed.addFields({
    name: "📊 Contagem por Classe na Guilda",
    value: countLines.join("\n")
  });

  return embed
    .setFooter({ text: `Fight Kings • ${all.length} membros no quadro` })
    .setTimestamp();
}

function buildButtons() {
  return [
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("hier_add").setLabel("➕ Adicionar Membro").setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId("hier_remove").setLabel("➖ Remover Membro").setStyle(ButtonStyle.Danger)
    )
  ];
}

/** Cria ou atualiza o quadro na sala de hierarquia. */
async function syncHierarquiaRoster(guild, client) {
  const { findChannelByKeywords } = require("./guildGuides");
  const channel = findChannelByKeywords(guild, ["hierarquia-registro-de-alts", "registro-de-alts", "hierarquia"]);
  if (!channel) return "⚠️ Sala de hierarquia não encontrada";
  const seeded = seedIfEmpty();
  const msgs = await channel.messages.fetch({ limit: 30 }).catch(() => null);
  const existing = msgs
    ? msgs.find((m) => m.author.id === client.user.id && m.embeds.some((e) => e.title?.includes("QUADRO DE MEMBROS")))
    : null;
  const payload = { embeds: [buildEmbed()], components: buildButtons() };
  if (existing) {
    await existing.edit(payload);
    return `✅ Quadro de hierarquia atualizado em ${channel.name}`;
  }
  await channel.send(payload);
  return `✨ Quadro de hierarquia enviado em ${channel.name}${seeded ? " (membros iniciais cadastrados)" : ""}`;
}

const autoDelete = (interaction, ms = 45000) =>
  setTimeout(() => interaction.deleteReply().catch(() => {}), ms);

const isLeader = (interaction) => require("./guildGuides").isEventLeader(interaction);
const DENIED = "❌ **Acesso Negado**: Apenas **Comandantes, Sub Comandantes e Oficiais** podem alterar a hierarquia.";

const rankSelect = (customId, placeholder) =>
  new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId(customId)
      .setPlaceholder(placeholder)
      .addOptions(
        db.HIERARCHY_RANKS.map((k) => ({ label: RANKS[k].label, value: k, description: RANKS[k].desc, emoji: RANKS[k].icon }))
      )
  );

async function refreshFromInteraction(interaction) {
  try {
    await syncHierarquiaRoster(interaction.guild, interaction.client);
  } catch (err) {
    console.warn("[hierarquia] não consegui atualizar o quadro:", err.message);
  }
}

async function handleButton(interaction) {
  if (!isLeader(interaction)) {
    await interaction.reply({ content: DENIED, ephemeral: true });
    autoDelete(interaction, 30000);
    return;
  }
  if (interaction.customId === "hier_add") {
    await interaction.reply({
      content: "➕ **Adicionar membro** — passo 1 de 3: escolha o **cargo**.",
      components: [rankSelect("hier_add_rank", "Escolha o cargo...")],
      ephemeral: true
    });
  } else if (interaction.customId === "hier_remove") {
    await interaction.reply({
      content: "➖ **Remover membro** — passo 1 de 2: de qual **cargo** é a pessoa?",
      components: [rankSelect("hier_rem_rank", "Escolha o cargo...")],
      ephemeral: true
    });
  }
  autoDelete(interaction, 120000);
}

async function handleSelect(interaction) {
  if (!isLeader(interaction)) {
    return interaction.update({ content: DENIED, components: [] });
  }
  const [action, rank] = interaction.customId.split(":");

  // Adicionar, passo 2: classe
  if (action === "hier_add_rank") {
    const chosen = interaction.values[0];
    const menu = new StringSelectMenuBuilder()
      .setCustomId(`hier_add_class:${chosen}`)
      .setPlaceholder("Escolha a classe...")
      .addOptions(config.classes.map((c) => ({ label: classLabel(c), value: c.key, emoji: c.emoji, description: c.en })));
    return interaction.update({
      content: `➕ **Adicionar membro** (${RANKS[chosen].label}) — passo 2 de 3: escolha a **classe**.`,
      components: [new ActionRowBuilder().addComponents(menu)]
    });
  }

  // Adicionar, passo 3: nome (modal)
  if (action === "hier_add_class") {
    const classKey = interaction.values[0];
    const modal = new ModalBuilder()
      .setCustomId(`hier_add_name:${rank}:${classKey}`)
      .setTitle(`Novo ${RANKS[rank].label} — ${classLabel(classByKey(classKey))}`)
      .addComponents(
        new ActionRowBuilder().addComponents(
          new TextInputBuilder()
            .setCustomId("nome")
            .setLabel("Nome do jogador (como aparece no jogo)")
            .setStyle(TextInputStyle.Short)
            .setMinLength(2)
            .setMaxLength(40)
            .setRequired(true)
        )
      );
    return interaction.showModal(modal);
  }

  // Remover, passo 2: pessoa
  if (action === "hier_rem_rank") {
    const chosen = interaction.values[0];
    const members = db.getHierarchy().filter((m) => m.rank === chosen).slice(0, 25);
    if (!members.length) {
      return interaction.update({ content: `📭 Não há ninguém em **${RANKS[chosen].label}**.`, components: [] });
    }
    const menu = new StringSelectMenuBuilder()
      .setCustomId("hier_rem_member")
      .setPlaceholder("Escolha quem remover...")
      .addOptions(members.map((m) => ({
        label: m.name.slice(0, 100), value: String(m.id), emoji: classByKey(m.class_key)?.emoji
      })));
    return interaction.update({
      content: `➖ **Remover membro** (${RANKS[chosen].label}) — passo 2 de 2: escolha **quem sai** do quadro.`,
      components: [new ActionRowBuilder().addComponents(menu)]
    });
  }

  // Remover, passo final
  if (action === "hier_rem_member") {
    const member = db.getHierarchyMember(parseInt(interaction.values[0]));
    if (!member) {
      return interaction.update({ content: "⚠️ Essa pessoa já foi removida.", components: [] });
    }
    db.removeHierarchyMember(member.id);
    await interaction.update({ content: `✅ **${lineOf(member)}** removido do quadro (${RANKS[member.rank].label}).`, components: [] });
    autoDelete(interaction, 30000);
    await refreshFromInteraction(interaction);
  }
}

async function handleModal(interaction) {
  if (!isLeader(interaction)) {
    return interaction.reply({ content: DENIED, ephemeral: true });
  }
  const [, rank, classKey] = interaction.customId.split(":");
  const name = interaction.fields.getTextInputValue("nome").trim().replace(/\s+/g, " ");
  if (!RANKS[rank] || !classByKey(classKey) || name.length < 2) {
    return interaction.reply({ content: "❌ Dados inválidos. Tente de novo.", ephemeral: true });
  }
  const already = db.findHierarchyByName(name);
  if (already) {
    await interaction.reply({
      content: `⚠️ **${already.name}** já está no quadro como **${RANKS[already.rank].label}**. Remova antes se quiser mudar de cargo.`,
      ephemeral: true
    });
    autoDelete(interaction, 30000);
    return;
  }
  db.addHierarchyMember(rank, classKey, name);
  await interaction.reply({
    content: `✅ **${classByKey(classKey).emoji} | ${name}** adicionado como **${RANKS[rank].label}**.`,
    ephemeral: true
  });
  autoDelete(interaction, 30000);
  await refreshFromInteraction(interaction);
}

module.exports = { syncHierarquiaRoster, handleButton, handleSelect, handleModal, buildEmbed, TITLE };
