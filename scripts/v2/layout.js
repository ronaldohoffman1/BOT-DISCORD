/**
 * Layout NOVO do servidor Fight Kings.
 *
 * access:
 *   "public"   → todos veem (inclusive quem acabou de entrar, sem cargo)
 *   "members"  → só Legionário, Amigos e liderança
 *   "staff"    → só liderança (Gods, Comandante, Sub comandante, Oficial de Elite)
 *
 * Dentro de "members", uma sala com guest:true também fica visível ao 🎟️┃Convidado.
 *
 * Cada sala:
 *   match      → nomes (sem emoji/acento/pontuação) que identificam a sala que JÁ existe.
 *                Sala existente é só MOVIDA e tem a visibilidade ajustada. Nunca é renomeada nem apagada.
 *   optional   → só move se existir; nunca cria.
 *   readOnly   → só o bot escreve (usado nas salas de texto novas)
 *   botBound   → o bot procura essa sala pelo nome (palavra-chave). NÃO pode ser renomeada.
 *
 * CUIDADO: nenhuma sala NOVA pode conter no nome: presenca, anuncios, advertencias, hierarquia,
 * chat-guilda, convocacao-pve/pvp, evento-pve/pvp (o bot acharia a sala errada).
 */
const { classes } = require('../../src/config');

const GUIA_CLASSES = classes.map(c => ({
  name: c.channel, type: 'text', readOnly: true, optional: true, match: [c.en.toLowerCase().replace(/[^a-z]/g, '')],
  topic: `${c.name.split('┃')[1]} (${c.en}) — builds PvE e PvP, vídeos e links`
}));

