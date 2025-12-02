const express = require('express');
const router = express.Router();
const combineService = require('../services/combineService');

// POST /combine
// body: { atoms: [{ symbol: "H", count: 2 }, { symbol: "O", count: 1 }], mode?: "strict"|"lenient" }
router.post('/', (req, res) => {
  try {
    const { atoms, mode } = req.body;

    if (!Array.isArray(atoms) || atoms.length === 0) {
      return res.status(400).json({ error: 'O corpo da requisição deve conter um array "atoms" não-vazio.' });
    }

    const sanitizedAtoms = [];
    for (const atom of atoms) {
      if (!atom || typeof atom !== 'object') {
        return res.status(400).json({ error: 'Cada item no array "atoms" deve ser um objeto.' });
      }

      const { symbol, count } = atom;

      if (!symbol || typeof symbol !== 'string' || symbol.trim() === '') {
        return res.status(400).json({ error: 'Cada átomo deve ter uma propriedade "symbol" (string não-vazia).' });
      }
      
      const parsedCount = count === undefined ? 1 : parseInt(count, 10);
      if (isNaN(parsedCount) || parsedCount <= 0) {
        return res.status(400).json({ error: `O "count" para o símbolo "${symbol}" deve ser um número inteiro positivo.` });
      }

      sanitizedAtoms.push({ symbol: symbol.trim(), count: parsedCount });
    }

    const result = combineService.combine(sanitizedAtoms, { mode: mode === 'lenient' ? 'lenient' : 'strict' });
    return res.json(result);
  } catch (err) {
    // O logger é injetado na requisição pelo pino-http
    req.log.error(err, 'ERROR /combine');
    // Evita vazar detalhes do erro para o cliente em produção
    return res.status(500).json({ error: 'Erro interno no servidor' });
  }
});

module.exports = router;
