/* =============================================
   MatesCat 2n ESO — ENGINE.JS
   Motor de generación procedimental de problemas
   ============================================= */

const Engine = (() => {

  // ===================== UTILIDADES MATEMÁTICAS =====================

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function randIntNonZero(min, max) {
    let n;
    do { n = randInt(min, max); } while (n === 0);
    return n;
  }

  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { [a, b] = [b, a % b]; }
    return a;
  }

  function lcm(a, b) {
    return Math.abs(a * b) / gcd(a, b);
  }

  function simplifyFraction(num, denom) {
    if (denom === 0) return { num: 0, denom: 1 };
    const g = gcd(Math.abs(num), Math.abs(denom));
    let sn = num / g;
    let sd = denom / g;
    // Denominador siempre positivo
    if (sd < 0) { sn = -sn; sd = -sd; }
    return { num: sn, denom: sd };
  }

  function formatSign(n) {
    return n >= 0 ? `+${n}` : `${n}`;
  }

  function formatSignSpaced(n) {
    return n >= 0 ? `+ ${n}` : `− ${Math.abs(n)}`;
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = randInt(0, i);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Ternas pitagóricas para resultados limpios
  const TERNAS_PITAGORICAS = [
    [3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25],
    [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25],
    [9, 40, 41], [20, 21, 29]
  ];

  // ===================== GENERADOR PRINCIPAL =====================

  /**
   * Genera un problema para el módulo y subtema dados.
   * @param {string} modulo - 'aritmetica' | 'algebra' | 'geometria' | 'funciones' | 'estadistica'
   * @param {string} subtema - ID del subtema dentro del módulo
   * @param {number} nivel - Nivel de dificultad 1-3
   * @returns {Object} Problema generado
   */
  function generate(modulo, subtema, nivel) {
    const generators = {
      aritmetica: {
        enteros: genEnteros,
        fracciones: genFracciones,
        proporciones: genProporciones,
        porcentajes: genPorcentajes
      },
      algebra: {
        expresiones: genExpresiones,
        monomios: genMonomios,
        ecuaciones: genEcuaciones
      },
      geometria: {
        pitagoras: genPitagoras,
        areas: genAreas,
        volumenes: genVolumenes
      },
      funciones: {
        cartesiano: genCartesiano,
        lineales: genLineales
      },
      estadistica: {
        centrales: genCentrales,
        probabilidad: genProbabilidad
      }
    };

    const gen = generators[modulo]?.[subtema];
    if (!gen) {
      console.error(`Generador no encontrado: ${modulo}/${subtema}`);
      return null;
    }

    const problem = gen(nivel);
    problem.id = `${modulo}-${subtema}-${Date.now()}-${randInt(1000, 9999)}`;
    problem.modulo = modulo;
    problem.subtema = subtema;
    problem.nivel = nivel;
    return problem;
  }

  // ===================== ARITMÉTICA =====================

  function genEnteros(nivel) {
    const tipos = nivel === 1
      ? ['signo_simple', 'suma_resta']
      : nivel === 2
        ? ['signo_simple', 'jerarquia', 'parentesis']
        : ['jerarquia', 'parentesis', 'combinada'];

    const tipo = tipos[randInt(0, tipos.length - 1)];

    switch (tipo) {
      case 'signo_simple': {
        const a = randInt(1, 5 * nivel) * (Math.random() > 0.5 ? 1 : -1);
        const b = randInt(1, 5 * nivel) * (Math.random() > 0.5 ? 1 : -1);
        const op = Math.random() > 0.5 ? '×' : '·';
        const result = a * b;
        return {
          enunciado: `Calcula: (${a}) ${op} (${b})`,
          respuestaCorrecta: result,
          tipo: 'numerico',
          tolerancia: 0,
          pistas: [
            `Regla de signos: ${a >= 0 ? 'positivo' : 'negativo'} × ${b >= 0 ? 'positivo' : 'negativo'} = ¿positivo o negativo?`,
            `El valor absoluto del resultado es ${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(result)}. ¿Qué signo lleva?`,
            `El resultado es un número ${result >= 0 ? 'positivo' : 'negativo'} de valor absoluto ${Math.abs(result)}.`
          ],
          pasosResolucion: [
            `Paso 1: Determinamos el signo → ${a >= 0 ? '(+)' : '(−)'} × ${b >= 0 ? '(+)' : '(−)'} = ${result >= 0 ? '(+)' : '(−)'}`,
            `Paso 2: Multiplicamos valores absolutos → ${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(result)}`,
            `Paso 3: Resultado = ${result}`
          ]
        };
      }

      case 'suma_resta': {
        const a = randInt(-10 * nivel, 10 * nivel);
        const b = randInt(-10 * nivel, 10 * nivel);
        const usarSuma = Math.random() > 0.5;
        const result = usarSuma ? a + b : a - b;
        const op = usarSuma ? '+' : '−';
        return {
          enunciado: `Calcula: (${a}) ${op} (${b})`,
          respuestaCorrecta: result,
          tipo: 'numerico',
          tolerancia: 0,
          pistas: [
            usarSuma
              ? 'Para sumar enteros con distinto signo, resta sus valores absolutos y pon el signo del mayor.'
              : 'Restar un número es lo mismo que sumar su opuesto: a − b = a + (−b).',
            `Trabaja con los valores absolutos: |${a}| = ${Math.abs(a)} y |${b}| = ${Math.abs(b)}.`,
            `El resultado está entre ${Math.min(result - 3, result)} y ${Math.max(result + 3, result)}.`
          ],
          pasosResolucion: usarSuma
            ? [
                `Paso 1: (${a}) + (${b})`,
                `Paso 2: ${a >= 0 === b >= 0 ? 'Mismo signo → sumamos valores absolutos' : 'Distinto signo → restamos y dejamos el signo del mayor'}`,
                `Paso 3: Resultado = ${result}`
              ]
            : [
                `Paso 1: (${a}) − (${b}) = (${a}) + (${-b})`,
                `Paso 2: Operamos: (${a}) + (${-b})`,
                `Paso 3: Resultado = ${result}`
              ]
        };
      }

      case 'jerarquia': {
        const a = randInt(1, 6 * nivel);
        const b = randInt(1, 5 * nivel);
        const c = randInt(1, 5 * nivel);
        // a + b × c  o  a - b × c
        const usarSuma = Math.random() > 0.5;
        const mult = b * c;
        const result = usarSuma ? a + mult : a - mult;
        const op = usarSuma ? '+' : '−';
        return {
          enunciado: `Calcula: ${a} ${op} ${b} × ${c}`,
          respuestaCorrecta: result,
          tipo: 'numerico',
          tolerancia: 0,
          pistas: [
            'Recuerda la jerarquía: primero multiplicaciones y divisiones, luego sumas y restas.',
            `Primero calcula ${b} × ${c}. Después ${op === '+' ? 'suma' : 'resta'} el resultado a ${a}.`,
            `${b} × ${c} = ${mult}. Ahora: ${a} ${op} ${mult} = ?`
          ],
          pasosResolucion: [
            `Paso 1: Primero la multiplicación → ${b} × ${c} = ${mult}`,
            `Paso 2: Luego la ${usarSuma ? 'suma' : 'resta'} → ${a} ${op} ${mult} = ${result}`,
            `Resultado = ${result}`
          ]
        };
      }

      case 'parentesis': {
        const a = randInt(2, 5 * nivel);
        const b = randInt(1, 8);
        const c = randInt(1, 8);
        // a × (b + c)  o  a × (b - c)
        const usarSuma = Math.random() > 0.5;
        const interior = usarSuma ? b + c : b - c;
        const result = a * interior;
        const op = usarSuma ? '+' : '−';
        return {
          enunciado: `Calcula: ${a} × (${b} ${op} ${c})`,
          respuestaCorrecta: result,
          tipo: 'numerico',
          tolerancia: 0,
          pistas: [
            'Primero resuelve lo que hay dentro del paréntesis.',
            `Dentro del paréntesis: ${b} ${op} ${c} = ${interior}.`,
            `Ahora multiplica: ${a} × ${interior} = ?`
          ],
          pasosResolucion: [
            `Paso 1: Paréntesis → ${b} ${op} ${c} = ${interior}`,
            `Paso 2: Multiplicación → ${a} × ${interior} = ${result}`,
            `Resultado = ${result}`
          ]
        };
      }

      case 'combinada': {
        const a = randInt(-10, 10);
        const b = randInt(2, 6);
        const c = randInt(1, 8);
        const d = randInt(1, 6);
        // (a + b) × c - d
        const paren = a + b;
        const mult = paren * c;
        const result = mult - d;
        return {
          enunciado: `Calcula: (${a} ${formatSignSpaced(b)}) × ${c} − ${d}`,
          respuestaCorrecta: result,
          tipo: 'numerico',
          tolerancia: 0,
          pistas: [
            'Primero el paréntesis, luego multiplicación, luego resta.',
            `Paréntesis: ${a} ${formatSignSpaced(b)} = ${paren}. Ahora multiplica por ${c}.`,
            `${paren} × ${c} = ${mult}. Ahora resta ${d}.`
          ],
          pasosResolucion: [
            `Paso 1: (${a} ${formatSignSpaced(b)}) = ${paren}`,
            `Paso 2: ${paren} × ${c} = ${mult}`,
            `Paso 3: ${mult} − ${d} = ${result}`,
            `Resultado = ${result}`
          ]
        };
      }
    }
  }

  function genFracciones(nivel) {
    const tipos = nivel === 1
      ? ['simplificar', 'suma_mismo_denom']
      : nivel === 2
        ? ['suma_distinto_denom', 'multiplicacion']
        : ['division', 'combinada', 'fraccion_cantidad'];

    const tipo = tipos[randInt(0, tipos.length - 1)];

    switch (tipo) {
      case 'simplificar': {
        const numSimple = randIntNonZero(-8, 8);
        const denomSimple = randInt(2, 10);
        const factor = randInt(2, 6);
        const numMostrado = numSimple * factor;
        const denomMostrado = denomSimple * factor;
        const s = simplifyFraction(numSimple, denomSimple);
        return {
          enunciado: `Simplifica la fracción: ${numMostrado}/${denomMostrado}`,
          respuestaCorrecta: s,
          tipo: 'fraccion',
          tolerancia: 0,
          pistas: [
            'Busca el máximo común divisor (MCD) del numerador y el denominador.',
            `El MCD de ${Math.abs(numMostrado)} y ${denomMostrado} es ${factor}. Divide ambos por ese número.`,
            `Numerador: ${numMostrado} ÷ ${factor} = ${s.num}. Denominador: ${denomMostrado} ÷ ${factor} = ?`
          ],
          pasosResolucion: [
            `Paso 1: MCD(${Math.abs(numMostrado)}, ${denomMostrado}) = ${factor}`,
            `Paso 2: ${numMostrado} ÷ ${factor} = ${s.num}`,
            `Paso 3: ${denomMostrado} ÷ ${factor} = ${s.denom}`,
            `Resultado = ${s.num}/${s.denom}`
          ]
        };
      }

      case 'suma_mismo_denom': {
        const denom = randInt(2, 10);
        const n1 = randIntNonZero(-denom * 2, denom * 2);
        const n2 = randIntNonZero(-denom * 2, denom * 2);
        const resNum = n1 + n2;
        const s = simplifyFraction(resNum, denom);
        return {
          enunciado: `Calcula: ${n1}/${denom} + ${n2}/${denom}`,
          respuestaCorrecta: s,
          tipo: 'fraccion',
          tolerancia: 0,
          pistas: [
            'Cuando las fracciones tienen el mismo denominador, solo sumas los numeradores.',
            `Numeradores: ${n1} + ${n2} = ${resNum}. El denominador se mantiene: ${denom}.`,
            `¿Se puede simplificar ${resNum}/${denom}?`
          ],
          pasosResolucion: [
            `Paso 1: Mismo denominador → sumamos numeradores: ${n1} + ${n2} = ${resNum}`,
            `Paso 2: Resultado: ${resNum}/${denom}`,
            s.num !== resNum || s.denom !== denom
              ? `Paso 3: Simplificamos: ${s.num}/${s.denom}`
              : `Paso 3: No se puede simplificar más.`
          ]
        };
      }

      case 'suma_distinto_denom': {
        const d1 = randInt(2, 8);
        let d2;
        do { d2 = randInt(2, 8); } while (d2 === d1);
        const n1 = randIntNonZero(-5, 5);
        const n2 = randIntNonZero(-5, 5);
        const mcm = lcm(d1, d2);
        const resNum = n1 * (mcm / d1) + n2 * (mcm / d2);
        const s = simplifyFraction(resNum, mcm);
        return {
          enunciado: `Calcula: ${n1}/${d1} + ${n2}/${d2}`,
          respuestaCorrecta: s,
          tipo: 'fraccion',
          tolerancia: 0,
          pistas: [
            'Necesitas encontrar un denominador común. Calcula el MCM de ambos denominadores.',
            `MCM(${d1}, ${d2}) = ${mcm}. Transforma cada fracción al denominador ${mcm}.`,
            `${n1}/${d1} = ${n1 * (mcm / d1)}/${mcm} y ${n2}/${d2} = ${n2 * (mcm / d2)}/${mcm}. Ahora suma los numeradores.`
          ],
          pasosResolucion: [
            `Paso 1: MCM(${d1}, ${d2}) = ${mcm}`,
            `Paso 2: ${n1}/${d1} = ${n1 * (mcm / d1)}/${mcm}`,
            `Paso 3: ${n2}/${d2} = ${n2 * (mcm / d2)}/${mcm}`,
            `Paso 4: ${n1 * (mcm / d1)}/${mcm} + ${n2 * (mcm / d2)}/${mcm} = ${resNum}/${mcm}`,
            `Paso 5: Simplificado = ${s.num}/${s.denom}`
          ]
        };
      }

      case 'multiplicacion': {
        const n1 = randIntNonZero(-6, 6);
        const d1 = randInt(2, 8);
        const n2 = randIntNonZero(-6, 6);
        const d2 = randInt(2, 8);
        const s = simplifyFraction(n1 * n2, d1 * d2);
        return {
          enunciado: `Calcula: (${n1}/${d1}) × (${n2}/${d2})`,
          respuestaCorrecta: s,
          tipo: 'fraccion',
          tolerancia: 0,
          pistas: [
            'Para multiplicar fracciones: numerador × numerador y denominador × denominador.',
            `Numeradores: ${n1} × ${n2} = ${n1 * n2}. Denominadores: ${d1} × ${d2} = ${d1 * d2}.`,
            `Resultado antes de simplificar: ${n1 * n2}/${d1 * d2}. ¿Se puede simplificar?`
          ],
          pasosResolucion: [
            `Paso 1: Numeradores → ${n1} × ${n2} = ${n1 * n2}`,
            `Paso 2: Denominadores → ${d1} × ${d2} = ${d1 * d2}`,
            `Paso 3: Simplificamos → ${s.num}/${s.denom}`
          ]
        };
      }

      case 'division': {
        const n1 = randIntNonZero(-6, 6);
        const d1 = randInt(2, 8);
        const n2 = randIntNonZero(-6, 6);
        const d2 = randInt(2, 8);
        const s = simplifyFraction(n1 * d2, d1 * n2);
        return {
          enunciado: `Calcula: (${n1}/${d1}) ÷ (${n2}/${d2})`,
          respuestaCorrecta: s,
          tipo: 'fraccion',
          tolerancia: 0,
          pistas: [
            'Dividir fracciones = multiplicar por la inversa de la segunda fracción.',
            `Invierte la segunda fracción: ${n2}/${d2} → ${d2}/${n2}. Ahora multiplica.`,
            `(${n1}/${d1}) × (${d2}/${n2}) = ${n1 * d2}/${d1 * n2}. Simplifica.`
          ],
          pasosResolucion: [
            `Paso 1: Invertimos la segunda fracción: ${d2}/${n2}`,
            `Paso 2: Multiplicamos: (${n1}/${d1}) × (${d2}/${n2}) = ${n1 * d2}/${d1 * n2}`,
            `Paso 3: Simplificamos → ${s.num}/${s.denom}`
          ]
        };
      }

      case 'fraccion_cantidad': {
        const denom = [2, 3, 4, 5, 8, 10][randInt(0, 5)];
        const num = randInt(1, denom - 1);
        const cantidad = denom * randInt(2, 8);
        const result = (num * cantidad) / denom;
        return {
          enunciado: `¿Cuánto es ${num}/${denom} de ${cantidad}?`,
          respuestaCorrecta: result,
          tipo: 'numerico',
          tolerancia: 0,
          pistas: [
            '"Fracción de una cantidad" significa multiplicar la fracción por la cantidad.',
            `Calcula ${cantidad} ÷ ${denom} primero, y luego multiplica por ${num}.`,
            `${cantidad} ÷ ${denom} = ${cantidad / denom}. Ahora: ${cantidad / denom} × ${num} = ?`
          ],
          pasosResolucion: [
            `Paso 1: ${cantidad} ÷ ${denom} = ${cantidad / denom}`,
            `Paso 2: ${cantidad / denom} × ${num} = ${result}`,
            `Resultado = ${result}`
          ]
        };
      }

      case 'combinada': {
        // (n1/d1 + n2/d2) × n3/d3
        const d1 = randInt(2, 6);
        const d2 = d1; // Mismo denom para simplificar
        const n1 = randIntNonZero(1, 5);
        const n2 = randIntNonZero(1, 5);
        const n3 = randIntNonZero(1, 4);
        const d3 = randInt(2, 5);
        const sumaNum = n1 + n2;
        const s = simplifyFraction(sumaNum * n3, d1 * d3);
        return {
          enunciado: `Calcula: (${n1}/${d1} + ${n2}/${d2}) × ${n3}/${d3}`,
          respuestaCorrecta: s,
          tipo: 'fraccion',
          tolerancia: 0,
          pistas: [
            'Primero resuelve el paréntesis (la suma de fracciones), luego multiplica.',
            `Suma: ${n1}/${d1} + ${n2}/${d2} = ${sumaNum}/${d1}. Ahora multiplica por ${n3}/${d3}.`,
            `${sumaNum}/${d1} × ${n3}/${d3} = ${sumaNum * n3}/${d1 * d3}. Simplifica.`
          ],
          pasosResolucion: [
            `Paso 1: ${n1}/${d1} + ${n2}/${d2} = ${sumaNum}/${d1}`,
            `Paso 2: ${sumaNum}/${d1} × ${n3}/${d3} = ${sumaNum * n3}/${d1 * d3}`,
            `Paso 3: Simplificado = ${s.num}/${s.denom}`
          ]
        };
      }
    }
  }

  function genProporciones(nivel) {
    const esDirecta = nivel < 3 ? Math.random() > 0.3 : Math.random() > 0.5;

    if (nivel === 1 || (nivel === 2 && Math.random() > 0.4)) {
      // Regla de tres
      const a = randInt(2, 10 * nivel);
      const b = randInt(2, 15 * nivel);
      const c = randInt(2, 10 * nivel);
      let result;

      const contextos = esDirecta
        ? [
            `Si ${a} kg de fruta cuestan ${b} €, ¿cuánto cuestan ${c} kg?`,
            `Un coche recorre ${b} km en ${a} horas. ¿Cuántos km recorre en ${c} horas?`,
            `Si ${a} camisetas cuestan ${b} €, ¿cuánto cuestan ${c} camisetas?`
          ]
        : [
            `Si ${a} obreros tardan ${b} días en hacer una obra, ¿cuántos días tardarán ${c} obreros?`,
            `A ${a} km/h se tarda ${b} horas. ¿Cuántas horas se tardarán a ${c} km/h?`
          ];

      if (esDirecta) {
        result = Math.round((b * c / a) * 100) / 100;
      } else {
        result = Math.round((a * b / c) * 100) / 100;
      }

      return {
        enunciado: contextos[randInt(0, contextos.length - 1)],
        respuestaCorrecta: result,
        tipo: 'numerico',
        tolerancia: 0.1,
        pistas: [
          `Identifica primero: ¿es una proporción directa o inversa?`,
          esDirecta
            ? `Es directa: más cantidad → más precio/distancia. Usa regla de tres directa: (${b} × ${c}) ÷ ${a}.`
            : `Es inversa: más obreros/velocidad → menos tiempo. Usa regla de tres inversa: (${a} × ${b}) ÷ ${c}.`,
          `El resultado es ${result >= 10 ? 'mayor que ' + Math.floor(result - 2) : 'un número pequeño'}.`
        ],
        pasosResolucion: esDirecta
          ? [
              `Paso 1: Proporción directa → (${b} × ${c}) ÷ ${a}`,
              `Paso 2: ${b * c} ÷ ${a} = ${result}`,
              `Resultado = ${result}`
            ]
          : [
              `Paso 1: Proporción inversa → (${a} × ${b}) ÷ ${c}`,
              `Paso 2: ${a * b} ÷ ${c} = ${result}`,
              `Resultado = ${result}`
            ]
      };
    }

    // Identificar tipo de proporción
    const situaciones = [
      { texto: 'Velocidad de un coche y distancia recorrida (en el mismo tiempo)', respuesta: 'directa' },
      { texto: 'Número de pintores y días para pintar una casa', respuesta: 'inversa' },
      { texto: 'Precio por kg y kg comprados con un presupuesto fijo', respuesta: 'inversa' },
      { texto: 'Horas trabajadas y salario cobrado', respuesta: 'directa' },
      { texto: 'Velocidad de un coche y tiempo para llegar a destino', respuesta: 'inversa' },
      { texto: 'Litros de gasolina y kilómetros recorridos', respuesta: 'directa' }
    ];
    const sit = situaciones[randInt(0, situaciones.length - 1)];

    return {
      enunciado: `¿La siguiente relación es de proporcionalidad directa o inversa?\n"${sit.texto}"`,
      respuestaCorrecta: sit.respuesta,
      tipo: 'seleccion',
      opciones: ['directa', 'inversa'],
      tolerancia: 0,
      pistas: [
        'Piensa: si una magnitud aumenta, ¿la otra aumenta o disminuye?',
        'Directa: ambas suben o bajan juntas. Inversa: una sube y la otra baja.',
        `Imagina un ejemplo concreto con números para esta situación.`
      ],
      pasosResolucion: [
        `Analizamos: "${sit.texto}"`,
        sit.respuesta === 'directa'
          ? 'Si una magnitud aumenta, la otra también → DIRECTA.'
          : 'Si una magnitud aumenta, la otra disminuye → INVERSA.',
        `Respuesta: proporcionalidad ${sit.respuesta}.`
      ]
    };
  }

  function genPorcentajes(nivel) {
    switch (nivel) {
      case 1: {
        const pcts = [10, 20, 25, 30, 50, 75];
        const pct = pcts[randInt(0, pcts.length - 1)];
        const cantidad = randInt(4, 40) * 5;
        const result = (pct * cantidad) / 100;
        return {
          enunciado: `Calcula el ${pct}% de ${cantidad}.`,
          respuestaCorrecta: result,
          tipo: 'numerico',
          tolerancia: 0,
          pistas: [
            `El ${pct}% significa ${pct}/100 = ${pct / 100}. Multiplica eso por ${cantidad}.`,
            `Puedes dividir ${cantidad} entre 100 y luego multiplicar por ${pct}.`,
            `${cantidad} ÷ 100 = ${cantidad / 100}. Ahora: ${cantidad / 100} × ${pct} = ?`
          ],
          pasosResolucion: [
            `Paso 1: ${pct}% = ${pct}/100 = ${pct / 100}`,
            `Paso 2: ${pct / 100} × ${cantidad} = ${result}`,
            `Resultado = ${result}`
          ]
        };
      }

      case 2: {
        const precio = randInt(10, 200);
        const descuento = [5, 10, 15, 20, 25, 30][randInt(0, 5)];
        const ahorro = Math.round(precio * descuento / 100 * 100) / 100;
        const final_ = Math.round((precio - ahorro) * 100) / 100;
        const esDescuento = Math.random() > 0.3;

        if (esDescuento) {
          return {
            enunciado: `Un artículo cuesta ${precio} € y tiene un ${descuento}% de descuento. ¿Cuál es el precio final?`,
            respuestaCorrecta: final_,
            tipo: 'numerico',
            tolerancia: 0.01,
            pistas: [
              `Calcula primero cuánto te descuentan: ${descuento}% de ${precio}.`,
              `El descuento es ${ahorro} €. Ahora réstalo al precio original.`,
              `${precio} − ${ahorro} = ?`
            ],
            pasosResolucion: [
              `Paso 1: Descuento = ${descuento}% de ${precio} = ${ahorro} €`,
              `Paso 2: Precio final = ${precio} − ${ahorro} = ${final_} €`,
              `Resultado = ${final_} €`
            ]
          };
        } else {
          const aumento = descuento;
          const extra = Math.round(precio * aumento / 100 * 100) / 100;
          const precioFinal = Math.round((precio + extra) * 100) / 100;
          return {
            enunciado: `Un producto cuesta ${precio} € y sube un ${aumento}%. ¿Cuánto cuesta ahora?`,
            respuestaCorrecta: precioFinal,
            tipo: 'numerico',
            tolerancia: 0.01,
            pistas: [
              `Calcula primero cuánto sube: ${aumento}% de ${precio}.`,
              `El aumento es ${extra} €. Súmalo al precio original.`,
              `${precio} + ${extra} = ?`
            ],
            pasosResolucion: [
              `Paso 1: Aumento = ${aumento}% de ${precio} = ${extra} €`,
              `Paso 2: Precio final = ${precio} + ${extra} = ${precioFinal} €`,
              `Resultado = ${precioFinal} €`
            ]
          };
        }
      }

      case 3: {
        const precioOrig = randInt(50, 300);
        const desc = [10, 15, 20, 25][randInt(0, 3)];
        const iva = 21;
        const afterDesc = precioOrig * (1 - desc / 100);
        const final_ = Math.round(afterDesc * (1 + iva / 100) * 100) / 100;
        return {
          enunciado: `Un producto cuesta ${precioOrig} €. Se aplica un ${desc}% de descuento y luego un ${iva}% de IVA. ¿Precio final?`,
          respuestaCorrecta: final_,
          tipo: 'numerico',
          tolerancia: 0.5,
          pistas: [
            '¡Cuidado! El IVA se aplica DESPUÉS del descuento, no al precio original.',
            `Primero aplica el descuento: ${precioOrig} × ${(100 - desc) / 100} = ${Math.round(afterDesc * 100) / 100}.`,
            `Ahora aplica el IVA a ${Math.round(afterDesc * 100) / 100}: multiplica por ${1 + iva / 100}.`
          ],
          pasosResolucion: [
            `Paso 1: Descuento del ${desc}%: ${precioOrig} × ${(100 - desc) / 100} = ${Math.round(afterDesc * 100) / 100} €`,
            `Paso 2: IVA del ${iva}%: ${Math.round(afterDesc * 100) / 100} × ${1 + iva / 100} = ${final_} €`,
            `Resultado = ${final_} €`
          ]
        };
      }
    }
  }

  // ===================== ÁLGEBRA =====================

  function genExpresiones(nivel) {
    if (nivel <= 2 && Math.random() > 0.5) {
      // Evaluar expresión
      const x = randIntNonZero(-5, 5);
      let coefA, coefB, coefC, expr, result;

      if (nivel === 1) {
        coefA = randInt(1, 5);
        coefB = randInt(-8, 8);
        result = coefA * x + coefB;
        expr = `${coefA}x ${formatSignSpaced(coefB)}`;
      } else {
        coefA = randInt(1, 4);
        coefB = randIntNonZero(-5, 5);
        coefC = randInt(-8, 8);
        result = coefA * x * x + coefB * x + coefC;
        expr = `${coefA}x² ${formatSignSpaced(coefB)}x ${formatSignSpaced(coefC)}`;
      }

      return {
        enunciado: `Evalúa la expresión para x = ${x}:\n${expr}`,
        respuestaCorrecta: result,
        tipo: 'numerico',
        tolerancia: 0,
        pistas: [
          `Sustituye cada "x" por el valor ${x}. Recuerda que x² = (${x})² = ${x * x}.`,
          nivel === 1
            ? `${coefA} × (${x}) ${formatSignSpaced(coefB)} = ${coefA * x} ${formatSignSpaced(coefB)}`
            : `Primero: ${coefA} × (${x})² = ${coefA * x * x}. Luego: ${coefB} × (${x}) = ${coefB * x}.`,
          `El resultado es un número ${result >= 0 ? 'positivo' : 'negativo'}.`
        ],
        pasosResolucion: nivel === 1
          ? [
              `Paso 1: Sustituir x = ${x}: ${coefA}·(${x}) ${formatSignSpaced(coefB)}`,
              `Paso 2: ${coefA * x} ${formatSignSpaced(coefB)} = ${result}`,
              `Resultado = ${result}`
            ]
          : [
              `Paso 1: x² = (${x})² = ${x * x}`,
              `Paso 2: ${coefA}·${x * x} = ${coefA * x * x}`,
              `Paso 3: ${coefB}·(${x}) = ${coefB * x}`,
              `Paso 4: ${coefA * x * x} ${formatSignSpaced(coefB * x)} ${formatSignSpaced(coefC)} = ${result}`,
              `Resultado = ${result}`
            ]
      };
    }

    // Traducir lenguaje verbal
    const templates = [
      { texto: 'El triple de un número', expr: '3x', coef: 3, cte: 0 },
      { texto: 'El doble de un número más cinco', expr: '2x + 5', coef: 2, cte: 5 },
      { texto: 'El doble de un número menos tres', expr: '2x − 3', coef: 2, cte: -3 },
      { texto: 'La mitad de un número más siete', expr: 'x/2 + 7', coef: 0.5, cte: 7 },
      { texto: 'El cuádruple de un número menos uno', expr: '4x − 1', coef: 4, cte: -1 },
      { texto: 'Un número más su doble', expr: '3x', coef: 3, cte: 0 },
      { texto: 'El opuesto de un número', expr: '−x', coef: -1, cte: 0 },
      { texto: 'Cinco menos el triple de un número', expr: '5 − 3x', coef: -3, cte: 5 },
    ];

    const t = templates[randInt(0, templates.length - 1)];
    return {
      enunciado: `Escribe la expresión algebraica:\n"${t.texto}"`,
      respuestaCorrecta: t.expr,
      tipo: 'expresion',
      tolerancia: 0,
      alternativas: t.cte === 0 && t.coef === 3 ? ['3x', '3·x', 'x+2x', '2x+x'] : [t.expr],
      pistas: [
        'Identifica las palabras clave: "doble" = 2x, "triple" = 3x, "mitad" = x/2.',
        '"Más" se traduce como +, "menos" como −.',
        `La expresión tiene ${t.cte !== 0 ? 'un término con x y un número independiente' : 'solo un término con x'}.`
      ],
      pasosResolucion: [
        `"${t.texto}"`,
        `Traducción: ${t.expr}`
      ]
    };
  }

  function genMonomios(nivel) {
    const ops = nivel === 1
      ? ['suma', 'resta']
      : nivel === 2
        ? ['suma', 'multiplicacion']
        : ['multiplicacion', 'division', 'potencia'];

    const op = ops[randInt(0, ops.length - 1)];
    const c1 = randIntNonZero(-8, 8);
    const c2 = randIntNonZero(-8, 8);
    const exp1 = randInt(1, nivel + 1);

    switch (op) {
      case 'suma':
      case 'resta': {
        const resCoef = op === 'suma' ? c1 + c2 : c1 - c2;
        const signo = op === 'suma' ? '+' : '−';
        return {
          enunciado: `Calcula: ${c1}x${exp1 > 1 ? '⁺'.repeat(0) : ''}${exp1 > 1 ? sup(exp1) : ''} ${signo} ${op === 'resta' ? `(${c2})` : c2}x${exp1 > 1 ? sup(exp1) : ''}`,
          respuestaCorrecta: `${resCoef}x${exp1 > 1 ? sup(exp1) : ''}`,
          tipo: 'expresion',
          tolerancia: 0,
          alternativas: [`${resCoef}x${exp1 > 1 ? '^' + exp1 : ''}`],
          pistas: [
            `Son monomios semejantes (misma parte literal x${exp1 > 1 ? sup(exp1) : ''}), así que puedes ${op === 'suma' ? 'sumar' : 'restar'} los coeficientes.`,
            `Coeficientes: ${c1} ${signo} ${c2} = ?`,
            `${c1} ${signo} ${c2} = ${resCoef}. La parte literal no cambia.`
          ],
          pasosResolucion: [
            `Paso 1: Monomios semejantes → operamos coeficientes`,
            `Paso 2: ${c1} ${signo} ${c2} = ${resCoef}`,
            `Resultado = ${resCoef}x${exp1 > 1 ? sup(exp1) : ''}`
          ]
        };
      }

      case 'multiplicacion': {
        const exp2 = randInt(1, nivel);
        const resCoef = c1 * c2;
        const resExp = exp1 + exp2;
        return {
          enunciado: `Calcula: (${c1}x${exp1 > 1 ? sup(exp1) : ''}) · (${c2}x${exp2 > 1 ? sup(exp2) : ''})`,
          respuestaCorrecta: `${resCoef}x${resExp > 1 ? sup(resExp) : ''}`,
          tipo: 'expresion',
          tolerancia: 0,
          alternativas: [`${resCoef}x${resExp > 1 ? '^' + resExp : ''}`],
          pistas: [
            'Para multiplicar monomios: multiplica coeficientes y suma exponentes.',
            `Coeficientes: ${c1} × ${c2} = ${resCoef}. Exponentes: ${exp1} + ${exp2} = ${resExp}.`,
            `El resultado tiene coeficiente ${resCoef} y exponente ${resExp}.`
          ],
          pasosResolucion: [
            `Paso 1: Coeficientes: ${c1} × ${c2} = ${resCoef}`,
            `Paso 2: Exponentes: x${sup(exp1)} · x${sup(exp2)} = x${sup(resExp)}`,
            `Resultado = ${resCoef}x${sup(resExp)}`
          ]
        };
      }

      case 'division': {
        const exp2 = randInt(1, exp1);
        const factor = randInt(1, 4);
        const coefDiv = c1 * factor;
        const resExp = exp1 - exp2;
        return {
          enunciado: `Calcula: (${coefDiv}x${sup(exp1)}) ÷ (${c1}x${exp2 > 1 ? sup(exp2) : ''})`,
          respuestaCorrecta: `${factor}${resExp > 0 ? 'x' + (resExp > 1 ? sup(resExp) : '') : ''}`,
          tipo: 'expresion',
          tolerancia: 0,
          alternativas: [`${factor}x${resExp > 1 ? '^' + resExp : ''}`],
          pistas: [
            'Para dividir monomios: divide coeficientes y resta exponentes.',
            `Coeficientes: ${coefDiv} ÷ ${c1} = ${factor}. Exponentes: ${exp1} − ${exp2} = ${resExp}.`,
            `El coeficiente del resultado es ${factor}.`
          ],
          pasosResolucion: [
            `Paso 1: Coeficientes: ${coefDiv} ÷ ${c1} = ${factor}`,
            `Paso 2: Exponentes: ${exp1} − ${exp2} = ${resExp}`,
            `Resultado = ${factor}${resExp > 0 ? 'x' + (resExp > 1 ? sup(resExp) : '') : ''}`
          ]
        };
      }

      case 'potencia': {
        const base = randIntNonZero(-3, 3);
        const expBase = randInt(1, 2);
        const potencia = randInt(2, 3);
        const resCoef = Math.pow(base, potencia);
        const resExp = expBase * potencia;
        return {
          enunciado: `Calcula: (${base}x${expBase > 1 ? sup(expBase) : ''})${sup(potencia)}`,
          respuestaCorrecta: `${resCoef}x${sup(resExp)}`,
          tipo: 'expresion',
          tolerancia: 0,
          alternativas: [`${resCoef}x^${resExp}`],
          pistas: [
            'Potencia de un monomio: eleva el coeficiente y multiplica el exponente.',
            `Coeficiente: (${base})${sup(potencia)} = ${resCoef}. Exponente: ${expBase} × ${potencia} = ${resExp}.`,
            `El coeficiente es ${resCoef}.`
          ],
          pasosResolucion: [
            `Paso 1: (${base})${sup(potencia)} = ${resCoef}`,
            `Paso 2: Exponente: ${expBase} × ${potencia} = ${resExp}`,
            `Resultado = ${resCoef}x${sup(resExp)}`
          ]
        };
      }
    }
  }

  function genEcuaciones(nivel) {
    let x, ecuacion, pasos;

    switch (nivel) {
      case 1: {
        // ax + b = c
        x = randIntNonZero(-10, 10);
        const a = randIntNonZero(1, 5);
        const b = randInt(-10, 10);
        const c = a * x + b;
        ecuacion = `${a === 1 ? '' : a}x ${formatSignSpaced(b)} = ${c}`;
        pasos = [
          `${a === 1 ? '' : a}x = ${c} ${formatSignSpaced(-b)}`,
          `${a === 1 ? '' : a}x = ${c - b}`,
          a !== 1 ? `x = ${c - b} ÷ ${a}` : null,
          `x = ${x}`
        ].filter(Boolean);
        break;
      }

      case 2: {
        // ax + b = cx + d
        x = randIntNonZero(-8, 8);
        const a = randIntNonZero(2, 7);
        const c = randIntNonZero(1, a - 1 || 1);
        const b = randInt(-10, 10);
        const d = a * x + b - c * x;
        ecuacion = `${a}x ${formatSignSpaced(b)} = ${c}x ${formatSignSpaced(d)}`;
        pasos = [
          `${a}x − ${c}x = ${d} ${formatSignSpaced(-b)}`,
          `${a - c}x = ${d - b}`,
          `x = ${d - b} ÷ ${a - c}`,
          `x = ${x}`
        ];
        break;
      }

      case 3: {
        // a(x + b) = c  o  a(x + b) = cx + d
        x = randIntNonZero(-5, 5);
        const a = randIntNonZero(2, 5);
        const b = randInt(-5, 5);
        const result = a * (x + b);

        if (Math.random() > 0.5) {
          ecuacion = `${a}(x ${formatSignSpaced(b)}) = ${result}`;
          pasos = [
            `Distribuir: ${a}x ${formatSignSpaced(a * b)} = ${result}`,
            `${a}x = ${result} ${formatSignSpaced(-a * b)}`,
            `${a}x = ${result - a * b}`,
            `x = ${(result - a * b)} ÷ ${a}`,
            `x = ${x}`
          ];
        } else {
          const c2 = randIntNonZero(1, a - 1 || 1);
          const d2 = a * x + a * b - c2 * x;
          ecuacion = `${a}(x ${formatSignSpaced(b)}) = ${c2}x ${formatSignSpaced(d2)}`;
          pasos = [
            `Distribuir: ${a}x ${formatSignSpaced(a * b)} = ${c2}x ${formatSignSpaced(d2)}`,
            `${a}x − ${c2}x = ${d2} ${formatSignSpaced(-a * b)}`,
            `${a - c2}x = ${d2 - a * b}`,
            `x = ${x}`
          ];
        }
        break;
      }
    }

    return {
      enunciado: `Resuelve la ecuación:\n${ecuacion}`,
      respuestaCorrecta: x,
      tipo: 'numerico',
      tolerancia: 0,
      pistas: [
        nivel === 1
          ? 'Pasa el número suelto al otro lado del igual (cambiando de signo).'
          : nivel === 2
            ? 'Agrupa las x a un lado y los números al otro (cambiando signos al cruzar el =).'
            : 'Primero distribuye el factor del paréntesis. Luego agrupa términos.',
        `Tras simplificar, te quedará algo de la forma ax = b.`,
        `El resultado es un número entero ${x >= 0 ? 'positivo' : 'negativo'}.`
      ],
      pasosResolucion: pasos,
      ecuacionData: { ecuacion, solucion: x }
    };
  }

  // ===================== GEOMETRÍA =====================

  function genPitagoras(nivel) {
    const ternaBase = TERNAS_PITAGORICAS[randInt(0, nivel === 1 ? 3 : TERNAS_PITAGORICAS.length - 1)];
    const factor = nivel >= 2 ? randInt(1, 3) : 1;
    const [a, b, c] = ternaBase.map(v => v * factor);

    const pedirHipotenusa = Math.random() > 0.35;

    if (pedirHipotenusa) {
      return {
        enunciado: `Un triángulo rectángulo tiene catetos de ${a} cm y ${b} cm. Calcula la hipotenusa.`,
        respuestaCorrecta: c,
        tipo: 'numerico',
        tolerancia: 0.1,
        visualData: { tipo: 'triangulo_rect', cateto1: a, cateto2: b, hipotenusa: null, pedido: 'hipotenusa' },
        pistas: [
          'Teorema de Pitágoras: c² = a² + b². La hipotenusa es el lado más largo.',
          `a² + b² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${a * a + b * b}.`,
          `c² = ${a * a + b * b}. Calcula √${a * a + b * b}.`
        ],
        pasosResolucion: [
          `Paso 1: c² = a² + b² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${a * a + b * b}`,
          `Paso 2: c = √${a * a + b * b} = ${c}`,
          `Resultado = ${c} cm`
        ]
      };
    } else {
      return {
        enunciado: `Un triángulo rectángulo tiene hipotenusa de ${c} cm y un cateto de ${a} cm. Calcula el otro cateto.`,
        respuestaCorrecta: b,
        tipo: 'numerico',
        tolerancia: 0.1,
        visualData: { tipo: 'triangulo_rect', cateto1: a, cateto2: null, hipotenusa: c, pedido: 'cateto' },
        pistas: [
          'Teorema de Pitágoras: b² = c² − a². Despeja el cateto desconocido.',
          `c² − a² = ${c}² − ${a}² = ${c * c} − ${a * a} = ${c * c - a * a}.`,
          `b² = ${c * c - a * a}. Calcula √${c * c - a * a}.`
        ],
        pasosResolucion: [
          `Paso 1: b² = c² − a² = ${c * c} − ${a * a} = ${c * c - a * a}`,
          `Paso 2: b = √${c * c - a * a} = ${b}`,
          `Resultado = ${b} cm`
        ]
      };
    }
  }

  function genAreas(nivel) {
    switch (nivel) {
      case 1: {
        // Figuras simples
        const figuras = [
          () => {
            const base = randInt(3, 15);
            const altura = randInt(3, 15);
            return {
              enunciado: `Calcula el área de un rectángulo de base ${base} cm y altura ${altura} cm.`,
              respuestaCorrecta: base * altura,
              visualData: { tipo: 'rectangulo', base, altura }
            };
          },
          () => {
            const base = randInt(3, 15);
            const altura = randInt(3, 15);
            return {
              enunciado: `Calcula el área de un triángulo de base ${base} cm y altura ${altura} cm.`,
              respuestaCorrecta: (base * altura) / 2,
              visualData: { tipo: 'triangulo', base, altura }
            };
          },
          () => {
            const radio = randInt(2, 10);
            const area = Math.round(3.14 * radio * radio * 100) / 100;
            return {
              enunciado: `Calcula el área de un círculo de radio ${radio} cm. (Usa π ≈ 3,14)`,
              respuestaCorrecta: area,
              tolerancia: 1,
              visualData: { tipo: 'circulo', radio }
            };
          }
        ];
        const fig = figuras[randInt(0, figuras.length - 1)]();
        return {
          ...fig,
          tipo: 'numerico',
          tolerancia: fig.tolerancia || 0,
          pistas: [
            'Recuerda la fórmula del área de esta figura.',
            fig.visualData.tipo === 'rectangulo'
              ? `Área del rectángulo = base × altura = ${fig.visualData.base} × ${fig.visualData.altura}.`
              : fig.visualData.tipo === 'triangulo'
                ? `Área del triángulo = (base × altura) ÷ 2 = (${fig.visualData.base} × ${fig.visualData.altura}) ÷ 2.`
                : `Área del círculo = π × r² = 3,14 × ${fig.visualData.radio}².`,
            `El resultado es ${fig.respuestaCorrecta}.`
          ],
          pasosResolucion: [
            `Fórmula aplicada`,
            `Resultado = ${fig.respuestaCorrecta} cm²`
          ]
        };
      }

      case 2:
      case 3: {
        // Figura en L
        const W = randInt(8, 18);
        const H = randInt(8, 18);
        const cutW = randInt(2, Math.floor(W / 2));
        const cutH = randInt(2, Math.floor(H / 2));
        const area = W * H - cutW * cutH;
        return {
          enunciado: `Calcula el área de esta figura en forma de L.\nDimensiones externas: ${W} cm × ${H} cm. Recorte: ${cutW} cm × ${cutH} cm.`,
          respuestaCorrecta: area,
          tipo: 'numerico',
          tolerancia: 0,
          visualData: { tipo: 'L-shape', ancho: W, alto: H, recorteAncho: cutW, recorteAlto: cutH },
          pistas: [
            'Descompón la figura: calcula el área del rectángulo grande y réstale el área del recorte.',
            `Rectángulo completo: ${W} × ${H} = ${W * H}. Recorte: ${cutW} × ${cutH} = ${cutW * cutH}.`,
            `${W * H} − ${cutW * cutH} = ?`
          ],
          pasosResolucion: [
            `Paso 1: Área del rectángulo grande = ${W} × ${H} = ${W * H} cm²`,
            `Paso 2: Área del recorte = ${cutW} × ${cutH} = ${cutW * cutH} cm²`,
            `Paso 3: Área de la L = ${W * H} − ${cutW * cutH} = ${area} cm²`,
            `Resultado = ${area} cm²`
          ]
        };
      }
    }
  }

  function genVolumenes(nivel) {
    const tipo = Math.random() > 0.5 ? 'prisma' : 'cilindro';

    if (tipo === 'prisma') {
      const l = randInt(3, 8 + nivel * 3);
      const w = randInt(3, 8 + nivel * 3);
      const h = randInt(3, 8 + nivel * 3);
      const vol = l * w * h;
      return {
        enunciado: `Calcula el volumen de un prisma rectangular de ${l} cm × ${w} cm × ${h} cm.`,
        respuestaCorrecta: vol,
        tipo: 'numerico',
        tolerancia: 0,
        visualData: { tipo: 'prisma', largo: l, ancho: w, alto: h },
        pistas: [
          'Volumen del prisma rectangular = largo × ancho × alto.',
          `${l} × ${w} = ${l * w}. Ahora multiplica por ${h}.`,
          `${l * w} × ${h} = ?`
        ],
        pasosResolucion: [
          `Paso 1: V = largo × ancho × alto`,
          `Paso 2: V = ${l} × ${w} × ${h} = ${vol} cm³`,
          `Resultado = ${vol} cm³`
        ]
      };
    } else {
      const r = randInt(2, 6 + nivel * 2);
      const h = randInt(3, 10 + nivel * 2);
      const vol = Math.round(3.14 * r * r * h * 100) / 100;
      return {
        enunciado: `Calcula el volumen de un cilindro con radio ${r} cm y altura ${h} cm. (Usa π ≈ 3,14)`,
        respuestaCorrecta: vol,
        tipo: 'numerico',
        tolerancia: 1,
        visualData: { tipo: 'cilindro', radio: r, altura: h },
        pistas: [
          'Volumen del cilindro = π × r² × h.',
          `r² = ${r}² = ${r * r}. Ahora: 3,14 × ${r * r} = ${Math.round(3.14 * r * r * 100) / 100}.`,
          `${Math.round(3.14 * r * r * 100) / 100} × ${h} = ?`
        ],
        pasosResolucion: [
          `Paso 1: V = π × r² × h`,
          `Paso 2: V = 3,14 × ${r}² × ${h} = 3,14 × ${r * r} × ${h}`,
          `Paso 3: V = ${Math.round(3.14 * r * r * 100) / 100} × ${h} = ${vol} cm³`,
          `Resultado ≈ ${vol} cm³`
        ]
      };
    }
  }

  // ===================== FUNCIONES =====================

  function genCartesiano(nivel) {
    if (Math.random() > 0.5) {
      // Colocar un punto
      const x = randInt(-7 * nivel, 7 * nivel);
      const y = randInt(-7 * nivel, 7 * nivel);
      return {
        enunciado: `Coloca el punto (${x}, ${y}) en el plano cartesiano.`,
        respuestaCorrecta: { x, y },
        tipo: 'punto',
        tolerancia: 0.6,
        visualData: { tipo: 'colocar_punto' },
        pistas: [
          `La primera coordenada (${x}) es la posición horizontal (eje X). La segunda (${y}) es la vertical (eje Y).`,
          `Muévete ${Math.abs(x)} unidades hacia la ${x >= 0 ? 'derecha' : 'izquierda'} y ${Math.abs(y)} hacia ${y >= 0 ? 'arriba' : 'abajo'}.`,
          `El punto está en el cuadrante ${x >= 0 && y >= 0 ? 'I' : x < 0 && y >= 0 ? 'II' : x < 0 && y < 0 ? 'III' : 'IV'}.`
        ],
        pasosResolucion: [
          `x = ${x} → ${x >= 0 ? 'derecha' : 'izquierda'} ${Math.abs(x)} unidades`,
          `y = ${y} → ${y >= 0 ? 'arriba' : 'abajo'} ${Math.abs(y)} unidades`,
          `Punto: (${x}, ${y})`
        ]
      };
    } else {
      // Leer coordenadas
      const x = randInt(-8, 8);
      const y = randInt(-8, 8);
      return {
        enunciado: '¿Cuáles son las coordenadas del punto marcado en el plano?',
        respuestaCorrecta: { x, y },
        tipo: 'coordenadas',
        tolerancia: 0,
        visualData: { tipo: 'leer_punto', punto: { x, y } },
        pistas: [
          'Lee primero la coordenada horizontal (x), luego la vertical (y).',
          `La coordenada x es ${x >= 0 ? 'positiva (derecha)' : 'negativa (izquierda)'}.`,
          `La coordenada y es ${y >= 0 ? 'positiva (arriba)' : 'negativa (abajo)'}.`
        ],
        pasosResolucion: [
          `Coordenada x: ${x}`,
          `Coordenada y: ${y}`,
          `Punto: (${x}, ${y})`
        ]
      };
    }
  }

  function genLineales(nivel) {
    const m = randIntNonZero(-3, 3);
    const n = nivel === 1 ? 0 : randInt(-4, 4);

    if (nivel <= 2 && Math.random() > 0.4) {
      // Completar tabla y dibujar
      const xVals = [-2, -1, 0, 1, 2, 3];
      const tabla = xVals.map(x => ({ x, y: m * x + n }));
      const eqStr = n === 0 ? `y = ${m}x` : `y = ${m}x ${formatSignSpaced(n)}`;
      return {
        enunciado: `Completa la tabla de valores para ${eqStr} y representa la recta.`,
        respuestaCorrecta: { m, n, tabla },
        tipo: 'tabla_grafica',
        visualData: { tipo: 'tabla_recta', m, n, xVals },
        pistas: [
          `Sustituye cada valor de x en la ecuación ${eqStr} para obtener y.`,
          `Para x = 0: y = ${n}. Para x = 1: y = ${m + n}.`,
          `La pendiente es ${m}: la recta ${m > 0 ? 'sube' : 'baja'} ${Math.abs(m)} unidades por cada unidad horizontal.`
        ],
        pasosResolucion: tabla.map(p => `x = ${p.x} → y = ${m}·(${p.x}) ${formatSignSpaced(n)} = ${p.y}`)
      };
    }

    // Dada la gráfica, encontrar la ecuación
    return {
      enunciado: 'Observa la recta y escribe su ecuación en la forma y = mx + n.',
      respuestaCorrecta: { m, n },
      tipo: 'ecuacion_recta',
      visualData: { tipo: 'recta', m, n },
      pistas: [
        'La pendiente (m) indica cuánto sube o baja la recta por cada unidad horizontal.',
        `Mira dónde corta el eje Y: ese es el valor de n (ordenada en el origen).`,
        `La recta corta el eje Y en y = ${n}. La pendiente es ${m > 0 ? 'positiva' : 'negativa'}.`
      ],
      pasosResolucion: [
        `Paso 1: Ordenada en el origen (n) = ${n}`,
        `Paso 2: Pendiente (m) = ${m}`,
        `Ecuación: y = ${m}x ${n !== 0 ? formatSignSpaced(n) : ''}`
      ]
    };
  }

  // ===================== ESTADÍSTICA =====================

  function genCentrales(nivel) {
    const medidas = ['media', 'mediana', 'moda'];
    const medida = medidas[randInt(0, medidas.length - 1)];
    const n = nivel === 1 ? 5 : nivel === 2 ? 7 : 9;

    switch (medida) {
      case 'media': {
        const mediaDeseada = randInt(3, 15);
        const datos = [];
        let suma = 0;
        for (let i = 0; i < n - 1; i++) {
          const v = randInt(Math.max(1, mediaDeseada - 5), mediaDeseada + 5);
          datos.push(v);
          suma += v;
        }
        datos.push(mediaDeseada * n - suma);
        const datosBarajados = shuffle(datos);
        return {
          enunciado: `Calcula la media aritmética de:\n${datosBarajados.join(', ')}`,
          respuestaCorrecta: mediaDeseada,
          tipo: 'numerico',
          tolerancia: 0.1,
          visualData: { tipo: 'datos', datos: datosBarajados },
          pistas: [
            'Media = suma de todos los valores ÷ número de valores.',
            `Hay ${n} datos. Suma todos: ${datosBarajados.join(' + ')} = ${mediaDeseada * n}.`,
            `${mediaDeseada * n} ÷ ${n} = ?`
          ],
          pasosResolucion: [
            `Paso 1: Suma = ${datosBarajados.join(' + ')} = ${mediaDeseada * n}`,
            `Paso 2: Media = ${mediaDeseada * n} ÷ ${n} = ${mediaDeseada}`,
            `Resultado = ${mediaDeseada}`
          ]
        };
      }

      case 'mediana': {
        const datos = Array.from({ length: n }, () => randInt(1, 20));
        const ordenados = [...datos].sort((a, b) => a - b);
        const mediana = n % 2 === 1
          ? ordenados[Math.floor(n / 2)]
          : (ordenados[n / 2 - 1] + ordenados[n / 2]) / 2;
        const datosBarajados = shuffle(datos);
        return {
          enunciado: `Calcula la mediana de:\n${datosBarajados.join(', ')}`,
          respuestaCorrecta: mediana,
          tipo: 'numerico',
          tolerancia: 0.1,
          visualData: { tipo: 'datos', datos: datosBarajados },
          pistas: [
            'Primero ordena los datos de menor a mayor.',
            `Datos ordenados: ${ordenados.join(', ')}. Hay ${n} datos.`,
            n % 2 === 1
              ? `La posición central es la ${Math.floor(n / 2) + 1}ª. ¿Cuál es ese valor?`
              : `Con ${n} datos (par), la mediana es la media de las posiciones ${n / 2} y ${n / 2 + 1}.`
          ],
          pasosResolucion: [
            `Paso 1: Ordenar: ${ordenados.join(', ')}`,
            n % 2 === 1
              ? `Paso 2: Posición central: ${Math.floor(n / 2) + 1}ª → ${mediana}`
              : `Paso 2: Posiciones centrales: ${ordenados[n / 2 - 1]} y ${ordenados[n / 2]} → (${ordenados[n / 2 - 1]} + ${ordenados[n / 2]}) / 2 = ${mediana}`,
            `Resultado = ${mediana}`
          ]
        };
      }

      case 'moda': {
        const datos = Array.from({ length: n - 2 }, () => randInt(1, 15));
        const moda = datos[randInt(0, datos.length - 1)];
        // Eliminar repeticiones existentes del valor moda para control
        const filtered = datos.filter(d => d !== moda);
        filtered.push(moda, moda, moda);
        while (filtered.length < n) filtered.push(randInt(1, 15));
        const datosBarajados = shuffle(filtered.slice(0, n));
        return {
          enunciado: `Calcula la moda de:\n${datosBarajados.join(', ')}`,
          respuestaCorrecta: moda,
          tipo: 'numerico',
          tolerancia: 0,
          visualData: { tipo: 'datos', datos: datosBarajados },
          pistas: [
            'La moda es el valor que más veces se repite.',
            `Cuenta cuántas veces aparece cada número.`,
            `Busca el número que aparece más de 2 veces.`
          ],
          pasosResolucion: [
            `Paso 1: Contamos frecuencias`,
            `Paso 2: El valor ${moda} aparece más veces que los demás.`,
            `Resultado: Moda = ${moda}`
          ]
        };
      }
    }
  }

  function genProbabilidad(nivel) {
    const contextos = [
      // Dado
      () => {
        const caras = 6;
        const condiciones = [
          { texto: 'un número par', favorables: 3 },
          { texto: 'un número impar', favorables: 3 },
          { texto: 'un número mayor que 4', favorables: 2 },
          { texto: 'un número menor que 3', favorables: 2 },
          { texto: 'un número primo', favorables: 3 },
          { texto: 'un múltiplo de 3', favorables: 2 },
          { texto: 'el número 6', favorables: 1 },
        ];
        const cond = condiciones[randInt(0, condiciones.length - 1)];
        const s = simplifyFraction(cond.favorables, caras);
        return {
          enunciado: `Al lanzar un dado de 6 caras, ¿cuál es la probabilidad de obtener ${cond.texto}?`,
          respuestaCorrecta: s,
          tipo: 'fraccion',
          visualData: { tipo: 'dado' },
          pistas: [
            'Ley de Laplace: P = casos favorables / casos posibles.',
            `Casos posibles = ${caras} (las caras del dado). ¿Cuántos resultados cumplen "${cond.texto}"?`,
            `Casos favorables = ${cond.favorables}. P = ${cond.favorables}/${caras}. ¿Se puede simplificar?`
          ],
          pasosResolucion: [
            `Paso 1: Casos posibles = ${caras}`,
            `Paso 2: Casos favorables (${cond.texto}) = ${cond.favorables}`,
            `Paso 3: P = ${cond.favorables}/${caras} = ${s.num}/${s.denom}`,
            `Resultado = ${s.num}/${s.denom}`
          ]
        };
      },

      // Urna con bolas
      () => {
        const colores = ['rojas', 'azules', 'verdes'];
        const cantidades = [randInt(2, 6), randInt(2, 6), nivel >= 2 ? randInt(1, 4) : 0];
        const total = cantidades.reduce((a, b) => a + b, 0);
        const colorIdx = randInt(0, cantidades[2] > 0 ? 2 : 1);
        const favorables = cantidades[colorIdx];
        const s = simplifyFraction(favorables, total);

        const desc = cantidades[2] > 0
          ? `${cantidades[0]} bolas rojas, ${cantidades[1]} azules y ${cantidades[2]} verdes`
          : `${cantidades[0]} bolas rojas y ${cantidades[1]} azules`;

        return {
          enunciado: `Una urna contiene ${desc}. Si sacas una al azar, ¿cuál es la probabilidad de que sea ${colores[colorIdx].slice(0, -1)}?`,
          respuestaCorrecta: s,
          tipo: 'fraccion',
          visualData: {
            tipo: 'urna',
            bolas: [
              { color: '#f06565', cantidad: cantidades[0] },
              { color: '#5b8af0', cantidad: cantidades[1] },
              ...(cantidades[2] > 0 ? [{ color: '#2dd4a8', cantidad: cantidades[2] }] : [])
            ]
          },
          pistas: [
            'Ley de Laplace: P = casos favorables / total de bolas.',
            `Total de bolas = ${total}. Bolas ${colores[colorIdx]} = ${favorables}.`,
            `P = ${favorables}/${total}. ¿Se simplifica?`
          ],
          pasosResolucion: [
            `Paso 1: Total = ${desc.replace(/y /g, '+ ').replace(/bolas? /g, '')}= ${total}`,
            `Paso 2: Favorables (${colores[colorIdx]}) = ${favorables}`,
            `Paso 3: P = ${favorables}/${total} = ${s.num}/${s.denom}`,
            `Resultado = ${s.num}/${s.denom}`
          ]
        };
      },

      // Baraja española
      () => {
        const total = 40;
        const condiciones = [
          { texto: 'un as', favorables: 4 },
          { texto: 'una copa', favorables: 10 },
          { texto: 'un rey', favorables: 4 },
          { texto: 'una figura (sota, caballo o rey)', favorables: 12 },
          { texto: 'un oro menor que 5 (1, 2, 3 o 4)', favorables: 4 },
          { texto: 'un número mayor que 7 (sota, caballo, rey)', favorables: 12 },
        ];
        const cond = condiciones[randInt(0, condiciones.length - 1)];
        const s = simplifyFraction(cond.favorables, total);
        return {
          enunciado: `De una baraja española (40 cartas), ¿probabilidad de sacar ${cond.texto}?`,
          respuestaCorrecta: s,
          tipo: 'fraccion',
          visualData: { tipo: 'baraja' },
          pistas: [
            'Baraja española: 4 palos (oros, copas, espadas, bastos) × 10 cartas = 40.',
            `Casos posibles = ${total}. ¿Cuántas cartas cumplen "${cond.texto}"?`,
            `Casos favorables = ${cond.favorables}. P = ${cond.favorables}/${total}.`
          ],
          pasosResolucion: [
            `Paso 1: Casos posibles = ${total}`,
            `Paso 2: Casos favorables (${cond.texto}) = ${cond.favorables}`,
            `Paso 3: P = ${cond.favorables}/${total} = ${s.num}/${s.denom}`
          ]
        };
      }
    ];

    return contextos[randInt(0, contextos.length - 1)]();
  }

  // ===================== HELPERS DE FORMATO =====================

  // Superscript helper para enunciados de texto
  function sup(n) {
    const supers = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
    return String(n).split('').map(c => supers[c] || c).join('');
  }

  // ===================== API PÚBLICA =====================

  return {
    generate,
    // Exponer utilidades para que otros módulos puedan usarlas
    utils: {
      randInt,
      randIntNonZero,
      gcd,
      lcm,
      simplifyFraction,
      shuffle,
      formatSign,
      formatSignSpaced,
      sup,
      TERNAS_PITAGORICAS
    }
  };
})();