module.exports = {
  // Categorias na ordem em que aparecem
  categories: [
    {
      name: '👋┃ENTRADA', match: ['saudacoes', 'entrada'], access: 'public',
      channels: [
        { name: '👋・boas-vindas', type: 'text', readOnly: true, match: ['boasvindas'], botBound: true },
        { name: '📜・regras', type: 'text', readOnly: true, match: ['regras'], botBound: true },
        { name: '🎭・escolha-de-classe', type: 'text', readOnly: true, match: ['escolhadeclasse', 'escolhadecargos'], botBound: true }
      ]
    },
    {
      // Categoria existente, criada pelo bot (/criar-categoria acha por "fight kings"): NÃO renomear
      name: '🏰 FIGHT KINGS', match: ['fightkings'], access: 'members', botBound: true, patchChildren: true,
      channels: [
        { name: '📢・avisos-rotações-aion2', type: 'text', readOnly: true, match: ['avisosrotacoesaion2', 'avisosaion2'], botBound: true, optional: true },
        { name: '💬・chat-guilda', type: 'text', match: ['chatguilda'], botBound: true, optional: true },
        { name: '🏛️・hierarquia', type: 'text', match: ['hierarquia', 'hierarquiaregistrodealts'], botBound: true, optional: true },
        { name: '💎・vantagem-vip', type: 'text', match: ['vantagemvip'], optional: true }
      ]
    },
    {
      // Categoria do bot (/criar-categoria acha por "comando" / "eventos"): NÃO renomear
      name: '⚔️ COMANDO & EVENTOS', match: ['comandoeventos', 'comandoeeventos'], access: 'members', botBound: true, patchChildren: true,
      channels: []
    },
    {
      name: '🐉┃PVE', match: ['pveraid', 'pve'], access: 'members',
      channels: [
        { name: '📋・lfg-pve', type: 'text', topic: 'Procurando grupo para PvE? Chame aqui: conteúdo, classe e GS.' },
        { name: '📋・lfg-ludra-santuário', type: 'text', guest: true, topic: 'Procurando grupo para Ludra ou Santuário. Convidados também podem usar.' },
        { name: '📖・guia-ludra-santuário', type: 'text', guest: true, readOnly: true, topic: 'Dicas de Ludra e Santuário – Purificação da Erosão' },
        { name: '🐉・PvE 1', type: 'voice', match: ['pve1', 'aionpve', 'aionpt1'], moveFrom: true },
        { name: '🐉・PvE 2', type: 'voice', match: ['pve2', 'aionfarm', 'aionpt2'], moveFrom: true },
        { name: '🐉・PvE 3', type: 'voice', match: ['pve3'] },
        { name: '🐉・PvE 4', type: 'voice', match: ['pve4'] },
        { name: '🐲・Ludra Normal', type: 'voice', guest: true, match: ['ludranormal'] },
        { name: '🐲・Ludra Hard', type: 'voice', guest: true, match: ['ludrahard'] },
        { name: '🏛️・Santuário – Purificação da Erosão 1', type: 'voice', guest: true, match: ['santuariopurificacaodaerosao1'] },
        { name: '🏛️・Santuário – Purificação da Erosão 2', type: 'voice', guest: true, match: ['santuariopurificacaodaerosao2'] },
        { name: '🔥・Raid 1', type: 'voice', match: ['raid1'] },
        { name: '🔥・Raid 2', type: 'voice', match: ['raid2'] },
        { name: '🔥・Raid 3', type: 'voice', match: ['raid3'] }
      ]
    },
    {
      name: '⚔️┃PVP', match: ['pvpguerra', 'pvp'], access: 'members',
      channels: [
        { name: '📋・lfg-pvp', type: 'text', topic: 'Procurando grupo para PvP / arena? Chame aqui.' },
        { name: '⚔️・PvP 1', type: 'voice', match: ['pvp1', 'aionpvpraid'], moveFrom: true },
        { name: '⚔️・PvP 2', type: 'voice', match: ['pvp2'] },
        { name: '⚔️・PvP 3', type: 'voice', match: ['pvp3'] },
        { name: '⚔️・PvP 4', type: 'voice', match: ['pvp4'] }
      ]
    },
    {
      name: '🏰┃GUERRA, CERCO & NAHMA', match: ['guerracerconahma'], access: 'members',
      channels: [
        { name: '🏰・guerra-de-facções', type: 'text', match: ['guerradefaccoes'], topic: 'Chamadas e estratégia para a guerra Elyos x Asmodianos (Abismo, fortalezas, invasões)' },
        { name: '🗺️・marcações-cerco', type: 'text', match: ['marcacoescerco'], topic: 'Marcações e posições do Cerco ao Artefato' },
        { name: '👹・horários-nahma', type: 'text', match: ['horariosnahma'], topic: 'Horários e chamadas do boss Nahma' },
        // A sala "Guerra de Facções 1" existente vira a única sala de guerra (a 2 e a 3 sobram, não são apagadas)
        { name: '🏰・Guerra de Facções', type: 'voice', match: ['guerradefaccoes1', 'guerradefaccoesvoz'], renameExisting: true },
        { name: '👹・Boss Nahma', type: 'voice', match: ['bossnahma'] }
      ]
    },
    {
      name: '📖┃GUIA & EVOLUÇÃO', match: ['guiadasclasses', 'guiaevolucao'], access: 'members', readOnlyCategory: true,
      channels: [
        { name: '📈・progressão-de-gs', type: 'text', readOnly: true, match: ['progressaodegs'], topic: 'Do 0 ao 3.000+ GS: o que fazer em cada faixa' },
        { name: '🔁・truque-gear-transfer', type: 'text', readOnly: true, match: ['truquegeartransfer'], topic: 'Como economizar Kina e Enhance Stones com o Gear Transfer' },
        { name: '⚠️・erros-que-atrasam', type: 'text', readOnly: true, match: ['erroscomuns', 'erroscomunsqueatrasam', 'erroqueatrasam'], topic: 'Erros que atrasam sua evolução' },
        { name: '🔗・builds-e-sites', type: 'text', readOnly: true, match: ['buildsesites'], topic: 'Sites de builds e ferramentas (Notmeter, Kisk, Questlog)' },
        ...GUIA_CLASSES
      ]
    },
    {
      name: '🎙️┃SOCIAL & AFK', match: ['comunidade', 'social', 'socialafk'], access: 'members',
      channels: [
        { name: '💬・geral', type: 'text', match: ['geral'] },
        { name: '🍻・taverna', type: 'text', match: ['taverna'], optional: true },
        { name: '🎵・toque-sua-música', type: 'text', match: ['toquesuamusica'] },
        { name: '🔊・Bate Papo 1', type: 'voice', match: ['batepapo1', 'batepapo'] },
        { name: '🔊・Bate Papo 2', type: 'voice', match: ['batepapo2'] },
        { name: '🔊・Bate Papo 3', type: 'voice', match: ['batepapo3'] },
        { name: '🎮・Jogando', type: 'voice', match: ['jogando'] },
        { name: '💤・Ausente (AFK)', type: 'voice', match: ['ausenteafk'], optional: true }
      ]
    },
    {
      name: '📺┃MÍDIA', match: ['midia'], access: 'members',
      channels: [
        { name: '🔴・lives', type: 'text', match: ['lives'] },
        { name: '🎬・vídeos', type: 'text', match: ['videos'] },
        { name: '📸・prints-e-clipes', type: 'text', match: ['printseclipes', 'clipesaion'], moveFrom: true }
      ]
    },
    {
      name: '🧳┃VISITANTES', match: ['visitantes'], access: 'public',
      channels: [
        { name: '👋・visitantes-início', type: 'text', readOnly: true, match: ['visitantesinicio'], topic: 'Chegou agora? Aqui está o caminho: recrutamento, grupo para Ludra/Santuário e como falar com a liderança.' },
        { name: '📝・recrutamento', type: 'text', match: ['recrutamento'], topic: 'Quer entrar na legião? Apresente-se: nick, classe, nível/GS e horários' },
        { name: '🙋・procuro-clã', type: 'text', match: ['procuroclan', 'procuroclã'], optional: true, topic: 'Jogadores procurando legião' },
        { name: '💬・chat-visitantes', type: 'text', match: ['chatvisitantes'], topic: 'Bate-papo para quem está chegando' },
        { name: '🎙️・Recrutamento', type: 'voice', match: ['recrutamento'] },
        { name: '⏳・Aguardando ser puxado', type: 'voice', match: ['aguardandoserpuxado'] }
      ]
    },
    {
      name: '🔒┃LIDERANÇA', match: ['lideranca', 'privado'], access: 'staff',
      channels: [
        { name: '💬・bate-papo-oficiais', type: 'text', match: ['batepapooficiais', 'batepapo'], topic: 'Conversa privada: Comandante, Sub comandante e Oficiais' },
        { name: '📋・pauta-da-reunião', type: 'text', match: ['pautadareuniao'], topic: 'Assuntos para a próxima reunião da liderança' },
        { name: '🎙️・Reunião dos Oficiais', type: 'voice', match: ['reuniaodosoficiais', 'saladereuniao'] }
      ]
    }
  ],

  // Cargos que enxergam as salas "members"
  memberRoles: ['🪽┃Legionário', '🤝┃Amigos'],
  // Cargos da liderança (salas "staff" e também veem tudo)
  staffRoles: ['👑┃Gods', '👑┃Comandante', 'Sub comandante', '⚜️┃Oficial de Elite'],
  guestRole: { name: '🎟️┃Convidado', color: '#1ABC9C' },
  // Cargo que dava acesso no modelo antigo: o overwrite dele é removido das salas
  oldGateRole: '🎮┃Aion 2',
  // Bot de música (Jockie, ID de scripts/setup-music.js): precisa ver e entrar nas salas de voz
  extraBotRoleIds: ['1556563016927936613']
};
