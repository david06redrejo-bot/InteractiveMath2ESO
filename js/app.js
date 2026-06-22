/* =============================================
   MatesCat 2n ESO — APP.JS
   Router SPA, estado global, renderizado shell
   ============================================= */

const App = (() => {

  // ===================== CONFIGURACIÓN DE MÓDULOS =====================

  const MODULES = {
    aritmetica: {
      nombre: 'Aritmética',
      icono: '🔢',
      color: '#7c6ef0',
      descripcion: 'Números enteros, fracciones, proporcionalidad y porcentajes.',
      subtemas: [
        { id: 'enteros', nombre: 'Números Enteros', icono: '➕' },
        { id: 'fracciones', nombre: 'Fracciones', icono: '½' },
        { id: 'proporciones', nombre: 'Proporcionalidad', icono: '⚖️' },
        { id: 'porcentajes', nombre: 'Porcentajes', icono: '💯' }
      ]
    },
    algebra: {
      nombre: 'Álgebra',
      icono: '🔤',
      color: '#00d2c6',
      descripcion: 'Expresiones algebraicas, monomios y ecuaciones de primer grado.',
      subtemas: [
        { id: 'expresiones', nombre: 'Expresiones Algebraicas', icono: '📝' },
        { id: 'monomios', nombre: 'Monomios', icono: '🔗' },
        { id: 'ecuaciones', nombre: 'Ecuaciones 1r Grado', icono: '⚖️' }
      ]
    },
    geometria: {
      nombre: 'Geometría',
      icono: '📐',
      color: '#f5c542',
      descripcion: 'Teorema de Pitágoras, áreas compuestas y volúmenes.',
      subtemas: [
        { id: 'pitagoras', nombre: 'Teorema de Pitágoras', icono: '📏' },
        { id: 'areas', nombre: 'Áreas Compuestas', icono: '⬡' },
        { id: 'volumenes', nombre: 'Volúmenes', icono: '📦' }
      ]
    },
    funciones: {
      nombre: 'Funciones',
      icono: '📈',
      color: '#f06565',
      descripcion: 'Plano cartesiano y funciones lineales.',
      subtemas: [
        { id: 'cartesiano', nombre: 'Ejes Cartesianos', icono: '🎯' },
        { id: 'lineales', nombre: 'Funciones Lineales', icono: '📉' }
      ]
    },
    estadistica: {
      nombre: 'Estadística',
      icono: '📊',
      color: '#2dd4a8',
      descripcion: 'Media, mediana, moda y probabilidad (Ley de Laplace).',
      subtemas: [
        { id: 'centrales', nombre: 'Medidas Centrales', icono: '📋' },
        { id: 'probabilidad', nombre: 'Probabilidad', icono: '🎲' }
      ]
    }
  };

  // ===================== ESTADO GLOBAL =====================

  const state = {
    currentModule: null,
    currentTopic: null,
    currentProblem: null,
    currentAttempt: 0,
    progress: null,
    sidebarOpen: false
  };

  // ===================== ROUTER =====================

  function initRouter() {
    window.addEventListener('hashchange', () => resolve());
    // Resolver ruta inicial
    resolve();
  }

  function resolve() {
    const hash = window.location.hash.slice(1) || '/';
    const parts = hash.split('/').filter(Boolean);

    const content = document.getElementById('app-content');
    if (!content) return;

    // Animación de salida
    content.classList.add('fade-out');
    content.classList.remove('fade-in');

    setTimeout(() => {
      content.innerHTML = '';

      if (parts.length === 0 || hash === '/') {
        // Dashboard
        state.currentModule = null;
        state.currentTopic = null;
        renderDashboard(content);
      } else if (parts.length === 1 && MODULES[parts[0]]) {
        // Menú de módulo
        state.currentModule = parts[0];
        state.currentTopic = null;
        renderModuleMenu(content, parts[0]);
      } else if (parts.length === 2 && MODULES[parts[0]]) {
        // Subtema / ejercicio
        state.currentModule = parts[0];
        state.currentTopic = parts[1];
        renderExercise(content, parts[0], parts[1]);
      }

      updateSidebar();
      updateHeader();
      closeSidebar();

      // Animación de entrada
      content.classList.remove('fade-out');
      content.classList.add('fade-in');
    }, 180);
  }

  function navigate(hash) {
    window.location.hash = hash;
  }

  // ===================== SIDEBAR =====================

  function renderSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;

    let html = `
      <div class="sidebar-brand">
        <div class="sidebar-brand-logo">∑</div>
        <div class="sidebar-brand-text">
          <div class="sidebar-brand-name">MatesCat</div>
          <div class="sidebar-brand-sub">2n ESO</div>
        </div>
      </div>
      <nav class="sidebar-nav" role="navigation" aria-label="Menú principal">
        <div class="sidebar-section-title">Módulos</div>`;

    for (const [id, mod] of Object.entries(MODULES)) {
      const progress = Progress.getModuleProgress(state.progress, id);
      const isActive = state.currentModule === id;

      html += `
        <div class="sidebar-item ${isActive ? 'active' : ''}"
             data-module="${id}"
             onclick="App.navigate('#/${id}')"
             tabindex="0"
             role="button"
             aria-current="${isActive ? 'page' : 'false'}">
          <div class="sidebar-item-icon">${mod.icono}</div>
          <div class="sidebar-item-text">
            ${mod.nombre}
            <div class="sidebar-progress">
              <div class="sidebar-progress-bar" style="width: ${progress}%"></div>
            </div>
          </div>
          <div class="sidebar-item-badge">${progress}%</div>
        </div>
        <div class="sidebar-subtemas ${isActive ? 'open' : ''}">`;

      for (const sub of mod.subtemas) {
        const topicProgress = Progress.getTopicProgress(state.progress, id, sub.id);
        const isSubActive = state.currentTopic === sub.id && isActive;
        html += `
          <div class="sidebar-subtema ${isSubActive ? 'active' : ''} ${topicProgress >= 100 ? 'completed' : ''}"
               onclick="App.navigate('#/${id}/${sub.id}')"
               tabindex="0"
               role="button">
            <div class="sidebar-subtema-dot"></div>
            ${sub.nombre}
          </div>`;
      }

      html += `</div>`;
    }

    html += `
        <div class="sidebar-section-title" style="margin-top: var(--space-lg);">General</div>
        <div class="sidebar-item" onclick="App.navigate('#/')" tabindex="0" role="button">
          <div class="sidebar-item-icon">🏠</div>
          <div class="sidebar-item-text">Inicio</div>
        </div>
        <div class="sidebar-item" onclick="App.showResetModal()" tabindex="0" role="button">
          <div class="sidebar-item-icon">🔄</div>
          <div class="sidebar-item-text">Reiniciar progreso</div>
        </div>
      </nav>`;

    sidebar.innerHTML = html;
  }

  function updateSidebar() {
    renderSidebar();
  }

  function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    state.sidebarOpen = !state.sidebarOpen;
    sidebar.classList.toggle('open', state.sidebarOpen);
    overlay.classList.toggle('visible', state.sidebarOpen);
  }

  function closeSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    state.sidebarOpen = false;
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('visible');
  }

  // ===================== HEADER =====================

  function updateHeader() {
    const breadcrumb = document.getElementById('header-breadcrumb');
    const streakEl = document.getElementById('header-streak-value');
    const accuracyEl = document.getElementById('header-accuracy');

    if (streakEl) {
      streakEl.textContent = state.progress.stats.rachaActual;
    }

    if (accuracyEl) {
      accuracyEl.textContent = `${state.progress.stats.precision}%`;
    }

    if (breadcrumb) {
      let html = '';
      if (state.currentModule) {
        const mod = MODULES[state.currentModule];
        html += `<span class="header-breadcrumb-link" onclick="App.navigate('#/${state.currentModule}')" style="cursor:pointer">${mod.nombre}</span>`;

        if (state.currentTopic) {
          const sub = mod.subtemas.find(s => s.id === state.currentTopic);
          if (sub) {
            html += `<span class="header-breadcrumb-sep">/</span>`;
            html += `<span class="header-breadcrumb-current">${sub.nombre}</span>`;
          }
        }
      } else {
        html = '<span class="header-breadcrumb-current">Inicio</span>';
      }
      breadcrumb.innerHTML = html;
    }
  }

  // ===================== DASHBOARD =====================

  function renderDashboard(container) {
    const p = state.progress;

    // Estadísticas globales
    let html = `
      <div class="module-header">
        <h1 class="module-header-title">
          <span class="module-header-title-icon">🎓</span>
          Bienvenida a MatesCat
        </h1>
        <p class="module-header-desc">
          Tu plataforma de práctica de Matemáticas de 2º ESO. Elige un módulo para empezar.
        </p>
      </div>

      <div class="stats-row">
        <div class="stat-card">
          <div class="stat-card-label">Ejercicios resueltos</div>
          <div class="stat-card-value">${p.stats.totalResueltos}</div>
        </div>
        <div class="stat-card">
          <div class="stat-card-label">Precisión global</div>
          <div class="stat-card-value accent">${p.stats.precision}%</div>
        </div>
        <div class="stat-card">
          <div class="stat-card-label">Racha máxima</div>
          <div class="stat-card-value">${p.stats.rachaMaxima}</div>
        </div>
        <div class="stat-card">
          <div class="stat-card-label">Racha actual</div>
          <div class="stat-card-value">${p.stats.rachaActual}</div>
        </div>
      </div>`;

    // Acceso rápido al último tema
    if (p.ultimoTema) {
      const mod = MODULES[p.ultimoTema.modulo];
      const sub = mod?.subtemas.find(s => s.id === p.ultimoTema.subtema);
      if (mod && sub) {
        html += `
          <div class="card" style="margin-bottom: var(--space-xl); cursor: pointer; max-width: 500px;"
               onclick="App.navigate('#/${p.ultimoTema.modulo}/${p.ultimoTema.subtema}')">
            <div class="card-body" style="display: flex; align-items: center; gap: var(--space-md);">
              <div style="font-size: 28px;">${mod.icono}</div>
              <div style="flex: 1;">
                <div style="font-size: var(--text-xs); color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.06em;">Continuar donde lo dejaste</div>
                <div style="font-size: var(--text-base); font-weight: 600; color: var(--text-primary);">${mod.nombre} → ${sub.nombre}</div>
              </div>
              <div style="font-size: var(--text-xl); color: var(--text-muted);">→</div>
            </div>
          </div>`;
      }
    }

    // Grid de módulos
    html += '<div class="dashboard-grid">';

    for (const [id, mod] of Object.entries(MODULES)) {
      const progress = Progress.getModuleProgress(p, id);
      const totalCorrect = Object.values(p.modulos[id]).reduce((s, t) => s + t.correctos, 0);
      const totalSolved = Object.values(p.modulos[id]).reduce((s, t) => s + t.resueltos, 0);

      html += `
        <div class="module-card" style="--module-color: ${mod.color};"
             onclick="App.navigate('#/${id}')">
          <div class="module-card-icon" style="background: ${mod.color}22;">${mod.icono}</div>
          <div class="module-card-title">${mod.nombre}</div>
          <div class="module-card-desc">${mod.descripcion}</div>
          <div class="progress-bar" style="margin-top: var(--space-sm);">
            <div class="progress-bar-fill" style="width: ${progress}%;"></div>
          </div>
          <div class="module-card-stats">
            <span><span class="module-card-stats-value">${totalCorrect}</span> correctos</span>
            <span><span class="module-card-stats-value">${progress}%</span> progreso</span>
          </div>
        </div>`;
    }

    html += '</div>';
    container.innerHTML = html;
  }

  // ===================== MENÚ DE MÓDULO =====================

  function renderModuleMenu(container, moduleId) {
    const mod = MODULES[moduleId];
    if (!mod) return;

    let html = `
      <div class="module-header">
        <h1 class="module-header-title">
          <span class="module-header-title-icon">${mod.icono}</span>
          ${mod.nombre}
        </h1>
        <p class="module-header-desc">${mod.descripcion}</p>
      </div>

      <div class="topic-grid">`;

    for (const sub of mod.subtemas) {
      const topicP = Progress.getTopicProgress(state.progress, moduleId, sub.id);
      const topicData = state.progress.modulos[moduleId][sub.id];
      const accuracy = Progress.getTopicAccuracy(state.progress, moduleId, sub.id);

      html += `
        <div class="topic-card" onclick="App.navigate('#/${moduleId}/${sub.id}')">
          <div class="topic-card-icon" style="background: ${mod.color}22;">${sub.icono}</div>
          <div class="topic-card-info">
            <div class="topic-card-name">${sub.nombre}</div>
            <div class="topic-card-progress-text">
              ${topicData.correctos} correctos · ${accuracy}% precisión · Nivel ${topicData.nivel}
            </div>
            <div class="progress-bar" style="margin-top: 6px; height: 4px;">
              <div class="progress-bar-fill" style="width: ${topicP}%;"></div>
            </div>
          </div>
        </div>`;
    }

    html += '</div>';
    container.innerHTML = html;
  }

  // ===================== VISTA DE EJERCICIO =====================

  function renderExercise(container, moduleId, topicId) {
    const mod = MODULES[moduleId];
    const sub = mod?.subtemas.find(s => s.id === topicId);
    if (!mod || !sub) return;

    const topicData = state.progress.modulos[moduleId][topicId];

    // Generar nuevo problema
    state.currentAttempt = 0;
    state.currentProblem = Engine.generate(moduleId, topicId, topicData.nivel);

    if (!state.currentProblem) {
      container.innerHTML = '<p>Error: no se pudo generar un problema.</p>';
      return;
    }

    renderExerciseUI(container, moduleId, topicId, mod, sub, topicData);
  }

  function renderExerciseUI(container, moduleId, topicId, mod, sub, topicData) {
    const problem = state.currentProblem;

    // Breve teoría introductoria
    const theories = getTheoryBrief(moduleId, topicId);

    let html = `
      <div class="module-header" style="margin-bottom: var(--space-lg);">
        <h1 class="module-header-title" style="font-size: var(--text-2xl);">
          <span class="module-header-title-icon">${sub.icono}</span>
          ${sub.nombre}
        </h1>
      </div>

      <!-- Selector de dificultad -->
      <div style="display: flex; align-items: center; gap: var(--space-md); margin-bottom: var(--space-xl); flex-wrap: wrap;">
        <span style="font-size: var(--text-sm); color: var(--text-secondary);">Dificultad:</span>
        <div class="difficulty-selector">
          ${[1, 2, 3].map(lvl => `
            <button class="difficulty-btn ${topicData.nivel === lvl ? 'active' : ''} ${lvl > topicData.maxNivel ? 'locked' : ''}"
                    onclick="App.setDifficulty('${moduleId}', '${topicId}', ${lvl})"
                    ${lvl > topicData.maxNivel ? 'disabled' : ''}>
              Nivel ${lvl}
            </button>
          `).join('')}
        </div>
        <span style="font-size: var(--text-xs); color: var(--text-muted);">
          ${topicData.maxNivel < 3 ? `(Desbloquea más niveles con aciertos)` : 'Todos desbloqueados'}
        </span>
      </div>`;

    // Breve teoría
    if (theories) {
      html += `<div class="theory-brief">${theories}</div>`;
    }

    // Card de ejercicio
    html += `
      <div class="exercise-card card" id="exercise-card">
        <div class="card-header">
          <div class="card-header-icon" style="background: ${mod.color}22;">${sub.icono}</div>
          <div>
            <div class="card-header-title">${mod.nombre} · ${sub.nombre}</div>
            <div class="card-header-subtitle">Nivel ${topicData.nivel}</div>
          </div>
          <div style="margin-left: auto;">
            ${Feedback.renderAttemptDots(0, false)}
          </div>
        </div>
        <div class="card-body">
          <!-- Visual area (si aplica) -->
          <div class="exercise-visual" id="exercise-visual">
            <span style="color: var(--text-muted); font-size: var(--text-sm);">Zona visual</span>
          </div>

          <!-- Enunciado -->
          <div class="exercise-statement" id="exercise-statement">
            ${formatStatement(problem.enunciado)}
          </div>

          <!-- Input de respuesta -->
          <div id="answer-zone">
            ${renderAnswerInput(problem)}
          </div>

          <!-- Botones de acción -->
          <div class="exercise-actions">
            <button class="btn btn-primary" id="btn-check" onclick="App.checkCurrentAnswer()">
              Comprobar
            </button>
            <button class="btn btn-secondary" id="btn-new" onclick="App.newProblem()">
              Nuevo problema
            </button>
          </div>

          <!-- Zona de feedback (pistas, ejemplo resuelto) -->
          <div id="feedback-zone"></div>
        </div>
      </div>`;

    container.innerHTML = html;

    // Renderizar visual si hay datos
    renderVisual(problem);
  }

  // ===================== INTERACCIÓN CON EJERCICIOS =====================

  function checkCurrentAnswer() {
    const problem = state.currentProblem;
    if (!problem) return;

    const answer = readAnswer(problem);
    if (answer === null || answer === '') {
      Feedback.showToast(false, 'Escribe una respuesta.');
      return;
    }

    state.currentAttempt++;
    const cardEl = document.getElementById('exercise-card');
    const inputEl = document.querySelector('.input-answer') || document.querySelector('#answer-input');

    const result = Feedback.processAttempt(answer, problem, state.currentAttempt, cardEl, inputEl);

    // Actualizar dots de intento
    const dotsContainer = cardEl.querySelector('.attempt-counter')?.parentElement;
    if (dotsContainer) {
      dotsContainer.innerHTML = Feedback.renderAttemptDots(state.currentAttempt, result.isCorrect);
    }

    const feedbackZone = document.getElementById('feedback-zone');

    if (result.isCorrect) {
      // Registrar acierto
      state.progress = Progress.recordAttempt(state.progress, state.currentModule, state.currentTopic, true);
      updateHeader();
      updateSidebar();

      // Mostrar check + desactivar input
      const answerZone = document.getElementById('answer-zone');
      if (answerZone) {
        answerZone.innerHTML += result.checkHTML;
      }

      // Deshabilitar botón comprobar
      const btnCheck = document.getElementById('btn-check');
      if (btnCheck) btnCheck.disabled = true;

      // Auto-generar nuevo problema tras 2 segundos
      setTimeout(() => newProblem(), 2200);

    } else {
      // Registrar fallo
      state.progress = Progress.recordAttempt(state.progress, state.currentModule, state.currentTopic, false);
      updateHeader();

      if (feedbackZone) {
        feedbackZone.innerHTML = result.hintHTML + result.solutionHTML;
      }

      if (result.showSolution) {
        // Tras solución, binding al botón "siguiente"
        const btnNext = document.getElementById('btn-next-after-solution');
        if (btnNext) {
          btnNext.addEventListener('click', () => newProblem());
        }
        // Deshabilitar input y botón comprobar
        const btnCheck = document.getElementById('btn-check');
        if (btnCheck) btnCheck.disabled = true;
      }
    }
  }

  function newProblem() {
    const content = document.getElementById('app-content');
    if (!content || !state.currentModule || !state.currentTopic) return;

    const mod = MODULES[state.currentModule];
    const sub = mod.subtemas.find(s => s.id === state.currentTopic);
    const topicData = state.progress.modulos[state.currentModule][state.currentTopic];

    state.currentAttempt = 0;
    state.currentProblem = Engine.generate(state.currentModule, state.currentTopic, topicData.nivel);

    renderExerciseUI(content, state.currentModule, state.currentTopic, mod, sub, topicData);
  }

  function setDifficulty(moduleId, topicId, level) {
    Progress.setLevel(state.progress, moduleId, topicId, level);
    newProblem();
  }

  // ===================== LECTURA DE RESPUESTAS =====================

  function readAnswer(problem) {
    switch (problem.tipo) {
      case 'numerico': {
        const input = document.getElementById('answer-input');
        return input ? input.value.trim() : null;
      }
      case 'fraccion': {
        const numInput = document.getElementById('answer-num');
        const denomInput = document.getElementById('answer-denom');
        if (!numInput || !denomInput) return null;
        return { num: numInput.value.trim(), denom: denomInput.value.trim() };
      }
      case 'expresion': {
        const input = document.getElementById('answer-input');
        return input ? input.value.trim() : null;
      }
      case 'seleccion': {
        const selected = document.querySelector('input[name="answer-select"]:checked');
        return selected ? selected.value : null;
      }
      case 'punto': {
        // Se maneja desde el canvas - leer del estado
        return state.clickedPoint || null;
      }
      case 'coordenadas': {
        const xInput = document.getElementById('answer-x');
        const yInput = document.getElementById('answer-y');
        if (!xInput || !yInput) return null;
        return { x: xInput.value.trim(), y: yInput.value.trim() };
      }
      case 'ecuacion_recta': {
        const mInput = document.getElementById('answer-m');
        const nInput = document.getElementById('answer-n');
        if (!mInput || !nInput) return null;
        return { m: mInput.value.trim(), n: nInput.value.trim() };
      }
      case 'tabla_grafica': {
        const rows = document.querySelectorAll('.tabla-y-input');
        if (!rows.length) return null;
        return Array.from(rows).map(input => ({ y: input.value.trim() }));
      }
      default:
        return null;
    }
  }

  // ===================== RENDERIZADO DE INPUTS =====================

  function renderAnswerInput(problem) {
    switch (problem.tipo) {
      case 'numerico':
        return `
          <div class="input-group">
            <label for="answer-input" class="input-label">Tu respuesta:</label>
            <input type="text" id="answer-input" class="input input-answer"
                   placeholder="..."
                   autocomplete="off"
                   onkeydown="if(event.key==='Enter') App.checkCurrentAnswer()">
            ${problem.enunciado.includes('cm') ? '<span class="input-unit">cm</span>' : ''}
            ${problem.enunciado.includes('€') ? '<span class="input-unit">€</span>' : ''}
            ${problem.enunciado.includes('cm²') ? '<span class="input-unit">cm²</span>' : ''}
            ${problem.enunciado.includes('cm³') ? '<span class="input-unit">cm³</span>' : ''}
          </div>`;

      case 'fraccion':
        return `
          <div class="input-group" style="justify-content: center;">
            <label class="input-label" style="margin-right: var(--space-md);">Tu respuesta:</label>
            <div class="fraction-input">
              <input type="number" id="answer-num" class="input input-answer"
                     placeholder="num" autocomplete="off"
                     onkeydown="if(event.key==='Enter') document.getElementById('answer-denom').focus()">
              <div class="fraction-line"></div>
              <input type="number" id="answer-denom" class="input input-answer"
                     placeholder="den" autocomplete="off"
                     onkeydown="if(event.key==='Enter') App.checkCurrentAnswer()">
            </div>
          </div>`;

      case 'expresion':
        return `
          <div class="input-group">
            <label for="answer-input" class="input-label">Tu respuesta:</label>
            <input type="text" id="answer-input" class="input input-answer"
                   style="max-width: 300px; font-family: var(--font-mono);"
                   placeholder="ej: 3x + 2"
                   autocomplete="off"
                   onkeydown="if(event.key==='Enter') App.checkCurrentAnswer()">
          </div>`;

      case 'seleccion':
        return `
          <div style="display: flex; flex-direction: column; gap: var(--space-sm);">
            <span class="input-label">Tu respuesta:</span>
            ${(problem.opciones || []).map(opt => `
              <label style="display: flex; align-items: center; gap: var(--space-sm); cursor: pointer; padding: var(--space-sm); border-radius: var(--radius-sm); transition: background var(--transition-fast);"
                     onmouseover="this.style.background='var(--bg-hover)'"
                     onmouseout="this.style.background='transparent'">
                <input type="radio" name="answer-select" value="${opt}"
                       style="accent-color: var(--accent-primary); width: 18px; height: 18px;">
                <span style="font-size: var(--text-base); font-weight: 500;">${opt.charAt(0).toUpperCase() + opt.slice(1)}</span>
              </label>
            `).join('')}
          </div>`;

      case 'coordenadas':
        return `
          <div class="input-group" style="justify-content: center;">
            <label class="input-label">Coordenadas:</label>
            <span style="font-family: var(--font-mono); font-size: var(--text-xl); color: var(--text-muted);">(</span>
            <input type="number" id="answer-x" class="input input-answer" style="width: 70px;"
                   placeholder="x" autocomplete="off"
                   onkeydown="if(event.key==='Enter') document.getElementById('answer-y').focus()">
            <span style="font-family: var(--font-mono); font-size: var(--text-xl); color: var(--text-muted);">,</span>
            <input type="number" id="answer-y" class="input input-answer" style="width: 70px;"
                   placeholder="y" autocomplete="off"
                   onkeydown="if(event.key==='Enter') App.checkCurrentAnswer()">
            <span style="font-family: var(--font-mono); font-size: var(--text-xl); color: var(--text-muted);">)</span>
          </div>`;

      case 'ecuacion_recta':
        return `
          <div class="input-group" style="justify-content: center;">
            <label class="input-label">Ecuación:</label>
            <span style="font-family: var(--font-mono); font-size: var(--text-lg);">y =</span>
            <input type="number" id="answer-m" class="input input-answer" style="width: 60px;"
                   placeholder="m" autocomplete="off">
            <span style="font-family: var(--font-mono); font-size: var(--text-lg);">x +</span>
            <input type="number" id="answer-n" class="input input-answer" style="width: 60px;"
                   placeholder="n" autocomplete="off"
                   onkeydown="if(event.key==='Enter') App.checkCurrentAnswer()">
          </div>`;

      case 'punto':
        return `
          <div style="text-align: center; color: var(--text-secondary); font-size: var(--text-sm);">
            Haz clic en el plano para colocar el punto.
          </div>`;

      case 'tabla_grafica': {
        const data = problem.respuestaCorrecta.tabla;
        return `
          <div style="overflow-x: auto;">
            <table class="freq-table" style="max-width: 500px; margin: 0 auto;">
              <tr>
                <th>x</th>
                ${data.map(r => `<td style="font-weight: 600;">${r.x}</td>`).join('')}
              </tr>
              <tr>
                <th>y</th>
                ${data.map((r, i) => `
                  <td><input type="number" class="input tabla-y-input"
                       style="width: 50px; padding: 4px; text-align: center; font-family: var(--font-mono);"
                       data-index="${i}" autocomplete="off"></td>
                `).join('')}
              </tr>
            </table>
          </div>`;
      }

      default:
        return '<p style="color: var(--text-muted);">Tipo de respuesta no soportado.</p>';
    }
  }

  // ===================== VISUALIZACIÓN =====================

  function renderVisual(problem) {
    const visualEl = document.getElementById('exercise-visual');
    if (!visualEl || !problem.visualData) {
      if (visualEl) {
        // Si no hay datos visuales, ocultar la zona
        visualEl.style.display = 'none';
      }
      return;
    }

    visualEl.style.display = 'flex';
    const vd = problem.visualData;

    switch (vd.tipo) {
      case 'triangulo_rect':
        renderTriangle(visualEl, vd);
        break;
      case 'rectangulo':
      case 'triangulo':
      case 'circulo':
      case 'L-shape':
        renderGeometricShape(visualEl, vd);
        break;
      case 'prisma':
      case 'cilindro':
        render3DShape(visualEl, vd);
        break;
      case 'colocar_punto':
      case 'leer_punto':
      case 'recta':
      case 'tabla_recta':
        renderCartesian(visualEl, problem);
        break;
      case 'datos':
        renderBarChart(visualEl, vd);
        break;
      case 'dado':
        renderDice(visualEl);
        break;
      case 'urna':
        renderUrn(visualEl, vd);
        break;
      default:
        visualEl.innerHTML = '<span style="color: var(--text-muted);">Vista previa no disponible</span>';
    }
  }

  // ---- Triángulo rectángulo ----
  function renderTriangle(el, vd) {
    const w = 340, h = 260;
    const svg = createSVG(w, h);
    const pad = 50;

    const cat1 = vd.cateto1 || 0;
    const cat2 = vd.cateto2 || 0;
    const hip = vd.hipotenusa || 0;

    // Escala
    const maxDim = Math.max(cat1 || hip, cat2 || hip, 10);
    const scale = (Math.min(w, h) - pad * 2) / maxDim * 0.7;

    const ax = pad, ay = h - pad;
    const bx = pad + (cat1 || Math.round(Math.sqrt(hip * hip - (cat2 || 1) * (cat2 || 1)))) * scale;
    const by = h - pad;
    const cx = pad;
    const cy = h - pad - (cat2 || Math.round(Math.sqrt(hip * hip - (cat1 || 1) * (cat1 || 1)))) * scale;

    // Triángulo
    addSVGEl(svg, 'polygon', {
      points: `${ax},${ay} ${bx},${by} ${cx},${cy}`,
      class: 'shape-fill'
    });

    // Ángulo recto
    const sq = 12;
    addSVGEl(svg, 'polyline', {
      points: `${ax + sq},${ay} ${ax + sq},${ay - sq} ${ax},${ay - sq}`,
      class: 'right-angle'
    });

    // Etiquetas
    const c1Label = vd.pedido === 'cateto' && !vd.cateto2 ? '?' : (cat1 || '?');
    const c2Label = vd.pedido === 'cateto' && !vd.cateto2 ? '?' : (cat2 || '?');
    const hipLabel = vd.pedido === 'hipotenusa' ? '?' : (hip || '?');

    // Cateto horizontal
    addSVGText(svg, (ax + bx) / 2, ay + 25, `${vd.cateto1 || '?'} cm`, 'dimension-text');
    // Cateto vertical
    addSVGText(svg, ax - 30, (ay + cy) / 2, `${vd.cateto2 || '?'} cm`, 'dimension-text');
    // Hipotenusa
    addSVGText(svg, (bx + cx) / 2 + 15, (by + cy) / 2 - 5, `${vd.hipotenusa || '?'} cm`, 'dimension-text');

    el.innerHTML = '';
    el.appendChild(svg);
  }

  // ---- Figuras geométricas 2D ----
  function renderGeometricShape(el, vd) {
    const w = 360, h = 280;
    const svg = createSVG(w, h);
    const pad = 40;

    switch (vd.tipo) {
      case 'rectangulo': {
        const scaleX = (w - pad * 2) / vd.base * 0.8;
        const scaleY = (h - pad * 2) / vd.altura * 0.8;
        const s = Math.min(scaleX, scaleY);
        const rw = vd.base * s, rh = vd.altura * s;
        const rx = (w - rw) / 2, ry = (h - rh) / 2;
        addSVGEl(svg, 'rect', { x: rx, y: ry, width: rw, height: rh, class: 'shape-fill' });
        addSVGText(svg, rx + rw / 2, ry + rh + 20, `${vd.base} cm`, 'dimension-text');
        addSVGText(svg, rx - 25, ry + rh / 2, `${vd.altura} cm`, 'dimension-text');
        break;
      }
      case 'triangulo': {
        const scaleX = (w - pad * 2) / vd.base * 0.8;
        const scaleY = (h - pad * 2) / vd.altura * 0.8;
        const s = Math.min(scaleX, scaleY);
        const bw = vd.base * s, bh = vd.altura * s;
        const bx = (w - bw) / 2, by = h - pad;
        addSVGEl(svg, 'polygon', {
          points: `${bx},${by} ${bx + bw},${by} ${bx + bw / 2},${by - bh}`,
          class: 'shape-fill'
        });
        addSVGText(svg, bx + bw / 2, by + 20, `${vd.base} cm`, 'dimension-text');
        addSVGText(svg, bx + bw / 2 + 10, by - bh / 2, `h=${vd.altura}`, 'dimension-text');
        break;
      }
      case 'circulo': {
        const maxR = Math.min(w, h) / 2 - pad;
        const s = maxR / vd.radio * 0.6;
        const r = vd.radio * s;
        addSVGEl(svg, 'circle', { cx: w / 2, cy: h / 2, r: r, class: 'shape-fill' });
        addSVGEl(svg, 'line', { x1: w / 2, y1: h / 2, x2: w / 2 + r, y2: h / 2, class: 'dimension-line' });
        addSVGText(svg, w / 2 + r / 2, h / 2 - 10, `r=${vd.radio}`, 'dimension-text');
        break;
      }
      case 'L-shape': {
        const scaleX = (w - pad * 2) / vd.ancho * 0.7;
        const scaleY = (h - pad * 2) / vd.alto * 0.7;
        const s = Math.min(scaleX, scaleY);
        const sw = vd.ancho * s, sh = vd.alto * s;
        const cw = vd.recorteAncho * s, ch = vd.recorteAlto * s;
        const ox = (w - sw) / 2, oy = (h - sh) / 2;
        // L-shape path
        const path = `M ${ox} ${oy} L ${ox + sw} ${oy} L ${ox + sw} ${oy + sh} L ${ox} ${oy + sh} L ${ox} ${oy} Z
                       M ${ox + sw - cw} ${oy} L ${ox + sw} ${oy} L ${ox + sw} ${oy + ch} L ${ox + sw - cw} ${oy + ch} Z`;
        addSVGEl(svg, 'rect', { x: ox, y: oy, width: sw, height: sh, class: 'shape-fill' });
        addSVGEl(svg, 'rect', { x: ox + sw - cw, y: oy, width: cw, height: ch, fill: 'var(--bg-primary)', stroke: 'var(--accent-error)', 'stroke-width': 1.5, 'stroke-dasharray': '4 3' });
        // Dimensiones
        addSVGText(svg, ox + sw / 2, oy + sh + 20, `${vd.ancho} cm`, 'dimension-text');
        addSVGText(svg, ox - 28, oy + sh / 2, `${vd.alto}`, 'dimension-text');
        addSVGText(svg, ox + sw - cw / 2, oy + ch + 15, `${vd.recorteAncho}`, 'dimension-text');
        addSVGText(svg, ox + sw + 15, oy + ch / 2, `${vd.recorteAlto}`, 'dimension-text');
        break;
      }
    }

    el.innerHTML = '';
    el.appendChild(svg);
  }

  // ---- Figuras 3D (isométricas simples) ----
  function render3DShape(el, vd) {
    const w = 340, h = 280;
    const svg = createSVG(w, h);

    if (vd.tipo === 'prisma') {
      const cx = w / 2, cy = h / 2;
      const s = Math.min(w, h) / 8;
      const l = vd.largo, wd = vd.ancho, ht = vd.alto;
      const scale = s / Math.max(l, wd, ht) * 1.5;
      const sl = l * scale, sw = wd * scale, sh = ht * scale;
      const dx = sw * 0.5, dy = sw * 0.3;

      // Front face
      addSVGEl(svg, 'polygon', {
        points: `${cx - sl / 2},${cy - sh / 2} ${cx + sl / 2},${cy - sh / 2} ${cx + sl / 2},${cy + sh / 2} ${cx - sl / 2},${cy + sh / 2}`,
        class: 'face-left'
      });
      // Top face
      addSVGEl(svg, 'polygon', {
        points: `${cx - sl / 2},${cy - sh / 2} ${cx + sl / 2},${cy - sh / 2} ${cx + sl / 2 + dx},${cy - sh / 2 - dy} ${cx - sl / 2 + dx},${cy - sh / 2 - dy}`,
        class: 'face-top'
      });
      // Right face
      addSVGEl(svg, 'polygon', {
        points: `${cx + sl / 2},${cy - sh / 2} ${cx + sl / 2 + dx},${cy - sh / 2 - dy} ${cx + sl / 2 + dx},${cy + sh / 2 - dy} ${cx + sl / 2},${cy + sh / 2}`,
        class: 'face-right'
      });
      // Labels
      addSVGText(svg, cx, cy + sh / 2 + 20, `${l} cm`, 'dimension-text');
      addSVGText(svg, cx - sl / 2 - 25, cy, `${ht} cm`, 'dimension-text');
      addSVGText(svg, cx + sl / 2 + dx / 2 + 15, cy - sh / 2 - dy / 2, `${wd} cm`, 'dimension-text');
    } else if (vd.tipo === 'cilindro') {
      const cx = w / 2, cy = h / 2;
      const maxR = Math.min(w / 4, 60);
      const r = Math.min(vd.radio * 6, maxR);
      const ht = Math.min(vd.altura * 8, h - 80);

      // Body
      addSVGEl(svg, 'rect', { x: cx - r, y: cy - ht / 2, width: r * 2, height: ht, fill: 'rgba(124,110,240,0.12)', stroke: 'var(--accent-primary)', 'stroke-width': 1.5 });
      // Top ellipse
      addSVGEl(svg, 'ellipse', { cx: cx, cy: cy - ht / 2, rx: r, ry: r * 0.35, fill: 'rgba(124,110,240,0.25)', stroke: 'var(--accent-primary)', 'stroke-width': 1.5 });
      // Bottom ellipse
      addSVGEl(svg, 'ellipse', { cx: cx, cy: cy + ht / 2, rx: r, ry: r * 0.35, fill: 'rgba(124,110,240,0.15)', stroke: 'var(--accent-primary)', 'stroke-width': 1.5 });
      // Labels
      addSVGText(svg, cx + r + 15, cy, `h=${vd.altura}`, 'dimension-text');
      addSVGEl(svg, 'line', { x1: cx, y1: cy - ht / 2, x2: cx + r, y2: cy - ht / 2, class: 'dimension-line' });
      addSVGText(svg, cx + r / 2, cy - ht / 2 - 12, `r=${vd.radio}`, 'dimension-text');
    }

    el.innerHTML = '';
    el.appendChild(svg);
  }

  // ---- Plano cartesiano ----
  function renderCartesian(el, problem) {
    const vd = problem.visualData;
    const canvas = document.createElement('canvas');
    const size = 400;
    canvas.width = size;
    canvas.height = size;
    canvas.style.width = '100%';
    canvas.style.maxWidth = size + 'px';

    const ctx = canvas.getContext('2d');
    const scale = 35; // px por unidad
    const ox = size / 2, oy = size / 2;

    // Fondo
    ctx.fillStyle = '#0d0d12';
    ctx.fillRect(0, 0, size, size);

    // Cuadrícula
    ctx.strokeStyle = '#1a1a2e';
    ctx.lineWidth = 0.5;
    for (let i = -10; i <= 10; i++) {
      const x = ox + i * scale;
      const y = oy - i * scale;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
    }

    // Ejes
    ctx.strokeStyle = '#444466';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(size, oy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ox, 0); ctx.lineTo(ox, size); ctx.stroke();

    // Marcas numéricas
    ctx.fillStyle = '#666688';
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'center';
    for (let i = -5; i <= 5; i++) {
      if (i === 0) continue;
      ctx.fillText(i, ox + i * scale, oy + 14);
      ctx.fillText(i, ox - 14, oy - i * scale + 4);
    }

    // Si hay que dibujar un punto existente (leer_punto)
    if (vd.tipo === 'leer_punto' && vd.punto) {
      const px = ox + vd.punto.x * scale;
      const py = oy - vd.punto.y * scale;
      ctx.fillStyle = '#7c6ef0';
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Si hay que dibujar una recta
    if (vd.tipo === 'recta') {
      ctx.strokeStyle = '#f06565';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const x1 = -10, x2 = 10;
      const y1 = vd.m * x1 + vd.n;
      const y2 = vd.m * x2 + vd.n;
      ctx.moveTo(ox + x1 * scale, oy - y1 * scale);
      ctx.lineTo(ox + x2 * scale, oy - y2 * scale);
      ctx.stroke();
    }

    // Interactividad para colocar punto
    if (vd.tipo === 'colocar_punto') {
      state.clickedPoint = null;
      canvas.style.cursor = 'crosshair';

      canvas.addEventListener('click', (e) => {
        const rect = canvas.getBoundingClientRect();
        const scaleRatio = canvas.width / rect.width;
        const mx = (e.clientX - rect.left) * scaleRatio;
        const my = (e.clientY - rect.top) * scaleRatio;
        const mathX = Math.round((mx - ox) / scale);
        const mathY = Math.round((oy - my) / scale);
        state.clickedPoint = { x: mathX, y: mathY };

        // Redibujar con punto
        ctx.fillStyle = '#0d0d12';
        ctx.fillRect(0, 0, size, size);
        // Re-render cuadrícula y ejes (simplificado)
        renderCartesian(el, problem);
        // Pintar punto del usuario
        const newCanvas = el.querySelector('canvas');
        if (newCanvas) {
          const nctx = newCanvas.getContext('2d');
          nctx.fillStyle = '#2dd4a8';
          nctx.beginPath();
          nctx.arc(ox + mathX * scale, oy - mathY * scale, 7, 0, Math.PI * 2);
          nctx.fill();
          nctx.fillStyle = '#e6e6f0';
          nctx.font = 'bold 11px Inter';
          nctx.textAlign = 'left';
          nctx.fillText(`(${mathX}, ${mathY})`, ox + mathX * scale + 10, oy - mathY * scale - 8);
        }
      });
    }

    el.innerHTML = '';
    el.appendChild(canvas);
  }

  // ---- Gráfico de barras (estadística) ----
  function renderBarChart(el, vd) {
    const datos = vd.datos;
    if (!datos || !datos.length) return;

    const canvas = document.createElement('canvas');
    const w = 400, h = 250;
    canvas.width = w;
    canvas.height = h;
    canvas.style.width = '100%';
    canvas.style.maxWidth = w + 'px';

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0d0d12';
    ctx.fillRect(0, 0, w, h);

    const pad = { top: 20, right: 20, bottom: 30, left: 40 };
    const maxVal = Math.max(...datos) + 1;
    const barW = (w - pad.left - pad.right) / datos.length * 0.7;
    const gap = (w - pad.left - pad.right) / datos.length * 0.3;

    // Ejes
    ctx.strokeStyle = '#444466';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.left, pad.top);
    ctx.lineTo(pad.left, h - pad.bottom);
    ctx.lineTo(w - pad.right, h - pad.bottom);
    ctx.stroke();

    // Barras
    datos.forEach((val, i) => {
      const x = pad.left + i * (barW + gap) + gap / 2;
      const barH = (val / maxVal) * (h - pad.top - pad.bottom);
      const y = h - pad.bottom - barH;

      const gradient = ctx.createLinearGradient(x, y, x, h - pad.bottom);
      gradient.addColorStop(0, '#7c6ef0');
      gradient.addColorStop(1, '#7c6ef088');
      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, barW, barH);

      // Valor encima
      ctx.fillStyle = '#e6e6f0';
      ctx.font = 'bold 11px JetBrains Mono';
      ctx.textAlign = 'center';
      ctx.fillText(val, x + barW / 2, y - 5);

      // Índice debajo
      ctx.fillStyle = '#666688';
      ctx.font = '10px Inter';
      ctx.fillText(i + 1, x + barW / 2, h - pad.bottom + 15);
    });

    el.innerHTML = '';
    el.appendChild(canvas);
  }

  // ---- Dado visual ----
  function renderDice(el) {
    el.innerHTML = `
      <div class="dice-container">
        <div class="dice" id="visual-dice" onclick="App.rollDice()" title="Click para lanzar">
          ${Array(9).fill('<div class="dice-dot"></div>').join('')}
        </div>
        <div style="font-size: var(--text-xs); color: var(--text-muted);">Haz clic en el dado para lanzar (simulación)</div>
      </div>`;
  }

  function rollDice() {
    const dice = document.getElementById('visual-dice');
    if (!dice) return;
    dice.classList.add('rolling');
    setTimeout(() => {
      dice.classList.remove('rolling');
      const result = Engine.utils.randInt(1, 6);
      // Patterns para cada cara del dado (posiciones en grid 3x3)
      const patterns = {
        1: [4],
        2: [0, 8],
        3: [0, 4, 8],
        4: [0, 2, 6, 8],
        5: [0, 2, 4, 6, 8],
        6: [0, 2, 3, 5, 6, 8]
      };
      const dots = dice.querySelectorAll('.dice-dot');
      dots.forEach((d, i) => {
        d.classList.toggle('visible', patterns[result].includes(i));
      });
    }, 500);
  }

  // ---- Urna ----
  function renderUrn(el, vd) {
    const bolas = vd.bolas;
    let bolasHTML = '';
    bolas.forEach(b => {
      for (let i = 0; i < b.cantidad; i++) {
        bolasHTML += `<div style="width:20px; height:20px; border-radius:50%; background:${b.color}; box-shadow: 0 2px 6px ${b.color}44;"></div>`;
      }
    });

    el.innerHTML = `
      <div class="urn-container">
        <div style="display:flex; flex-wrap:wrap; gap:6px; max-width:200px; justify-content:center;
                    padding: var(--space-md); background: var(--bg-tertiary); border-radius: var(--radius-lg);
                    border: 2px solid var(--border-medium);">
          ${bolasHTML}
        </div>
        <div class="urn-stats">
          ${bolas.map(b => `
            <div class="urn-stat">
              <div class="urn-stat-color" style="background: ${b.color};"></div>
              <span>${b.cantidad}</span>
            </div>
          `).join('')}
          <div class="urn-stat" style="color: var(--text-primary); font-weight: 600;">
            Total: ${bolas.reduce((s, b) => s + b.cantidad, 0)}
          </div>
        </div>
      </div>`;
  }

  // ===================== SVG HELPERS =====================

  function createSVG(w, h) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('width', w);
    svg.setAttribute('height', h);
    svg.classList.add('geometry-svg');
    return svg;
  }

  function addSVGEl(svg, tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
    }
    svg.appendChild(el);
    return el;
  }

  function addSVGText(svg, x, y, text, cls) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    el.setAttribute('x', x);
    el.setAttribute('y', y);
    el.setAttribute('text-anchor', 'middle');
    if (cls) el.setAttribute('class', cls);
    el.textContent = text;
    svg.appendChild(el);
    return el;
  }

  // ===================== TEORÍA BREVE =====================

  function getTheoryBrief(moduleId, topicId) {
    const theories = {
      'aritmetica/enteros': '<strong>Regla de signos:</strong> (+)(+) = + , (−)(−) = + , (+)(−) = − , (−)(+) = −. <br><strong>Jerarquía:</strong> 1º Paréntesis → 2º Potencias → 3º × y ÷ → 4º + y −.',
      'aritmetica/fracciones': '<strong>Sumar/Restar fracciones:</strong> mismo denominador → suma numeradores. Distinto denominador → busca el MCM. <br><strong>Multiplicar:</strong> num × num, den × den. <strong>Dividir:</strong> multiplica por la inversa.',
      'aritmetica/proporciones': '<strong>Directa:</strong> si A sube, B sube (misma razón). <strong>Inversa:</strong> si A sube, B baja. <br>Regla de tres directa: <span class="math">x = (b × c) / a</span>. Inversa: <span class="math">x = (a × b) / c</span>.',
      'aritmetica/porcentajes': '<strong>X% de Y:</strong> <span class="math">(X/100) × Y</span>. <br><strong>Descuento:</strong> precio × (1 − desc/100). <strong>Aumento:</strong> precio × (1 + aum/100).',
      'algebra/expresiones': 'Una <strong>expresión algebraica</strong> combina números, letras (variables) y operaciones. <br>"Evaluar" = sustituir la variable por un número y operar.',
      'algebra/monomios': 'Un <strong>monomio</strong> = coeficiente × variable^exponente (ej: <span class="math">3x²</span>). <br>Solo se pueden sumar/restar monomios <strong>semejantes</strong> (misma parte literal).',
      'algebra/ecuaciones': 'Una <strong>ecuación</strong> es una igualdad con una incógnita. Resolver = encontrar el valor de x. <br>Regla clave: lo que pasa de un lado al otro <strong>cambia de signo</strong> (sumar↔restar, multiplicar↔dividir).',
      'geometria/pitagoras': '<strong>Teorema de Pitágoras:</strong> En un triángulo rectángulo, <span class="math">c² = a² + b²</span> donde c es la hipotenusa (lado más largo, opuesto al ángulo recto).',
      'geometria/areas': '<strong>Estrategia:</strong> Descompón la figura en formas simples (rectángulos, triángulos, círculos), calcula cada área, y súmalas o réstalas.',
      'geometria/volumenes': '<strong>Prisma:</strong> <span class="math">V = Área_base × h</span>. <strong>Cilindro:</strong> <span class="math">V = π × r² × h</span>.',
      'funciones/cartesiano': '<strong>Plano cartesiano:</strong> eje X (horizontal) y eje Y (vertical). Un punto se escribe <span class="math">(x, y)</span>: primero horizontal, luego vertical.',
      'funciones/lineales': '<strong>Función lineal:</strong> <span class="math">y = mx + n</span>. <strong>m</strong> = pendiente (inclinación). <strong>n</strong> = ordenada en el origen (donde corta el eje Y).',
      'estadistica/centrales': '<strong>Media:</strong> suma / nº datos. <strong>Mediana:</strong> valor central (ordenar primero). <strong>Moda:</strong> el más repetido.',
      'estadistica/probabilidad': '<strong>Ley de Laplace:</strong> <span class="math">P(A) = casos favorables / casos posibles</span>. Solo vale cuando todos los resultados son equiprobables.'
    };
    return theories[`${moduleId}/${topicId}`] || null;
  }

  // ===================== FORMATEO =====================

  function formatStatement(text) {
    return text
      .replace(/\n/g, '<br>')
      .replace(/(\d+)\/(\d+)/g, '<span class="math">$1/$2</span>')
      .replace(/([−+×·÷=²³])/g, '<span class="math">$1</span>');
  }

  // ===================== MODALES =====================

  function showResetModal() {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal">
        <div class="modal-title">🔄 Reiniciar progreso</div>
        <div class="modal-text">
          ¿Estás segura? Se borrarán todos tus datos de progreso, rachas y niveles desbloqueados. Esta acción es <strong>irreversible</strong>.
        </div>
        <div class="modal-actions">
          <button class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()">Cancelar</button>
          <button class="btn btn-danger" onclick="App.confirmReset()">Sí, reiniciar todo</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('visible'));
  }

  function confirmReset() {
    state.progress = Progress.reset();
    document.querySelector('.modal-overlay')?.remove();
    Feedback.showToast(true, 'Progreso reiniciado');
    navigate('#/');
  }

  // ===================== INICIALIZACIÓN =====================

  function init() {
    state.progress = Progress.load();
    renderSidebar();
    initRouter();

    // Overlay click para cerrar sidebar en móvil
    const overlay = document.getElementById('sidebar-overlay');
    if (overlay) {
      overlay.addEventListener('click', closeSidebar);
    }
  }

  // ===================== API PÚBLICA =====================

  return {
    init,
    navigate,
    toggleSidebar,
    checkCurrentAnswer,
    newProblem,
    setDifficulty,
    showResetModal,
    confirmReset,
    rollDice,
    MODULES,
    state
  };
})();

// Iniciar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', App.init);
