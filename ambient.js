(() => {
  const canvas = document.getElementById('ambient-canvas');
  const ambient = document.querySelector('.ambient');
  const context = canvas && canvas.getContext('2d');
  if (!context || !ambient) return;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const pointer = { x: 0, y: 0, active: false };
  let width = 0, height = 0, particles = [], frame = 0;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    const count = Math.min(75, Math.max(24, Math.round(width * height / 18000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .28,
      radius: Math.random() * 1.4 + .7
    }));
    if (!motion.matches) draw();
  }

  function draw() {
    context.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (finePointer.matches) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
      }
      let x = p.x, y = p.y;
      if (pointer.active) {
        const dx = x - pointer.x, dy = y - pointer.y;
        const distance = Math.hypot(dx, dy) || 1;
        const force = Math.max(0, 1 - distance / 190) * 28;
        x += dx / distance * force; y += dy / distance * force;
      }
      p.drawX = x; p.drawY = y;
      context.fillStyle = 'rgba(200, 241, 105, .52)';
      context.beginPath(); context.arc(x, y, p.radius, 0, Math.PI * 2); context.fill();
      for (let j = 0; j < i; j++) {
        const other = particles[j];
        const distance = Math.hypot(x - other.drawX, y - other.drawY);
        if (distance < 135) {
          context.strokeStyle = `rgba(200, 241, 105, ${(1 - distance / 135) * .13})`;
          context.lineWidth = 1;
          context.beginPath(); context.moveTo(x, y); context.lineTo(other.drawX, other.drawY); context.stroke();
        }
      }
      if (pointer.active) {
        const distance = Math.hypot(x - pointer.x, y - pointer.y);
        if (distance < 190) {
          context.strokeStyle = `rgba(200, 241, 105, ${(1 - distance / 190) * .3})`;
          context.beginPath(); context.moveTo(x, y); context.lineTo(pointer.x, pointer.y); context.stroke();
        }
      }
    }
  }

  function tick() {
    draw();
    frame = requestAnimationFrame(tick);
  }
  function updateAnimation() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (!motion.matches && finePointer.matches && !document.hidden) tick();
    else if (!motion.matches) draw();
    else context.clearRect(0, 0, width, height);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', event => {
    if (motion.matches || !finePointer.matches) return;
    pointer.x = event.clientX; pointer.y = event.clientY; pointer.active = true;
    ambient.style.setProperty('--pointer-x', `${pointer.x}px`);
    ambient.style.setProperty('--pointer-y', `${pointer.y}px`);
    ambient.style.setProperty('--pointer-opacity', '1');
    const orb = document.querySelector('.hero-orb');
    if (orb) {
      orb.style.setProperty('--orb-x', `${(event.clientX / width - .5) * 24}px`);
      orb.style.setProperty('--orb-y', `${(event.clientY / height - .5) * 24}px`);
    }
    const card = event.target.closest('.project');
    if (card) {
      const bounds = card.getBoundingClientRect();
      card.style.setProperty('--card-x', `${event.clientX - bounds.left}px`);
      card.style.setProperty('--card-y', `${event.clientY - bounds.top}px`);
    }
  });
  document.addEventListener('pointerout', event => {
    if (!event.relatedTarget) { pointer.active = false; ambient.style.setProperty('--pointer-opacity', '0'); }
  });
  document.addEventListener('visibilitychange', updateAnimation);
  motion.addEventListener('change', updateAnimation);
  finePointer.addEventListener('change', updateAnimation);
  resize();
  updateAnimation();
})();
