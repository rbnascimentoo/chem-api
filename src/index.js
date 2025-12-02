require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const logger = require('./logger');
const pinoHttp = require('pino-http');
const fs = require('fs');
const path = require('path');

const combineRouter = require('./routes/combine');

// Carrega os dados dos elementos uma única vez na inicialização (cache em memória)
function loadElementsData() {
  const elementsPathCandidates = [
    path.join(__dirname, 'data', 'elements.json'),
    path.join(__dirname, '..', 'data', 'elements.json'),
    path.resolve(process.cwd(), 'data', 'elements.json'),
    path.resolve(process.cwd(), 'src', 'data', 'elements.json')
  ];
  const pFound = elementsPathCandidates.find(p => fs.existsSync(p));
  if (!pFound) throw new Error('Arquivo de dados elements.json não foi encontrado durante a inicialização.');
  return JSON.parse(fs.readFileSync(pFound, 'utf8'));
}
const elementsData = loadElementsData();

const app = express();

const limiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutos
	max: 100, // limita cada IP a 100 requisições por janela
	standardHeaders: true, // Retorna a informação do limite nos headers `RateLimit-*`
	legacyHeaders: false, // Desabilita os headers `X-RateLimit-*`
});

app.use(helmet());
app.use(pinoHttp({ logger }));
app.use(cors());
app.use(express.json());

// health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', ts: Date.now() });
});

app.use(limiter);

app.get('/elements', (req, res) => {
  // Retorna os dados pré-carregados do cache em memória
  return res.json(elementsData);
});

// rota de combinação
app.use('/combine', combineRouter);

app.get('/', (req, res) => res.send('chem-api — alive ✨'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => logger.info(`🔥 API rodando na porta :${PORT}`));
