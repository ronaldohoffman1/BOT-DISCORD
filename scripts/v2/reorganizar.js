require('dotenv').config({ quiet: true });
const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, ChannelType, PermissionFlagsBits: P } = require('discord.js');
const layout = require('./layout');

/**
 * Reorganiza o servidor conforme scripts/v2/layout.js.
 *
 *   node scripts/v2/reorganizar.js            → SIMULA (não muda nada) e salva backup + plano em backups/
 *   node scripts/v2/reorganizar.js --apply    → aplica
 *
 * Garantias:
 *  - Nunca apaga sala nem categoria. Nunca renomeia sala existente (exceto "renameExisting") nem as categorias do bot.
 *  - Em sala existente só mexe na visibilidade (e Conectar/Falar dos convidados); mantém o resto das permissões
 *    (ex: bot de música, "só leitura").
 *  - Backup completo (cargos, categorias, salas e permissões) é salvo em backups/ antes de qualquer coisa.
 */
const APPLY = process.argv.includes('--apply');
const slug = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
const isVoice = c => c.type === ChannelType.GuildVoice || c.type === ChannelType.GuildStageVoice;
const isCategory = c => c.type === ChannelType.GuildCategory;
const sleep = ms => new Promise(r => setTimeout(r, ms));

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] });
const out = [];
const log = (...a) => { const l = a.join(' '); out.push(l); console.log(l); };

