'use strict';

function calculate(first, operator, second) {
  if (!Number.isFinite(first) || !Number.isFinite(second)) {
    throw new RangeError('Erro: informe dois numeros validos e finitos.');
  }

  let result;

  // Operacoes suportadas: adicao (+), subtracao (-), multiplicacao (*) e divisao (/).
  switch (operator) {
    case '+':
      result = first + second;
      break;
    case '-':
      result = first - second;
      break;
    case '*':
      result = first * second;
      break;
    case '/':
      if (second === 0) {
        throw new RangeError('Erro: divisao por zero.');
      }
      result = first / second;
      break;
    default:
      throw new RangeError('Erro: operador invalido. Use +, -, * ou /.');
  }

  if (!Number.isFinite(result)) {
    throw new RangeError('Erro: o resultado nao e finito.');
  }

  return result;
}

if (require.main === module) {
  const [firstInput, operator, secondInput, ...extra] = process.argv.slice(2);
  const usage = 'Uso: node src/calculator.js <numero> <operador> <numero>';

  if (firstInput === undefined || operator === undefined || secondInput === undefined || extra.length > 0) {
    console.error(usage);
    process.exitCode = 1;
  } else if (!firstInput.trim() || !secondInput.trim()) {
    console.error('Erro: informe dois numeros validos e finitos.');
    process.exitCode = 1;
  } else {
    try {
      console.log(calculate(Number(firstInput), operator, Number(secondInput)));
    } catch (error) {
      if (!(error instanceof RangeError)) {
        throw error;
      }
      console.error(error.message);
      process.exitCode = 1;
    }
  }
}

module.exports = { calculate };
