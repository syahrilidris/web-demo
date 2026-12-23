/**
 * Slowly moving dots joined by lines, behind the /v2 hero. Draws one still frame
 * when reduced motion is requested and pauses while off screen.
 */
export function runHeroNetwork(canvas: HTMLCanvasElement, area: HTMLElement): () => void {
  const context = canvas.getContext('2d');
  if (!context) {
    return () => undefined;
  }
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reach = 140;
  let dots: { x: number; y: number; vx: number; vy: number; r: number; color: string }[] = [];
  let width = 0;
  let height = 0;
  let frame = 0;
  let pointer: { x: number; y: number } | null = null;

  const line = (x1: number, y1: number, x2: number, y2: number, alpha: number) => {
    context.strokeStyle = `rgba(187, 38, 72, ${alpha})`;
    context.beginPath();
    context.moveTo(x1, y1);
    context.lineTo(x2, y2);
    context.stroke();
  };

  const draw = () => {
    context.clearRect(0, 0, width, height);
    dots.forEach((dot, i) => {
      for (let j = i + 1; j < dots.length; j++) {
        const gap = Math.hypot(dot.x - dots[j].x, dot.y - dots[j].y);
        if (gap < reach) {
          line(dot.x, dot.y, dots[j].x, dots[j].y, 0.22 * (1 - gap / reach));
        }
      }
      if (pointer) {
        const gap = Math.hypot(dot.x - pointer.x, dot.y - pointer.y);
        if (gap < reach * 1.4) {
          line(dot.x, dot.y, pointer.x, pointer.y, 0.45 * (1 - gap / (reach * 1.4)));
        }
      }
      context.fillStyle = dot.color;
      context.beginPath();
      context.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
      context.fill();
    });
  };

  const tick = () => {
    for (const dot of dots) {
      dot.x += dot.vx;
      dot.y += dot.vy;
      if (dot.x < 0 || dot.x > width) dot.vx *= -1;
      if (dot.y < 0 || dot.y > height) dot.vy *= -1;
    }
    draw();
    frame = requestAnimationFrame(tick);
  };

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(70, Math.round((width * height) / 15000));
    dots = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: 1.6 + Math.random() * 1.8,
      color: i % 3 ? 'rgba(187, 38, 72, 0.55)' : 'rgba(247, 159, 45, 0.85)',
    }));
    draw();
  };

  const move = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
  };
  const leave = () => (pointer = null);

  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const visibility = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting && !still) {
      frame = requestAnimationFrame(tick);
    }
  });
  visibility.observe(canvas);
  area.addEventListener('pointermove', move);
  area.addEventListener('pointerleave', leave);

  return () => {
    cancelAnimationFrame(frame);
    sizes.disconnect();
    visibility.disconnect();
    area.removeEventListener('pointermove', move);
    area.removeEventListener('pointerleave', leave);
  };
}