client.once('clientReady', async () => {
  try {
    const guild = await client.guilds.fetch(process.env.GUILD_ID);
    await guild.roles.fetch();
    await guild.channels.fetch();
    await guild.members.fetch();
    const me = await guild.members.fetchMe();
    log(`# ${APPLY ? 'APLICANDO' : 'SIMULAÇÃO (nada foi alterado)'} em ${guild.name}\n`);

    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const dir = path.join(__dirname, '..', '..', 'backups');
    fs.mkdirSync(dir, { recursive: true });
    saveBackup(guild, path.join(dir, `backup-${stamp}.json`));
    log(`💾 Backup salvo em backups/backup-${stamp}.json\n`);

    // ---------- Cargos ----------
    const findRole = names => {
      const wanted = [].concat(names).map(slug);
      return guild.roles.cache.find(r => wanted.includes(slug(r.name)));
    };
    const roles = {
      everyone: guild.roles.everyone,
      members: layout.memberRoles.map(n => ({ n, r: findRole(n) })),
      staff: [
        { n: 'Gods', r: findRole('gods') },
        { n: 'Comandante', r: findRole('comandante') },
        { n: 'Sub comandante', r: findRole('subcomandante') },
        { n: 'Oficial de Elite', r: findRole(['oficialdeelite', 'oficialelite', 'elite', 'oficial']) }
      ],
      guest: findRole(layout.guestRole.name),
      oldGate: findRole(layout.oldGateRole),
      jockie: layout.extraBotRoleIds.map(id => guild.roles.cache.get(id)).filter(Boolean)
    };
    log('## Cargos');
    for (const x of [...roles.members, ...roles.staff]) log(x.r ? `✅ ${x.n} → ${x.r.name}` : `⚠️ Cargo não encontrado: ${x.n} (esse cargo ficará sem acesso até existir)`);
    let guestCreated = false;
    if (!roles.guest) {
      log(`✨ Criar cargo ${layout.guestRole.name}`);
      if (APPLY) {
        roles.guest = await guild.roles.create({ name: layout.guestRole.name, color: layout.guestRole.color, hoist: true, mentionable: true, reason: 'Visitantes que vêm só fazer conteúdo' });
        guestCreated = true;
      }
    } else log(`✅ ${layout.guestRole.name} já existe`);
    log(roles.oldGate ? `ℹ️ Cargo antigo de acesso: ${roles.oldGate.name} (será removido das permissões das salas)` : 'ℹ️ Cargo antigo de acesso não encontrado');

    // quem perde acesso: tem o cargo antigo e nenhum cargo de membro/liderança
    const allowedIds = new Set([...roles.members, ...roles.staff].map(x => x.r?.id).filter(Boolean));
    if (roles.oldGate) {
      const lose = guild.members.cache.filter(m => !m.user.bot && m.roles.cache.has(roles.oldGate.id) && !m.roles.cache.some(r => allowedIds.has(r.id)));
      log(`\n## ⚠️ ${lose.size} membro(s) com a tag de classe mas SEM Legionário/Amigos/liderança — vão PERDER as salas da guilda`);
      log('Dê o cargo 🪽┃Legionário a quem for da guilda ANTES de aplicar:');
      for (const m of lose.values()) log(`   - ${m.displayName} (${m.user.tag})`);
    }

    // ---------- Permissões desejadas ----------
    const BOT_TEXT = { ViewChannel: true, SendMessages: true, ManageMessages: true, EmbedLinks: true, AttachFiles: true, ReadMessageHistory: true, ManageChannels: true };
    const BOT_VOICE = { ViewChannel: true, Connect: true, Speak: true, ManageChannels: true };
    const desired = (access, { guest = false, voice = false, readOnlyNew = false } = {}) => {
      const d = new Map();
      const set = (role, flags) => role && d.set(role.id, { ...(d.get(role.id) || {}), ...flags });
      if (access === 'public') {
        set(roles.everyone, { ViewChannel: true, ...(readOnlyNew ? { SendMessages: false, AddReactions: false, CreatePublicThreads: false } : {}) });
      } else {
        set(roles.everyone, { ViewChannel: false, ...(readOnlyNew ? { SendMessages: false, CreatePublicThreads: false } : {}) });
        if (access === 'members') {
          for (const x of roles.members) set(x.r, { ViewChannel: true });
        } else {
          for (const x of roles.members) set(x.r, { ViewChannel: null });
        }
        for (const x of roles.staff) set(x.r, { ViewChannel: true });
        set(roles.guest, { ViewChannel: guest && access === 'members' ? true : null, ...(guest && voice ? { Connect: true, Speak: true } : {}) });
        for (const j of roles.jockie) set(j, voice ? { ViewChannel: true, Connect: true, Speak: true } : { ViewChannel: true });
      }
      set(me, voice ? BOT_VOICE : BOT_TEXT);
      return d;
    };
    const toOverwrites = d => [...d].map(([id, flags]) => ({
      id,
      allow: Object.entries(flags).filter(([, v]) => v === true).map(([k]) => P[k]),
      deny: Object.entries(flags).filter(([, v]) => v === false).map(([k]) => P[k])
    })).filter(o => o.allow.length || o.deny.length);

    // aplica só o que difere (mantém as outras permissões da sala)
    const patch = async (ch, d, tag) => {
      let changed = 0;
      for (const [id, flags] of d) {
        const ow = ch.permissionOverwrites.cache.get(id);
        const diff = {};
        for (const [k, v] of Object.entries(flags)) {
          const cur = ow?.allow.has(P[k]) ? true : ow?.deny.has(P[k]) ? false : null;
          if (cur !== v) diff[k] = v;
        }
        if (Object.keys(diff).length) {
          changed++;
          if (APPLY) await ch.permissionOverwrites.edit(id, diff, { reason: 'Novo layout Fight Kings' });
        }
      }
      if (roles.oldGate && ch.permissionOverwrites.cache.has(roles.oldGate.id)) {
        changed++;
        if (APPLY) await ch.permissionOverwrites.delete(roles.oldGate.id, 'Acesso agora é por Legionário/Convidado');
      }
      if (changed) log(`      🔐 ${tag}: ${changed} ajuste(s) de permissão`);
    };

    // ---------- Categorias e salas ----------
    const used = new Set();
    const usedCats = new Set();
    const finalCats = [];
    const orderPlan = [];
    const warnings = [];
    const deferred = [];

    for (const cd of layout.categories) {
      const wantedSlugs = [...cd.match, slug(cd.name)];
      let cat = guild.channels.cache.find(c => isCategory(c) && !usedCats.has(c.id) && wantedSlugs.includes(slug(c.name)));
      let catAction;
      const catPerms = desired(cd.access);
      if (cat) {
        usedCats.add(cat.id);
        const rename = !cd.botBound && cat.name !== cd.name;
        catAction = rename ? `reaproveitada (renomear "${cat.name}" → "${cd.name}")` : `reaproveitada ("${cat.name}")`;
        log(`\n### 📁 ${cd.name} — ${catAction} — acesso: ${cd.access}`);
        if (APPLY) {
          if (rename) await cat.setName(cd.name);
          await patch(cat, catPerms, 'categoria');
        } else await patch(cat, catPerms, 'categoria');
      } else {
        log(`\n### 📁 ${cd.name} — ✨ CRIAR — acesso: ${cd.access}`);
        if (APPLY) {
          cat = await guild.channels.create({ name: cd.name, type: ChannelType.GuildCategory, permissionOverwrites: toOverwrites(catPerms) });
          usedCats.add(cat.id);
        }
      }
      finalCats.push(cat);

      const orderedHere = [];
      for (const def of cd.channels) {
        const kindVoice = def.type === 'voice';
        const names = [...(def.match || []), slug(def.name)];
        const cands = guild.channels.cache.filter(c =>
          !isCategory(c) && !used.has(c.id) && (kindVoice ? isVoice(c) : !isVoice(c)) && names.includes(slug(c.name)));
        let ch = cands.find(c => cat && c.parentId === cat.id) || cands.first();
        if (cands.size > 1) warnings.push(`Mais de uma sala parecida com "${def.name}": ${cands.map(c => `${c.name} [${c.parent?.name || 'sem categoria'}]`).join(' | ')} — usando a primeira.`);

        const d = desired(cd.access, { guest: !!def.guest, voice: kindVoice, readOnlyNew: !!def.readOnly });
        if (ch) {
          used.add(ch.id);
          const moves = cat ? ch.parentId !== cat.id : true;
          const renames = def.renameExisting && ch.name !== def.name;
          log(`   ${moves ? '➡️ mover' : '✅ manter'} ${ch.name}${moves ? ` (de ${ch.parent?.name || 'sem categoria'})` : ''}${renames ? ` e renomear → ${def.name}` : ''}${def.guest ? '  [visível a Convidados]' : ''}`);
          if (APPLY) {
            if (renames) await ch.setName(def.name);
            if (moves) await ch.setParent(cat.id, { lockPermissions: false });
          }
          // existente: só visibilidade (mantém Enviar mensagens e extras); guest voice: Conectar/Falar
          const dd = desired(cd.access, { guest: !!def.guest, voice: kindVoice, readOnlyNew: false });
          await patch(ch, dd, ch.name);
          orderedHere.push(ch);
        } else if (def.optional) {
          log(`   ⏭️ não existe, ignorada (opcional): ${def.name}`);
        } else {
          log(`   ✨ criar ${def.name}${def.guest ? '  [visível a Convidados]' : ''}${def.readOnly ? '  [só leitura]' : ''}`);
          if (APPLY) {
            const created = await guild.channels.create({
              name: def.name, type: kindVoice ? ChannelType.GuildVoice : ChannelType.GuildText,
              parent: cat.id, topic: kindVoice ? undefined : def.topic, permissionOverwrites: toOverwrites(d)
            });
            used.add(created.id);
            orderedHere.push(created);
            await sleep(300);
          }
        }
      }

      // salas que já estão na categoria e não estão no layout: tratadas só DEPOIS de todas as categorias
      // (outra categoria pode precisar delas, ex: "recrutamento" vai para VISITANTES)
      if (cat && cd.patchChildren) deferred.push({ cat, cd });
      orderPlan.push({ cat, ordered: orderedHere });
    }

    for (const { cat, cd } of deferred) {
      const extra = guild.channels.cache.filter(c => c.parentId === cat.id && !used.has(c.id));
      for (const ch of extra.values()) {
        used.add(ch.id);
        log(`   ↪️ [${cd.name}] sala existente mantida: ${ch.name}`);
        await patch(ch, desired(cd.access, { voice: isVoice(ch) }), ch.name);
      }
    }

    // ---------- O que sobrou ----------
    const leftovers = guild.channels.cache.filter(c => !isCategory(c) && !used.has(c.id));
    log('\n## Salas NÃO mapeadas (ficam onde estão, nada é apagado)');
    for (const c of leftovers.values()) log(`   - ${c.name} [${c.parent?.name || 'sem categoria'}]${isVoice(c) ? ' (voz)' : ''}`);
    const oldCats = guild.channels.cache.filter(c => isCategory(c) && !usedCats.has(c.id));
    log('\n## Categorias fora do layout');
    for (const c of oldCats.values()) log(`   - ${c.name} (${guild.channels.cache.filter(x => x.parentId === c.id).size} sala(s))`);
    if (warnings.length) { log('\n## ⚠️ Avisos'); warnings.forEach(w => log(`   - ${w}`)); }

    // ---------- Ordem ----------
    if (APPLY) {
      await guild.channels.fetch();
      const cats = finalCats.filter(Boolean);
      const rest = [...oldCats.values()].sort((a, b) => a.rawPosition - b.rawPosition);
      await guild.channels.setPositions([...cats, ...rest].map((c, i) => ({ channel: c.id, position: i })));
      for (const { cat, ordered } of orderPlan) {
        if (!cat || !ordered.length) continue;
        const texts = ordered.filter(c => !isVoice(c));
        const voices = ordered.filter(isVoice);
        await guild.channels.setPositions([...texts, ...voices].map((c, i) => ({ channel: c.id, position: i })));
      }
      log('\n🎉 Novo layout aplicado.');
    } else {
      log('\nℹ️ Nada foi alterado. Para aplicar: node scripts/v2/reorganizar.js --apply');
    }
    fs.writeFileSync(path.join(dir, `${APPLY ? 'aplicado' : 'plano'}-${stamp}.txt`), out.join('\n'), 'utf8');
  } catch (err) {
    console.error('Erro:', err);
    process.exitCode = 1;
  } finally {
    client.destroy();
  }
});

function saveBackup(guild, file) {
  const ow = c => c.permissionOverwrites ? c.permissionOverwrites.cache.map(o => ({ id: o.id, type: o.type, allow: o.allow.bitfield.toString(), deny: o.deny.bitfield.toString() })) : [];
  const data = {
    guild: { id: guild.id, name: guild.name },
    roles: guild.roles.cache.map(r => ({ id: r.id, name: r.name, color: r.hexColor, position: r.position, hoist: r.hoist, permissions: r.permissions.bitfield.toString() })),
    channels: guild.channels.cache.map(c => ({
      id: c.id, name: c.name, type: c.type, parentId: c.parentId, position: c.rawPosition, topic: c.topic ?? null, overwrites: ow(c)
    })),
    // quem tem cada cargo de acesso (para desfazer a limpeza do Amigos, etc.)
    memberRoles: guild.members.cache.filter(m => !m.user.bot).map(m => ({ id: m.id, tag: m.user.tag, roles: m.roles.cache.filter(r => r.id !== guild.id).map(r => r.id) }))
  };
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
}

client.login(process.env.DISCORD_TOKEN);
