// =============================================
// MÓDULO VISUAL: FIGURAS GEOMÉTRICAS (SVG)
// =============================================

const GeometryVisuals = (() => {
  const NS = "http://www.w3.org/2000/svg";

  function createSvgBase(width, height, viewBox) {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', width);
    svg.setAttribute('height', height);
    svg.setAttribute('viewBox', viewBox);
    svg.style.overflow = 'visible';
    svg.style.maxWidth = '100%';
    svg.style.height = 'auto';
    return svg;
  }

  function drawTrianguloRectangulo(container, cateto1, cateto2, hipotenusa) {
    container.innerHTML = '';
    
    // Normalizar tamaños para un bounding box de ~150px
    const val1 = cateto1 === '?' ? 10 : parseFloat(cateto1);
    const val2 = cateto2 === '?' ? 10 : parseFloat(cateto2);
    const val3 = hipotenusa === '?' ? 10 : parseFloat(hipotenusa);
    
    const maxVal = Math.max(val1 || 10, val2 || 10, val3 || 10);
    const scale = 150 / (maxVal || 10);
    
    const w = (val1 || 10) * scale;
    const h = (val2 || 10) * scale;

    const svg = createSvgBase('100%', '250px', `-40 -40 ${w + 80} ${h + 80}`);

    // Triángulo
    const polygon = document.createElementNS(NS, 'polygon');
    polygon.setAttribute('points', `0,${h} ${w},${h} 0,0`);
    polygon.setAttribute('fill', 'rgba(108, 92, 231, 0.2)');
    polygon.setAttribute('stroke', '#6c5ce7'); // var(--accent-primary)
    polygon.setAttribute('stroke-width', '2');
    svg.appendChild(polygon);

    // Cuadrado del ángulo recto
    const rightAngle = document.createElementNS(NS, 'rect');
    rightAngle.setAttribute('x', '0');
    rightAngle.setAttribute('y', `${h - 15}`);
    rightAngle.setAttribute('width', '15');
    rightAngle.setAttribute('height', '15');
    rightAngle.setAttribute('fill', 'transparent');
    rightAngle.setAttribute('stroke', '#6c5ce7');
    rightAngle.setAttribute('stroke-width', '1.5');
    svg.appendChild(rightAngle);

    // Etiquetas (cotas)
    const addLabel = (text, x, y, align = 'middle', baseline = 'middle') => {
      const txt = document.createElementNS(NS, 'text');
      txt.setAttribute('x', x);
      txt.setAttribute('y', y);
      txt.setAttribute('text-anchor', align);
      txt.setAttribute('dominant-baseline', baseline);
      txt.setAttribute('fill', '#e8e8f0'); // var(--text-primary)
      txt.setAttribute('font-family', 'Inter, sans-serif');
      txt.setAttribute('font-size', '16px');
      txt.setAttribute('font-weight', '500');
      txt.textContent = text;
      svg.appendChild(txt);
    };

    addLabel(cateto1, w / 2, h + 20, 'middle', 'hanging');
    addLabel(cateto2, -20, h / 2, 'end', 'middle');
    addLabel(hipotenusa, w / 2 + 15, h / 2 - 15, 'start', 'bottom');

    container.appendChild(svg);
  }

  function drawLShape(container, w, h, cutW, cutH) {
    container.innerHTML = '';
    const maxVal = Math.max(w, h);
    const scale = 150 / maxVal;

    const sw = w * scale;
    const sh = h * scale;
    const scW = cutW * scale;
    const scH = cutH * scale;

    const svg = createSvgBase('100%', '250px', `-40 -40 ${sw + 80} ${sh + 80}`);

    const path = document.createElementNS(NS, 'path');
    // L-shape (esquina inferior izquierda en 0, sh)
    const points = `M 0,0 L ${sw - scW},0 L ${sw - scW},${sh - scH} L ${sw},${sh - scH} L ${sw},${sh} L 0,${sh} Z`;
    path.setAttribute('d', points);
    path.setAttribute('fill', 'rgba(0, 206, 201, 0.2)'); // --accent-secondary
    path.setAttribute('stroke', '#00cec9');
    path.setAttribute('stroke-width', '2');
    svg.appendChild(path);
    
    // Etiquetas básicas (ancho y alto total)
    const addLabel = (text, x, y, align = 'middle', baseline = 'middle') => {
      const txt = document.createElementNS(NS, 'text');
      txt.setAttribute('x', x);
      txt.setAttribute('y', y);
      txt.setAttribute('text-anchor', align);
      txt.setAttribute('dominant-baseline', baseline);
      txt.setAttribute('fill', '#e8e8f0');
      txt.setAttribute('font-family', 'Inter, sans-serif');
      txt.setAttribute('font-size', '16px');
      txt.textContent = text;
      svg.appendChild(txt);
    };

    addLabel(w, sw / 2, sh + 20, 'middle', 'hanging');
    addLabel(h, -20, sh / 2, 'end', 'middle');
    addLabel(w - cutW, (sw - scW) / 2, -10, 'middle', 'bottom');
    addLabel(cutH, sw + 10, sh - scH / 2, 'start', 'middle');

    container.appendChild(svg);
  }

  function drawPrisma(container, l, w, h) {
    container.innerHTML = '';
    const svg = createSvgBase('100%', '250px', `-50 -50 250 250`);

    // Pseudo-3D Isometric Prism
    const maxVal = Math.max(l, w, h);
    const scale = 120 / maxVal;
    const sl = l * scale;
    const sw = w * scale;
    const sh = h * scale;

    const offset_x = sw * 0.5;
    const offset_y = sw * 0.3;

    // Cara Derecha
    const right = document.createElementNS(NS, 'polygon');
    right.setAttribute('points', `${sl},0 ${sl + offset_x},${-offset_y} ${sl + offset_x},${sh - offset_y} ${sl},${sh}`);
    right.setAttribute('fill', 'rgba(108, 92, 231, 0.2)');
    right.setAttribute('stroke', '#6c5ce7');
    svg.appendChild(right);

    // Cara Superior
    const top = document.createElementNS(NS, 'polygon');
    top.setAttribute('points', `0,0 ${offset_x},${-offset_y} ${sl + offset_x},${-offset_y} ${sl},0`);
    top.setAttribute('fill', 'rgba(108, 92, 231, 0.6)');
    top.setAttribute('stroke', '#6c5ce7');
    svg.appendChild(top);
    
    // Cara Frontal
    const front = document.createElementNS(NS, 'polygon');
    front.setAttribute('points', `0,0 ${sl},0 ${sl},${sh} 0,${sh}`);
    front.setAttribute('fill', 'rgba(108, 92, 231, 0.4)');
    front.setAttribute('stroke', '#6c5ce7');
    svg.appendChild(front);

    const addLabel = (text, x, y, align = 'middle', baseline = 'middle') => {
      const txt = document.createElementNS(NS, 'text');
      txt.setAttribute('x', x);
      txt.setAttribute('y', y);
      txt.setAttribute('text-anchor', align);
      txt.setAttribute('dominant-baseline', baseline);
      txt.setAttribute('fill', '#e8e8f0');
      txt.setAttribute('font-family', 'Inter, sans-serif');
      txt.setAttribute('font-size', '14px');
      txt.textContent = text;
      svg.appendChild(txt);
    };

    addLabel(`L=${l}`, sl / 2, sh + 15, 'middle', 'hanging');
    addLabel(`H=${h}`, -15, sh / 2, 'end', 'middle');
    addLabel(`W=${w}`, sl + offset_x / 2 + 10, sh - offset_y / 2, 'start', 'middle');

    container.appendChild(svg);
  }

  function drawCilindro(container, r, h) {
    container.innerHTML = '';
    const svg = createSvgBase('100%', '250px', `-50 -50 200 250`);

    const scale = 120 / Math.max(r*2, h);
    const sr = r * scale;
    const sh = h * scale;

    // Cuerpo
    const body = document.createElementNS(NS, 'path');
    body.setAttribute('d', `M 0,0 L 0,${sh} A ${sr} ${sr*0.3} 0 0 0 ${sr*2},${sh} L ${sr*2},0 Z`);
    body.setAttribute('fill', 'rgba(0, 206, 201, 0.3)');
    body.setAttribute('stroke', '#00cec9');
    body.setAttribute('stroke-width', '2');
    svg.appendChild(body);

    // Tapa Superior
    const top = document.createElementNS(NS, 'ellipse');
    top.setAttribute('cx', sr);
    top.setAttribute('cy', 0);
    top.setAttribute('rx', sr);
    top.setAttribute('ry', sr * 0.3);
    top.setAttribute('fill', 'rgba(0, 206, 201, 0.6)');
    top.setAttribute('stroke', '#00cec9');
    top.setAttribute('stroke-width', '2');
    svg.appendChild(top);
    
    // Cotas
    const addLabel = (text, x, y, align = 'middle') => {
      const txt = document.createElementNS(NS, 'text');
      txt.setAttribute('x', x);
      txt.setAttribute('y', y);
      txt.setAttribute('text-anchor', align);
      txt.setAttribute('dominant-baseline', 'middle');
      txt.setAttribute('fill', '#e8e8f0');
      txt.setAttribute('font-family', 'Inter, sans-serif');
      txt.setAttribute('font-size', '14px');
      txt.textContent = text;
      svg.appendChild(txt);
    };

    // Línea de radio
    const lineR = document.createElementNS(NS, 'line');
    lineR.setAttribute('x1', sr);
    lineR.setAttribute('y1', 0);
    lineR.setAttribute('x2', sr*2);
    lineR.setAttribute('y2', 0);
    lineR.setAttribute('stroke', '#e8e8f0');
    lineR.setAttribute('stroke-width', '1.5');
    svg.appendChild(lineR);

    addLabel(`r=${r}`, sr*1.5, -15, 'middle');
    addLabel(`h=${h}`, -15, sh/2, 'end');

    container.appendChild(svg);
  }

  return {
    drawTrianguloRectangulo,
    drawLShape,
    drawPrisma,
    drawCilindro
  };
})();

window.GeometryVisuals = GeometryVisuals;
