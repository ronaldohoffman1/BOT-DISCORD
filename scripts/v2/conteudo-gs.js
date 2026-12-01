/**
 * Conteúdo dos guias de evolução (lado ASMODIANO).
 * Regra de idioma: nomes do jogo ficam em inglês. Só traduzimos entre parênteses palavras comuns
 * (cinto, colar, anel...) — não há tradução oficial publicada para a maioria dos termos do Aion 2.
 */
const GOLD = 0xD4AF37;

const progressao = [
  {
    title: '📈 PROGRESSÃO DE GS — DO 0 AO 3.000+',
    color: GOLD,
    description:
      'Guia por faixa de **GS** (Gear Score) para quem joga de **Asmodian**. Siga a ordem: cada faixa libera o conteúdo da próxima.\n\n' +
      '**0 → 700** — Level 45 pela campanha\n' +
      '**700 → 1.000** — Krao Cave, Draupnir Conquest\n' +
      '**1.000 → 1.400** — The Abyss, Ascension Trial, fim da história\n' +
      '**1.400 → 2.100** — Vakron Sky Island, Urugugu Canyon, Transcendence 1 e 2\n' +
      '**2.100 → 2.500** — Ferocious Horn Den, Fire Temple Conquest\n' +
      '**2.500 → 2.800** — Transcendence 4, Conquests no modo Hard\n' +
      '**2.800 → 3.000+** — Ludra (Normal/Hard), Fire Temple e Horn Den (Hard)\n\n' +
      '🔁 Economize Kina: veja **#truque-gear-transfer**\n⚠️ Não perca recurso: veja **#erros-que-atrasam**'
  },
  {
    title: '🌱 0 → 700 GS · Chegar ao level 45',
    color: 0x95A5A6,
    description:
      '• Faça a **campanha principal** até o **level 45** (~700 GS).\n' +
      '• Não gaste recursos pesados antes disso: o maior salto vem na faixa seguinte, preenchendo espaços vazios.'
  },
  {
    title: '1️⃣ 700 → 1.000 GS · Fechando os slots básicos',
    color: 0x2ECC71,
    description:
      '**Libera:** Krao Cave, Draupnir Conquest\n**Foco:** preencher slots vazios, Clash Runes, Daevanion Crystals e Spiritforged +10\n\n' +
      '• **Clash Runes (+80 GS imediatos):** em **Altgard**, faça as missões que dão duas Clash Runes (+40 GS cada). Complete *The Future Within the Past* e a cadeia dos *Hugo Mercenaries*, que termina em *An Old Promise*. **Regra de ouro:** encante cada runa só até **+1**; a partir do +2 a falha destrói o item.\n' +
      '• **Daevanion Crystals (+1 GS por cristal gasto):** limpe as missões regionais (58 cristais, incluindo 7 do Spacetime Rift) e as 61 Sealed Dungeons do mapa inicial (122 cristais). Gaste tudo no Daevanion board.\n' +
      '• **Acessórios e arma inicial:** faça as quests regionais para preencher brincos (earrings), colar (necklace), anéis (rings) e pulseira (bracelet). Suba a arma **Spiritforged** para **+10** e deixe o resto dos equipamentos de quest em **+5**.\n' +
      '• **Belt (cinto) e Amulet (amuleto):** encante os dois até **+10** e use o **Substance Morph** (`Alt + H`) para evoluir para **Epic** (+23 GS cada).\n' +
      '• **Manastones:** preencha todos os sockets (encaixes) só com pedras **brancas ou verdes** baratas.'
  },
  {
    title: '2️⃣ 1.000 → 1.400 GS · The Abyss e set de transição',
    color: 0x3498DB,
    description:
      '**Libera:** The Abyss, Ascension Trial, fim da história\n**Foco:** set Liberator, Belt e Amulet Unique\n\n' +
      '• **Finalize a campanha e o set base:** termine a história principal para pegar a pulseira (bracelet) da MSQ e complete o conjunto **Liberator**.\n' +
      '• **Belt (cinto) e Amulet (amuleto) para Unique:** leve de Epic +0 para **Epic +10** (cerca de 1.579.000 Kina e 63.060 Enhance Stones) e faça o Morph para **Unique +0** (+29 GS cada). **Pare o upgrade deles aqui** até chegar nos 2.800 GS.\n' +
      '• **Fontes extras de Daevanion Crystals:** **Nightmare Trade Shop** (aba Growth, 50 cristais) e **Shugo Festival Shop** (aba Consumables, 50 cristais). Junte também as 200 penas de **Lower Reshanta** para trocar por +36 cristais no **Abyss Monolith**.\n' +
      '• **Krao Cave e Draupnir (Conquest):** as duas dão caixas de recompensa (pity box) para fechar peças amarelas/épicas se ainda faltar slot para bater 1.400.'
  },
  {
    title: '3️⃣ 1.400 → 2.100 GS · Vakron, Urugugu e Arcana',
    color: 0x9B59B6,
    description:
      '**Libera:** Vakron Sky Island, Urugugu Canyon, Transcendence 1 e 2\n**Foco:** equipamentos iLvl 70, Chalice e cartas Arcana Epic\n\n' +
      '• **Rota de masmorras (iLvl 70):** as duas dão uma recompensa fixa (voucher/pity) a cada **21 coletas**.\n' +
      '　1. **Vakron Sky Island (Conquest):** foque aqui primeiro, para as peças de armadura e o **Guard** (use o voucher garantido se ele não dropar).\n' +
      '　2. **Urugugu Canyon (Conquest):** depois migre para cá, para as armas e os acessórios **Aulamus**.\n' +
      '• **1.600 GS — Transcendence Stage 1 e Arcana:** o foco passa a ser preencher os **5 slots de Arcana** e craftar o **Chalice** primeiro. Só de preencher os 5 slots com cartas verdes já são **+200 GS**.\n' +
      '• **1.900 GS — Transcendence Stage 2:** troque as cartas comuns/verdes por cartas **Epic** (+40 GS de diferença sobre uma carta comum).\n' +
      '• **Empurrão final para 2.100:** se faltar pouco, suba só o **Vakron Guard** e a arma **Aulamus** para **+12**. Deixe as outras peças no máximo em +10 e **não gaste recurso re-rolando linhas de status (Soul Binding)** ainda: tudo será trocado no próximo degrau.'
  },
  {
    title: '4️⃣ 2.100 → 2.500 GS · Equipamentos endgame (iLvl 86)',
    color: 0xE67E22,
    description:
      '**Libera:** Ferocious Horn Den, Fire Temple Conquest\n**Foco:** equipamentos iLvl 86 (arma do Fire Temple, armadura e Guard do Horn Den)\n\n' +
      'Aos 2.100 você entra no loop definitivo de equipamentos de masmorra (iLvl 86), que acompanha você até os 3.000 GS.\n\n' +
      '• **Ferocious Horn Den & Fire Temple (Conquest):** a **arma (weapon)** vem do **Fire Temple** (ou crafting); o **Guard** e as peças de **armadura (armor)** vêm do **Ferocious Horn Den**.\n' +
      '• **Otimização de upgrade:** leve as peças iLvl 86 para **+10**. Como você vai usar esse set por bastante tempo, já vale começar a ajustar linhas de status ofensivas (**Combat Speed**, **Critical**) na arma, no Guard e nos acessórios.\n' +
      '• **Pule o Transcendence Stage 3:** aos 2.200 GS ele abre, mas o custo-benefício não compensa. Continue farmando Conquest para melhorar os itens iLvl 86 até **2.500 GS** (faça no máximo poucas runs no Stage 3 se faltarem 10–15 GS para subir o nível das cartas atuais).'
  },
  {
    title: '5️⃣ 2.500 → 2.800 GS · Cartas Unique e Conquests Hard',
    color: 0xE74C3C,
    description:
      '**Libera:** Transcendence 4, Conquests no modo Hard\n**Foco:** 5 cartas Arcana Unique, Chalice Unique e Ariel Fragments\n\n' +
      'Essa faixa quase não depende de drop de armadura: o objetivo é maximizar sistemas passivos e cartas.\n\n' +
      '• **Transcendence Stage 4 (+140 GS potenciais):** aberto aos 2.500 GS. Farme até conseguir **5 cartas Arcana Unique** (alimentando as cartas repetidas para subir o nível delas até o **nível 4**) e evolua seu **Chalice para Unique**.\n' +
      '• **Conquests no modo Hard (+120 GS):**\n' +
      '　– Aos **2.600 GS:** Krao Cave e Draupnir no **Hard**.\n' +
      '　– Aos **2.700 GS:** Urugugu Canyon e Vakron Sky Island no **Hard**.\n' +
      '　– **Objetivo:** você não vai pelos equipamentos, mas pelos **Ariel Fragments** (viram Daevanion Crystals). Cada par de masmorras Hard rende cerca de **+60 GS** em nós de cristal.'
  },
  {
    title: '6️⃣ 2.800 → 3.000+ GS · Breakthrough (Amplify) e Ludra',
    color: 0xF1C40F,
    description:
      '**Libera:** Ludra (Normal, com recompensa semanal), Fire Temple e Horn Den (Hard)\n**Foco:** Belt/Amulet Unique +10, peças iLvl 86 em +15 e Amplify nível 3\n\n' +
      '• **Finalize Belt (cinto) e Amulet (amuleto) (+20 GS):** pegue os que estavam parados em Unique +0 e leve os dois para **Unique +10** (+10 GS cada).\n' +
      '• **Breakthrough / Amplify (+180 GS):** equipamentos iLvl 86 podem passar do **+15** usando **Amplify Stones** (criadas no Substance Morph com 4 Amplify Stone Fragments + 2.500 Enhance Stones).\n' +
      '• **A conta para 3.000 GS:** suba cerca de **9 peças iLvl 86** para **+15** e **Amplify nível 3** (+20 GS por peça). Farme os fragmentos no **Transcendence Stage 4** (3 por coleta) e nas **Conquests Hard** (1 por coleta).\n' +
      '• **Transição para Craft (3.000+):** aqui o teto das masmorras é atingido. Os próximos upgrades vêm de itens **Crafted** (iLvl 94 a 102), começando por **Necklace (colar), Ring (anel) e Weapon (arma)**.'
  }
];

