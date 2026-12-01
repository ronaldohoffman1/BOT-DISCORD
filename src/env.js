require('dotenv').config({ quiet: true });

/**
 * Nomes das variáveis (um por bot, para não confundir):
 *
 *   Akaza      → DISCORD_TOKEN_AKAZA      e CLIENT_ID_AKAZA
 *   Kokushibo  → DISCORD_TOKEN_KOKUSHIBO  e CLIENT_ID_KOKUSHIBO
 *   Servidor   → GUILD_ID
 *
 * Os nomes antigos continuam funcionando se os novos não existirem:
 *   DISCORD_TOKEN / CLIENT_ID (Akaza) e NEMON_DISCORD_TOKEN / NEMON_CLIENT_ID (Kokushibo).
 * O resto do código lê os nomes antigos, então aqui os novos são copiados para eles.
 */
const clean = v => (typeof v === 'string' ? v.trim().replace(/^["']|["']$/g, '') : v);
const alias = [
  ['DISCORD_TOKEN_AKAZA', 'DISCORD_TOKEN'],
  ['CLIENT_ID_AKAZA', 'CLIENT_ID'],
  ['DISCORD_TOKEN_KOKUSHIBO', 'NEMON_DISCORD_TOKEN'],
  ['CLIENT_ID_KOKUSHIBO', 'NEMON_CLIENT_ID']
];
for (const [novo, antigo] of alias) {
  if (process.env[novo]) process.env[antigo] = clean(process.env[novo]);
}

// Um token com mais de uma linha (erro comum ao colar no painel) invalida o login: avisa com clareza
for (const nome of ['DISCORD_TOKEN', 'NEMON_DISCORD_TOKEN']) {
  const v = process.env[nome];
  if (v && /[\r\n\s]/.test(v)) {
    console.error(`❌ A variável do token (${nome}) tem espaço ou quebra de linha. Cole só o token, numa linha.`);
    process.env[nome] = v.split(/\s+/)[0];
  }
}
