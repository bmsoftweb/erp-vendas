// Teste do vencimento das parcelas: npx tsx lib/parcelas.test.ts
import assert from 'node:assert';
import { gerarParcelas, somarMeses, vencimentos } from './parcelas';

const v = (prazos: number[], base: string, regra = {}) => vencimentos(prazos, base, regra);

// Padrão: data + dias
assert.deepStrictEqual(v([0, 30, 60], '2026-01-15'), ['2026-01-15', '2026-02-14', '2026-03-16']);

// Mesmo dia (30 em 30): 15/01 → 15/02, 15/03, 15/04; 31/01 → último dia do mês
assert.deepStrictEqual(v([30, 60, 90], '2026-01-15', { mesmo_dia: 1 }), ['2026-02-15', '2026-03-15', '2026-04-15']);
assert.deepStrictEqual(v([30, 60], '2026-01-31', { mesmo_dia: 1 }), ['2026-02-28', '2026-03-31']);
// Fora do 30 em 30, o mesmo dia não vale
assert.deepStrictEqual(v([28, 56], '2026-01-15', { mesmo_dia: 1 }), ['2026-02-12', '2026-03-12']);

// Dia fixo 10 + carência 10: venda em 01/01 → 1ª em 10/02 (10/01 fica a só 9 dias)
const fixo10 = { dia_fixo: 1, dia_vencimento: 10, carencia_dias: 10 };
assert.deepStrictEqual(v([30, 60, 90], '2026-01-01', fixo10), ['2026-02-10', '2026-03-10', '2026-04-10']);
// Venda em 25/01: 10/02 já tem os 10 dias
assert.deepStrictEqual(v([30, 60, 90], '2026-01-25', fixo10), ['2026-02-10', '2026-03-10', '2026-04-10']);
// Venda em 05/01 com carência 0: ainda dá o dia 10 do próprio mês
assert.deepStrictEqual(v([30, 60], '2026-01-05', { ...fixo10, carencia_dias: 0 }), ['2026-01-10', '2026-02-10']);
// Entrada na data da venda; 30/90 pula um mês
assert.deepStrictEqual(v([0, 30, 90], '2026-01-01', fixo10), ['2026-01-01', '2026-02-10', '2026-04-10']);
// Dia 31 em fevereiro: último dia
assert.deepStrictEqual(v([30, 60], '2026-01-20', { dia_fixo: 1, dia_vencimento: 31, carencia_dias: 15 }), ['2026-02-28', '2026-03-31']);

assert.strictEqual(somarMeses('2026-12-15', 2), '2027-02-15');
assert.deepStrictEqual(gerarParcelas('30/60/90', 100, '2026-01-01', 'Boleto', fixo10).map((p) => [p.vencimento, p.valor]),
  [['2026-02-10', 33.33], ['2026-03-10', 33.33], ['2026-04-10', 33.34]]);
console.log('parcelas: ok');