const gearTransfer = [
  {
    title: '🔁 TRUQUE DO GEAR TRANSFER (iLvl 36 → 86)',
    color: GOLD,
    description:
      'O maior segredo para economizar milhões de Kina e dezenas de milhares de **Enhance Stones** na reta final rumo aos **3.000 GS**.\n\n' +
      'Encantar um item **iLvl 36** custa cerca de **58% a 60% menos** por clique do que um iLvl 86. Então você sobe o item barato e **transfere** o encantamento para o item 86.\n\n' +
      '```\n' +
      'Etapa (+0 → +15)      iLvl 36        iLvl 86        Economia\n' +
      'Kina                  ~5,3M a 6M     ~12,6M a 18M+  ~7M a 12M por peça\n' +
      'Enhance Stones        ~67.300        ~160.750       ~93.400 por peça\n' +
      'Clique +14 → +15      660.000        1.570.000      910.000 por falha\n' +
      '```'
  },
  {
    title: '📋 Passo a passo',
    color: 0x3498DB,
    description:
      '**1. Consiga peças Unique (douradas) de iLvl 36.** Como Asmodian, procure o set **Fantasy** (dropa em campo aberto/World Bosses ou no Marketplace) ou **Tranquility** (dropa no Abyss ou vem nos baús de Shugo Festival e Duty Quests). A peça precisa ser **Unique** e do **mesmo slot** (ou mesmo tipo de arma) do item iLvl 86 que você vai usar no endgame.\n\n' +
      '**2. Faça o Soul Bind ANTES de upar.** Dê Soul Bind na peça iLvl 36 para revelar as **4 linhas** de status. Como as peças 36 são baratas, dá para comprar/dropar várias e dar Soul Bind até achar uma com 1 ou 2 linhas boas para a sua classe (ex: **Combat Speed**, **Weapon Damage Boost**, **Critical**). As que vierem ruins não são perdidas: guarde para o passo 4.\n\n' +
      '**3. Encante a peça 36 escolhida até +15.** Itens iLvl 36 não aceitam Amplify (Breakthrough acima do +15), então o limite deles é o +15.\n\n' +
      '**4. Fabrique as Transfer Stones.** Abra o **Substance Morph** (`Alt + H`) e transforme as peças Unique sobressalentes (com status ruins) em **Transfer Stones**. Para transferir de um item iLvl 36 (Tier 1) para um equipamento iLvl 86 como **Enraged Kromede** ou **Nuakum** (Tier 3), você precisa de **2 Transfer Stones**.\n\n' +
      '**5. Execute o Gear Transfer para o item iLvl 86 (+0).** Vá na aba **Enhancement → Gear Transfer**. Coloque a peça 36 (+15) como doadora (ela é destruída) e a peça 86 (+0) como receptora.\n' +
      '• 100% de sucesso e **sem custo de Kina** (só as 2 pedras).\n' +
      '• Seu item 86 vira **+15 na hora**.\n' +
      '• As linhas de Soul Binding são transferidas e **escalam para o nível 86** (ex: ~8% de Combat Speed no 36 vira ~11–12% no 86).\n\n' +
      '**6. Finalize no item 86.** Só depois da transferência faça o **Amplify (nível 3)** e encaixe as **Manastones** definitivas.'
  },
  {
    title: '⚠️ 4 regras críticas para não perder recurso',
    color: 0xE74C3C,
    description:
      '**1. Regra da peça virgem (one-shot).** Um equipamento só pode receber transferência de um Tier inferior (ex: 36 → 86) **uma única vez**, e só se nunca tiver recebido antes.\n\n' +
      '**2. Não transfira para um item 86 já upado.** O nível de encantamento do doador **substitui** o do receptor (não soma). Se transferir um +15 para um 86 que já estava +10, você joga fora o recurso gasto. **Sempre transfira para um item 86 em +0.**\n\n' +
      '**3. Cuidado com armas do Fire Temple (Enraged Kromede).** Peças Unique iLvl 36 têm **4 linhas**, mas a Enraged Kromede (iLvl 86) tem só **3**. Ao transferir 4 para 3, o jogo **apaga 1 linha aleatória**. Tenha pelo menos **2 linhas excelentes** na arma 36 antes de transferir. (Armaduras Nuakum, armas do Abyss e itens Crafted têm 4 ou 5 linhas, então mantêm todas.)\n\n' +
      '**4. Manastones e Soul Fuse são perdidos.** O Gear Transfer **não** transfere Manastones encaixadas nem linhas de **Philosopher\'s Stone (Soul Fuse)**. Nunca coloque pedras caras no item iLvl 36.'
  }
];

