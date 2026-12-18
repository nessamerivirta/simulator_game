type Vertex = readonly [number, number];

const WIDTH = 1800;
const HEIGHT = 156;
const TURN = Math.PI * 2;

function shape(context: CanvasRenderingContext2D, color: string, points: readonly Vertex[]) {
  context.fillStyle = color;
  context.beginPath();
  points.forEach(([x, y], i) => i ? context.lineTo(x, y) : context.moveTo(x, y));
  context.closePath();
  context.fill();
}

function bloom(context: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, `rgba(${color},0.58)`);
  gradient.addColorStop(0.45, `rgba(${color},0.19)`);
  gradient.addColorStop(1, `rgba(${color},0)`);
  context.fillStyle = gradient;
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function gem(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number,
  lean: number, violet: boolean) {
  const [light, middle, shadow, core] = violet
    ? ['#d3a9ff', '#986fe2', '#543b9f', '#f4dbff']
    : ['#a0ffeb', '#50c7d8', '#2775af', '#e4fff7'];
  const tip: Vertex = [x + lean, y - height];
  const shoulder: Vertex = [x + lean - width * 0.53, y - height * 0.7];
  const right: Vertex = [x + lean + width * 0.49, y - height * 0.77];
  const ridge: Vertex = [x + lean + width * 0.13, y - height * 0.6];
  const heel: Vertex = [x + width * 0.12, y + 3];
  shape(context, shadow, [tip, right, [x + width * 0.46, y], heel, [x - width * 0.5, y], shoulder]);
  shape(context, middle, [shoulder, ridge, heel, [x - width * 0.5, y]]);
  shape(context, light, [tip, shoulder, ridge]);
  shape(context, core, [tip, [tip[0] - width * 0.12, tip[1] + height * 0.13],
    [ridge[0] - 1, ridge[1]], ridge]);
  shape(context, light, [[ridge[0] - 1, ridge[1] + 2], [heel[0] - 1, heel[1] - height * 0.15], heel]);
  shape(context, middle, [tip, right, ridge]);
}

function rim(context: CanvasRenderingContext2D, color: string, phase: number, depth: number) {
  const edge: Vertex[] = [];
  for (let x = 0; x <= WIDTH; x += 15) {
    const angle = x / WIDTH * TURN;
    const wave = 0.47 + Math.cos(angle * 7 + phase) * 0.27 + Math.sin(angle * 17 + phase) * 0.12;
    const tooth = Math.max(0, Math.cos(angle * 12 - phase)) ** 9 * 33;
    edge.push([x, 6 + wave * depth + tooth]);
  }
  shape(context, color, [[0, 0], ...edge, [WIDTH, 0]]);
}

export class CavernBackdrop {
  private readonly art: Uint8ClampedArray;

  constructor() {
    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const context = canvas.getContext('2d')!;
    const background = context.createLinearGradient(0, 0, 0, HEIGHT);
    background.addColorStop(0, '#151321');
    background.addColorStop(0.55, '#222438');
    background.addColorStop(1, '#283d48');
    context.fillStyle = background;
    context.fillRect(0, 0, WIDTH, HEIGHT);

    for (let x = -180; x < WIDTH + 180; x += 150) {
      const n = Math.round(x / 150) + 2;
      const violet = (n % 4 + 4) % 4 < 2;
      bloom(context, x + 98, 131, 79, violet ? '121,81,161' : '41,122,128');
      shape(context, '#252637', [[x - 37, 0], [x + 36, 0], [x + 62, 33],
        [x + 35, 75], [x + 49, 114], [x + 79, 156], [x - 66, 156], [x - 27, 98], [x - 39, 57]]);
      shape(context, '#343549', [[x + 9, 0], [x + 36, 0], [x + 62, 33],
        [x + 35, 75], [x + 49, 114], [x + 79, 156], [x + 38, 156], [x + 17, 114], [x + 18, 60]]);
      shape(context, '#2b3342', [[x - 47, 156], [x + 37, 150], [x + 76, 134],
        [x + 112, 142], [x + 148, 127], [x + 183, 156]]);
    }

    rim(context, '#35394a', 2, 79);
    rim(context, '#282b3c', 1.6, 62);
    rim(context, '#1a1b2b', 1.3, 42);

    for (let group = -1; group <= 12; group++) {
      const x = group * 150 + 104;
      const violet = (group % 4 + 4) % 4 < 2;
      const y = 44 + (Math.abs(group * 11) % 25);
      const color = violet ? '159,97,212' : '52,190,195';
      const size = 13 + (Math.abs(group * 13) % 11);
      bloom(context, x + 3, y + 14, 33, color);

      context.save();
      context.translate(x, y);
      context.scale(1, -1);
      gem(context, -9, 3, 8, size * 0.69, -4, violet);
      gem(context, 10, 5, 9, size * 0.85, 5, !violet);
      gem(context, 0, 0, 12, size, 3, violet);
      context.restore();

      shape(context, '#262739', [[x - 50, 0], [x + 31, 0], [x + 53, y - 25],
        [x + 32, y - 16], [x + 20, y], [x + 4, y + 6], [x - 13, y + 1],
        [x - 30, y - 8], [x - 41, y - 20]]);
      shape(context, '#393a4d', [[x - 41, 12], [x - 15, 20], [x + 3, 13], [x + 27, 28],
        [x + 43, y - 25], [x + 29, y - 18], [x + 7, y - 13],
        [x - 14, y - 5], [x - 29, y - 11]]);
      shape(context, violet ? '#535069' : '#3a535d', [[x - 27, y - 9], [x - 6, y - 9],
        [x + 13, y - 15], [x + 32, y - 17], [x + 18, y], [x + 4, y + 5], [x - 13, y]]);
      shape(context, '#171925', [[x - 51, 0], [x - 7, 0], [x - 21, 14],
        [x - 28, 29], [x - 35, 18]]);
    }
    this.art = context.getImageData(0, 0, WIDTH, HEIGHT).data;
  }

  column(angle: number) {
    const column = Math.floor(angle / TURN * WIDTH);
    return (column % WIDTH + WIDTH) % WIDTH;
  }

  colorOffset(column: number, y: number, horizon: number) {
    const row = Math.max(0, HEIGHT - 1 - Math.round((horizon - y) * 1.7));
    return (row * WIDTH + column) * 4;
  }

  paintPixel(target: Uint8ClampedArray, offset: number, column: number, y: number, horizon: number) {
    const sample = this.colorOffset(column, y, horizon);
    target[offset] = this.art[sample];
    target[offset + 1] = this.art[sample + 1];
    target[offset + 2] = this.art[sample + 2];
    target[offset + 3] = 255;
  }
}
