const Algebra = (() => {
  const CONFIG = {
    nombre: 'Álgebra',
    icono: '🧮',
    color: '#00cec9',
    subtemas: [
      { id: 'expresiones', nombre: 'Expresiones Algebraicas', icono: '📝' },
      { id: 'monomios', nombre: 'Monomios', icono: '📦' },
      { id: 'ecuaciones', nombre: 'Ecuaciones', icono: '⚖️' }
    ]
  };

  function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function randIntNonZero(min, max) { let n; do { n = randInt(min, max); } while (n === 0); return n; }

  function generarExpresiones(dificultad) {
    if (Math.random() > 0.5) {
      const templates = [
        { texto: 'El triple de un número', expr: '3x' },
        { texto: 'El doble de un número más cinco', expr: '2x+5' },
        { texto: 'La mitad de un número menos tres', expr: 'x/2-3' },
        { texto: 'El cuadrado de un número', expr: 'x^2' }
      ];
      const t = templates[randInt(0, templates.length - 1)];
      return {
        tipo: 'expresion',
        enunciado: `Escribe la expresión algebraica: "\${t.texto}" (usa 'x' como variable, sin espacios)`,
        respuestaCorrecta: t.expr,
        pistas: [
          'Identifica la variable desconocida como "x".',
          `Convierte las palabras a matemáticas (ej: "doble" es "2*x" o "2x").`,
          `La respuesta tiene la forma: \${t.expr.replace(/[x0-9]/g, '?')}`
        ]
      };
    } else {
      const coefs = [randInt(1, 5), randIntNonZero(-5, 5), randInt(-10, 10)];
      const x = randIntNonZero(-5, 5);
      const result = coefs[0] * x * x + coefs[1] * x + coefs[2];
      return {
        tipo: 'numerico',
        enunciado: `Evalúa \${coefs[0]}x² \${coefs[1] >= 0 ? '+' : ''}\${coefs[1]}x \${coefs[2] >= 0 ? '+' : ''}\${coefs[2]} para x = \${x}`,
        respuestaCorrecta: result,
        pistas: [
          `Sustituye la 'x' por (\${x}) en la expresión.`,
          `Quedaría: \${coefs[0]}(\${x})² \${coefs[1] >= 0 ? '+' : ''}\${coefs[1]}(\${x}) \${coefs[2] >= 0 ? '+' : ''}\${coefs[2]}.`,
          `Primero calcula las potencias y multiplicaciones: \${coefs[0] * x * x} \${coefs[1] * x >= 0 ? '+' : ''}\${coefs[1] * x} ...`
        ]
      };
    }
  }

  function generarMonomios(dificultad) {
    const operaciones = ['suma', 'resta', 'multiplicacion', 'division'];
    const op = operaciones[randInt(0, operaciones.length - 1)];
    const coef1 = randIntNonZero(2, 10);
    const coef2 = randIntNonZero(2, 10);
    const exp1 = randInt(2, 5);
    const exp2 = (op === 'suma' || op === 'resta') ? exp1 : randInt(1, exp1 - 1);

    let enunciado, respuestaCorrecta, pistas;
    if (op === 'suma') {
      enunciado = `Suma los monomios: \${coef1}x^\${exp1} + \${coef2}x^\${exp1}`;
      respuestaCorrecta = `\${coef1 + coef2}x^\${exp1}`;
      pistas = ['En la suma de monomios semejantes, se suman los coeficientes.', `Suma \${coef1} + \${coef2} y mantén la parte literal.`, `El resultado empieza por \${coef1 + coef2}...`];
    } else if (op === 'resta') {
      enunciado = `Resta los monomios: \${coef1}x^\${exp1} - \${coef2}x^\${exp1}`;
      respuestaCorrecta = `\${coef1 - coef2}x^\${exp1}`;
      pistas = ['En la resta, se restan los coeficientes.', `Resta \${coef1} - \${coef2} y mantén la parte literal.`, `El resultado empieza por \${coef1 - coef2}...`];
    } else if (op === 'multiplicacion') {
      enunciado = `Multiplica los monomios: (\${coef1}x^\${exp1}) · (\${coef2}x^\${exp2})`;
      respuestaCorrecta = `\${coef1 * coef2}x^\${exp1 + exp2}`;
      pistas = ['Para multiplicar monomios, multiplica los coeficientes y suma los exponentes.', `Multiplica \${coef1} × \${coef2} y suma \${exp1} + \${exp2}.`, `El nuevo coeficiente es \${coef1 * coef2} y el exponente de x es \${exp1 + exp2}.`];
    } else {
      enunciado = `Divide los monomios: (\${coef1 * coef2}x^\${exp1}) / (\${coef2}x^\${exp2})`;
      respuestaCorrecta = `\${coef1}x^\${exp1 - exp2}`;
      pistas = ['Para dividir monomios, divide los coeficientes y resta los exponentes.', `Divide \${coef1 * coef2} / \${coef2} y resta \${exp1} - \${exp2}.`, `El nuevo coeficiente es \${coef1} y el exponente de x es \${exp1 - exp2}.`];
    }

    return { tipo: 'expresion', enunciado, respuestaCorrecta, pistas };
  }

  function generarEcuaciones(dificultad) {
    let x, ecuacion, pasos, a, b, c;
    if (dificultad === 1) {
      x = randIntNonZero(-10, 10);
      a = randIntNonZero(1, 5);
      b = randInt(-10, 10);
      c = a * x + b;
      ecuacion = `\${a}x \${b >= 0 ? '+' : ''}\${b} = \${c}`;
      pasos = [`\${a}x = \${c} - (\${b})`, `\${a}x = \${c - b}`, `x = \${c - b} / \${a}`, `x = \${x}`];
    } else {
      x = randIntNonZero(-8, 8);
      const a2 = randIntNonZero(2, 6);
      const c2 = randIntNonZero(1, a2 - 1);
      const b2 = randInt(-10, 10);
      const d2 = a2 * x + b2 - c2 * x;
      ecuacion = `\${a2}x \${b2 >= 0 ? '+' : ''}\${b2} = \${c2}x \${d2 >= 0 ? '+' : ''}\${d2}`;
      pasos = [`Pasamos las x a un lado: \${a2}x - \${c2}x = \${d2} - (\${b2})`, `\${a2-c2}x = \${d2-b2}`, `x = \${x}`];
    }

    return {
      tipo: 'numerico',
      enunciado: `Resuelve la ecuación: \${ecuacion}`,
      respuestaCorrecta: x,
      pasosResolucion: pasos,
      pistas: [
        'Agrupa los términos con x en un miembro y los números en el otro.',
        'Recuerda cambiar el signo al pasar términos de un lado al otro del igual.',
        `Si despejas te debería quedar algo como: \${pasos[1]}`
      ]
    };
  }

  function generarProblema(subtemaId, dificultad) {
    switch (subtemaId) {
      case 'expresiones': return generarExpresiones(dificultad);
      case 'monomios': return generarMonomios(dificultad);
      case 'ecuaciones': return generarEcuaciones(dificultad);
      default: return generarEcuaciones(dificultad);
    }
  }

  function renderMenu(container) {
    let html = \`<h2>\${CONFIG.nombre}</h2><div class="module-menu">\`;
    CONFIG.subtemas.forEach(s => { html += \`<div class="menu-card" onclick="window.location.hash='#/algebra/\${s.id}'"><span class="icon">\${s.icono}</span><h3>\${s.nombre}</h3></div>\`; });
    html += \`</div>\`;
    container.innerHTML = html;
  }

  function renderSubtema(container, subtemaId) {
    const subtema = CONFIG.subtemas.find(s => s.id === subtemaId);
    container.innerHTML = \`<div class="exercise-header"><h2>\${CONFIG.icono} \${CONFIG.nombre} · \${subtema.nombre}</h2></div><div id="visual-container"></div><div id="exercise-container"></div>\`;
  }

  return { CONFIG, renderMenu, renderSubtema, generarProblema };
})();

window.Algebra = Algebra;
