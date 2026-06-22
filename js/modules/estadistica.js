const Estadistica = (() => {
  const CONFIG = {
    nombre: 'Estadística y Probabilidad',
    icono: '📊',
    color: '#fdcb6e',
    subtemas: [
      { id: 'centrales', nombre: 'Tendencia Central', icono: '📈' },
      { id: 'probabilidad', nombre: 'Probabilidad', icono: '🎲' }
    ]
  };

  function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

  function generarCentrales(dificultad) {
    const n = dificultad === 1 ? 5 : 7;
    const tipo = ['media', 'mediana', 'moda'][randInt(0, 2)];
    
    if (tipo === 'media') {
      const mediaDeseada = randInt(3, 15);
      let datos = [];
      let suma = 0;
      for (let i = 0; i < n - 1; i++) {
        const v = randInt(mediaDeseada - 5, mediaDeseada + 5);
        datos.push(v);
        suma += v;
      }
      datos.push(mediaDeseada * n - suma);
      datos.sort(() => Math.random() - 0.5);
      return {
        tipo: 'numerico',
        enunciado: `Calcula la media del siguiente conjunto de datos: \${datos.join(', ')}`,
        respuestaCorrecta: mediaDeseada,
        pistas: [
          'La media se calcula sumando todos los valores y dividiendo entre el número total de datos.',
          `La suma de todos los valores es \${mediaDeseada * n}.`,
          `Divide la suma total entre \${n}.`
        ]
      };
    } else if (tipo === 'mediana') {
      let datos = Array.from({ length: n }, () => randInt(1, 20));
      const ordenados = [...datos].sort((a, b) => a - b);
      const mediana = ordenados[Math.floor(n / 2)];
      return {
        tipo: 'numerico',
        enunciado: `Calcula la mediana del siguiente conjunto de datos: \${datos.join(', ')}`,
        respuestaCorrecta: mediana,
        pistas: [
          'Recuerda: primero debes ordenar los datos de menor a mayor.',
          `Hay \${n} datos. ¿Cuál es la posición central?`,
          `Los datos ordenados son: \${ordenados.join(', ')}. ¿Cuál es el valor en el centro?`
        ]
      };
    } else {
      let datos = Array.from({ length: n - 2 }, () => randInt(1, 15));
      const moda = datos[randInt(0, datos.length - 1)];
      datos.push(moda, moda);
      datos.sort(() => Math.random() - 0.5);
      return {
        tipo: 'numerico',
        enunciado: `Calcula la moda del siguiente conjunto de datos: \${datos.join(', ')}`,
        respuestaCorrecta: moda,
        pistas: [
          'La moda es el valor que más se repite en el conjunto de datos.',
          'Cuenta cuántas veces aparece cada número.',
          `El número \${moda} aparece más veces que ningún otro.`
        ]
      };
    }
  }

  function generarProbabilidad(dificultad) {
    const caras = 6;
    const condiciones = [
      { texto: 'un número par', favorables: 3 },
      { texto: 'un número mayor que 4', favorables: 2 },
      { texto: 'un número primo', favorables: 3 },
      { texto: 'un múltiplo de 3', favorables: 2 }
    ];
    const cond = condiciones[randInt(0, condiciones.length - 1)];
    return {
      tipo: 'fraccion',
      enunciado: `Al lanzar un dado normal de 6 caras, ¿cuál es la probabilidad de obtener \${cond.texto}? (Escribe la fracción simplificada si es posible)`,
      respuestaCorrecta: { num: cond.favorables, denom: caras },
      pistas: [
        'La Ley de Laplace dice: Probabilidad = Casos favorables / Casos posibles.',
        `Los casos posibles son \${caras}. Los casos favorables son \${cond.favorables}.`,
        `La probabilidad es \${cond.favorables}/\${caras}. Simplifica la fracción si puedes.`
      ]
    };
  }

  function generarProblema(subtemaId, dificultad) {
    switch (subtemaId) {
      case 'centrales': return generarCentrales(dificultad);
      case 'probabilidad': return generarProbabilidad(dificultad);
      default: return generarCentrales(dificultad);
    }
  }

  function renderMenu(container) {
    let html = \`<h2>\${CONFIG.nombre}</h2><div class="module-menu">\`;
    CONFIG.subtemas.forEach(s => { html += \`<div class="menu-card" onclick="window.location.hash='#/estadistica/\${s.id}'"><span class="icon">\${s.icono}</span><h3>\${s.nombre}</h3></div>\`; });
    html += \`</div>\`;
    container.innerHTML = html;
  }

  function renderSubtema(container, subtemaId) {
    const subtema = CONFIG.subtemas.find(s => s.id === subtemaId);
    container.innerHTML = \`<div class="exercise-header"><h2>\${CONFIG.icono} \${CONFIG.nombre} · \${subtema.nombre}</h2></div><div id="visual-container"></div><div id="exercise-container"></div>\`;
  }

  return { CONFIG, renderMenu, renderSubtema, generarProblema };
})();

window.Estadistica = Estadistica;
