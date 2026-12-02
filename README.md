# Crie aplicações com o Copilot CLI

<img src="https://octodex.github.com/images/Professortocat_v2.png" align="right" height="200px" />

Hey ItsGeRibeiro!

Mona here. I'm done preparing your exercise. Hope you enjoy! 💚

Remember, it's self-paced so feel free to take a break! ☕️

[![](https://img.shields.io/badge/Go%20to%20Exercise-%E2%86%92-1f883d?style=for-the-badge&logo=github&labelColor=197935)](https://github.com/ItsGeRibeiro/skills-create-applications-with-the-copilot-cli-georgeribeiro1/issues/1)

## Calculadora CLI

Com Node.js instalado, informe dois números e uma das operações `+`, `-`, `*`, `/`, `%` (resto) ou `**` (exponenciação). Para raiz quadrada, use `sqrt` seguido de um único número:

```sh
node src/calculator.js 8 '+' 2
node src/calculator.js 8 '*' 2
node src/calculator.js 7 '%' 3
node src/calculator.js 2 '**' 3
node src/calculator.js sqrt 9
```

Coloque os operadores entre aspas para evitar sua interpretação pelo shell. O operador `%` retorna o resto da divisão, com o sinal do dividendo. Divisão ou módulo por zero, raiz quadrada de número negativo, entradas inválidas e resultados não finitos são rejeitados.

Pela API, importe `modulo`, `exponentiation`, `squareRoot` ou `calculate` de `src/calculator.js`. Por exemplo, `calculate(7, '%', 3)`, `calculate(2, '**', 3)` e `calculate(9, 'sqrt')` retornam `1`, `8` e `3`. As funções lançam `RangeError` para entradas ou resultados inválidos.

Para executar os testes, use `node --test src/tests/calculator.test.js`.
