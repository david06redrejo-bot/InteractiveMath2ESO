// =============================================
// MÓDULO VISUAL: PLANO CARTESIANO INTERACTIVO
// =============================================

class CartesianPlane {
  /**
   * @param {HTMLCanvasElement} canvasElement 
   * @param {Object} config Opciones (interactive, onPointAdded, scale)
   */
  constructor(canvasElement, config = {}) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d');
    this.scale = config.scale || 40; // píxeles por unidad matemática
    
    this.resize();

    this.originX = this.canvas.width / 2;
    this.originY = this.canvas.height / 2;
    
    this.points = [];
    this.lines = [];
    this.interactive = config.interactive || false;
    this.onPointAdded = config.onPointAdded || null;

    this.isDragging = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.hoverPoint = null; 
    
    this.setupEvents();
    this.draw();
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = rect.width || 400;
    this.canvas.height = rect.height || 400;
  }

  toPixel(x, y) {
    return {
      px: this.originX + x * this.scale,
      py: this.originY - y * this.scale
    };
  }

  toMath(px, py) {
    return {
      x: (px - this.originX) / this.scale,
      y: (this.originY - py) / this.scale
    };
  }

  setupEvents() {
    let lastPinchDist = null;

    this.canvas.addEventListener('mousedown', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (e.button === 0 && (e.shiftKey || !this.interactive)) { 
          // Hacer pan si se presiona shift o si no es modo colocar puntos
          this.isDragging = true;
          this.dragStartX = x;
          this.dragStartY = y;
          this.canvas.style.cursor = 'grabbing';
      } else if (e.button === 0 && this.interactive) {
          // Modo interactivo: colocar punto
          const mathCoords = this.toMath(x, y);
          // Auto-ajustar (snap) a enteros si está muy cerca
          const snapX = Math.round(mathCoords.x);
          const snapY = Math.round(mathCoords.y);
          if (Math.abs(mathCoords.x - snapX) < 0.3 && Math.abs(mathCoords.y - snapY) < 0.3) {
            this.addPoint(snapX, snapY);
          } else {
            this.addPoint(mathCoords.x, mathCoords.y);
          }
      }
    });

    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (this.isDragging) {
        const dx = x - this.dragStartX;
        const dy = y - this.dragStartY;
        this.originX += dx;
        this.originY += dy;
        this.dragStartX = x;
        this.dragStartY = y;
      }

      this.hoverPoint = this.toMath(x, y);
      this.draw();
    });

    this.canvas.addEventListener('mouseup', () => {
      this.isDragging = false;
      this.canvas.style.cursor = 'default';
    });

    this.canvas.addEventListener('mouseleave', () => {
      this.isDragging = false;
      this.hoverPoint = null;
      this.canvas.style.cursor = 'default';
      this.draw();
    });

    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault(); // Prevenir scroll de la página al hacer zoom
      const zoomFactor = 1.1;
      const rect = this.canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const mathBefore = this.toMath(mouseX, mouseY);

      if (e.deltaY < 0) {
        this.scale *= zoomFactor; // Zoom in
      } else {
        this.scale /= zoomFactor; // Zoom out
      }
      this.scale = Math.max(10, Math.min(this.scale, 200));

      const mathAfter = this.toMath(mouseX, mouseY);
      
      // Ajustar origen para hacer zoom hacia el cursor
      this.originX += (mathAfter.x - mathBefore.x) * this.scale;
      this.originY -= (mathAfter.y - mathBefore.y) * this.scale;

      this.draw();
    });
    
    // Soporte táctil básico
    this.canvas.addEventListener('touchstart', (e) => {
        if(e.touches.length === 1) {
            const rect = this.canvas.getBoundingClientRect();
            this.isDragging = true;
            this.dragStartX = e.touches[0].clientX - rect.left;
            this.dragStartY = e.touches[0].clientY - rect.top;
        } else if (e.touches.length === 2) {
            lastPinchDist = Math.hypot(
                e.touches[0].clientX - e.touches[1].clientX,
                e.touches[0].clientY - e.touches[1].clientY
            );
        }
    }, {passive: false});

    this.canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        const rect = this.canvas.getBoundingClientRect();
        if (this.isDragging && e.touches.length === 1) {
            const x = e.touches[0].clientX - rect.left;
            const y = e.touches[0].clientY - rect.top;
            const dx = x - this.dragStartX;
            const dy = y - this.dragStartY;
            this.originX += dx;
            this.originY += dy;
            this.dragStartX = x;
            this.dragStartY = y;
            this.draw();
        } else if (e.touches.length === 2 && lastPinchDist) {
            const dist = Math.hypot(
                e.touches[0].clientX - e.touches[1].clientX,
                e.touches[0].clientY - e.touches[1].clientY
            );
            const zoom = dist / lastPinchDist;
            this.scale *= zoom;
            this.scale = Math.max(10, Math.min(this.scale, 200));
            lastPinchDist = dist;
            this.draw();
        }
    }, {passive: false});

    this.canvas.addEventListener('touchend', () => {
        this.isDragging = false;
        lastPinchDist = null;
    });

    window.addEventListener('resize', () => {
      this.resize();
      this.draw();
    });
  }

  addPoint(x, y, label = '') {
    this.points.push({ x, y, label });
    if (this.onPointAdded) this.onPointAdded({ x, y });
    this.draw();
  }

  clearPoints() {
    this.points = [];
    this.draw();
  }

  addLine(m, n) {
    this.lines.push({ m, n });
    this.draw();
  }

  clearLines() {
    this.lines = [];
    this.draw();
  }

  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.drawGrid();
    this.drawAxes();
    this.drawLines();
    this.drawPoints();
    this.drawHover();
  }

  drawGrid() {
    this.ctx.beginPath();
    this.ctx.strokeStyle = '#2a2a3e'; // var(--border-subtle)
    this.ctx.lineWidth = 1;

    const startX = this.toMath(0, 0).x;
    const endX = this.toMath(this.canvas.width, 0).x;
    const startY = this.toMath(0, this.canvas.height).y;
    const endY = this.toMath(0, 0).y;

    const minX = Math.floor(startX);
    const maxX = Math.ceil(endX);
    const minY = Math.floor(startY);
    const maxY = Math.ceil(endY);

    for (let x = minX; x <= maxX; x++) {
      const px = this.toPixel(x, 0).px;
      this.ctx.moveTo(px, 0);
      this.ctx.lineTo(px, this.canvas.height);
    }

    for (let y = minY; y <= maxY; y++) {
      const py = this.toPixel(0, y).py;
      this.ctx.moveTo(0, py);
      this.ctx.lineTo(this.canvas.width, py);
    }
    this.ctx.stroke();
  }

  drawAxes() {
    this.ctx.beginPath();
    this.ctx.strokeStyle = '#9090b0'; // var(--text-secondary)
    this.ctx.lineWidth = 2;

    // Eje X
    this.ctx.moveTo(0, this.originY);
    this.ctx.lineTo(this.canvas.width, this.originY);

    // Eje Y
    this.ctx.moveTo(this.originX, 0);
    this.ctx.lineTo(this.originX, this.canvas.height);
    this.ctx.stroke();

    this.ctx.fillStyle = '#e8e8f0'; // var(--text-primary)
    this.ctx.font = '12px Inter, sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'top';

    const startX = Math.floor(this.toMath(0, 0).x);
    const endX = Math.ceil(this.toMath(this.canvas.width, 0).x);
    for (let x = startX; x <= endX; x++) {
      if (x === 0) continue;
      const px = this.toPixel(x, 0).px;
      this.ctx.fillRect(px - 1, this.originY - 3, 2, 6);
      if (this.scale > 20 || x % 5 === 0) {
          this.ctx.fillText(x.toString(), px, this.originY + 5);
      }
    }

    this.ctx.textAlign = 'right';
    this.ctx.textBaseline = 'middle';
    const startY = Math.floor(this.toMath(0, this.canvas.height).y);
    const endY = Math.ceil(this.toMath(0, 0).y);
    for (let y = startY; y <= endY; y++) {
      if (y === 0) continue;
      const py = this.toPixel(0, y).py;
      this.ctx.fillRect(this.originX - 3, py - 1, 6, 2);
      if (this.scale > 20 || y % 5 === 0) {
          this.ctx.fillText(y.toString(), this.originX - 5, py);
      }
    }
  }

  drawLines() {
    this.ctx.lineWidth = 2;
    this.ctx.strokeStyle = '#00cec9'; // var(--accent-secondary)
    
    for (const line of this.lines) {
      this.ctx.beginPath();
      const startX = this.toMath(0, 0).x;
      const endX = this.toMath(this.canvas.width, 0).x;
      
      const startY = line.m * startX + line.n;
      const endY = line.m * endX + line.n;

      const p1 = this.toPixel(startX, startY);
      const p2 = this.toPixel(endX, endY);

      this.ctx.moveTo(p1.px, p1.py);
      this.ctx.lineTo(p2.px, p2.py);
      this.ctx.stroke();
    }
  }

  drawPoints() {
    for (const pt of this.points) {
      const p = this.toPixel(pt.x, pt.y);
      this.ctx.beginPath();
      this.ctx.arc(p.px, p.py, 5, 0, Math.PI * 2);
      this.ctx.fillStyle = '#6c5ce7'; // var(--accent-primary)
      this.ctx.fill();
      this.ctx.strokeStyle = '#e8e8f0';
      this.ctx.lineWidth = 2;
      this.ctx.stroke();

      if (pt.label) {
        this.ctx.fillStyle = '#e8e8f0';
        this.ctx.font = '14px Inter, sans-serif';
        this.ctx.textAlign = 'left';
        this.ctx.textBaseline = 'bottom';
        this.ctx.fillText(pt.label, p.px + 8, p.py - 8);
      }
    }
  }

  drawHover() {
    if (this.hoverPoint && this.interactive) {
      const snapX = Math.round(this.hoverPoint.x);
      const snapY = Math.round(this.hoverPoint.y);
      let displayX = this.hoverPoint.x;
      let displayY = this.hoverPoint.y;
      
      if (Math.abs(this.hoverPoint.x - snapX) < 0.3 && Math.abs(this.hoverPoint.y - snapY) < 0.3) {
        displayX = snapX;
        displayY = snapY;
      }

      this.ctx.fillStyle = '#fdcb6e'; // var(--accent-warning)
      this.ctx.font = '12px Inter, sans-serif';
      this.ctx.textAlign = 'left';
      this.ctx.textBaseline = 'bottom';
      const px = this.toPixel(this.hoverPoint.x, this.hoverPoint.y).px;
      const py = this.toPixel(this.hoverPoint.x, this.hoverPoint.y).py;
      this.ctx.fillText(`(${displayX.toFixed(1)}, ${displayY.toFixed(1)})`, px + 10, py - 10);
    }
  }
}

window.CartesianPlane = CartesianPlane;
