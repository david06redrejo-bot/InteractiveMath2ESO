# INSTRUCTIONS.MD — GUÍA COMPLETA DE IMPLEMENTACIÓN

## App Interactiva de Matemáticas · 2º ESO · LOMLOE Cataluña

---

> **DESTINATARIO:** Agente de desarrollo (IA o humano).
> **OBJETIVO:** Construir desde cero una Single Page Application (SPA) en **HTML + CSS + JavaScript puro** (sin frameworks ni librerías externas) que cubra el temario completo de Matemáticas de 2º de la ESO según el currículo LOMLOE de Cataluña.
> **RESULTADO ESPERADO:** Un único archivo `index.html` autónomo (o un conjunto mínimo de archivos HTML/CSS/JS) que funcione abriendo directamente en el navegador, sin servidor.

---

## TABLA DE CONTENIDOS

1. [Filosofía Pedagógica](#1-filosofía-pedagógica)
2. [Arquitectura General](#2-arquitectura-general)
3. [Diseño Visual y UX](#3-diseño-visual-y-ux)
4. [Sistema de Navegación](#4-sistema-de-navegación)
5. [Motor de Generación Procedimental](#5-motor-de-generación-procedimental)
6. [Sistema de Feedback y Pistas](#6-sistema-de-feedback-y-pistas)
7. [Módulo 1: Aritmética](#7-módulo-1-aritmética)
8. [Módulo 2: Álgebra](#8-módulo-2-álgebra)
9. [Módulo 3: Geometría](#9-módulo-3-geometría)
10. [Módulo 4: Funciones](#10-módulo-4-funciones)
11. [Módulo 5: Estadística y Probabilidad](#11-módulo-5-estadística-y-probabilidad)
12. [Sistema de Progreso y Gamificación](#12-sistema-de-progreso-y-gamificación)
13. [Accesibilidad y Responsividad](#13-accesibilidad-y-responsividad)
14. [Estructura de Código](#14-estructura-de-código)
15. [Checklist Final de Validación](#15-checklist-final-de-validación)

---

## 1. FILOSOFÍA PEDAGÓGICA

### 1.1. Principio Fundamental: Máxima Exigencia Cognitiva

Esta app **NO** es un quiz de opción múltiple trivial. El objetivo es que la alumna (referida como "la usuaria" en todo el documento) **deduzca, razone y corrija sus propios errores**.

**Reglas inquebrantables:**

- **NUNCA** mostrar la respuesta correcta directamente tras un fallo.
- **NUNCA** resolver el ejercicio por la usuaria.
- Ante un error, ofrecer una **pista técnica progresiva** que guíe hacia la deducción del fallo sin revelar la solución.
- Las pistas deben ser **escalonadas** (hasta 3 niveles de profundidad):
  - **Pista 1 (Conceptual):** Recuerda la regla o propiedad que aplica. Ejemplo: *"Recuerda: al multiplicar dos números negativos, el resultado es..."*
  - **Pista 2 (Procedimental):** Señala el paso exacto donde probablemente se produjo el error. Ejemplo: *"Revisa el segundo paso: ¿aplicaste correctamente la jerarquía de operaciones?"*
  - **Pista 3 (Numérica/Dirigida):** Da un dato parcial que acote la respuesta. Ejemplo: *"El resultado es un número positivo mayor que 10 y menor que 20."*
- Si tras 3 intentos sigue fallando, mostrar un **ejercicio resuelto paso a paso similar (pero NO idéntico)** al que estaba intentando, y luego generar un nuevo ejercicio del mismo tipo.

### 1.2. Interactividad sobre Texto

- **Prohibido:** muros de texto explicativo estáticos.
- **Obligatorio:** que cada concepto tenga una componente manipulable o visual.
- La teoría se introduce de forma breve (máximo 3-4 líneas) y luego inmediatamente se presenta un **ejemplo interactivo**.
- El aprendizaje se produce haciendo, no leyendo.

### 1.3. Tono y Lenguaje

- Castellano neutro (la app se usa en Cataluña pero el currículo de Matemáticas suele impartirse en castellano o catalán; usa castellano como idioma base).
- Tuteo cercano pero respetuoso. Nada infantil, nada condescendiente.
- Mensajes de feedback positivos pero sobrios: *"Correcto."*, *"Bien hecho."*, *"Exacto, esa es la idea."*
- Mensajes de error que inviten a pensar: *"No es correcto. Piensa en..."*, *"Casi, pero revisa..."*

---

## 2. ARQUITECTURA GENERAL

### 2.1. Stack Tecnológico

| Componente | Tecnología |
|---|---|
| Estructura | HTML5 semántico |
| Estilos | CSS3 puro (custom properties, grid, flexbox) |
| Lógica | JavaScript ES6+ vanilla (sin frameworks) |
| Persistencia | `localStorage` del navegador |
| Gráficos | Canvas API y/o SVG inline |
| Tipografía | Google Fonts (cargar Inter o similar) |

### 2.2. Estructura de Archivos

```
alex-mates/
├── index.html          ← Punto de entrada. Contiene el shell de la SPA.
├── styles/
│   ├── main.css        ← Variables globales, reset, tipografía, layout.
│   ├── components.css  ← Botones, cards, inputs, modales, tooltips.
│   └── modules.css     ← Estilos específicos de los manipuladores visuales.
├── js/
│   ├── app.js          ← Router SPA, inicialización, gestión de estado global.
│   ├── engine.js       ← Motor de generación procedimental de problemas.
│   ├── feedback.js     ← Sistema de pistas y evaluación de respuestas.
│   ├── progress.js     ← Persistencia en localStorage, tracking de progreso.
│   ├── modules/
│   │   ├── aritmetica.js
│   │   ├── algebra.js
│   │   ├── geometria.js
│   │   ├── funciones.js
│   │   └── estadistica.js
│   └── visuals/
│       ├── balanza.js      ← Balanza interactiva para ecuaciones.
│       ├── cartesiano.js   ← Plano cartesiano interactivo.
│       ├── figuras.js      ← Renderizado de figuras geométricas.
│       └── graficos.js     ← Gráficos de barras/sectores para estadística.
└── assets/
    └── (ningún asset externo; todo generado por código)
```

> **NOTA:** Si prefieres entregar todo en un único `index.html` (inline CSS + inline JS), es aceptable. Pero la organización lógica interna del código debe seguir esta misma separación de responsabilidades.

### 2.3. Patrón SPA (Single Page Application)

- El `index.html` contiene un **shell** fijo: header, sidebar/nav, y un `<main id="app-content">` donde se inyecta dinámicamente el contenido de cada módulo.
- La navegación se gestiona con un **router basado en hash** (`window.location.hash`). Ejemplo:
  - `#/aritmetica` → carga el módulo de aritmética
  - `#/algebra` → carga el módulo de álgebra
  - `#/geometria/pitagoras` → carga el subtema de Pitágoras dentro de Geometría
- Cada módulo expone una función `render()` que devuelve HTML (string o DOM nodes) para inyectar en `#app-content`.
- Al cambiar de hash, se destruye el contenido anterior y se renderiza el nuevo.

---

## 3. DISEÑO VISUAL Y UX

### 3.1. Paleta de Colores (Dark Mode Primario)

```css
:root {
  /* Fondos */
  --bg-primary: #0f0f14;       /* Fondo principal, casi negro azulado */
  --bg-secondary: #1a1a24;     /* Cards, sidebars */
  --bg-tertiary: #24243a;      /* Inputs, áreas de trabajo */
  --bg-hover: #2e2e4a;         /* Hover en elementos interactivos */

  /* Acentos */
  --accent-primary: #6c5ce7;   /* Púrpura principal — acciones, botones primarios */
  --accent-secondary: #00cec9; /* Turquesa — aciertos, progreso positivo */
  --accent-warning: #fdcb6e;   /* Ámbar — pistas, advertencias */
  --accent-error: #ff6b6b;     /* Rojo suave — errores */
  --accent-success: #00b894;   /* Verde — completado, correcto */

  /* Texto */
  --text-primary: #e8e8f0;     /* Texto principal */
  --text-secondary: #9090b0;   /* Texto secundario, labels */
  --text-muted: #5a5a7a;       /* Texto deshabilitado */

  /* Bordes */
  --border-subtle: #2a2a3e;
  --border-active: #6c5ce7;

  /* Sombras */
  --shadow-card: 0 4px 24px rgba(0, 0, 0, 0.4);
  --shadow-glow: 0 0 20px rgba(108, 92, 231, 0.15);

  /* Radios */
  --radius-sm: 6px;
  --radius-md: 12px;
  --radius-lg: 20px;

  /* Transiciones */
  --transition-fast: 150ms ease;
  --transition-normal: 250ms ease;
  --transition-slow: 400ms ease;
}
```

### 3.2. Tipografía

- **Fuente principal:** `Inter` (Google Fonts) — limpia, moderna, muy legible.
- **Fuente monoespaciada** (para expresiones matemáticas): `JetBrains Mono` o `Fira Code`.
- Jerarquía:
  - Títulos de módulo: `24px`, `font-weight: 700`
  - Subtítulos de tema: `18px`, `font-weight: 600`
  - Texto de problema: `16px`, `font-weight: 400`
  - Pistas: `14px`, `font-style: italic`, color `--accent-warning`
  - Inputs de respuesta: `20px`, `font-weight: 500`, monoespaciada

### 3.3. Componentes UI Obligatorios

#### 3.3.1. Cards de Ejercicio
```
┌──────────────────────────────────────────┐
│  📐 Geometría · Teorema de Pitágoras     │  ← Header con icono + tema
│──────────────────────────────────────────│
│                                          │
│  [VISUALIZACIÓN INTERACTIVA]             │  ← Canvas/SVG con la figura
│                                          │
│──────────────────────────────────────────│
│  Calcula la hipotenusa de un triángulo   │  ← Enunciado del problema
│  rectángulo con catetos 3 cm y 4 cm.     │
│──────────────────────────────────────────│
│  Tu respuesta: [___________] cm          │  ← Input de respuesta
│                                          │
│  [ Comprobar ]    [ Nuevo problema ]     │  ← Botones de acción
│──────────────────────────────────────────│
│  💡 Pista 1 de 3 (click para revelar)    │  ← Zona de pistas (colapsable)
└──────────────────────────────────────────┘
```

#### 3.3.2. Sidebar de Navegación
- Fija a la izquierda en desktop (240px de ancho).
- Colapsable a iconos en tablets.
- Drawer desde abajo en móviles.
- Cada módulo tiene:
  - Icono representativo (emoji o SVG inline).
  - Nombre del módulo.
  - Indicador de progreso (barra o porcentaje).
  - Submenú desplegable con los temas del módulo.

#### 3.3.3. Header Superior
- Logo/título de la app a la izquierda: **"MatesCat 2n ESO"** (o nombre similar).
- Indicador de racha actual (ejercicios correctos consecutivos).
- Botón de ajustes/perfil.

#### 3.3.4. Micro-animaciones Obligatorias
- **Respuesta correcta:** flash verde suave en el borde del card + breve efecto de "check" animado.
- **Respuesta incorrecta:** vibración sutil del input (shake animation CSS) + borde rojo momentáneo.
- **Revelar pista:** slide-down suave con fade-in.
- **Cambio de módulo:** transición con fade del contenido (no corte abrupto).
- **Hover en botones:** scale(1.02) + cambio de luminosidad.
- **Progreso completado:** animación de llenado de barra con easing.

### 3.4. Principios de Layout

- **Grid principal:** sidebar + main content.
- **Dentro de cada módulo:** layout de dos columnas en desktop (visual a la izquierda, ejercicio a la derecha) o una columna en móvil (visual arriba, ejercicio abajo).
- **Espaciado generoso:** mínimo 24px entre secciones, 16px entre elementos de un grupo.
- **Contraste:** todo el texto debe pasar WCAG AA sobre los fondos oscuros.

---

## 4. SISTEMA DE NAVEGACIÓN

### 4.1. Estructura de Rutas

```
#/                          → Pantalla de inicio (dashboard con resumen de progreso)
#/aritmetica                → Menú del módulo Aritmética
#/aritmetica/enteros        → Subtema: Números enteros
#/aritmetica/fracciones     → Subtema: Fracciones
#/aritmetica/proporciones   → Subtema: Proporcionalidad directa/inversa
#/aritmetica/porcentajes    → Subtema: Porcentajes avanzados
#/algebra                   → Menú del módulo Álgebra
#/algebra/expresiones       → Subtema: Expresiones algebraicas
#/algebra/monomios          → Subtema: Operaciones con monomios
#/algebra/ecuaciones        → Subtema: Ecuaciones de primer grado
#/geometria                 → Menú del módulo Geometría
#/geometria/pitagoras       → Subtema: Teorema de Pitágoras
#/geometria/areas           → Subtema: Áreas de figuras compuestas
#/geometria/volumenes       → Subtema: Volúmenes (cilindros y prismas)
#/funciones                 → Menú del módulo Funciones
#/funciones/cartesiano      → Subtema: Ejes cartesianos
#/funciones/lineales        → Subtema: Funciones lineales
#/estadistica               → Menú del módulo Estadística
#/estadistica/centrales     → Subtema: Media, mediana, moda
#/estadistica/probabilidad  → Subtema: Probabilidad (Ley de Laplace)
```

### 4.2. Router Implementation

```javascript
// Esquema del router
class Router {
  constructor() {
    this.routes = {};
    window.addEventListener('hashchange', () => this.resolve());
  }

  register(path, handler) {
    this.routes[path] = handler;
  }

  resolve() {
    const hash = window.location.hash.slice(1) || '/';
    const handler = this.routes[hash];
    if (handler) {
      const container = document.getElementById('app-content');
      container.classList.add('fade-out');
      setTimeout(() => {
        container.innerHTML = '';
        handler(container);
        container.classList.remove('fade-out');
        container.classList.add('fade-in');
      }, 200);
    }
  }
}
```

### 4.3. Pantalla de Inicio (Dashboard)

Al entrar a `#/` debe aparecer un dashboard que muestre:

1. **Saludo personalizado** (si hay nombre guardado en localStorage) o genérico: *"Bienvenida a MatesCat"*.
2. **5 cards de módulo** en grid (2 columnas desktop, 1 columna móvil):
   - Icono grande del módulo.
   - Nombre del módulo.
   - Barra de progreso con porcentaje.
   - Nº de ejercicios completados / total estimado.
   - Botón "Continuar" o "Empezar".
3. **Estadísticas globales:** racha máxima, total de ejercicios resueltos, precisión global (%).
4. **Acceso rápido** al último tema practicado.

---

## 5. MOTOR DE GENERACIÓN PROCEDIMENTAL

### 5.1. Principio Clave

**NO** se usa un banco de preguntas estático. Cada vez que la usuaria pide un problema, el sistema lo **genera algorítmicamente** con valores aleatorios dentro de rangos controlados para garantizar:

- Que los números sean razonables para el nivel (2º ESO).
- Que el resultado sea un número "limpio" cuando sea posible (entero o fracción simple).
- Que no se repita el mismo problema dos veces seguidas.
- Que la dificultad sea ajustable.

### 5.2. Arquitectura del Motor

```javascript
class ProblemEngine {
  /**
   * @param {string} module - Nombre del módulo (e.g., 'aritmetica')
   * @param {string} topic - Nombre del subtema (e.g., 'enteros')
   * @param {number} difficulty - Nivel de dificultad 1-3
   * @returns {Problem} Objeto con: enunciado, respuestaCorrecta, pistas[], visualData
   */
  generate(module, topic, difficulty) { ... }
}

// Ejemplo de objeto Problem:
{
  id: 'arit-ent-001-1719432000',
  enunciado: 'Calcula: (-3) × (+5) - (-2)',
  respuestaCorrecta: -13,
  tipo: 'numerico',           // 'numerico' | 'fraccion' | 'expresion' | 'seleccion' | 'punto'
  tolerancia: 0,              // Margen de error aceptable (0 para exacto)
  pistas: [
    'Recuerda la regla de los signos para la multiplicación: negativo × positivo = ...',
    'Primero resuelve la multiplicación (-3) × (+5), luego opera con -(-2).',
    'El resultado de (-3) × (+5) es -15. Ahora, ¿cuánto es -15 - (-2)?'
  ],
  visualData: null,           // Datos para renderizar visualización (si aplica)
  pasosResolucion: [          // Para el ejercicio resuelto de ejemplo tras 3 fallos
    'Paso 1: (-3) × (+5) = -15  [negativo × positivo = negativo]',
    'Paso 2: -(-2) = +2  [doble negación = positivo]',
    'Paso 3: -15 + 2 = -13'
  ]
}
```

### 5.3. Generación de Números Aleatorios Controlada

```javascript
// Utilidades necesarias para el motor

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randIntNonZero(min, max) {
  let n;
  do { n = randInt(min, max); } while (n === 0);
  return n;
}

// Para fracciones: generar con denominador que dé resultado limpio
function randFraction(maxDenom = 12) {
  const denom = randInt(2, maxDenom);
  const num = randIntNonZero(-denom * 3, denom * 3);
  return { num, denom };
}

// GCD para simplificar fracciones
function gcd(a, b) {
  a = Math.abs(a); b = Math.abs(b);
  while (b) { [a, b] = [b, a % b]; }
  return a;
}
```

### 5.4. Sistema de Dificultad

Cada subtema tiene 3 niveles de dificultad. La dificultad afecta a:

| Aspecto | Nivel 1 | Nivel 2 | Nivel 3 |
|---|---|---|---|
| Rango de números | Pequeños (1-10) | Medios (1-50) | Grandes (1-100+) |
| Nº de operaciones | 2 | 3-4 | 5+ |
| Paréntesis | Sin | Con | Anidados |
| Tipo de números | Enteros positivos | Enteros con negativos | Fracciones y decimales |
| Pasos de resolución | 1-2 | 3-4 | 5+ |

**Auto-ajuste de dificultad:** Si la usuaria acierta 5 seguidos en un nivel, sugerir subir al siguiente. Si falla 3 seguidos, sugerir bajar.

---

## 6. SISTEMA DE FEEDBACK Y PISTAS

### 6.1. Flujo de Evaluación de Respuesta

```
Usuaria introduce respuesta
        │
        ▼
  ┌─────────────┐
  │ ¿Es correcta? │
  └──────┬──────┘
     Sí  │  No
     │   │
     │   ▼
     │  Intentos < 3?
     │   │ Sí        │ No
     │   │           │
     │   ▼           ▼
     │  Mostrar    Mostrar ejercicio
     │  pista Nº   resuelto SIMILAR
     │  (intento)  + generar nuevo
     │   │           │
     │   ▼           │
     │  Esperar      │
     │  nuevo        │
     │  intento      │
     │               │
     ▼               ▼
  Feedback      Reiniciar con
  positivo      nuevo problema
  + siguiente
```

### 6.2. Tipos de Respuesta y Validación

| Tipo | Input UI | Validación |
|---|---|---|
| `numerico` | `<input type="number">` | Comparación exacta o con tolerancia |
| `fraccion` | Dos inputs (numerador/denominador) | Comparar fracciones equivalentes (reducidas) |
| `expresion` | Input texto libre | Normalizar y comparar (quitar espacios, ordenar términos) |
| `seleccion` | Radio buttons / botones | Comparar valor seleccionado |
| `punto` | Click en plano cartesiano | Comparar coordenadas (x, y) con tolerancia |
| `grafica` | Dibujar recta en canvas | Verificar pendiente e intercepto |

### 6.3. Formato del Input de Fracciones

Para fracciones, crear un componente visual:
```
     [  3  ]
    ─────────    ← Línea de fracción (borde CSS)
     [  4  ]
```
Dos inputs apilados con una línea entre ellos. Validar que el denominador no sea 0.

### 6.4. Expresiones Matemáticas en el Enunciado

Usar formato con superíndices CSS y caracteres Unicode:
- Multiplicación: `×` o `·`
- División: `÷` o fracción visual
- Exponentes: `<sup>2</sup>`
- Raíz cuadrada: `√` con overline CSS
- Signos: usar `−` (minus sign Unicode, U+2212) en lugar de `-` (hyphen) para visualización

---

## 7. MÓDULO 1: ARITMÉTICA

### 7.1. Subtema: Números Enteros

#### Contenidos
- Representación en la recta numérica.
- Valor absoluto.
- Operaciones: suma, resta, multiplicación, división.
- **Regla de signos** (esencial, es donde más fallan).
- **Jerarquía de operaciones** (PEMDAS/BODMAS): paréntesis → exponentes → multiplicación/división → suma/resta.
- Operaciones combinadas con paréntesis anidados.

#### Generación de Problemas

**Tipo 1: Regla de signos simple**
```javascript
// Generar: (±a) × (±b)
function genSignRule(difficulty) {
  const a = randInt(1, 5 * difficulty);
  const b = randInt(1, 5 * difficulty);
  const signA = Math.random() > 0.5 ? 1 : -1;
  const signB = Math.random() > 0.5 ? 1 : -1;
  const result = (signA * a) * (signB * b);
  return {
    enunciado: `Calcula: (${signA * a}) × (${signB * b})`,
    respuestaCorrecta: result,
    pistas: [
      `Regla de signos: ${signA > 0 ? 'positivo' : 'negativo'} × ${signB > 0 ? 'positivo' : 'negativo'} = ...`,
      `El valor absoluto del resultado es ${Math.abs(result)}. ¿El signo es positivo o negativo?`,
      `El resultado es ${result > 0 ? 'positivo' : 'negativo'} y está entre ${Math.abs(result) - 5} y ${Math.abs(result) + 5}.`
    ]
  };
}
```

**Tipo 2: Jerarquía de operaciones**
```javascript
// Generar expresión con operaciones combinadas
// Nivel 1: a + b × c
// Nivel 2: a × (b + c) - d
// Nivel 3: (a + b) × (c - d) ÷ e
function genJerarquia(difficulty) {
  // Generar expresión como árbol sintáctico
  // Evaluar resultado
  // Generar enunciado como string
  // Pistas: recordar orden de operaciones, señalar qué operación va primero
}
```

#### Manipulador Visual: Recta Numérica Interactiva

- Renderizar con Canvas o SVG una recta numérica horizontal.
- Marcas de -20 a +20 (ajustable según el problema).
- La usuaria puede hacer click/tap para colocar un punto.
- Animación: al resolver una operación, mostrar las "flechas" de desplazamiento en la recta (ej: empezar en -3, mover +5 posiciones → llegar a +2).
- Esto aplica especialmente para **sumas y restas de enteros**.

### 7.2. Subtema: Fracciones

#### Contenidos
- Concepto de fracción (parte de un todo).
- Fracciones equivalentes.
- Simplificación (MCD).
- Suma y resta de fracciones (MCM de denominadores).
- Multiplicación y división de fracciones.
- Fracción de una cantidad.
- Operaciones combinadas con fracciones.

#### Generación de Problemas

**Tipo 1: Simplificar fracción**
```javascript
function genSimplificar() {
  const factor = randInt(2, 6);
  const numSimple = randIntNonZero(-10, 10);
  const denomSimple = randInt(2, 12);
  return {
    enunciado: `Simplifica la fracción ${numSimple * factor}/${denomSimple * factor}`,
    respuestaCorrecta: { num: numSimple, denom: denomSimple },
    tipo: 'fraccion'
  };
}
```

**Tipo 2: Suma de fracciones con distinto denominador**
```javascript
function genSumaFracciones() {
  const d1 = randInt(2, 8);
  const d2 = randInt(2, 8);  // Asegurar que d1 ≠ d2
  const n1 = randIntNonZero(-d1 * 2, d1 * 2);
  const n2 = randIntNonZero(-d2 * 2, d2 * 2);
  // Calcular MCM(d1, d2), luego resultado
  // Simplificar resultado
}
```

#### Manipulador Visual: Representación Gráfica de Fracciones

- Dibujar un **rectángulo o círculo** dividido en N partes iguales.
- Colorear M partes para representar M/N.
- Permitir que la usuaria **haga click** en las partes para colorear/descolorear (para entender fracciones equivalentes).
- Para sumas: mostrar dos figuras lado a lado, luego fusionarlas en una con el denominador común.

### 7.3. Subtema: Proporcionalidad Directa e Inversa

#### Contenidos
- Concepto de proporción.
- Proporcionalidad directa: si una magnitud sube, la otra también (en la misma razón).
- Proporcionalidad inversa: si una magnitud sube, la otra baja.
- Regla de tres simple (directa e inversa).
- Identificar si una relación es directa o inversa.

#### Generación de Problemas

**Tipo 1: Regla de tres directa**
```javascript
function genReglaTresDirecta() {
  const a = randInt(2, 20);
  const b = randInt(5, 50);
  const c = randInt(2, 20);
  // Si a → b, entonces c → ?
  const result = (b * c) / a;
  // Asegurar que result sea entero o decimal limpio
  // Enunciado contextualizado: "Si 3 kg de manzanas cuestan 6€, ¿cuánto cuestan 5 kg?"
}
```

**Tipo 2: Identificar si es directa o inversa**
```javascript
function genIdentificar() {
  const esDrecta = Math.random() > 0.5;
  const contextos = esDrecta
    ? ['velocidad y distancia (a tiempo constante)', 'precio y cantidad', 'horas trabajadas y salario']
    : ['velocidad y tiempo (a distancia constante)', 'obreros y días para terminar una obra', 'velocidad y tiempo de viaje'];
  // Pedir que identifique y justifique
}
```

### 7.4. Subtema: Porcentajes Avanzados

#### Contenidos
- Calcular el X% de una cantidad.
- Incrementos y descuentos porcentuales.
- Calcular el porcentaje que una cantidad representa sobre otra.
- Hallar la cantidad total a partir de un porcentaje.
- Porcentajes encadenados (ej: descuento del 20% + IVA del 21%).

#### Generación de Problemas

```javascript
function genPorcentaje(difficulty) {
  switch(difficulty) {
    case 1: // Calcular X% de Y
      const pct = [10, 20, 25, 50, 75][randInt(0, 4)];
      const cantidad = randInt(10, 200);
      break;
    case 2: // Incremento/descuento
      // "Un artículo cuesta 80€ y le aplican un 15% de descuento. ¿Precio final?"
      break;
    case 3: // Porcentajes encadenados
      // "Precio original 120€. Descuento del 20%. Luego IVA del 21%. ¿Precio final?"
      // Trampa común: creer que 20% descuento + 21% IVA = 1% extra
      break;
  }
}
```

---

## 8. MÓDULO 2: ÁLGEBRA

### 8.1. Subtema: Expresiones Algebraicas

#### Contenidos
- Concepto de variable, coeficiente, exponente.
- Traducir enunciados verbales a expresiones algebraicas: *"el doble de un número más tres"* → `2x + 3`.
- Evaluar expresiones algebraicas para un valor dado de x.

#### Generación de Problemas

**Tipo 1: Traducir lenguaje verbal → expresión**
```javascript
function genTraduccion() {
  const templates = [
    { texto: 'El triple de un número', expr: '3x' },
    { texto: 'El doble de un número más cinco', expr: '2x + 5' },
    { texto: 'La mitad de un número menos tres', expr: 'x/2 - 3' },
    { texto: 'El cuadrado de un número', expr: 'x²' },
    { texto: 'Un número más su doble', expr: 'x + 2x' /* o 3x */ },
  ];
  // Seleccionar template y generar variaciones cambiando los coeficientes
}
```

**Tipo 2: Evaluar expresión**
```javascript
// Dada 3x² - 2x + 1, evalúa para x = -2
function genEvaluar() {
  const coefs = [randInt(1, 5), randIntNonZero(-5, 5), randInt(-10, 10)];
  const x = randIntNonZero(-5, 5);
  const result = coefs[0] * x * x + coefs[1] * x + coefs[2];
  return {
    enunciado: `Evalúa ${coefs[0]}x² ${coefs[1] >= 0 ? '+' : ''}${coefs[1]}x ${coefs[2] >= 0 ? '+' : ''}${coefs[2]} para x = ${x}`,
    respuestaCorrecta: result
  };
}
```

### 8.2. Subtema: Operaciones con Monomios

#### Contenidos
- Definición de monomio: `coeficiente × variable^exponente`.
- Monomios semejantes (misma parte literal).
- Suma y resta de monomios semejantes.
- Multiplicación de monomios: multiplicar coeficientes, sumar exponentes.
- División de monomios: dividir coeficientes, restar exponentes.
- Potencia de un monomio.

#### Generación de Problemas

```javascript
function genMonomios(operation, difficulty) {
  // operation: 'suma' | 'resta' | 'multiplicacion' | 'division'
  const coef1 = randIntNonZero(-10, 10);
  const coef2 = randIntNonZero(-10, 10);
  const exp1 = randInt(1, 3 + difficulty);
  const exp2 = (operation === 'suma' || operation === 'resta')
    ? exp1  // Misma parte literal para suma/resta
    : randInt(1, 3);

  switch(operation) {
    case 'suma':
      return { respuesta: { coef: coef1 + coef2, exp: exp1 } };
    case 'multiplicacion':
      return { respuesta: { coef: coef1 * coef2, exp: exp1 + exp2 } };
    case 'division':
      // Asegurar que exp1 > exp2 para evitar exponentes negativos
      return { respuesta: { coef: coef1 / coef2, exp: exp1 - exp2 } };
  }
}
```

### 8.3. Subtema: Ecuaciones de Primer Grado

#### Contenidos
- Concepto de ecuación como igualdad con incógnita.
- Transposición de términos (cambio de signo al mover de lado).
- Ecuaciones de la forma `ax + b = c`.
- Ecuaciones con x en ambos miembros: `ax + b = cx + d`.
- Ecuaciones con paréntesis: `a(x + b) = c`.
- Ecuaciones con denominadores (nivel 3).

#### Generación de Problemas

```javascript
function genEcuacion(difficulty) {
  let x, ecuacion, pasos;

  switch(difficulty) {
    case 1: // ax + b = c
      x = randIntNonZero(-10, 10);
      const a1 = randIntNonZero(1, 5);
      const b1 = randInt(-10, 10);
      const c1 = a1 * x + b1;
      ecuacion = `${a1}x ${b1 >= 0 ? '+' : ''}${b1} = ${c1}`;
      pasos = [
        `${a1}x = ${c1} - ${b1 >= 0 ? `(${b1})` : `(${b1})`}`,
        `${a1}x = ${c1 - b1}`,
        `x = ${c1 - b1} ÷ ${a1}`,
        `x = ${x}`
      ];
      break;

    case 2: // ax + b = cx + d (x en ambos miembros)
      x = randIntNonZero(-8, 8);
      const a2 = randIntNonZero(2, 6);
      const c2 = randIntNonZero(1, a2 - 1); // a > c para coef positivo
      const b2 = randInt(-10, 10);
      const d2 = a2 * x + b2 - c2 * x;
      ecuacion = `${a2}x ${b2 >= 0 ? '+' : ''}${b2} = ${c2}x ${d2 >= 0 ? '+' : ''}${d2}`;
      break;

    case 3: // Con paréntesis y/o denominadores
      x = randIntNonZero(-5, 5);
      const a3 = randIntNonZero(2, 4);
      const b3 = randInt(-5, 5);
      const result3 = a3 * (x + b3);
      ecuacion = `${a3}(x ${b3 >= 0 ? '+' : ''}${b3}) = ${result3}`;
      break;
  }

  return {
    enunciado: `Resuelve la ecuación: ${ecuacion}`,
    respuestaCorrecta: x,
    pistas: generarPistasEcuacion(difficulty, ecuacion, x),
    pasosResolucion: pasos
  };
}
```

#### Manipulador Visual: BALANZA INTERACTIVA

**Este es el elemento estrella del módulo de álgebra.** Implementar una balanza visual interactiva:

```
        ┌───────┐
        │   △   │         ← Fulcro de la balanza
   ─────┘       └─────
  │ 2x + 3 │   │  11  │  ← Platos con los miembros de la ecuación
  └────────┘   └──────┘
```

**Funcionalidad de la balanza:**

1. Se muestra la ecuación como objetos en los dos platos.
2. Los "objetos" son representaciones visuales:
   - Cada `x` es un **cuadrado con "?"** (incógnita).
   - Cada número es un **círculo con el valor**.
3. La usuaria puede **arrastrar objetos** de un plato a otro (transposición).
4. Al arrastrar un número de un lado al otro, **cambia de signo automáticamente** (y se anima el cambio).
5. Al "juntar" el coeficiente de x, la balanza muestra la **división**.
6. La balanza se **inclina** si los lados no están equilibrados (feedback visual del estado de la ecuación).

**Implementación técnica de la balanza:**
- Usar **Canvas 2D** o **SVG dinámico**.
- Los objetos se renderizan como formas con texto interno.
- Drag & drop con eventos `mousedown/mousemove/mouseup` (y touch equivalentes).
- Animaciones con `requestAnimationFrame`.
- Mantener un modelo de datos sincronizado con la vista:
  ```javascript
  let balanza = {
    izquierda: { terminos: [{ tipo: 'x', coef: 2 }, { tipo: 'num', valor: 3 }] },
    derecha: { terminos: [{ tipo: 'num', valor: 11 }] },
    equilibrada: true
  };
  ```

---

## 9. MÓDULO 3: GEOMETRÍA

### 9.1. Subtema: Teorema de Pitágoras

#### Contenidos
- Enunciado del teorema: `a² + b² = c²` (catetos y hipotenusa).
- Calcular la hipotenusa dados los catetos.
- Calcular un cateto dados la hipotenusa y el otro cateto.
- Identificar si un triángulo es rectángulo.
- Aplicaciones: diagonales de rectángulos, alturas de triángulos isósceles.

#### Generación de Problemas

```javascript
// IMPORTANTE: Usar ternas pitagóricas para resultados limpios
const TERNAS = [
  [3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25],
  [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25]
];

function genPitagoras(difficulty) {
  const terna = TERNAS[randInt(0, TERNAS.length - 1)];
  const factor = difficulty > 1 ? randInt(1, 3) : 1;
  const [a, b, c] = terna.map(v => v * factor);

  // Decidir qué pedir: hipotenusa o cateto
  const pedirHipotenusa = Math.random() > 0.3;

  if (pedirHipotenusa) {
    return {
      enunciado: `Un triángulo rectángulo tiene catetos de ${a} cm y ${b} cm. Calcula la hipotenusa.`,
      respuestaCorrecta: c,
      visualData: { tipo: 'triangulo', cateto1: a, cateto2: b, hipotenusa: '?' }
    };
  } else {
    return {
      enunciado: `Un triángulo rectángulo tiene hipotenusa ${c} cm y un cateto de ${a} cm. Calcula el otro cateto.`,
      respuestaCorrecta: b,
      visualData: { tipo: 'triangulo', cateto1: a, cateto2: '?', hipotenusa: c }
    };
  }
}
```

#### Manipulador Visual: Triángulo Interactivo

- Dibujar el triángulo rectángulo con Canvas/SVG.
- Mostrar el **ángulo recto** con el cuadradito clásico.
- Los lados conocidos llevan su medida.
- El lado incógnita lleva un `"?"`.
- **Bonus interactivo:** Mostrar los cuadrados construidos sobre cada lado (demostración visual del teorema: el cuadrado de la hipotenusa = suma de los cuadrados de los catetos). Animación que "descompone" los cuadrados pequeños y los "encaja" en el grande.

### 9.2. Subtema: Áreas de Figuras Compuestas

#### Contenidos
- Recordatorio: áreas de rectángulo, triángulo, círculo, trapecio, rombo.
- Figuras compuestas: combinar y/o restar figuras simples.
- Estrategia: descomponer la figura en partes simples, calcular y sumar/restar.

#### Generación de Problemas

```javascript
function genAreaCompuesta(difficulty) {
  // Nivel 1: Figura simple con fórmula directa
  // Nivel 2: L-shape (rectángulo con rectángulo recortado), semicírculo + rectángulo
  // Nivel 3: Figuras irregulares con múltiples recortes

  // Ejemplo: "L-shape"
  const W = randInt(6, 15);
  const H = randInt(6, 15);
  const cutW = randInt(2, W - 2);
  const cutH = randInt(2, H - 2);
  const area = W * H - cutW * cutH;

  return {
    enunciado: `Calcula el área de la siguiente figura en forma de L.`,
    respuestaCorrecta: area,
    visualData: {
      tipo: 'L-shape',
      ancho: W, alto: H,
      recorteAncho: cutW, recorteAlto: cutH
    }
  };
}
```

#### Manipulador Visual: Figuras Interactivas

- Renderizar la figura compuesta con SVG.
- Mostrar las **cotas** (medidas) como líneas con flechas.
- Permitir a la usuaria **hacer click en sub-áreas** de la figura para "seleccionarlas" como partes de la descomposición.
- Al seleccionar una parte, mostrar su fórmula de área y un input para calcularla.
- **Colores:** cada sub-parte en un color diferente semi-transparente.

### 9.3. Subtema: Volúmenes (Cilindros y Prismas)

#### Contenidos
- Volumen del prisma: `V = Área_base × altura`.
- Prisma rectangular (paralelepípedo): `V = l × w × h`.
- Prisma triangular: `V = (b × h_triángulo / 2) × longitud`.
- Volumen del cilindro: `V = π × r² × h`.
- Superficie lateral y total (nivel avanzado).

#### Generación de Problemas

```javascript
function genVolumen(difficulty) {
  const tipo = Math.random() > 0.5 ? 'prisma' : 'cilindro';

  if (tipo === 'cilindro') {
    const r = randInt(2, 10);
    const h = randInt(3, 15);
    const volumen = Math.PI * r * r * h;
    return {
      enunciado: `Calcula el volumen de un cilindro con radio ${r} cm y altura ${h} cm. (Usa π ≈ 3.14)`,
      respuestaCorrecta: Math.round(3.14 * r * r * h * 100) / 100,
      tolerancia: 1, // Aceptar error de ±1 por redondeo
      visualData: { tipo: 'cilindro', radio: r, altura: h }
    };
  }

  if (tipo === 'prisma') {
    const l = randInt(3, 12);
    const w = randInt(3, 12);
    const h = randInt(3, 12);
    return {
      enunciado: `Calcula el volumen de un prisma rectangular de ${l} cm × ${w} cm × ${h} cm.`,
      respuestaCorrecta: l * w * h,
      visualData: { tipo: 'prisma', largo: l, ancho: w, alto: h }
    };
  }
}
```

#### Manipulador Visual: Figuras 3D

- Renderizar una **representación isométrica** (pseudo-3D) con Canvas:
  - Prisma: dibujar las 3 caras visibles con colores diferentes.
  - Cilindro: elipse superior, rectángulo lateral, elipse inferior (parcial).
- Mostrar las cotas (radio, altura, largo, ancho, alto).
- **Interacción:** al hacer hover sobre una cara, resaltarla y mostrar su área.
- Permitir "desplegar" la figura para ver la superficie desarrollada (nets/plantillas).

---

## 10. MÓDULO 4: FUNCIONES

### 10.1. Subtema: Ejes Cartesianos

#### Contenidos
- Plano cartesiano: eje X (abscisas) y eje Y (ordenadas).
- Cuadrantes (I, II, III, IV).
- Coordenadas de un punto: `(x, y)`.
- Representar puntos en el plano.
- Leer coordenadas de puntos dados.

#### Generación de Problemas

**Tipo 1: Representar un punto**
```javascript
function genRepresentarPunto() {
  const x = randInt(-8, 8);
  const y = randInt(-8, 8);
  return {
    enunciado: `Coloca el punto (${x}, ${y}) en el plano cartesiano.`,
    respuestaCorrecta: { x, y },
    tipo: 'punto',
    tolerancia: 0.5 // Margen de click
  };
}
```

**Tipo 2: Leer coordenadas**
```javascript
function genLeerPunto() {
  const x = randInt(-8, 8);
  const y = randInt(-8, 8);
  return {
    enunciado: `¿Cuáles son las coordenadas del punto marcado?`,
    respuestaCorrecta: { x, y },
    visualData: { punto: { x, y } } // El plano mostrará el punto
  };
}
```

#### Manipulador Visual: PLANO CARTESIANO INTERACTIVO

**Este es el otro elemento visual estrella de la app.**

Implementar un plano cartesiano completo e interactivo con Canvas:

1. **Ejes X e Y** con flechas y etiquetas.
2. **Cuadrícula** con líneas suaves (color `--border-subtle`).
3. **Marcas numéricas** en los ejes.
4. **Zoom:** scroll de ratón o pinch para acercar/alejar.
5. **Pan:** arrastrar para mover el campo de visión.
6. **Click para colocar puntos** (para el tipo "representar punto").
7. **Hover:** mostrar coordenadas del cursor en tiempo real.
8. **Puntos marcados:** renderizar como círculos con etiqueta de coordenadas.
9. **Rectas:** poder dibujar rectas pasando por dos puntos (para funciones lineales).

```javascript
class CartesianPlane {
  constructor(canvasElement, config = {}) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d');
    this.scale = config.scale || 40;      // pixels por unidad
    this.originX = canvasElement.width / 2;
    this.originY = canvasElement.height / 2;
    this.points = [];
    this.lines = [];
    this.interactive = config.interactive || false;
    this.setupEvents();
  }

  // Convertir coordenadas matemáticas → pixels
  toPixel(x, y) {
    return {
      px: this.originX + x * this.scale,
      py: this.originY - y * this.scale  // Y invertido en Canvas
    };
  }

  // Convertir pixels → coordenadas matemáticas
  toMath(px, py) {
    return {
      x: (px - this.originX) / this.scale,
      y: (this.originY - py) / this.scale
    };
  }

  draw() {
    this.drawGrid();
    this.drawAxes();
    this.drawPoints();
    this.drawLines();
  }

  // ... métodos de dibujo y eventos
}
```

### 10.2. Subtema: Funciones Lineales

#### Contenidos
- Concepto de función lineal: `y = mx + n`.
- Pendiente (`m`): significado geométrico (subida/bajada por cada unidad horizontal).
- Ordenada en el origen (`n`): punto donde la recta corta el eje Y.
- Tabla de valores → gráfica.
- Dado un gráfico, obtener la ecuación.
- Función de proporcionalidad directa: `y = mx` (pasa por el origen).

#### Generación de Problemas

**Tipo 1: Tabla de valores → gráfica**
```javascript
function genTablaAGrafica() {
  const m = randIntNonZero(-3, 3); // Pendiente (evitar fracciones complicadas)
  const n = randInt(-5, 5);        // Ordenada en el origen
  const xValues = [-2, -1, 0, 1, 2, 3];
  const table = xValues.map(x => ({ x, y: m * x + n }));

  return {
    enunciado: `Completa la tabla de valores para y = ${m}x ${n >= 0 ? '+' : ''}${n} y dibuja la recta.`,
    tabla: table,
    respuestaCorrecta: { m, n },
    tipo: 'grafica'
  };
}
```

**Tipo 2: Gráfica → ecuación**
```javascript
function genGraficaAEcuacion() {
  const m = randIntNonZero(-3, 3);
  const n = randInt(-4, 4);

  return {
    enunciado: 'Observa la recta representada y escribe su ecuación en la forma y = mx + n.',
    visualData: { tipo: 'recta', m, n },
    respuestaCorrecta: { m, n }
  };
}
```

**Tipo 3: Calcular pendiente entre dos puntos**
```javascript
function genPendiente() {
  const x1 = randInt(-5, 0);
  const x2 = randInt(1, 5);
  const y1 = randInt(-5, 5);
  const y2 = randInt(-5, 5);
  const m = (y2 - y1) / (x2 - x1);
  // Asegurar que m sea entero o fracción simple
}
```

#### Interacción: Dibujar Rectas

- La usuaria puede **colocar dos puntos** en el plano interactivo.
- El sistema dibuja la recta que pasa por ambos puntos.
- Mostrar la pendiente calculada y la ecuación.
- Para el ejercicio "tabla → gráfica": la usuaria rellena la tabla y luego el sistema dibuja los puntos y la recta.

---

## 11. MÓDULO 5: ESTADÍSTICA Y PROBABILIDAD

### 11.1. Subtema: Medidas de Tendencia Central

#### Contenidos
- **Media aritmética:** suma de todos los valores ÷ número de valores.
- **Mediana:** valor central al ordenar los datos.
- **Moda:** valor más frecuente.
- Diferencias entre ellas y cuándo usar cada una.
- Datos agrupados en tablas de frecuencia (nivel avanzado).

#### Generación de Problemas

```javascript
function genMedidasCentrales(medida, difficulty) {
  const n = difficulty === 1 ? 5 : difficulty === 2 ? 7 : 10;
  let datos;

  if (medida === 'media') {
    // Generar datos cuya media sea un número limpio
    const mediaDeseada = randInt(3, 15);
    datos = [];
    let suma = 0;
    for (let i = 0; i < n - 1; i++) {
      const v = randInt(mediaDeseada - 5, mediaDeseada + 5);
      datos.push(v);
      suma += v;
    }
    datos.push(mediaDeseada * n - suma); // Último valor para que la media sea exacta
  }

  if (medida === 'mediana') {
    // Generar n valores (n impar) y calcular mediana
    datos = Array.from({ length: n }, () => randInt(1, 20));
    const ordenados = [...datos].sort((a, b) => a - b);
    const mediana = ordenados[Math.floor(n / 2)];
    return {
      enunciado: `Calcula la mediana del siguiente conjunto de datos: ${datos.join(', ')}`,
      respuestaCorrecta: mediana,
      pistas: [
        'Recuerda: primero debes ordenar los datos de menor a mayor.',
        `Hay ${n} datos. ¿Cuál es la posición central?`,
        `Los datos ordenados son: ${ordenados.join(', ')}. ¿Cuál es el valor en la posición ${Math.floor(n / 2) + 1}?`
      ]
    };
  }

  if (medida === 'moda') {
    // Asegurar que haya exactamente una moda clara
    datos = Array.from({ length: n - 2 }, () => randInt(1, 15));
    const moda = datos[randInt(0, datos.length - 1)];
    datos.push(moda, moda); // Repetir uno para que sea moda
    // Barajar
    datos.sort(() => Math.random() - 0.5);
  }
}
```

#### Manipulador Visual: Gráficos Estadísticos

- **Gráfico de barras** interactivo con Canvas:
  - Barras verticales para cada dato o frecuencia.
  - Tooltip al hacer hover: valor y frecuencia.
  - Línea horizontal punteada para la media.
  - Resaltado de la moda (barra más alta).
  - Señalar la mediana con un marcador.
- **Tabla de frecuencias** interactiva:
  - Columnas: Valor | Frecuencia absoluta | Frecuencia relativa.
  - La usuaria puede rellenar la tabla como ejercicio.

### 11.2. Subtema: Probabilidad (Ley de Laplace)

#### Contenidos
- Experimento aleatorio, espacio muestral, suceso.
- **Ley de Laplace:** `P(A) = casos favorables / casos posibles`.
- Suceso seguro, imposible, contrario.
- Probabilidad con dados, monedas, cartas, bolas en urnas.
- Expresar probabilidad como fracción, decimal y porcentaje.

#### Generación de Problemas

```javascript
function genProbabilidad(difficulty) {
  const contextos = [
    // Dados
    () => {
      const caras = 6;
      const condiciones = [
        { texto: 'un número par', favorables: 3 },         // {2, 4, 6}
        { texto: 'un número mayor que 4', favorables: 2 },  // {5, 6}
        { texto: 'un número primo', favorables: 3 },        // {2, 3, 5}
        { texto: 'un múltiplo de 3', favorables: 2 },       // {3, 6}
      ];
      const cond = condiciones[randInt(0, condiciones.length - 1)];
      return {
        enunciado: `Al lanzar un dado de 6 caras, ¿cuál es la probabilidad de obtener ${cond.texto}?`,
        respuestaCorrecta: { num: cond.favorables, denom: caras },
        tipo: 'fraccion'
      };
    },

    // Urnas con bolas
    () => {
      const rojas = randInt(2, 6);
      const azules = randInt(2, 6);
      const verdes = randInt(0, 4);
      const total = rojas + azules + verdes;
      const color = ['roja', 'azul', 'verde'][randInt(0, verdes > 0 ? 2 : 1)];
      const favorables = color === 'roja' ? rojas : color === 'azul' ? azules : verdes;
      return {
        enunciado: `Una urna contiene ${rojas} bolas rojas, ${azules} azules${verdes > 0 ? ` y ${verdes} verdes` : ''}. Si sacas una al azar, ¿cuál es la probabilidad de que sea ${color}?`,
        respuestaCorrecta: { num: favorables, denom: total },
        tipo: 'fraccion'
      };
    },

    // Baraja
    () => {
      const total = 40; // Baraja española
      const condiciones = [
        { texto: 'un as', favorables: 4 },
        { texto: 'una copa', favorables: 10 },
        { texto: 'un rey', favorables: 4 },
        { texto: 'una figura (sota, caballo o rey)', favorables: 12 },
        { texto: 'un oro menor que 5', favorables: 4 },
      ];
      const cond = condiciones[randInt(0, condiciones.length - 1)];
      return {
        enunciado: `De una baraja española de 40 cartas, ¿cuál es la probabilidad de sacar ${cond.texto}?`,
        respuestaCorrecta: { num: cond.favorables, denom: total },
        tipo: 'fraccion'
      };
    }
  ];

  return contextos[randInt(0, contextos.length - 1)]();
}
```

#### Manipulador Visual: Simulador de Probabilidad

- **Urna interactiva:** dibujar una urna con bolas de colores. Al hacer click en "Sacar bola", animar la extracción con un resultado aleatorio. Mostrar el conteo de resultados tras N extracciones (frecuencia relativa → probabilidad teórica).
- **Dado interactivo:** dado 3D simple (cubo con puntos). Click para lanzar, animación de rotación. Registro de resultados.
- **Tablero de frecuencias:** tras múltiples lanzamientos/extracciones, mostrar gráfico de barras con las frecuencias observadas vs teóricas.

---

## 12. SISTEMA DE PROGRESO Y GAMIFICACIÓN

### 12.1. Persistencia en localStorage

```javascript
const STORAGE_KEY = 'matescat-progress';

const defaultProgress = {
  nombre: null,
  moduloActual: null,
  stats: {
    totalResueltos: 0,
    totalCorrectos: 0,
    rachaActual: 0,
    rachaMaxima: 0
  },
  modulos: {
    aritmetica: {
      enteros: { resueltos: 0, correctos: 0, nivelActual: 1, desbloqueado: true },
      fracciones: { resueltos: 0, correctos: 0, nivelActual: 1, desbloqueado: true },
      proporciones: { resueltos: 0, correctos: 0, nivelActual: 1, desbloqueado: true },
      porcentajes: { resueltos: 0, correctos: 0, nivelActual: 1, desbloqueado: true }
    },
    algebra: {
      expresiones: { resueltos: 0, correctos: 0, nivelActual: 1, desbloqueado: true },
      monomios: { resueltos: 0, correctos: 0, nivelActual: 1, desbloqueado: true },
      ecuaciones: { resueltos: 0, correctos: 0, nivelActual: 1, desbloqueado: true }
    },
    geometria: {
      pitagoras: { resueltos: 0, correctos: 0, nivelActual: 1, desbloqueado: true },
      areas: { resueltos: 0, correctos: 0, nivelActual: 1, desbloqueado: true },
      volumenes: { resueltos: 0, correctos: 0, nivelActual: 1, desbloqueado: true }
    },
    funciones: {
      cartesiano: { resueltos: 0, correctos: 0, nivelActual: 1, desbloqueado: true },
      lineales: { resueltos: 0, correctos: 0, nivelActual: 1, desbloqueado: true }
    },
    estadistica: {
      centrales: { resueltos: 0, correctos: 0, nivelActual: 1, desbloqueado: true },
      probabilidad: { resueltos: 0, correctos: 0, nivelActual: 1, desbloqueado: true }
    }
  }
};

function saveProgress(progress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function loadProgress() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : { ...defaultProgress };
}
```

### 12.2. Elementos de Gamificación (Sobrios)

La gamificación debe ser **sutil**, no convertir la app en un juego. Elementos:

1. **Racha de aciertos:** contador visible en el header. Cada acierto consecutivo suma 1. Un fallo la resetea a 0. Motivación sencilla.
2. **Barra de progreso por subtema:** 0-100%. Cada ejercicio resuelto correctamente suma progreso. Se necesitan ~20 ejercicios correctos por subtema para llegar al 100%.
3. **Niveles de dificultad desbloqueables:** Empezar en Nivel 1. Tras 10 aciertos en Nivel 1, se desbloquea Nivel 2. Tras 10 aciertos en Nivel 2, se desbloquea Nivel 3.
4. **Precisión (%):** `correctos / resueltos × 100`. Visible por subtema.
5. **NO usar:** badges, achievements, sonidos, confetti, estrellas, ni nada que distraiga del aprendizaje.

### 12.3. Botón de Reset

- En la sección de ajustes, un botón "Reiniciar todo el progreso" con **doble confirmación** (modal: "¿Estás segura? Esta acción es irreversible.").

---

## 13. ACCESIBILIDAD Y RESPONSIVIDAD

### 13.1. Responsividad

| Breakpoint | Layout |
|---|---|
| `>= 1024px` (Desktop) | Sidebar fija (240px) + contenido con 2 columnas (visual + ejercicio) |
| `768px - 1023px` (Tablet) | Sidebar colapsada a iconos (60px) + contenido 1 columna |
| `< 768px` (Móvil) | Sin sidebar visible (drawer desde botón hamburguesa) + contenido 1 columna |

### 13.2. Accesibilidad

- Todos los inputs con `<label>` asociado.
- Roles ARIA en la navegación (`role="navigation"`, `aria-current="page"`).
- Contraste mínimo AA (4.5:1 para texto normal, 3:1 para texto grande).
- Foco visible en todos los elementos interactivos (`:focus-visible` con outline de `--accent-primary`).
- Los Canvas interactivos deben tener un `aria-label` descriptivo y un fallback textual.
- Formularios navegables por teclado (Tab, Enter para confirmar).

### 13.3. Rendimiento

- No usar imágenes externas. Todo generado por código (CSS, SVG, Canvas).
- Minimizar repintados: usar `requestAnimationFrame` para animaciones Canvas.
- Debounce en eventos de scroll y resize.
- El app completo debe cargar en < 2 segundos en una conexión 3G.

---

## 14. ESTRUCTURA DE CÓDIGO

### 14.1. Patrón de un Módulo

Cada archivo de módulo (ej. `aritmetica.js`) debe seguir esta estructura:

```javascript
// =============================================
// MÓDULO: ARITMÉTICA
// =============================================

const Aritmetica = (() => {
  // ---- Configuración del módulo ----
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

  // ---- Render del menú del módulo ----
  function renderMenu(container) {
    // Genera cards para cada subtema con progreso
  }

  // ---- Render de un subtema ----
  function renderSubtema(container, subtemaId) {
    // 1. Breve introducción teórica interactiva
    // 2. Card de ejercicio
    // 3. Zona de manipulador visual
    // 4. Zona de pistas
  }

  // ---- Generadores de problemas ----
  function generarProblema(subtemaId, dificultad) {
    switch (subtemaId) {
      case 'enteros': return generarEnteros(dificultad);
      case 'fracciones': return generarFracciones(dificultad);
      // ...
    }
  }

  // ---- API pública ----
  return {
    CONFIG,
    renderMenu,
    renderSubtema,
    generarProblema
  };
})();
```

### 14.2. Convenciones de Código

- **Idioma del código:** inglés para nombres de funciones y variables. Español para strings de usuario.
- **Comentarios:** en español, abundantes y explicativos.
- **Formato:** 2 espacios de indentación, punto y coma obligatorio.
- **Nombres:**
  - Funciones: `camelCase` (ej. `generarProblema`)
  - Constantes: `UPPER_SNAKE_CASE` (ej. `STORAGE_KEY`)
  - Clases: `PascalCase` (ej. `CartesianPlane`)
  - IDs HTML: `kebab-case` (ej. `app-content`, `btn-comprobar`)
  - Clases CSS: `kebab-case` (ej. `exercise-card`, `sidebar-nav`)

### 14.3. Gestión de Estado

```javascript
// Estado global de la app
const AppState = {
  currentModule: null,
  currentTopic: null,
  currentProblem: null,
  currentAttempt: 0,      // 0, 1, 2, 3 (tras 3 = mostrar ejemplo resuelto)
  progress: loadProgress(),

  // Métodos
  recordAttempt(isCorrect) {
    this.currentAttempt++;
    if (isCorrect) {
      this.progress.stats.totalCorrectos++;
      this.progress.stats.rachaActual++;
      this.progress.stats.rachaMaxima = Math.max(
        this.progress.stats.rachaMaxima,
        this.progress.stats.rachaActual
      );
    } else {
      this.progress.stats.rachaActual = 0;
    }
    this.progress.stats.totalResueltos++;
    saveProgress(this.progress);
  },

  nextProblem() {
    this.currentAttempt = 0;
    this.currentProblem = ProblemEngine.generate(
      this.currentModule,
      this.currentTopic,
      this.getDifficulty()
    );
  }
};
```

---

## 15. CHECKLIST FINAL DE VALIDACIÓN

Antes de considerar el proyecto terminado, verifica **cada uno** de estos puntos:

### Funcionalidad
- [ ] Los 5 módulos son accesibles desde la navegación.
- [ ] Los 15 subtemas (4 + 3 + 3 + 2 + 2 + 1 dashboard) renderizan correctamente.
- [ ] Cada subtema genera problemas aleatorios infinitos (no se repiten patrones).
- [ ] Los 3 niveles de dificultad funcionan en cada subtema.
- [ ] Las respuestas se validan correctamente (numéricos, fracciones, puntos, etc.).
- [ ] El sistema de pistas progresivas (3 niveles) funciona en todos los subtemas.
- [ ] Tras 3 fallos se muestra un ejercicio resuelto similar + se genera uno nuevo.
- [ ] El progreso se guarda en localStorage y persiste al recargar.
- [ ] La racha de aciertos se actualiza correctamente.
- [ ] Las barras de progreso reflejan el avance real.

### Interactividad
- [ ] La balanza interactiva de álgebra permite drag & drop de términos.
- [ ] El plano cartesiano permite colocar puntos y dibujar rectas.
- [ ] Las figuras geométricas se renderizan correctamente con cotas.
- [ ] La recta numérica es interactiva para aritmética.
- [ ] Los gráficos de barras se generan para estadística.
- [ ] El simulador de probabilidad (dado/urna) funciona y registra resultados.
- [ ] Las representaciones de fracciones (rectángulos/círculos divididos) son clickeables.

### Diseño
- [ ] Dark mode aplicado consistentemente.
- [ ] La paleta de colores se respeta en toda la app.
- [ ] Tipografía Inter cargada y aplicada.
- [ ] Micro-animaciones: shake en error, fade en navegación, glow en acierto.
- [ ] Sidebar funcional en desktop, tablet y móvil.
- [ ] Layout responsive en los 3 breakpoints.
- [ ] Espaciado generoso y consistente.
- [ ] Contraste WCAG AA cumplido.

### Código
- [ ] Sin errores en la consola del navegador.
- [ ] Sin dependencias externas (excepto Google Fonts).
- [ ] Código organizado y comentado.
- [ ] Funciona abriendo `index.html` directamente (sin servidor).

### Pedagogía
- [ ] NUNCA se muestra la respuesta directa.
- [ ] Las pistas son progresivas y guían sin revelar.
- [ ] El tono es respetuoso y motivador sin ser condescendiente.
- [ ] La teoría se presenta de forma mínima y visual.
- [ ] Cada concepto tiene un componente interactivo/manipulable.

---

## NOTAS FINALES PARA EL AGENTE

1. **Prioridad absoluta:** que funcione correctamente la generación procedimental y el sistema de pistas. La app pierde todo su valor si los problemas se repiten o si se muestra la respuesta.

2. **No te preocupes por la "cantidad" de ejercicios:** el motor procedimental garantiza infinitos. Concéntrate en la **calidad** de la generación (números razonables, resultados limpios, contextos variados).

3. **Los manipuladores visuales** son lo que diferencia esta app de un quiz aburrido. Invierte tiempo en que la balanza, el plano cartesiano y las figuras geométricas sean realmente funcionales e interactivos.

4. **No over-engineer:** es HTML/CSS/JS puro. No necesitas un state manager, un bundler ni tests unitarios. La sencillez del stack es intencional.

5. **Testea manualmente:** abre la app, navega por todos los módulos, resuelve problemas, falla a propósito, verifica las pistas, recarga la página y comprueba que el progreso se mantiene.

6. **El diseño debe ser premium:** dark mode elegante, animaciones suaves, tipografía cuidada. Que al abrir la app la sensación sea de calidad profesional, no de proyecto escolar.

7. **Tamaño estimado del proyecto:** entre 3.000 y 6.000 líneas de código entre HTML, CSS y JS. Es un proyecto sustancial. No lo subestimes ni lo simplifiques.

---

*Documento generado como guía completa de implementación. Cualquier ambigüedad debe resolverse a favor de la experiencia pedagógica de la usuaria.*
