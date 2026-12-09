import express from 'express';
import { createAuthRouter } from './auth.js';
import { bancoDaSessao } from './session.js';
import { conferirModulo } from './moduloLiberado.js';
import { createApoioRouter } from './apoio.js';
import { createDavsRouter } from './davs.js';
import { createNaturezasRouter } from './naturezas.js';
import { createVendedoresRouter } from './vendedores.js';
import { createPlanosRouter } from './planos.js';
import { createIntermediadoresRouter } from './intermediadores.js';
import { createPessoasRouter } from './pessoas.js';
import { createVendasRouter } from './vendas.js';
import { createNotasRouter } from './notas.js';
import { createPesquisasRouter } from './pesquisas.js';
import { createDav180Router } from './dav180.js';
import { createRequisicoesRouter } from './requisicoes.js';

/**
 * App Express só com a API (/api/*). Usado pelo servidor local (server.ts), que põe o front-end por cima,
 * e pela função da Vercel (api/index.ts).
 */
export function createApp() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.use('/api', bancoDaSessao);
  app.use('/api', conferirModulo); // módulo liberado para a empresa e o usuário (BM-Master)
  app.use('/api', createAuthRouter());
  app.use('/api', createApoioRouter());
  app.use('/api', createDavsRouter());
  app.use('/api', createNaturezasRouter());
  app.use('/api', createVendedoresRouter());
  app.use('/api', createPlanosRouter());
  app.use('/api', createIntermediadoresRouter());
  app.use('/api', createPessoasRouter());
  app.use('/api', createVendasRouter());
  app.use('/api', createNotasRouter());
  app.use('/api', createPesquisasRouter());
  app.use('/api', createDav180Router());
  app.use('/api', createRequisicoesRouter());

  // API desconhecida: 404 em JSON em vez de cair no index.html
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Rota não encontrada' }));
  return app;
}
