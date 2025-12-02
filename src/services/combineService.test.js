const { combine } = require('./combineService');

describe('combineService', () => {

  // Teste para uma combinação simples e válida (Água)
  test('deve combinar H2 e O para formar Água (H2O)', () => {
    const atoms = [{ symbol: "H", count: 2 }, { symbol: "O", count: 1 }];
    const result = combine(atoms);
    
    expect(result.valid).toBe(true);
    expect(result.formula).toBe('H2O');
    expect(result.name).toBe('Água');
    expect(result.unfinished.length).toBe(0);
  });

  // Teste para uma molécula orgânica conhecida (Metano)
  test('deve combinar C e H4 para formar Metano (CH4)', () => {
    const atoms = [{ symbol: "C", count: 1 }, { symbol: "H", count: 4 }];
    const result = combine(atoms);

    expect(result.valid).toBe(true);
    expect(result.formula).toBe('CH4');
    expect(result.name).toBe('Metano');
    expect(result.unfinished.length).toBe(0);
  });

  // Teste para uma combinação inválida
  test('não deve combinar H e He pois a valência não fecha', () => {
    const atoms = [{ symbol: "H", count: 1 }, { symbol: "He", count: 1 }];
    const result = combine(atoms);

    expect(result.valid).toBe(false);
    expect(result.formula).toBe('HHe');
    expect(result.unfinished.length).toBeGreaterThan(0);
    expect(result.message).toContain('Falhou');
  });

  // Teste para o modo "lenient"
  test('deve retornar uma combinação válida no modo "lenient" para um radical simples', () => {
    // OH é um radical (hidroxila), tem 1 elétron desemparelhado
    const atoms = [{ symbol: "O", count: 1 }, { symbol: "H", count: 1 }];
    const strictResult = combine(atoms, { mode: 'strict' });
    const lenientResult = combine(atoms, { mode: 'lenient' });

    // No modo estrito, deve falhar
    expect(strictResult.valid).toBe(false);
    
    // No modo leniente, deve ser válido
    expect(lenientResult.valid).toBe(true);
    expect(lenientResult.formula).toBe('HO');
    expect(lenientResult.message).toContain('Combinação possível');
  });

  // Teste para um único átomo
  test('deve lidar com um único átomo (monoatomic)', () => {
    const atoms = [{ symbol: "Au", count: 1 }];
    const result = combine(atoms);

    expect(result.valid).toBe(true);
    expect(result.formula).toBe('Au');
    expect(result.monoatomic).toBe(true);
    expect(result.name).toBe('Ouro (elementar)');
  });

  // Teste para entrada vazia
  test('deve retornar um resultado inválido para uma lista de átomos vazia', () => {
    const atoms = [];
    const result = combine(atoms);

    expect(result.valid).toBe(false);
    expect(result.reason).toBe('Nenhum átomo fornecido');
  });

  // Teste para verificar se a fórmula é construída corretamente (ordem C, H, outros)
  test('deve construir a fórmula com C e H primeiro, depois em ordem alfabética', () => {
    const atoms = [
      { symbol: 'O', count: 1 },
      { symbol: 'H', count: 4 },
      { symbol: 'N', count: 1 },
      { symbol: 'C', count: 1 },
    ];
    const result = combine(atoms);

    // Esperado: CH4NO (convenção de Hill)
    expect(result.formula).toBe('CH4NO');
  });
});
