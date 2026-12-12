(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Substitution = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function num(v, name) {
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('قيمة غير صالحة: ' + name);
    return v;
  }

  function simpson(f, x1, x2, steps) {
    if (!Number.isInteger(steps) || steps < 2 || steps % 2 !== 0) {
      throw new Error('عدد الخطوات لازم يكون زوجي وأكبر من صفر');
    }
    var h = (x2 - x1) / steps;
    var s = f(x1) + f(x2);
    for (var i = 1; i < steps; i++) s += f(x1 + i * h) * (i % 2 ? 4 : 2);
    return s * h / 3;
  }

  function powerDomain(n, low, high) {
    if (!Number.isInteger(n) && low <= 0) {
      throw new Error('يجب أن يكون القوس موجبًا على كامل الفترة عندما لا يكون الأس عددًا صحيحًا');
    }
    if (n < 0 && low <= 0 && high >= 0) {
      throw new Error('يصبح القوس صفرًا داخل فترة التكامل أو عند أحد طرفيها');
    }
  }

  function result(value, numeric) {
    if (!Number.isFinite(value) || !Number.isFinite(numeric)) {
      throw new Error('الناتج خارج نطاق الحساب العددي');
    }
    return { value: value, numeric: numeric, diff: Math.abs(value - numeric) };
  }

  // ∫ (a x + b)^n dx on [x1, x2], u = a x + b, du = a dx
  function powerLinear(a, b, n, x1, x2) {
    num(a, 'a'); num(b, 'b'); num(n, 'n'); num(x1, 'x1'); num(x2, 'x2');
    if (a === 0) throw new Error('المعامل a لازم يكون مختلف عن صفر، وإلا مفيش تعويض');
    if (n === -1) throw new Error('الحالة n = -1 بتتحل باللوغاريتم، مش بقاعدة القوة');
    if (x1 === x2) throw new Error('الحدين لازم يكونوا مختلفين');
    var u1 = a * x1 + b, u2 = a * x2 + b;
    powerDomain(n, Math.min(u1, u2), Math.max(u1, u2));
    var coef = 1 / (a * (n + 1));
    var f1 = Math.pow(u1, n + 1) * coef, f2 = Math.pow(u2, n + 1) * coef;
    var value = f2 - f1;
    var numeric = simpson(function (x) { return Math.pow(a * x + b, n); }, x1, x2, 2000);
    return Object.assign({ u1: u1, u2: u2, du: a, coef: coef, antiderivative1: f1, antiderivative2: f2 }, result(value, numeric));
  }

  // ∫ x (a x^2 + b)^n dx on [x1, x2], u = a x^2 + b, du = 2 a x dx
  function powerQuadratic(a, b, n, x1, x2) {
    num(a, 'a'); num(b, 'b'); num(n, 'n'); num(x1, 'x1'); num(x2, 'x2');
    if (a === 0) throw new Error('المعامل a لازم يكون مختلف عن صفر، لأن du = 2 a x dx');
    if (n === -1) throw new Error('الحالة n = -1 بتتحل باللوغاريتم، مش بقاعدة القوة');
    if (x1 === x2) throw new Error('الحدين لازم يكونوا مختلفين');
    var u1 = a * x1 * x1 + b, u2 = a * x2 * x2 + b;
    var vertex = Math.min(x1, x2) <= 0 && Math.max(x1, x2) >= 0 ? b : u1;
    powerDomain(n, Math.min(u1, u2, vertex), Math.max(u1, u2, vertex));
    var coef = 1 / (2 * a * (n + 1));
    var f1 = Math.pow(u1, n + 1) * coef, f2 = Math.pow(u2, n + 1) * coef;
    var value = f2 - f1;
    var numeric = simpson(function (x) { return x * Math.pow(a * x * x + b, n); }, x1, x2, 2000);
    return Object.assign({ u1: u1, u2: u2, du: '2 a x dx', coef: coef, antiderivative1: f1, antiderivative2: f2 }, result(value, numeric));
  }

  // ∫ 2 a x / (a x^2 + b) dx on [x1, x2] = ln|u2| - ln|u1|
  function logForm(a, b, x1, x2) {
    num(a, 'a'); num(b, 'b'); num(x1, 'x1'); num(x2, 'x2');
    if (a === 0) throw new Error('المعامل a لازم يكون مختلف عن صفر، وإلا البسط يبقى صفر');
    if (x1 === x2) throw new Error('الحدين لازم يكونوا مختلفين');
    var u1 = a * x1 * x1 + b, u2 = a * x2 * x2 + b;
    if (u1 === 0 || u2 === 0) throw new Error('المقام يساوي صفرًا عند أحد طرفي الفترة');
    var vertex = Math.min(x1, x2) <= 0 && Math.max(x1, x2) >= 0 ? b : u1;
    if (Math.min(u1, u2, vertex) <= 0 && Math.max(u1, u2, vertex) >= 0) {
      throw new Error('المقام يساوي صفرًا داخل فترة التكامل');
    }
    var value = Math.log(Math.abs(u2)) - Math.log(Math.abs(u1));
    var numeric = simpson(function (x) { return 2 * a * x / (a * x * x + b); }, x1, x2, 2000);
    return Object.assign({ u1: u1, u2: u2, ratio: u2 / u1 }, result(value, numeric));
  }

  return { simpson: simpson, powerLinear: powerLinear, powerQuadratic: powerQuadratic, logForm: logForm };
}));
