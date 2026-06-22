const Aritmetica = (() => {
  const CONFIG = {
    nombre: 'Aritmética',
    icono: '🔢',
    color: '#6c5ce7',
    subtemas: [
      { id: 'enteros', nombre: 'Números Enteros', icono: '➕' },
      { id: 'fracciones', nombre: 'Fracciones', icono: '½' },
      { id: 'proporciones', nombre: 'Proporcionalidad', icono: '⚖️' },
      { id: 'porcentajes', nombre: 'Porcentajes', icono: '💯' }
    ]
  };

  // Helper functions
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
    while (b) { let temp = b; b = a % b; a = temp; }
    return a;
  }

  // Generadores
  function generarEnteros(dificultad) {
    if (Math.random() > 0.5) {
      // Regla de signos
      const a = randInt(1, 5 * dificultad);
      const b = randInt(1, 5 * dificultad);
      const signA = Math.random() > 0.5 ? 1 : -1;
      const signB = Math.random() > 0.5 ? 1 : -1;
      const result = (signA * a) * (signB * b);
      return {
        tipo: 'numerico',
        enunciado: `Calcula: (${signA * a}) × (${signB * b})`,
        respuestaCorrecta: result,
        pistas: [
          `Regla de signos: ${signA > 0 ? 'positivo' : 'negativo'} × ${signB > 0 ? 'positivo' : 'negativo'} = ...`,
          `El valor absoluto del resultado es ${Math.abs(result)}. ¿El signo es positivo o negativo?`,
          `El resultado es ${result > 0 ? 'positivo' : 'negativo'} y está entre ${result - 5} y ${result + 5}.`
        ]
      };
    } else {
      // Jerarquía
      const a = randInt(1, 5 * dificultad);
      const b = randInt(1, 5 * dificultad);
      const c = randInt(1, 5 * dificultad);
      if (dificultad === 1) {
        return {
          tipo: 'numerico',
          enunciado: `Calcula: ${a} + ${b} × ${c}`,
          respuestaCorrecta: a + b * c,
          pistas: [
            'Recuerda la jerarquía de operaciones: las multiplicaciones van antes que las sumas.',
            `Primero calcula ${b} × ${c}.`,
            `El resultado de la multiplicación es ${b * c}. Ahora suma ${a}.`
          ]
        };
      } else {
         return {
          tipo: 'numerico',
          enunciado: `Calcula: ${a} × (${b} + ${c})`,
          respuestaCorrecta: a * (b + c),
          pistas: [
            'Recuerda la jerarquía de operaciones: los paréntesis van primero.',
            `Primero calcula lo de dentro del paréntesis: ${b} + ${c}.`,
            `El resultado del paréntesis es ${b + c}. Ahora multiplica por ${a}.`
          ]
        };
      }
    }
  }

  function generarFracciones(dificultad) {
    if (Math.random() > 0.5) {
      const factor = randInt(2, 6);
      const numSimple = randIntNonZero(-10, 10);
      const denomSimple = randInt(2, 12);
      return {
        tipo: 'fraccion',
        enunciado: `Simplifica la fracción ${numSimple * factor}/${denomSimple * factor}`,
        respuestaCorrecta: { num: numSimple, denom: denomSimple },
        pistas: [
          'Encuentra un número que divida tanto al numerador como al denominador.',
          `Ambos números son divisibles por ${factor}.`,
          `Divide ${numSimple * factor} entre ${factor} y ${denomSimple * factor} entre ${factor}.`
        ]
      };
    } else {
      const d1 = randInt(2, 8);
      let d2 = randInt(2, 8);
      while (d1 === d2) d2 = randInt(2, 8);
      const n1 = randIntNonZero(-d1 * 2, d1 * 2);
      const n2 = randIntNonZero(-d2 * 2, d2 * 2);
      
      const comun = (d1 * d2) / gcd(d1, d2);
      const n1Nuevo = n1 * (comun / d1);
      const n2Nuevo = n2 * (comun / d2);
      const numResult = n1Nuevo + n2Nuevo;
      const divisor = gcd(numResult, comun);
      
      return {
        tipo: 'fraccion',
        enunciado: `Suma las fracciones: ${n1}/${d1} + ${n2}/${d2} (simplifica el resultado)`,
        respuestaCorrecta: { num: numResult / divisor, denom: comun / divisor },
        pistas: [
          'Para sumar fracciones con distinto denominador, primero debes encontrar el mínimo común múltiplo (MCM).',
          `El denominador común (MCM) de ${d1} y ${d2} es ${comun}. Convierte ambas fracciones.`,
          `Las fracciones equivalentes son ${n1Nuevo}/${comun} y ${n2Nuevo}/${comun}. Ahora suma los numeradores y simplifica si es posible.`
        ]
      };
    }
  }

  function generarProporciones(dificultad) {
    if (Math.random() > 0.5) {
      const a = randInt(2, 20);
      const b = randInt(5, 50);
      const c = randInt(2, 20);
      const result = (b * c) / a;
      return {
        tipo: 'numerico',
        enunciado: `Si ${a} kg de manzanas cuestan ${b}€, ¿cuánto cuestan ${c} kg? (Anota solo el número con decimales si hace falta)`,
        respuestaCorrecta: Math.round(result * 100) / 100,
        tolerancia: 0.1,
        pistas: [
          'Es un problema de proporcionalidad directa (regla de tres simple).',
          `Si ${a} kg son ${b}€, puedes calcular cuánto cuesta 1 kg dividiendo.`,
          `1 kg cuesta ${Math.round(b/a * 100)/100}€. Ahora multiplica por ${c}.`
        ]
      };
    } else {
      const esDirecta = Math.random() > 0.5;
      const contextosDirectos = [
        'Velocidad y distancia recorrida (a tiempo constante)', 
        'Precio de un producto y cantidad comprada', 
        'Horas de trabajo y salario recibido'
      ];
      const contextosInversos = [
        'Velocidad y tiempo de viaje (a distancia constante)', 
        'Número de obreros y días para terminar una obra', 
        'Caudal de un grifo y tiempo en llenar un depósito'
      ];
      const contexto = esDirecta 
        ? contextosDirectos[randInt(0, contextosDirectos.length - 1)] 
        : contextosInversos[randInt(0, contextosInversos.length - 1)];
        
      return {
        tipo: 'seleccion',
        enunciado: `Identifica el tipo de proporcionalidad en la siguiente relación: "${contexto}"`,
        opciones: ['Directa', 'Inversa'],
        respuestaCorrecta: esDirecta ? 'Directa' : 'Inversa',
        pistas: [
          'Piensa: si aumento una magnitud al doble, ¿la otra magnitud se hace el doble de grande o la mitad?',
          esDirecta ? 'Si aumenta una, la otra también debe aumentar en la misma proporción.' : 'Si aumenta una, la otra debe disminuir en la misma proporción.',
          esDirecta ? 'Por tanto, la relación es Directa.' : 'Por tanto, la relación es Inversa.'
        ]
      };
    }
  }

  function generarPorcentajes(dificultad) {
    if (dificultad === 1) {
      const pcts = [10, 20, 25, 50, 75];
      const pct = pcts[randInt(0, pcts.length - 1)];
      const cantidad = randInt(10, 200);
      return {
        tipo: 'numerico',
        enunciado: `Calcula el ${pct}% de ${cantidad}`,
        respuestaCorrecta: (pct * cantidad) / 100,
        pistas: [
          `Recuerda que ${pct}% significa ${pct}/100.`,
          `Puedes multiplicar ${cantidad} por ${pct} y luego dividir entre 100.`,
          `Multiplicar por ${pct/100} es lo mismo. Calcula ${cantidad} × ${pct/100}.`
        ]
      };
    } else {
      const precio = randInt(20, 200);
      const descuento = randInt(10, 50);
      return {
        tipo: 'numerico',
        enunciado: `Un artículo cuesta ${precio}€ y le aplican un ${descuento}% de descuento. ¿Cuál es el precio final?`,
        respuestaCorrecta: precio * (1 - descuento/100),
        pistas: [
          `Primero calcula a cuánto equivale el ${descuento}% de ${precio}€.`,
          `El descuento es de ${(precio * descuento) / 100}€. Ahora réstalo al precio original.`,
          `O también puedes pensar que si te descuentan el ${descuento}%, estás pagando el ${100 - descuento}% de ${precio}€.`
        ]
      };
    }
  }

  function generarProblema(subtemaId, dificultad) {
    switch (subtemaId) {
      case 'enteros': return generarEnteros(dificultad);
      case 'fracciones': return generarFracciones(dificultad);
      case 'proporciones': return generarProporciones(dificultad);
      case 'porcentajes': return generarPorcentajes(dificultad);
      default: return generarEnteros(dificultad);
    }
  }

  function renderMenu(container) {
    let html = \`<h2>\${CONFIG.nombre}</h2><div class="module-menu">\`;
    CONFIG.subtemas.forEach(s => {
      html += \`<div class="menu-card" onclick="window.location.hash='#/aritmetica/\${s.id}'">
        <span class="icon">\${s.icono}</span>
        <h3>\${s.nombre}</h3>
      </div>\`;
    });
    html += \`</div>\`;
    container.innerHTML = html;
  }

  function renderSubtema(container, subtemaId) {
    const subtema = CONFIG.subtemas.find(s => s.id === subtemaId);
    container.innerHTML = \`
      <div class="exercise-header">
        <h2>\${CONFIG.icono} \${CONFIG.nombre} · \${subtema.nombre}</h2>
      </div>
      <div id="visual-container"></div>
      <div id="exercise-container"></div>
    \`;
  }

  return { CONFIG, renderMenu, renderSubtema, generarProblema };
})();

window.Aritmetica = Aritmetica;
