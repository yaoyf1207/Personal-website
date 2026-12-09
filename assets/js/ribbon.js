/* Project ribbon — a helix of tickets drawn with WebGL.
   Swipe or drag sideways to turn it; tap a ticket to open that project's
   modal (the same openModal() the old cards used). No buttons. */
(function () {
  const canvas = document.querySelector('.ribbon-canvas');
  if (!canvas) return;
  const stage = canvas.closest('.ribbon-stage');

  /* One entry per project, in the old grid's order. The artwork is each
     project's existing card visual: its gradient, its icon, and (for the two
     that had one) its flow diagram. Dates come from the modal subtitles; the
     three projects whose modals carry no date are left blank rather than
     guessed. */
  const projects = [
    {modal:'modal-llm',        title:'LLM-Based Macro Sentiment Analysis',      category:'ByteDance · NLP',
     date:'Jun – Aug 2025',      grad:['#FF8C6B','#FFB347'], icon:'🤖',   flow:['Articles','LLM','Insights']},
    {modal:'modal-bayerai',    title:'AI Agent for IIR Protocol Development', category:'Bayer · Data Science',
     date:'May – Aug 2026',      grad:['#66B512','#00617F'], icon:'🤖🩺', flow:['Unstructured','AI + Human','Review-ready']},
    {modal:'modal-nhanes',     title:'Hidden Kidney Disease in U.S. Adults',   category:'Harvard · Biostatistics',
     date:'Jun – Sep 2026',      grad:['#A51C30','#E57373'], icon:'🩸'},
    {modal:'modal-airquality', title:'Air Quality & Housing Prices',            category:'Econometrics',
     date:'',                    grad:['#A8D8EA','#AA96DA'], icon:'🌎'},
    {modal:'modal-gre',        title:'GRE Prep Web App',                        category:'Web App',
     date:'',                    grad:['#C3F0CA','#70C1B3'], icon:'📚'},
    {modal:'modal-precip',     title:'Seasonal Precipitation Modeling',         category:'NC State · Time-Series',
     date:'Jan – Feb 2026',      grad:['#C62828','#E57373'], icon:'🌦️'},
    {modal:'modal-csi',        title:'CSI Cloud Computing Index Fund',          category:'Undergraduate Research',
     date:'Sep 2024 – Jun 2025', grad:['#F0A500','#FF8C6B'], icon:'📊'}
  ];

  const NAVY = '#2A358C', PINK = '#A8305F', PAPER = '#f4e7d4', AMBER = '#F5C83A';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const number = id => String(id + 1).padStart(2, '0');
  const projectId = slot => ((slot % projects.length) + projects.length) % projects.length;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const step = 0.82;
  let target = 0.16, position = target, hovered = null;
  let pointer = null, drag = null, frame = 0, lastTime = 0, renderer = null;

  /* ---------- painting the tickets into one texture atlas ---------- */
  // 1.5 : 1 — closer to a real ticket than the old 2 : 1 strip
  const ticketWidth = 768, ticketHeight = 512, ticketGap = 4;
  const TEAR = 590;   // x of the perforation between body and stub
  const atlas = document.createElement('canvas');
  atlas.width = (ticketWidth + ticketGap * 2) * 2;
  atlas.height = (ticketHeight + ticketGap * 2) * Math.ceil(projects.length / 2);
  const actx = atlas.getContext('2d');

  function wrap(ctx, text, maxW) {
    const out = []; let line = '';
    for (const w of text.split(' ')) {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
    }
    if (line) out.push(line);
    return out;
  }

  // the old card visual: gradient, big icon, optional flow diagram plate
  function drawArtwork(ctx, p, x, y, w, h) {
    ctx.save();
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, p.grad[0]); g.addColorStop(1, p.grad[1]);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const iconY = p.flow ? y + h * 0.40 : y + h / 2;
    ctx.font = `${p.icon.length > 2 ? 92 : 120}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    ctx.fillText(p.icon, x + w / 2, iconY);
    if (p.flow) {
      ctx.font = '700 15px "Inter", sans-serif';
      const label = p.flow.join('  →  ');
      const pw = Math.min(w - 28, ctx.measureText(label).width + 30);
      const px = x + (w - pw) / 2, py = y + h - 74;
      ctx.fillStyle = NAVY;
      ctx.beginPath(); ctx.roundRect(px, py, pw, 40, 20); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(label, x + w / 2, py + 21, pw - 20);
    }
    ctx.restore();
  }

  /* Playfair's bold "&" is a decorative swash. Draw every "&" in a title
     with the plain sans instead, so it reads as an ordinary ampersand. */
  function drawTitleLine(ctx, line, x, y, size) {
    const parts = line.split('&');
    let cx = x;
    parts.forEach((part, i) => {
      ctx.font = `700 ${size}px "Playfair Display"`;
      ctx.fillText(part, cx, y);
      cx += ctx.measureText(part).width;
      if (i < parts.length - 1) {
        ctx.font = `600 ${Math.round(size * 0.86)}px "Inter", sans-serif`;
        ctx.fillText('&', cx, y);
        cx += ctx.measureText('&').width;
      }
    });
  }

  function paintAtlas() {
    const H = ticketHeight;
    projects.forEach((p, id) => {
      const ctx = actx;
      ctx.save();
      ctx.translate(id % 2 * (ticketWidth + ticketGap * 2) + ticketGap,
                    Math.floor(id / 2) * (H + ticketGap * 2) + ticketGap);
      // paper, then the holes: the notch at the tear line and the stamp edge
      ctx.fillStyle = PAPER;
      ctx.beginPath(); ctx.roundRect(0, 0, ticketWidth, H, 14); ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      for (const y of [0, H]) { ctx.beginPath(); ctx.arc(TEAR, y, 13, 0, Math.PI * 2); ctx.fill(); }
      for (const x of [0, ticketWidth]) for (let y = 22; y < H; y += 20) {
        ctx.beginPath(); ctx.arc(x, y, 3.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = NAVY; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(14, 14, 740, H - 28, 7); ctx.stroke();
      ctx.setLineDash([5, 7]);
      ctx.beginPath(); ctx.moveTo(TEAR, 18); ctx.lineTo(TEAR, H - 18); ctx.stroke();
      ctx.setLineDash([]);

      drawArtwork(ctx, p, 34, 40, 306, H - 80);

      // which project it belongs to
      const cx = 364, cw = TEAR - cx - 18;
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = PINK; ctx.font = '700 15px "Space Mono"';
      ctx.fillText(p.category.toUpperCase(), cx, 84, cw);

      // title, wrapped to the column, shrinking until it fits in five lines
      ctx.fillStyle = NAVY;
      let size = 38, lines;
      do { ctx.font = `700 ${size}px "Playfair Display"`; lines = wrap(ctx, p.title, cw); size -= 2; }
      while (lines.length > 5 && size > 24);
      size += 2;
      const lh = Math.round(size * 1.16);
      lines.forEach((l, k) => drawTitleLine(ctx, l, cx, 140 + k * lh, size));

      // OPEN
      ctx.fillStyle = AMBER;
      ctx.beginPath(); ctx.roundRect(cx, H - 96, 128, 42, 6); ctx.fill();
      ctx.strokeStyle = NAVY; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = NAVY; ctx.font = '700 16px "Space Mono"'; ctx.fillText('OPEN ↗', cx + 25, H - 68);

      // the stub: number, barcode, dates
      const sx = TEAR + 22;
      ctx.font = '700 14px "Space Mono"'; ctx.fillText('NO.', sx + 4, 74);
      ctx.font = '700 70px "Space Mono"'; ctx.fillText(number(id), sx - 2, 158);
      let bar = sx + 2;
      for (let i = 0; i < 40 && bar < 738; i++) {
        const w = 1 + (i * 3 + id * 5 + i * i) % 4;
        ctx.fillRect(bar, 200, w, 84);
        bar += w + 2.4;
      }
      if (p.date) {
        ctx.font = '700 14px "Space Mono"';
        const up = p.date.toUpperCase(), parts = up.split(' – ');
        const dl = parts.length > 1 && ctx.measureText(up).width > 734 - sx ? [parts[0] + ' –', parts[1]] : [up];
        dl.forEach((l, k) => ctx.fillText(l, sx, 330 + k * 21, 734 - sx));
      }
      ctx.font = '14px "Space Mono"'; ctx.fillText('ADMIT ONE', sx, H - 62);
      ctx.restore();
    });
  }

  /* ---------- WebGL ---------- */
  function createRenderer() {
    const gl = canvas.getContext('webgl', {alpha:true, antialias:true});
    if (!gl) return null;
    const program = gl.createProgram();
    const sources = [
      [gl.VERTEX_SHADER, `attribute vec4 point; attribute vec2 uv; attribute vec2 area; attribute float lift;
        varying mediump vec2 vUv; varying mediump vec2 vArea; varying mediump float vLight;
        void main(){ gl_Position = point; vUv = uv; vArea = area; vLight = lift; }`],
      [gl.FRAGMENT_SHADER, `precision mediump float;
        uniform sampler2D artwork; uniform vec2 atlasSpan;
        varying mediump vec2 vUv; varying mediump vec2 vArea; varying mediump float vLight;
        void main(){
          float u = gl_FrontFacing ? vUv.x : 1.0-vUv.x;
          vec4 paper = texture2D(artwork, vArea + vec2(u,vUv.y)*atlasSpan);
          if(paper.a < 0.3) discard;
          gl_FragColor = vec4(paper.rgb * vLight, 1.0);
        }`]
    ];
    for (const [kind, src] of sources) {
      const sh = gl.createShader(kind);
      gl.shaderSource(sh, src); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
      gl.attachShader(program, sh); gl.deleteShader(sh);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    for (const [name, size, offset] of [['point',4,0],['uv',2,4],['area',2,6],['lift',1,8]]) {
      const loc = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 36, offset * 4);
    }
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform2f(gl.getUniformLocation(program, 'atlasSpan'), ticketWidth / atlas.width, ticketHeight / atlas.height);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    return {
      draw(vertices) {
        const dpr = Math.min(devicePixelRatio || 1, 2);
        const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        gl.viewport(0, 0, w, h);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.DYNAMIC_DRAW);
        gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 9);
      }
    };
  }

  /* ---------- the helix ---------- */
  const lifts = new Map();
  let hitAreas = [];

  function buildRibbon(delta) {
    const width = Math.max(canvas.clientWidth, 1), height = Math.max(canvas.clientHeight, 1);
    const mobile = width < 620;
    // The canvas runs the full width of the window, but the helix is sized
    // from the content column, so a wide screen gets more air, not bigger
    // tickets. A phone gets a wider helix so the front ticket fills the screen.
    const column = Math.min(width, 1240);
    const radius = column * (mobile ? .80 : .40);
    // height follows the ticket's own 1.5:1 shape: arc length along the helix
    // divided by the aspect
    const paperHeight = radius * step / (ticketWidth / ticketHeight);
    // the climb per turn is tied to the ticket, not to the canvas, so the
    // ribbon keeps coiling past the top and bottom edges instead of being
    // squeezed to fit; the CSS mask fades it out there
    const pitch = paperHeight * (mobile ? .40 : .33);
    const reach = Math.min(26, Math.ceil(height * .62 / (step * pitch * .78)) + 1);
    const vertices = [];
    hitAreas = [];
    let lifting = false;
    const middle = Math.round(position);
    for (const slot of lifts.keys()) if (Math.abs(slot - middle) > reach) lifts.delete(slot);

    for (let slot = middle - reach; slot <= middle + reach; slot++) {
      const id = projectId(slot);
      const angle = (slot - position) * step;
      const wanted = hovered === slot ? 1 : 0;
      const prev = lifts.get(slot) || 0;
      let lift = reducedMotion.matches ? 0 : prev + (wanted - prev) * (1 - Math.exp(-delta / 72));
      if (Math.abs(wanted - lift) < .004) lift = wanted;
      lifting ||= lift !== wanted && !reducedMotion.matches;
      lifts.set(slot, lift);
      const atlasX = (id % 2 * (ticketWidth + ticketGap * 2) + ticketGap) / atlas.width;
      const atlasY = (Math.floor(id / 2) * (ticketHeight + ticketGap * 2) + ticketGap) / atlas.height;
      const segments = 18;
      let previousEdge;
      for (let column = 0; column <= segments; column++) {
        const u = column / segments;
        const turn = angle + (u - .5) * (step - .010);
        const near = Math.cos(turn);
        const w = 1 - .30 * near - .027 * lift;
        const rawX = Math.sin(turn) * radius;
        const rawY = turn * pitch + .025 * height * near - .013 * height * lift;
        const depth = -.70 * near - lift * .09;
        const shade = .78 + .22 * (.5 + .5 * near) + .06 * lift;
        const edge = [0, 1].map(v => {
          const y = rawY + (v - .5) * paperHeight;
          return {screenX: width / 2 + rawX / w, screenY: height * .50 + y / w, depth,
            vertex: [2 * rawX / width, -2 * y / height, depth * w, w, u, v, atlasX, atlasY, shade]};
        });
        if (previousEdge) {
          const [a, b] = previousEdge, [c, d] = edge;
          vertices.push(...a.vertex, ...b.vertex, ...c.vertex, ...c.vertex, ...b.vertex, ...d.vertex);
          hitAreas.push({slot, points: [a, b, d, c], depth: (a.depth + d.depth) / 2});
        }
        previousEdge = edge;
      }
    }
    renderer.draw(vertices);
    return lifting;
  }

  function hitTicket(x, y) {
    let front = null;
    for (const {slot, points, depth} of hitAreas) {
      if (front && depth >= front.depth) continue;
      const side = (a, b) => (b.screenX - a.screenX) * (y - a.screenY) - (b.screenY - a.screenY) * (x - a.screenX);
      const signs = points.map((pt, i) => side(pt, points[(i + 1) % 4]));
      if (signs.every(s => s >= 0) || signs.every(s => s <= 0)) front = {slot, depth};
    }
    return front?.slot ?? null;
  }

  function animate(time) {
    frame = 0;
    const delta = lastTime ? clamp(time - lastTime, 1, 40) : 16;
    lastTime = time;
    if (!renderer) return;
    position += (target - position) * (reducedMotion.matches || drag?.moved ? 1 : 1 - Math.exp(-delta / 100));
    const moving = Math.abs(target - position) > .001;
    if (!moving) position = target;
    const lifting = buildRibbon(delta);
    if (pointer && !drag) {
      const hit = hitTicket(pointer.x, pointer.y);
      if (hit !== hovered) { hovered = hit; canvas.dataset.hover = String(hit !== null); schedule(); }
    }
    if (moving || lifting) schedule();
    if (!frame) lastTime = 0;
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(animate); }
  const open = id => window.openModal && window.openModal(projects[id].modal);

  /* ---------- input: drag, sideways swipe, keyboard. No buttons. ---------- */
  function local(e) {
    const r = canvas.getBoundingClientRect();
    return {x: e.clientX - r.left, y: e.clientY - r.top};
  }

  // Only a sideways swipe turns the ribbon. A vertical wheel is left to the
  // page, so nobody gets stuck scrolling over the strip.
  canvas.addEventListener('wheel', e => {
    if (e.ctrlKey || !renderer) return;
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    const scale = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? canvas.clientWidth : 1;
    target += clamp(e.deltaX * scale / Math.max(150, canvas.clientWidth * .24), -2.5, 2.5);
    schedule();
  }, {passive: false});

  canvas.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    const pt = local(e);
    drag = {id: e.pointerId, x: e.clientX, target: position, slot: hitTicket(pt.x, pt.y), moved: false};
  });
  canvas.addEventListener('pointermove', e => {
    if (!e.isPrimary) return;
    if (e.pointerType === 'mouse') pointer = local(e);
    if (drag?.id === e.pointerId) {
      const distance = e.clientX - drag.x;
      if (!drag.moved && Math.abs(distance) > 6) {
        drag.moved = true; hovered = null;
        canvas.dataset.drag = 'true';
        canvas.setPointerCapture(e.pointerId);
      }
      if (drag.moved) target = drag.target - distance / Math.max(95, canvas.clientWidth * .32);
    }
    schedule();
  });
  canvas.addEventListener('pointerleave', () => {
    pointer = null; hovered = null; canvas.dataset.hover = 'false';
    if (!drag?.moved) drag = null;
    schedule();
  });
  function finish(e) {
    if (drag?.id !== e.pointerId) return;
    const prev = drag;
    drag = null;
    canvas.dataset.drag = 'false';
    if (prev.moved && e.type === 'pointerup') target = Math.round(target);
    if (!prev.moved && prev.slot !== null && e.type === 'pointerup') open(projectId(prev.slot));
    schedule();
  }
  canvas.addEventListener('pointerup', finish);
  canvas.addEventListener('pointercancel', finish);

  canvas.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault(); target = Math.round(target) + (e.key === 'ArrowLeft' ? -1 : 1); schedule();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault(); open(projectId(Math.round(position)));
    }
  });

  function fallback() { renderer = null; stage.classList.add('flat'); }

  /* The ticket text is baked into the texture once, so wait for the site's
     web fonts first — otherwise the fallback serif would be painted in. */
  Promise.all([
    document.fonts.load('700 36px "Playfair Display"'),
    document.fonts.load('15px "Space Mono"'),
    document.fonts.load('700 15px "Inter"')
  ]).catch(() => {}).then(() => {
    paintAtlas();
    renderer = createRenderer();
    if (!renderer) return fallback();
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); fallback(); });
    new ResizeObserver(schedule).observe(stage);
    schedule();
  });

  window.__ribbon = { get position() { return position; }, get target() { return target; } };
})();
