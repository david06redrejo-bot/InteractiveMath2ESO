/* =============================================
   MatesCat 2n ESO — PROGRESS.JS
   Persistencia en localStorage y tracking
   ============================================= */

const Progress = (() => {
  const STORAGE_KEY = 'matescat-progress';

  // Estructura por defecto de progreso
  const DEFAULT = {
    nombre: null,
    stats: {
      totalResueltos: 0,
      totalCorrectos: 0,
      rachaActual: 0,
      rachaMaxima: 0,
      precision: 0
    },
    modulos: {
      aritmetica: {
        enteros:        { resueltos: 0, correctos: 0, nivel: 1, maxNivel: 1 },
        fracciones:     { resueltos: 0, correctos: 0, nivel: 1, maxNivel: 1 },
        proporciones:   { resueltos: 0, correctos: 0, nivel: 1, maxNivel: 1 },
        porcentajes:    { resueltos: 0, correctos: 0, nivel: 1, maxNivel: 1 }
      },
      algebra: {
        expresiones:    { resueltos: 0, correctos: 0, nivel: 1, maxNivel: 1 },
        monomios:       { resueltos: 0, correctos: 0, nivel: 1, maxNivel: 1 },
        ecuaciones:     { resueltos: 0, correctos: 0, nivel: 1, maxNivel: 1 }
      },
      geometria: {
        pitagoras:      { resueltos: 0, correctos: 0, nivel: 1, maxNivel: 1 },
        areas:          { resueltos: 0, correctos: 0, nivel: 1, maxNivel: 1 },
        volumenes:      { resueltos: 0, correctos: 0, nivel: 1, maxNivel: 1 }
      },
      funciones: {
        cartesiano:     { resueltos: 0, correctos: 0, nivel: 1, maxNivel: 1 },
        lineales:       { resueltos: 0, correctos: 0, nivel: 1, maxNivel: 1 }
      },
      estadistica: {
        centrales:      { resueltos: 0, correctos: 0, nivel: 1, maxNivel: 1 },
        probabilidad:   { resueltos: 0, correctos: 0, nivel: 1, maxNivel: 1 }
      }
    },
    ultimoTema: null  // { modulo, subtema } para acceso rápido
  };

  // ---- Cargar progreso ----
  function load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Merge con default para cubrir campos nuevos
        return deepMerge(structuredClone(DEFAULT), parsed);
      }
    } catch (e) {
      console.warn('Error cargando progreso:', e);
    }
    return structuredClone(DEFAULT);
  }

  // ---- Guardar progreso ----
  function save(progress) {
    try {
      // Recalcular precisión
      if (progress.stats.totalResueltos > 0) {
        progress.stats.precision = Math.round(
          (progress.stats.totalCorrectos / progress.stats.totalResueltos) * 100
        );
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {
      console.warn('Error guardando progreso:', e);
    }
  }

  // ---- Registrar intento ----
  function recordAttempt(progress, modulo, subtema, isCorrect) {
    const topic = progress.modulos[modulo]?.[subtema];
    if (!topic) return progress;

    topic.resueltos++;
    progress.stats.totalResueltos++;

    if (isCorrect) {
      topic.correctos++;
      progress.stats.totalCorrectos++;
      progress.stats.rachaActual++;
      if (progress.stats.rachaActual > progress.stats.rachaMaxima) {
        progress.stats.rachaMaxima = progress.stats.rachaActual;
      }

      // Auto-desbloqueo de nivel: 10 aciertos en nivel actual → sube nivel
      const aciertosSuficientes = topic.correctos;
      if (topic.nivel === 1 && aciertosSuficientes >= 10 && topic.maxNivel < 2) {
        topic.maxNivel = 2;
      } else if (topic.nivel === 2 && aciertosSuficientes >= 25 && topic.maxNivel < 3) {
        topic.maxNivel = 3;
      }
    } else {
      progress.stats.rachaActual = 0;
    }

    // Guardar último tema visitado
    progress.ultimoTema = { modulo, subtema };

    save(progress);
    return progress;
  }

  // ---- Cambiar nivel de dificultad ----
  function setLevel(progress, modulo, subtema, nivel) {
    const topic = progress.modulos[modulo]?.[subtema];
    if (!topic) return;
    if (nivel >= 1 && nivel <= topic.maxNivel) {
      topic.nivel = nivel;
      save(progress);
    }
  }

  // ---- Obtener porcentaje de progreso de un módulo ----
  function getModuleProgress(progress, modulo) {
    const topics = progress.modulos[modulo];
    if (!topics) return 0;
    const keys = Object.keys(topics);
    let total = 0;
    keys.forEach(k => {
      // 20 correctos = 100% en un subtema
      const pct = Math.min(100, (topics[k].correctos / 20) * 100);
      total += pct;
    });
    return Math.round(total / keys.length);
  }

  // ---- Obtener porcentaje de un subtema ----
  function getTopicProgress(progress, modulo, subtema) {
    const topic = progress.modulos[modulo]?.[subtema];
    if (!topic) return 0;
    return Math.min(100, Math.round((topic.correctos / 20) * 100));
  }

  // ---- Obtener precisión de un subtema ----
  function getTopicAccuracy(progress, modulo, subtema) {
    const topic = progress.modulos[modulo]?.[subtema];
    if (!topic || topic.resueltos === 0) return 0;
    return Math.round((topic.correctos / topic.resueltos) * 100);
  }

  // ---- Reset total ----
  function reset() {
    localStorage.removeItem(STORAGE_KEY);
    return structuredClone(DEFAULT);
  }

  // ---- Deep merge helper ----
  function deepMerge(target, source) {
    for (const key of Object.keys(source)) {
      if (
        source[key] &&
        typeof source[key] === 'object' &&
        !Array.isArray(source[key]) &&
        target[key] &&
        typeof target[key] === 'object'
      ) {
        deepMerge(target[key], source[key]);
      } else {
        target[key] = source[key];
      }
    }
    return target;
  }

  return {
    load,
    save,
    recordAttempt,
    setLevel,
    getModuleProgress,
    getTopicProgress,
    getTopicAccuracy,
    reset
  };
})();
