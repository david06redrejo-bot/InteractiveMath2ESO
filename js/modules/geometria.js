const Geometria = (() => {
  const CONFIG = {
    nombre: 'Geometría',
    icono: '📐',
    color: '#0984e3',
    subtemas: [
      { id: 'pitagoras', nombre: 'Teorema de Pitágoras', icono: '🔺' },
      { id: 'areas', nombre: 'Áreas Compuestas', icono: '🧩' },
      { id: 'volumenes', nombre: 'Volúmenes', icono: '📦' }
    ]
  };

  const TERNAS = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25]];

  function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

  function generarPitagoras(dificultad) {
    const terna = TERNAS[randInt(0, TERNAS.length - 1)];
    const factor = dificultad > 1 ? randInt(1, 3) : 1;
    const [a, b, c] = terna.map(v => v * factor);
    const pedirHipotenusa = Math.random() > 0.5;

    if (pedirHipotenusa) {
      return {
        tipo: 'numerico',
        enunciado: `Un triángulo rectángulo tiene catetos de \${a} cm y \${b} cm. Calcula la hipotenusa.`,
        respuestaCorrecta: c,
        visualData: { tipo: 'triangulo', cateto1: a, cateto2: b, hipotenusa: '?' },
        pistas: [
          'Aplica el Teorema de Pitágoras: a² + b² = c²',
          `Sustituye los catetos: \${a}² + \${b}² = c²`,
          `La suma de los cuadrados es \${a*a + b*b}. Ahora calcula la raíz cuadrada.`
        ]
      };
    } else {
      return {
        tipo: 'numerico',
        enunciado: `Un triángulo rectángulo tiene hipotenusa \${c} cm y un cateto de \${a} cm. Calcula el otro cateto.`,
        respuestaCorrecta: b,
        visualData: { tipo: 'triangulo', cateto1: a, cateto2: '?', hipotenusa: c },
        pistas: [
          'Aplica el Teorema de Pitágoras: a² + b² = c²',
          `Despeja el cateto desconocido: b² = c² - a²`,
          `Calcula \${c}² - \${a}² = \${c*c - a*a}. Luego haz la raíz cuadrada.`
        ]
      };
    }
  }

  function generarAreas(dificultad) {
    const W = randInt(6, 15);
    const H = randInt(6, 15);
    const cutW = randInt(2, W - 2);
    const cutH = randInt(2, H - 2);
    const area = W * H - cutW * cutH;

    return {
      tipo: 'numerico',
      enunciado: `Calcula el área de una figura en forma de L que resulta de restar un rectángulo de \${cutW}x\${cutH} a uno de \${W}x\${H}.`,
      respuestaCorrecta: area,
      visualData: { tipo: 'L-shape', ancho: W, alto: H, recorteAncho: cutW, recorteAlto: cutH },
      pistas: [
        'Puedes calcular el área total y restar el área del recorte.',
        `El área del rectángulo grande es \${W} × \${H}.`,
        `El área a recortar es \${cutW} × \${cutH}. Resta esta área de la anterior.`
      ]
    };
  }

  function generarVolumenes(dificultad) {
    const tipo = Math.random() > 0.5 ? 'prisma' : 'cilindro';
    if (tipo === 'cilindro') {
      const r = randInt(2, 10);
      const h = randInt(3, 15);
      return {
        tipo: 'numerico',
        tolerancia: 1,
        enunciado: `Calcula el volumen de un cilindro con radio \${r} cm y altura \${h} cm. (Usa π ≈ 3.14)`,
        respuestaCorrecta: Math.round(3.14 * r * r * h * 100) / 100,
        visualData: { tipo: 'cilindro', radio: r, altura: h },
        pistas: [
          'El volumen de un cilindro es el área de la base circular por la altura.',
          'El área de la base es π × r².',
          `Calcula 3.14 × \${r}² × \${h}.`
        ]
      };
    } else {
      const l = randInt(3, 12);
      const w = randInt(3, 12);
      const h = randInt(3, 12);
      return {
        tipo: 'numerico',
        enunciado: `Calcula el volumen de un prisma rectangular de \${l} cm × \${w} cm × \${h} cm.`,
        respuestaCorrecta: l * w * h,
        visualData: { tipo: 'prisma', largo: l, ancho: w, alto: h },
        pistas: [
          'El volumen de un prisma es Largo × Ancho × Alto.',
          `Multiplica \${l} × \${w} para obtener el área de la base.`,
          `Ahora multiplica esa área base por la altura \${h}.`
        ]
      };
    }
  }

  function generarProblema(subtemaId, dificultad) {
    switch (subtemaId) {
      case 'pitagoras': return generarPitagoras(dificultad);
      case 'areas': return generarAreas(dificultad);
      case 'volumenes': return generarVolumenes(dificultad);
      default: return generarPitagoras(dificultad);
    }
  }

  function renderMenu(container) {
    let html = \`<h2>\${CONFIG.nombre}</h2><div class="module-menu">\`;
    CONFIG.subtemas.forEach(s => { html += \`<div class="menu-card" onclick="window.location.hash='#/geometria/\${s.id}'"><span class="icon">\${s.icono}</span><h3>\${s.nombre}</h3></div>\`; });
    html += \`</div>\`;
    container.innerHTML = html;
  }

  function renderSubtema(container, subtemaId) {
    const subtema = CONFIG.subtemas.find(s => s.id === subtemaId);
    container.innerHTML = \`<div class="exercise-header"><h2>\${CONFIG.icono} \${CONFIG.nombre} · \${subtema.nombre}</h2></div><div id="visual-container"></div><div id="exercise-container"></div>\`;
  }

  return { CONFIG, renderMenu, renderSubtema, generarProblema };
})();

window.Geometria = Geometria;
