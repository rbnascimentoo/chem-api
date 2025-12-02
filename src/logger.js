const pino = require('pino');

// Configuração do logger.
// Em desenvolvimento (se NODE_ENV não for 'production'), usa um formato mais legível ('pino-pretty').
// Em produção, usa o formato JSON padrão, que é mais performático.
const logger = pino({
  // Em desenvolvimento (se NODE_ENV não for 'production'), usa um formato mais legível ('pino-pretty').
  transport: process.env.NODE_ENV !== 'production'
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:dd-mm-yyyy HH:MM:ss',
          ignore: 'pid,hostname',
        },
      }
    : undefined,
  // Em produção, usa o formato JSON padrão e oculta informações sensíveis.
  redact: ['req.headers.authorization', 'req.headers.cookie'],
});

module.exports = logger;
