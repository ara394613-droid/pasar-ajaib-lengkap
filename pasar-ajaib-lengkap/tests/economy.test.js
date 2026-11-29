import assert from 'node:assert/strict';
import { PRODUCTS } from '../src/market-data.js';
import { QUESTION_TYPES, generateQuestion, verifyQuestion, evaluateAnswer, parseNumericAnswer, calculateNetWorth } from '../src/economy.js';

assert.equal(PRODUCTS.length, 63, 'Bank produk minimal 60');
assert.equal(new Set(PRODUCTS.map(p=>p.id)).size, PRODUCTS.length, 'ID produk unik');
for (const p of PRODUCTS) {
  assert.ok(p.retailPrice >= p.costPerUnit, `Harga eceran >= modal: ${p.name}`);
  assert.ok(p.costPerUnit > 0 && p.wholesalePrice > 0 && p.wholesalePack === 5);
  assert.ok(p.retailPrice % 500 === 0 && p.costPerUnit % 500 === 0, `Kelipatan Rp500: ${p.name}`);
}
assert.ok(QUESTION_TYPES.length >= 14);
const seen = new Set();
for (let i=0;i<10000;i++) {
  const q = generateQuestion({day: 1 + (i % 5), difficulty: ['mudah','sedang','sulit'][i%3]});
  assert.ok(verifyQuestion(q), `Soal tidak valid pada iterasi ${i}: ${q.type}`);
  assert.ok(q.prompt && q.explanation);
  assert.ok(Number.isFinite(q.answer) && q.answer >= 0);
  assert.equal(new Set(q.choices).size, 4, 'Pengecoh harus unik');
  assert.equal(q.choices.filter(x=>x===q.answer).length, 1, 'Jawaban benar muncul tepat sekali');
  assert.equal(evaluateAnswer(q, String(q.answer)).correct, true);
  assert.equal(evaluateAnswer(q, String(q.answer+123456)).correct, false);
  seen.add(q.type);
}
assert.equal(seen.size, QUESTION_TYPES.length, 'Semua jenis soal pernah dibangkitkan');
assert.equal(parseNumericAnswer('Rp 17.500'), 17500);
assert.equal(parseNumericAnswer('17.500'), 17500);
assert.equal(parseNumericAnswer('2,5'), 2.5);
assert.equal(parseNumericAnswer('abc'), null);
const net = calculateNetWorth({cash:90000, stock:{'beras-medium':2}, startingCapital:100000});
assert.equal(net.stockValue, 23000);
assert.equal(net.wealth, 113000);
assert.equal(net.netProfit, 13000);
console.log(`OK: ${PRODUCTS.length} produk, ${QUESTION_TYPES.length} tipe soal, 10.000 soal lolos pemeriksaan dasar.`);
