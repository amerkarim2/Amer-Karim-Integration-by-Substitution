# Amer Karim · Integration by Substitution

The inner function, its derivative, and the definite integral each standard pattern turns into, with a numerical integral to check the answer. In Arabic.

**Live:** https://amerkarim2.github.io/Amer-Karim-Integration-by-Substitution/

## What it does

1. **A power of a linear bracket.** `∫ (a x + b)^n dx` with `u = a x + b` and `du = a dx`, so the answer is `u^(n+1) / (a (n+1))` between the two limits. `(2x+1)²` from 0 to 1 gives `26/6`.
2. **A power of a quadratic bracket times x.** `∫ x (a x² + b)^n dx` with `u = a x² + b` and `du = 2 a x dx`, the case where the `x` in front is exactly what the substitution needs.
3. **The log form.** `∫ 2 a x / (a x² + b) dx = ln|u₂| - ln|u₁|`, which is the same substitution with the exponent `-1` that the power rule refuses.

Each card shows `u₁`, `u₂`, the analytic value, a numerical integral of the same integrand, and the difference between them, so a student can see the substitution land on the same number the area under the curve gives.

Refused in Arabic: `a = 0`, an exponent of `-1` in the power rule, two identical limits, a bracket that goes negative under a fractional exponent, a denominator of zero, and a denominator that changes sign between the limits.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Substitution.powerLinear(2, 1, 2, 0, 1).value        // 4.333333 (26/6)
Substitution.powerQuadratic(1, 1, 1, 0, 2).value     // 6
Substitution.logForm(1, 1, 0, 1).value               // 0.693147 (ln 2)
```

## Tests

```bash
npm test
```

Thirteen tests with the built-in `node:test` runner: the linear power values including a negative `b` and a fractional exponent, the quadratic case with its `2 a x`, the log form against `ln` of the ratio, every analytic value against the numerical integral, the step-count refusals, seven refusals with their Arabic messages, a non-numeric input, the library in a bare `vm` context, and the page loading that same library without integrating anything itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
