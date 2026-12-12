import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const S = require('../lib.js');
const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) < tol, `${a} != ${b}`);

test('linear power rule on (2x+1)^2 from 0 to 1', () => {
  const r = S.powerLinear(2, 1, 2, 0, 1);
  assert.equal(r.u1, 1);
  assert.equal(r.u2, 3);
  near(r.coef, 1 / 6);
  near(r.value, 26 / 6);
  near(r.antiderivative1, 1 / 6);
  near(r.antiderivative2, 27 / 6);
});

test('a negative b still gives the right definite value', () => {
  const r = S.powerLinear(3, -2, 1, 1, 3);
  assert.equal(r.u1, 1);
  assert.equal(r.u2, 7);
  near(r.value, 8);
});

test('a fractional exponent on a positive bracket', () => {
  const r = S.powerLinear(1, 0, 0.5, 1, 4);
  near(r.value, 14 / 3);
  near(r.diff, 0, 1e-4);
});

test('x(ax^2+b)^n uses du = 2ax dx', () => {
  const r = S.powerQuadratic(1, 1, 1, 0, 2);
  assert.equal(r.u1, 1);
  assert.equal(r.u2, 5);
  near(r.coef, 1 / 4);
  near(r.value, 6);
});

test('the quadratic case with n = 0 is the plain x integral', () => {
  const r = S.powerQuadratic(2, 0, 0, 1, 2);
  assert.equal(r.u1, 2);
  assert.equal(r.u2, 8);
  near(r.value, 1.5);
});

test('the log form gives the log of the ratio', () => {
  const r = S.logForm(1, 1, 0, 1);
  assert.equal(r.u1, 1);
  assert.equal(r.u2, 2);
  assert.equal(r.ratio, 2);
  near(r.value, Math.LN2);
  const r2 = S.logForm(2, 3, 1, 2);
  near(r2.value, Math.log(11 / 5));
  near(r2.diff, 0, 1e-5);
});

test('every analytic value agrees with the numerical integral', () => {
  const cases = [
    S.powerLinear(2, 1, 2, 0, 1),
    S.powerLinear(3, -2, 1, 1, 3),
    S.powerQuadratic(1, 1, 1, 0, 2),
    S.powerQuadratic(2, 0, 0, 1, 2),
    S.logForm(1, 1, 0, 1),
    S.logForm(2, 3, 1, 2)
  ];
  for (const c of cases) assert.ok(c.diff < 1e-4, `diff ${c.diff}`);
});

test('simpson refuses an odd or tiny step count', () => {
  assert.throws(() => S.simpson((x) => x, 0, 1, 3), /عدد الخطوات لازم يكون زوجي/);
  assert.throws(() => S.simpson((x) => x, 0, 1, 0), /عدد الخطوات لازم يكون زوجي/);
  near(S.simpson((x) => x * x, 0, 3, 2000), 9, 1e-9);
});

test('the six refusals carry their Arabic messages', () => {
  assert.throws(() => S.powerLinear(0, 1, 2, 0, 1), /المعامل a لازم يكون مختلف عن صفر، وإلا مفيش تعويض/);
  assert.throws(() => S.powerLinear(2, 1, -1, 0, 1), /الحالة n = -1 بتتحل باللوغاريتم، مش بقاعدة القوة/);
  assert.throws(() => S.powerLinear(2, 1, 2, 1, 1), /الحدين لازم يكونوا مختلفين/);
  assert.throws(() => S.powerLinear(1, -10, 0.5, 0, 1), /يجب أن يكون القوس موجبًا/);
  assert.throws(() => S.powerQuadratic(0, 1, 2, 0, 1), /المعامل a لازم يكون مختلف عن صفر، لأن du = 2 a x dx/);
  assert.throws(() => S.logForm(1, 0, 0, 1), /المقام يساوي صفرًا عند أحد طرفي الفترة/);
});

test('the log form refuses a denominator that changes sign', () => {
  assert.throws(() => S.logForm(1, -4, 1, 3), /المقام يساوي صفرًا داخل فترة التكامل/);
});

test('a non-numeric input is refused', () => {
  assert.throws(() => S.powerLinear('2', 1, 2, 0, 1), /قيمة غير صالحة/);
});

test('the library loads in a bare context with no module', () => {
  const src = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');
  const sandbox = { self: {} };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  assert.equal(typeof sandbox.Substitution.powerLinear, 'function');
  near(sandbox.Substitution.powerLinear(2, 1, 2, 0, 1).value, 26 / 6);
});

test('the page loads the same library and does not integrate itself', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d+[a-z]?"><\/script>/);
  assert.match(page, /Substitution\.powerLinear/);
  assert.match(page, /Substitution\.powerQuadratic/);
  assert.match(page, /Substitution\.logForm/);
  assert.doesNotMatch(page, /Math\.pow\(/);
  assert.doesNotMatch(page, /simpson/i);
});

test('poles and invalid fractional bases inside the interval are refused', () => {
  assert.throws(() => S.logForm(1, -1, -2, 2), /داخل فترة التكامل/);
  assert.throws(() => S.logForm(1, 0, 2, -2), /داخل فترة التكامل/);
  assert.throws(() => S.powerQuadratic(1, -1, -2, -2, 2), /يصبح القوس صفرًا/);
  assert.throws(() => S.powerLinear(1, 0, -2, -1, 1), /يصبح القوس صفرًا/);
  assert.throws(() => S.powerQuadratic(1, -1, 0.5, -2, 2), /على كامل الفترة/);
  near(S.logForm(1, 1, 1, 0).value, -Math.LN2);
  near(S.powerLinear(1, 0, -2, -2, -1).value, 0.5);
});

test('overflow is reported instead of returning a non-finite result', () => {
  assert.throws(() => S.powerLinear(1, 1, 1000, 0, 10), /خارج نطاق الحساب العددي/);
});
