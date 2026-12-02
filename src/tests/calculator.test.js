'use strict';

const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { addition, subtraction, multiplication, division, modulo, exponentiation, squareRoot, calculate } = require('../calculator');

const calculator = path.join(__dirname, '..', 'calculator.js');

function run(...args) {
  return spawnSync(process.execPath, [calculator, ...args], { encoding: 'utf8' });
}

describe('calculate', () => {
  for (const [name, operation, operator, cases] of [
    ['adicao', addition, '+', [[2, 3, 5], [-2, 3, 1], [1.5, 2.25, 3.75], [0, 0, 0]]],
    ['subtracao', subtraction, '-', [[10, 4, 6], [2, 5, -3], [-2, -3, 1], [5.5, 0.5, 5]]],
    ['multiplicacao', multiplication, '*', [[45, 2, 90], [-3, 4, -12], [-3, -4, 12], [2.5, 4, 10], [4, 0, 0]]],
    ['divisao', division, '/', [[20, 5, 4], [-9, 3, -3], [9, -3, -3], [9, 2, 4.5], [0, 5, 0]]],
    ['modulo', modulo, '%', [[7, 3, 1], [-7, 3, -1], [7, -3, 1], [5.5, 2, 1.5]]],
    ['exponenciacao', exponentiation, '**', [[2, 3, 8], [-2, 3, -8], [9, 0.5, 3], [2, -2, 0.25], [0, 0, 1]]],
  ]) {
    test(name, () => {
      for (const [first, second, expected] of cases) {
        assert.equal(operation(first, second), expected);
        assert.equal(calculate(first, operator, second), expected);
      }
    });
  }

  test('rejeita divisao por zero positivo e negativo', () => {
    for (const zero of [0, -0]) {
      assert.throws(() => calculate(1, '/', zero), { name: 'RangeError', message: /divisao por zero/ });
      assert.throws(() => division(1, zero), { name: 'RangeError', message: /divisao por zero/ });
    }
  });

  test('raiz quadrada aceita um operando', () => {
    for (const [value, expected] of [[9, 3], [0, 0], [2.25, 1.5]]) {
      assert.equal(squareRoot(value), expected);
      assert.equal(calculate(value, 'sqrt'), expected);
    }
    assert.throws(() => calculate(9, 'sqrt', 2), /apenas um numero/);
  });

  test('novas operacoes rejeitam entradas e resultados invalidos', () => {
    for (const zero of [0, -0]) {
      assert.throws(() => modulo(1, zero), { name: 'RangeError', message: /modulo por zero/ });
      assert.throws(() => calculate(1, '%', zero), { name: 'RangeError', message: /modulo por zero/ });
    }
    for (const value of [NaN, Infinity, -Infinity, '2', undefined]) {
      for (const operation of [modulo, exponentiation]) {
        assert.throws(() => operation(value, 2), RangeError);
        assert.throws(() => operation(2, value), RangeError);
      }
      assert.throws(() => squareRoot(value), RangeError);
      assert.throws(() => calculate(value, 'sqrt'), RangeError);
    }
    assert.throws(() => squareRoot(-1), { name: 'RangeError', message: /numero negativo/ });
    assert.throws(() => calculate(-1, 'sqrt'), { name: 'RangeError', message: /numero negativo/ });
    for (const [base, exponent] of [[2, 1024], [0, -1], [-1, 0.5]]) {
      assert.throws(() => exponentiation(base, exponent), { name: 'RangeError', message: /resultado nao e finito/ });
      assert.throws(() => calculate(base, '**', exponent), { name: 'RangeError', message: /resultado nao e finito/ });
    }
  });

  test('funcoes exportadas rejeitam operandos invalidos e resultados nao finitos', () => {
    for (const operation of [addition, subtraction, multiplication, division]) {
      assert.throws(() => operation(NaN, 1), /numeros validos/);
      assert.throws(() => operation(1, Infinity), /numeros validos/);
    }
    for (const [operation, first, second] of [
      [addition, Number.MAX_VALUE, Number.MAX_VALUE],
      [subtraction, -Number.MAX_VALUE, Number.MAX_VALUE],
      [multiplication, Number.MAX_VALUE, 2],
      [division, Number.MAX_VALUE, 0.5],
    ]) {
      assert.throws(() => operation(first, second), /resultado nao e finito/);
    }
  });

  test('rejeita operandos nao numericos ou nao finitos', () => {
    for (const value of [NaN, Infinity, -Infinity, '2', undefined]) {
      assert.throws(() => calculate(value, '+', 2), /numeros validos/);
      assert.throws(() => calculate(2, '+', value), /numeros validos/);
    }
  });

  test('rejeita operadores desconhecidos', () => {
    for (const operator of ['^', '', undefined]) {
      assert.throws(() => calculate(1, operator, 2), /operador invalido/);
    }
  });

  test('rejeita resultados nao finitos', () => {
    for (const [first, operator, second] of [
      [Number.MAX_VALUE, '+', Number.MAX_VALUE],
      [-Number.MAX_VALUE, '-', Number.MAX_VALUE],
      [Number.MAX_VALUE, '*', 2],
      [Number.MAX_VALUE, '/', 0.5],
    ]) {
      assert.throws(() => calculate(first, operator, second), /resultado nao e finito/);
    }
  });
});

describe('CLI', () => {
  test('exibe os resultados das operacoes da imagem', () => {
    for (const [args, expected] of [
      [['2', '+', '3'], '5'],
      [['10', '-', '4'], '6'],
      [['45', '*', '2'], '90'],
      [['20', '/', '5'], '4'],
      [['7', '%', '3'], '1'],
      [['2', '**', '3'], '8'],
      [['sqrt', '9'], '3'],
    ]) {
      const result = run(...args);
      assert.equal(result.status, 0);
      assert.equal(result.stdout.trim(), expected);
      assert.equal(result.stderr, '');
    }
  });

  test('rejeita entradas invalidas sem exibir resultado', () => {
    for (const [args, message] of [
      [['1', '+'], /Uso:/],
      [['1', '+', '2', '3'], /Uso:/],
      [['', '+', '2'], /numeros validos/],
      [['abc', '+', '2'], /numeros validos/],
      [['Infinity', '+', '2'], /numeros validos/],
      [['1', '^', '2'], /operador invalido/],
      [['1', '/', '0'], /divisao por zero/],
      [['1', '/', '-0'], /divisao por zero/],
      [['1e308', '*', '2'], /resultado nao e finito/],
      [['1', '%', '-0'], /modulo por zero/],
      [['2', '**', '1024'], /resultado nao e finito/],
      [['-1', '**', '0.5'], /resultado nao e finito/],
      [['sqrt', '-1'], /numero negativo/],
      [['sqrt', 'Infinity'], /numeros validos/],
      [['sqrt', ''], /numeros validos/],
      [['sqrt'], /Uso:/],
      [['sqrt', '9', '2'], /Uso:/],
    ]) {
      const result = run(...args);
      assert.equal(result.status, 1);
      assert.equal(result.stdout, '');
      assert.match(result.stderr, message);
    }
  });
});
