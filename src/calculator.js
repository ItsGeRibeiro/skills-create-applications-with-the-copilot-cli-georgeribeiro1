'use strict';

function validateOperands(first, second) {
  if (!Number.isFinite(first) || !Number.isFinite(second)) {
    throw new RangeError('Erro: informe dois numeros validos e finitos.');
  }
}

function perform(first, second, operation) {
  validateOperands(first, second);
  const result = operation(first, second);

  if (!Number.isFinite(result)) {
    throw new RangeError('Erro: o resultado nao e finito.');
  }

  return result;
}

// Operacoes suportadas: adicao (+), subtracao (-), multiplicacao (*), divisao (/),
// modulo (%), exponenciacao (**) e raiz quadrada (sqrt).
function addition(first, second) {
  return perform(first, second, (a, b) => a + b);
}

function subtraction(first, second) {
  return perform(first, second, (a, b) => a - b);
}

function multiplication(first, second) {
  return perform(first, second, (a, b) => a * b);
}

function division(first, second) {
  return perform(first, second, (a, b) => {
    if (b === 0) {
      throw new RangeError('Erro: divisao por zero.');
    }
    return a / b;
  });
}

function modulo(first, second) {
  return perform(first, second, (a, b) => {
    if (b === 0) {
      throw new RangeError('Erro: modulo por zero.');
    }
    return a % b;
  });
}

function exponentiation(first, second) {
  return perform(first, second, (a, b) => a ** b);
}

function squareRoot(value) {
  return perform(value, 0, (a) => {
    if (a < 0) {
      throw new RangeError('Erro: raiz quadrada de numero negativo.');
    }
    return Math.sqrt(a);
  });
}

function calculate(first, operator, second) {
  if (operator === 'sqrt') {
    if (second !== undefined) {
      throw new RangeError('Erro: raiz quadrada requer apenas um numero.');
    }
    return squareRoot(first);
  }
  validateOperands(first, second);
  switch (operator) {
    case '+':
      return addition(first, second);
    case '-':
      return subtraction(first, second);
    case '*':
      return multiplication(first, second);
    case '/':
      return division(first, second);
    case '%':
      return modulo(first, second);
    case '**':
      return exponentiation(first, second);
    default:
      throw new RangeError('Erro: operador invalido. Use +, -, *, /, %, ** ou sqrt.');
  }
}

if (require.main === module) {
  const [firstInput, operator, secondInput, ...extra] = process.argv.slice(2);
  const usage = 'Uso: node src/calculator.js <numero> <operador> <numero> ou node src/calculator.js sqrt <numero>';
  const unary = firstInput === 'sqrt';

  if (firstInput === undefined || operator === undefined || extra.length > 0 ||
      (unary ? secondInput !== undefined : secondInput === undefined)) {
    console.error(usage);
    process.exitCode = 1;
  } else if (unary ? !operator.trim() : !firstInput.trim() || !secondInput.trim()) {
    console.error('Erro: informe dois numeros validos e finitos.');
    process.exitCode = 1;
  } else {
    try {
      console.log(unary
        ? calculate(Number(operator), 'sqrt')
        : calculate(Number(firstInput), operator, Number(secondInput)));
    } catch (error) {
      if (!(error instanceof RangeError)) {
        throw error;
      }
      console.error(error.message);
      process.exitCode = 1;
    }
  }
}

module.exports = { addition, subtraction, multiplication, division, modulo, exponentiation, squareRoot, calculate };
