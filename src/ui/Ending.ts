export class Ending {
  private readonly panel = document.querySelector<HTMLElement>('#ending')!;
  private readonly ride = document.querySelector<HTMLElement>('#lift-ride')!;
  private readonly surface = document.querySelector<HTMLElement>('#surface-message')!;
  private readonly fallback = document.querySelector<HTMLCanvasElement>('#surface-fallback')!;
  private readonly back = document.querySelector<HTMLButtonElement>('#return-underground')!;
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  get duration() { return this.reducedMotion.matches ? 650 : 4800; }

  onReturn(action: () => void, signal: AbortSignal) {
    this.back.addEventListener('click', action, { signal });
  }

  begin() {
    this.panel.hidden = false;
    this.ride.hidden = false;
    this.surface.hidden = true;
    this.panel.classList.add('ascending');
    this.panel.style.setProperty('--ascent-duration', `${this.duration}ms`);
  }

  arrive(useFallback: boolean) {
    this.panel.classList.remove('ascending');
    this.ride.hidden = true;
    this.surface.hidden = false;
    if (useFallback) {
      this.paintFallback();
      this.fallback.hidden = false;
    }
    this.back.focus({ preventScroll: true });
  }

  close() {
    this.panel.hidden = true;
    this.fallback.hidden = true;
  }

  private paintFallback() {
    const canvas = this.fallback;
    const context = canvas.getContext('2d')!;
    const { width, height } = canvas;
    const sky = context.createLinearGradient(0, 0, 0, height * 0.8);
    sky.addColorStop(0, '#649fc1');
    sky.addColorStop(1, '#e3ead5');
    context.fillStyle = sky;
    context.fillRect(0, 0, width, height);
    context.fillStyle = '#fff1be';
    context.beginPath();
    context.arc(width * 0.26, height * 0.24, 31, 0, Math.PI * 2);
    context.fill();
    function landscape(tint: string, line: readonly number[]) {
      context.fillStyle = tint;
      context.beginPath();
      context.moveTo(0, height);
      for (const [i, y] of line.entries()) context.lineTo(i / (line.length - 1) * width, y * height);
      context.lineTo(width, height);
      context.fill();
    }
    landscape('#718e9d', [0.59, 0.39, 0.53, 0.31, 0.49, 0.35, 0.47, 0.58]);
    landscape('#9ab7ad', [0.63, 0.56, 0.68, 0.53, 0.58, 0.5, 0.59, 0.65]);
    landscape('#68875a', [0.76, 0.70, 0.77, 0.68, 0.72, 0.65, 0.74, 0.73]);
    landscape('#3d6449', [0.82, 0.81, 0.86, 0.79, 0.83, 0.79, 0.86, 0.77]);
    for (const [x, y, size] of [[0.10, 0.77, 0.91], [0.17, 0.78, 0.68], [0.80, 0.79, 1], [0.89, 0.81, 1.18]]) {
      context.fillStyle = '#4f4430';
      context.fillRect(x * width - 3, y * height - size * 91, 6, size * 91);
      context.fillStyle = '#3e684b';
      context.beginPath();
      context.ellipse(x * width, y * height - size * 100, size * 28, size * 44, -0.22, 0, Math.PI * 2);
      context.fill();
    }
  }
}