const erros = [
  {
    title: '⚠️ ERROS QUE ATRASAM SUA PROGRESSÃO',
    color: 0xE74C3C,
    description:
      '• **Não gaste Manastones amarelas (Unique) em gear de masmorra.** Use pedras verdes/azuis no set iLvl 86 e guarde as melhores exclusivamente para peças **Crafted** de iLvl 94+.\n\n' +
      '• **Não passe do +10 em itens temporários.** Exceção: arma/Guard do nível 70 (até +12, se necessário) e Belt (cinto)/Amulet (amuleto) para fazer o Morph. Segurar o encantamento em +10 economiza milhões de Kina para o momento do **Breakthrough** (+15/Amplify).\n\n' +
      '• **Não re-role linhas de status (Soul Binding) em itens que vão ser trocados.** Espere chegar no set iLvl 86.\n\n' +
      '• **Não encante Clash Runes além de +1.** A partir do +2, a falha destrói o item.\n\n' +
      '• **Não perca tempo no Transcendence Stage 3.** O custo-benefício não compensa: vá direto para Conquest e depois Stage 4.\n\n' +
      '• **Nunca transfira para um item 86 já upado** (veja **#truque-gear-transfer**).'
  }
];

module.exports = {
  posts: [
    { channelSlug: 'progressaodegs', messages: progressao },
    { channelSlug: 'truquegeartransfer', messages: gearTransfer },
    { channelSlug: 'errosqueatrasam', messages: erros }
  ]
};
