const Funciones = (() => {
  const CONFIG = {
    nombre: 'Funciones',
    icono: '📈',
    color: '#e84393',
    subtemas: [
      { id: 'cartesiano', nombre: 'Plano Cartesiano', icono: '🪧' },
      { id: 'lineales', nombre: 'Funciones Lineales', icono: '📏' }
    ]
  };

  function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function randIntNonZero(min, max) { let n; do { n = randInt(min, max); } while (n === 0); return n; }

  function generarCartesiano(dificultad) {
    if (Math.random() > 0.5) {
      const x = randInt(-8, 8);
      const y = randInt(-8, 8);
      return {
        tipo: 'punto',
        tolerancia: 0.5,
        enunciado: `Coloca el punto (\${x}, \${y}) en el plano cartesiano.`,
        respuestaCorrecta: { x, y },
        pistas: [
          'La primera coordenada es el eje horizontal (X) y la segunda el vertical (Y).',
          `Muévete \${Math.abs(x)} unidades hacia la \${x >= 0 ? 'derecha' : 'izquierda'} en el eje X.`,
          `Desde allí, muévete \${Math.abs(y)} unidades hacia \${y >= 0 ? 'arriba' : 'abajo'}.`
        ]
      };
    } else {
      const x = randInt(-8, 8);
      const y = randInt(-8, 8);
      return {
        tipo: 'expresion', // o algo similar para escribir "x,y"
        enunciado: `¿Cuáles son las coordenadas del punto marcado? (Escríbelas en formato x,y sin paréntesis ni espacios)`,
        respuestaCorrecta: `\${x},\${y}`,
        visualData: { punto: { x, y } },
        pistas: [
          'Mira dónde cae el punto en el eje horizontal X primero.',
          `El punto está en x=\${x}. Ahora mira el eje vertical Y.`,
          `El punto está en y=\${y}. La respuesta debe ser de la forma x,y`
        ]
      };
    }
  }

  function generarLineales(dificultad) {
    const m = randIntNonZero(-3, 3);
    const n = randInt(-4, 4);
    if (Math.random() > 0.5) {
      return {
        tipo: 'expresion',
        enunciado: `Observa la recta que pasa por (0, \${n}) y (1, \${m+n}). Escribe su ecuación en la forma y=mx+n (escribe sin "y=" ni espacios)`,
        visualData: { tipo: 'recta', m, n },
        respuestaCorrecta: `\${m}x\${n >= 0 ? '+' : ''}\${n !== 0 ? n : ''}`,
        pistas: [
          'Identifica la ordenada en el origen (n), que es donde la recta corta al eje Y.',
          `La recta corta el eje Y en y=\${n}. Ahora averigua la pendiente (m).`,
          `Si avanzas 1 unidad a la derecha, la recta sube o baja \${m} unidades. La ecuación es \${m}x\${n >= 0 ? '+' : ''}\${n !== 0 ? n : ''}.`
        ]
      };
    } else {
      const x1 = randInt(-5, 0);
      const x2 = randInt(1, 5);
      const y1 = m * x1 + n;
      const y2 = m * x2 + n;
      return {
        tipo: 'numerico',
        enunciado: `Calcula la pendiente de la recta que pasa por los puntos (\${x1}, \${y1}) y (\${x2}, \${y2}).`,
        respuestaCorrecta: m,
        pistas: [
          'La fórmula de la pendiente es m = (y2 - y1) / (x2 - x1).',
          `Sustituye los valores: m = (\${y2} - \${y1}) / (\${x2} - \${x1}).`,
          `Calcula la división para encontrar el número exacto.`
        ]
      };
    }
  }

  function generarProblema(subtemaId, dificultad) {
    switch (subtemaId) {
      case 'cartesiano': return generarCartesiano(dificultad);
      case 'lineales': return generarLineales(dificultad);
      default: return generarCartesiano(dificultad);
    }
  }

  function renderMenu(container) {
    let html = \`<h2>\${CONFIG.nombre}</h2><div class="module-menu">\`;
    CONFIG.subtemas.forEach(s => { html += \`<div class="menu-card" onclick="window.location.hash='#/funciones/\${s.id}'"><span class="icon">\${s.icono}</span><h3>\${s.nombre}</h3></div>\`; });
    html += \`</div>\`;
    container.innerHTML = html;
  }

  function renderSubtema(container, subtemaId) {
    const subtema = CONFIG.subtemas.find(s => s.id === subtemaId);
    container.innerHTML = \`<div class="exercise-header"><h2>\${CONFIG.icono} \${CONFIG.nombre} · \${subtema.nombre}</h2></div><div id="visual-container"></div><div id="exercise-container"></div>\`;
  }

  return { CONFIG, renderMenu, renderSubtema, generarProblema };
})();

window.Funciones = Funciones;
