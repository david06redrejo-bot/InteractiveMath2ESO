// =============================================
// MÓDULO VISUAL: GRÁFICOS Y ESTADÍSTICA
// =============================================

class BarChart {
  /**
   * @param {HTMLCanvasElement} canvasElement 
   * @param {Array} data Array de objetos { label: string, value: number }
   * @param {Object} config Opciones como { mean: number, highlightIndex: number }
   */
  constructor(canvasElement, data, config = {}) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d');
    this.data = data || []; 
    this.config = config;
    
    this.resize();
    this.draw();
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = rect.width || 400;
    this.canvas.height = rect.height || 250;
  }

  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (!this.data || this.data.length === 0) return;

    const maxVal = Math.max(...this.data.map(d => d.value), this.config.mean || 0, 1);
    const paddingX = 40;
    const paddingY = 30;
    const chartW = this.canvas.width - paddingX * 2;
    const chartH = this.canvas.height - paddingY * 2;
    
    const barW = chartW / this.data.length;

    // Ejes
    this.ctx.beginPath();
    this.ctx.strokeStyle = '#9090b0'; // var(--text-secondary)
    this.ctx.lineWidth = 1.5;
    // Eje Y
    this.ctx.moveTo(paddingX, paddingY);
    this.ctx.lineTo(paddingX, paddingY + chartH);
    // Eje X
    this.ctx.lineTo(paddingX + chartW, paddingY + chartH);
    this.ctx.stroke();

    // Dibujar barras
    this.data.forEach((d, i) => {
      const h = (d.value / maxVal) * chartH;
      const x = paddingX + i * barW + barW * 0.1;
      const y = paddingY + chartH - h;
      const w = barW * 0.8;

      // Resaltar moda si highlightIndex coincide
      this.ctx.fillStyle = this.config.highlightIndex === i ? '#fdcb6e' : '#6c5ce7';
      this.ctx.fillRect(x, y, w, h);

      // Etiqueta inferior (X)
      this.ctx.fillStyle = '#e8e8f0'; // var(--text-primary)
      this.ctx.font = '12px Inter, sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'top';
      this.ctx.fillText(d.label, x + w/2, paddingY + chartH + 10);
      
      // Valor sobre la barra
      if (d.value > 0) {
          this.ctx.textBaseline = 'bottom';
          this.ctx.fillText(d.value, x + w/2, y - 5);
      }
    });

    // Dibujar línea de la media si existe
    if (this.config.mean !== undefined) {
      const meanY = paddingY + chartH - (this.config.mean / maxVal) * chartH;
      this.ctx.beginPath();
      this.ctx.strokeStyle = '#ff6b6b'; // var(--accent-error)
      this.ctx.setLineDash([5, 5]);
      this.ctx.moveTo(paddingX, meanY);
      this.ctx.lineTo(paddingX + chartW, meanY);
      this.ctx.stroke();
      this.ctx.setLineDash([]);
      
      this.ctx.fillStyle = '#ff6b6b';
      this.ctx.textAlign = 'left';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(`Media: ${this.config.mean}`, paddingX + chartW + 5, meanY);
    }
  }
}

class ProbabilitySimulator {
  /**
   * @param {HTMLElement} containerElement 
   * @param {string} type 'dice' o 'urn'
   */
  constructor(containerElement, type = 'dice') {
    this.container = containerElement;
    this.type = type;
    this.results = {};
    this.total = 0;
    this.render();
  }

  render() {
    const isDice = this.type === 'dice';
    this.container.innerHTML = `
      <div class="simulator-container" style="display: flex; flex-direction: column; align-items: center; gap: 1rem; width: 100%; padding: 1.5rem; background: var(--bg-tertiary, #24243a); border-radius: var(--radius-md, 12px);">
        <div id="sim-visual" style="font-size: 4rem; min-height: 5rem; display: flex; align-items: center; justify-content: center; user-select: none;">
          ${isDice ? '🎲' : '🔮'}
        </div>
        <button id="sim-btn" style="padding: 0.75rem 1.5rem; font-weight: 600; font-size: 1rem; cursor: pointer; border-radius: var(--radius-sm, 6px); border: none; background: var(--accent-primary, #6c5ce7); color: white; transition: transform 0.15s ease;">
          ${isDice ? 'Lanzar Dado' : 'Extraer Bola'}
        </button>
        <div id="sim-stats" style="width: 100%; margin-top: 1rem; font-size: 14px; font-family: 'JetBrains Mono', monospace; display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 0.5rem; text-align: center;">
          <div style="grid-column: 1 / -1; color: var(--text-secondary, #9090b0);">Aún no hay resultados</div>
        </div>
      </div>
    `;

    const btn = this.container.querySelector('#sim-btn');
    btn.addEventListener('mousedown', () => btn.style.transform = 'scale(0.95)');
    btn.addEventListener('mouseup', () => btn.style.transform = 'scale(1)');
    btn.addEventListener('mouseleave', () => btn.style.transform = 'scale(1)');
    btn.addEventListener('click', () => this.simulate());
  }

  simulate() {
    let result;
    const visual = this.container.querySelector('#sim-visual');
    
    // Animación simple por CSS inline
    visual.style.transform = 'rotate(360deg) scale(1.2)';
    visual.style.transition = 'transform 0.2s ease-out';
    
    setTimeout(() => {
        visual.style.transform = 'rotate(0deg) scale(1)';
        
        if (this.type === 'dice') {
          result = Math.floor(Math.random() * 6) + 1;
          visual.textContent = ['⚀','⚁','⚂','⚃','⚄','⚅'][result-1];
        } else {
          const colors = ['🔴', '🔵', '🟢', '🟡'];
          result = colors[Math.floor(Math.random() * colors.length)];
          visual.textContent = result;
        }
        
        this.results[result] = (this.results[result] || 0) + 1;
        this.total++;
        this.updateStats();
    }, 200);
  }

  updateStats() {
    const statsDiv = this.container.querySelector('#sim-stats');
    let html = `<div style="grid-column: 1 / -1; font-weight: bold; margin-bottom: 0.5rem; color: var(--text-primary, #e8e8f0);">Total tiradas: ${this.total}</div>`;
    
    // Ordenar claves numéricamente si es dado
    let keys = Object.keys(this.results);
    if (this.type === 'dice') {
      keys.sort((a,b) => parseInt(a) - parseInt(b));
    }

    for (const key of keys) {
      const val = this.results[key];
      const pct = ((val / this.total) * 100).toFixed(1);
      html += `<div style="background: var(--bg-secondary, #1a1a24); padding: 0.5rem; border-radius: 4px; border: 1px solid var(--border-subtle, #2a2a3e);">
                 <div style="color: var(--accent-secondary, #00cec9); font-weight: bold; font-size: 1.2em;">${key}</div>
                 <div style="color: var(--text-primary, #e8e8f0); margin-top: 4px;">${val} (${pct}%)</div>
               </div>`;
    }
    statsDiv.innerHTML = html;
  }
}

// Exportar globalmente
window.BarChart = BarChart;
window.ProbabilitySimulator = ProbabilitySimulator;
