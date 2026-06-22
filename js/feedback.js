/* =============================================
   MatesCat 2n ESO — FEEDBACK.JS
   Sistema de pistas y evaluación de respuestas
   ============================================= */

const Feedback = (() => {

  const MAX_ATTEMPTS = 3;

  // ===================== VALIDACIÓN DE RESPUESTAS =====================

  /**
   * Evalúa si la respuesta de la usuaria es correcta.
   * @param {*} userAnswer - Respuesta de la usuaria
   * @param {Object} problem - Objeto del problema (con respuestaCorrecta, tipo, tolerancia)
   * @returns {boolean}
   */
  function checkAnswer(userAnswer, problem) {
    if (userAnswer === null || userAnswer === undefined || userAnswer === '') {
      return false;
    }

    switch (problem.tipo) {
      case 'numerico':
        return checkNumeric(userAnswer, problem.respuestaCorrecta, problem.tolerancia || 0);

      case 'fraccion':
        return checkFraction(userAnswer, problem.respuestaCorrecta);

      case 'expresion':
        return checkExpression(userAnswer, problem.respuestaCorrecta, problem.alternativas);

      case 'seleccion':
        return String(userAnswer).trim().toLowerCase() === String(problem.respuestaCorrecta).trim().toLowerCase();

      case 'punto':
        return checkPoint(userAnswer, problem.respuestaCorrecta, problem.tolerancia || 0.5);

      case 'coordenadas':
        return checkCoordinates(userAnswer, problem.respuestaCorrecta);

      case 'ecuacion_recta':
        return checkLinearEquation(userAnswer, problem.respuestaCorrecta);

      case 'tabla_grafica':
        // Para tabla+gráfica, se valida la tabla de valores
        return checkTable(userAnswer, problem.respuestaCorrecta.tabla);

      default:
        console.warn('Tipo de respuesta desconocido:', problem.tipo);
        return false;
    }
  }

  // ---- Numérico ----
  function checkNumeric(answer, correct, tolerance) {
    const num = parseFloat(String(answer).replace(',', '.'));
    if (isNaN(num)) return false;
    return Math.abs(num - correct) <= tolerance;
  }

  // ---- Fracción ----
  function checkFraction(answer, correct) {
    // answer = { num, denom } o string "num/denom"
    let userNum, userDenom;

    if (typeof answer === 'object' && answer.num !== undefined) {
      userNum = parseInt(answer.num);
      userDenom = parseInt(answer.denom);
    } else if (typeof answer === 'string' && answer.includes('/')) {
      const parts = answer.split('/');
      userNum = parseInt(parts[0]);
      userDenom = parseInt(parts[1]);
    } else {
      // Podría ser un entero que equivale a n/1
      const n = parseInt(answer);
      if (isNaN(n)) return false;
      userNum = n;
      userDenom = 1;
    }

    if (isNaN(userNum) || isNaN(userDenom) || userDenom === 0) return false;

    // Comparar fracciones simplificadas
    const userSimp = Engine.utils.simplifyFraction(userNum, userDenom);
    const correctSimp = Engine.utils.simplifyFraction(correct.num, correct.denom);

    return userSimp.num === correctSimp.num && userSimp.denom === correctSimp.denom;
  }

  // ---- Expresión algebraica ----
  function checkExpression(answer, correct, alternativas) {
    const normalize = (s) => {
      return String(s)
        .replace(/\s+/g, '')
        .replace(/·/g, '*')
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/−/g, '-')
        .replace(/⁰/g, '^0')
        .replace(/¹/g, '^1')
        .replace(/²/g, '^2')
        .replace(/³/g, '^3')
        .replace(/⁴/g, '^4')
        .replace(/⁵/g, '^5')
        .replace(/⁶/g, '^6')
        .replace(/⁷/g, '^7')
        .replace(/⁸/g, '^8')
        .replace(/⁹/g, '^9')
        .toLowerCase()
        .trim();
    };

    const normalizedAnswer = normalize(answer);

    // Comprobar contra la respuesta principal
    if (normalizedAnswer === normalize(correct)) return true;

    // Comprobar contra alternativas
    if (alternativas && alternativas.length > 0) {
      return alternativas.some(alt => normalizedAnswer === normalize(alt));
    }

    return false;
  }

  // ---- Punto en plano cartesiano ----
  function checkPoint(answer, correct, tolerance) {
    if (!answer || typeof answer.x !== 'number' || typeof answer.y !== 'number') return false;
    return Math.abs(answer.x - correct.x) <= tolerance &&
           Math.abs(answer.y - correct.y) <= tolerance;
  }

  // ---- Coordenadas escritas ----
  function checkCoordinates(answer, correct) {
    if (typeof answer === 'object') {
      return parseInt(answer.x) === correct.x && parseInt(answer.y) === correct.y;
    }
    // Parsear "(x, y)" string
    const match = String(answer).match(/\(?\s*(-?\d+)\s*[,;]\s*(-?\d+)\s*\)?/);
    if (!match) return false;
    return parseInt(match[1]) === correct.x && parseInt(match[2]) === correct.y;
  }

  // ---- Ecuación de recta ----
  function checkLinearEquation(answer, correct) {
    if (typeof answer === 'object') {
      return parseInt(answer.m) === correct.m && parseInt(answer.n) === correct.n;
    }
    // Parsear "y = mx + n"
    const s = String(answer).replace(/\s+/g, '').toLowerCase();
    // Intentar matchear patrones comunes
    const patterns = [
      /y=(-?\d+)x([+-]\d+)/,   // y=2x+3
      /y=(-?\d+)x$/,            // y=2x
      /y=x([+-]\d+)/,           // y=x+3
      /y=x$/,                   // y=x
      /y=(-?\d+)$/,             // y=5
    ];

    for (const pat of patterns) {
      const match = s.match(pat);
      if (match) {
        let m, n;
        if (pat === patterns[0]) { m = parseInt(match[1]); n = parseInt(match[2]); }
        else if (pat === patterns[1]) { m = parseInt(match[1]); n = 0; }
        else if (pat === patterns[2]) { m = 1; n = parseInt(match[1]); }
        else if (pat === patterns[3]) { m = 1; n = 0; }
        else if (pat === patterns[4]) { m = 0; n = parseInt(match[1]); }
        if (m === correct.m && n === correct.n) return true;
      }
    }
    return false;
  }

  // ---- Tabla de valores ----
  function checkTable(answer, correctTable) {
    if (!Array.isArray(answer)) return false;
    return correctTable.every((row, i) => {
      if (!answer[i]) return false;
      return parseInt(answer[i].y) === row.y;
    });
  }

  // ===================== SISTEMA DE PISTAS =====================

  /**
   * Obtiene la pista correspondiente al intento actual.
   * @param {Object} problem - El problema actual
   * @param {number} attempt - Número de intento (1, 2, 3)
   * @returns {string|null} Texto de la pista o null si no hay más
   */
  function getHint(problem, attempt) {
    if (!problem.pistas || attempt < 1 || attempt > problem.pistas.length) {
      return null;
    }
    return problem.pistas[attempt - 1];
  }

  /**
   * Comprueba si se deben mostrar los pasos de resolución.
   * @param {number} attempt - Número de intento actual
   * @returns {boolean}
   */
  function shouldShowSolution(attempt) {
    return attempt >= MAX_ATTEMPTS;
  }

  /**
   * Genera un ejercicio resuelto similar al problema actual.
   * Se llama cuando la usuaria ha fallado MAX_ATTEMPTS veces.
   * @param {Object} problem - El problema actual
   * @returns {Object} { titulo, pasos[] }
   */
  function getSolvedExample(problem) {
    return {
      titulo: 'Ejemplo resuelto (problema similar)',
      pasos: problem.pasosResolucion || ['(Sin pasos disponibles)']
    };
  }

  // ===================== UI DE FEEDBACK =====================

  /**
   * Muestra un toast de feedback (correcto/incorrecto).
   * @param {boolean} isCorrect
   * @param {string} [message]
   */
  function showToast(isCorrect, message) {
    // Eliminar toast anterior si existe
    const existing = document.querySelector('.feedback-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `feedback-toast ${isCorrect ? 'success' : 'error'}`;

    const messages = isCorrect
      ? ['¡Correcto!', 'Bien hecho.', 'Exacto.', '¡Perfecto!', 'Eso es.']
      : ['No es correcto.', 'Revisa tu respuesta.', 'Piénsalo de nuevo.', 'Casi, pero no.'];

    toast.textContent = message || messages[Math.floor(Math.random() * messages.length)];
    document.body.appendChild(toast);

    // Animar entrada
    requestAnimationFrame(() => {
      toast.classList.add('visible');
    });

    // Eliminar tras unos segundos
    setTimeout(() => {
      toast.classList.remove('visible');
      setTimeout(() => toast.remove(), 400);
    }, isCorrect ? 1800 : 2500);
  }

  /**
   * Aplica la animación de shake al card de ejercicio.
   * @param {HTMLElement} cardEl
   */
  function shakeCard(cardEl) {
    if (!cardEl) return;
    cardEl.classList.add('incorrect');
    setTimeout(() => cardEl.classList.remove('incorrect'), 500);
  }

  /**
   * Aplica el borde verde al card de ejercicio.
   * @param {HTMLElement} cardEl
   */
  function glowCard(cardEl) {
    if (!cardEl) return;
    cardEl.classList.add('correct');
    setTimeout(() => cardEl.classList.remove('correct'), 2000);
  }

  /**
   * Marca el input como error o success.
   * @param {HTMLElement} inputEl
   * @param {boolean} isCorrect
   */
  function markInput(inputEl, isCorrect) {
    if (!inputEl) return;
    inputEl.classList.remove('error', 'success');
    inputEl.classList.add(isCorrect ? 'success' : 'error');
    if (!isCorrect) {
      setTimeout(() => inputEl.classList.remove('error'), 2000);
    }
  }

  /**
   * Renderiza la zona de pistas (colapsable).
   * @param {Object} problem - Problema actual
   * @param {number} currentAttempt - Número de intento actual (0 = no ha intentado)
   * @returns {string} HTML string
   */
  function renderHintZone(problem, currentAttempt) {
    if (currentAttempt === 0) return '';

    let html = '<div class="hint-zone">';

    for (let i = 1; i <= Math.min(currentAttempt, MAX_ATTEMPTS); i++) {
      const hint = getHint(problem, i);
      if (hint) {
        html += `
          <div class="hint-content visible" style="margin-bottom: 8px;">
            <div class="hint-text">
              <span style="color: var(--accent-warning); font-weight: 600;">💡 Pista ${i}:</span> ${hint}
            </div>
          </div>`;
      }
    }

    // Si quedan pistas sin revelar
    if (currentAttempt < MAX_ATTEMPTS) {
      const remaining = MAX_ATTEMPTS - currentAttempt;
      html += `
        <div style="font-size: var(--text-xs); color: var(--text-muted); margin-top: 8px;">
          ${remaining} pista${remaining > 1 ? 's' : ''} más disponible${remaining > 1 ? 's' : ''} si fallas de nuevo.
        </div>`;
    }

    html += '</div>';
    return html;
  }

  /**
   * Renderiza el ejemplo resuelto tras MAX_ATTEMPTS fallos.
   * @param {Object} problem
   * @returns {string} HTML string
   */
  function renderSolvedExample(problem) {
    const example = getSolvedExample(problem);
    let html = `
      <div class="solved-example">
        <div class="solved-example-title">📝 ${example.titulo}</div>`;

    example.pasos.forEach((paso, i) => {
      html += `
        <div class="solved-step">
          <div class="solved-step-num">${i + 1}</div>
          <div class="solved-step-text">${paso}</div>
        </div>`;
    });

    html += `
        <div style="margin-top: var(--space-lg);">
          <button class="btn btn-primary" id="btn-next-after-solution">
            Siguiente problema →
          </button>
        </div>
      </div>`;

    return html;
  }

  /**
   * Renderiza los puntos de intento (3 dots).
   * @param {number} currentAttempt - Intentos usados
   * @param {boolean} wasCorrect - Si el último intento fue correcto
   * @returns {string} HTML
   */
  function renderAttemptDots(currentAttempt, wasCorrect) {
    let html = '<div class="attempt-counter">';
    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      let cls = 'attempt-dot';
      if (i < currentAttempt) {
        cls += wasCorrect && i === currentAttempt - 1 ? ' correct' : ' used';
      }
      html += `<div class="${cls}"></div>`;
    }
    html += '</div>';
    return html;
  }

  /**
   * Renderiza el check animado (✓).
   * @returns {string} HTML
   */
  function renderCheckAnimation() {
    return `
      <div class="check-anim">
        <svg viewBox="0 0 24 24">
          <path d="M5 12l5 5L20 7"/>
        </svg>
      </div>`;
  }

  // ===================== FLUJO PRINCIPAL =====================

  /**
   * Procesa un intento de la usuaria.
   * @param {*} userAnswer - La respuesta dada
   * @param {Object} problem - El problema actual
   * @param {number} attempt - Número de intento (1-indexed, se incrementa antes de llamar)
   * @param {HTMLElement} cardEl - Elemento card para animaciones
   * @param {HTMLElement} inputEl - Elemento input para marking
   * @returns {Object} { isCorrect, showSolution, hintHTML, solutionHTML }
   */
  function processAttempt(userAnswer, problem, attempt, cardEl, inputEl) {
    const isCorrect = checkAnswer(userAnswer, problem);

    if (isCorrect) {
      showToast(true);
      glowCard(cardEl);
      markInput(inputEl, true);
      return {
        isCorrect: true,
        showSolution: false,
        hintHTML: '',
        solutionHTML: '',
        checkHTML: renderCheckAnimation()
      };
    }

    // Incorrecto
    showToast(false);
    shakeCard(cardEl);
    markInput(inputEl, false);

    const showSol = shouldShowSolution(attempt);

    return {
      isCorrect: false,
      showSolution: showSol,
      hintHTML: renderHintZone(problem, attempt),
      solutionHTML: showSol ? renderSolvedExample(problem) : '',
      checkHTML: ''
    };
  }

  // ===================== API PÚBLICA =====================

  return {
    checkAnswer,
    getHint,
    shouldShowSolution,
    getSolvedExample,
    showToast,
    shakeCard,
    glowCard,
    markInput,
    renderHintZone,
    renderSolvedExample,
    renderAttemptDots,
    renderCheckAnimation,
    processAttempt,
    MAX_ATTEMPTS
  };
})();
