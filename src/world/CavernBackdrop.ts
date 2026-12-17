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
  private readonly samples: Float32Array;

  constructor(viewWidth: number, focalLength: number) {
    this.samples = Float32Array.from({ length: viewWidth }, (_, x) =>
      Math.atan((x - viewWidth / 2) / focalLength) / TURN * WIDTH);
    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const context = canvas.getContext('2d')!;
    const background = context.createLinearGradient(0, 0, 0, HEIGHT);
    background.addColorStop(0, '#151231');
    background.addColorStop(0.52, '#323167');
    background.addColorStop(1, '#1b3c58');
    context.fillStyle = background;
    context.fillRect(0, 0, WIDTH, HEIGHT);

    for (let x = -180; x < WIDTH + 180; x += 150) {
      const violet = x % 300 === 120 || x % 300 === -180;
      bloom(context, x + 43, 107, 112, violet ? '143,79,235' : '48,183,224');
      shape(context, '#272854', [[x - 19, 0], [x + 29, 0], [x + 46, 37],
        [x + 25, 76], [x + 30, 106], [x + 67, 156], [x - 58, 156], [x - 20, 85], [x - 32, 54]]);
      shape(context, '#373a74', [[x + 10, 0], [x + 29, 0], [x + 46, 37],
        [x + 25, 76], [x + 30, 106], [x + 67, 156], [x + 32, 156], [x + 12, 118], [x + 16, 51]]);
    }

    for (let group = -1; group <= 12; group++) {
      const x = group * 150 + 104;
      const violet = group % 3 !== 0;
      const height = 67 + (Math.abs(group * 29) % 46);
      const color = violet ? '173,103,248' : '53,224,231';
      bloom(context, x, 111, 73, color);
      shape(context, '#253053', [[x - 60, 156], [x - 37, 135], [x - 11, 129],
        [x + 16, 141], [x + 46, 132], [x + 69, 156]]);
      gem(context, x + 21, 148, 18, height * 0.69, 20, !violet);
      gem(context, x - 13, 144, 24, height * 0.79, -16, violet);
      gem(context, x + 4, 151, 34, height, 7, violet);
      gem(context, x - 29, 152, 15, height * 0.45, -17, !violet);
      gem(context, x + 32, 155, 16, height * 0.48, 14, violet);

      context.fillStyle = violet ? '#e5c4ff' : '#c1ffe9';
      for (let mote = 0; mote < 11; mote++) {
        const mx = x - 55 + (mote * 31 + group * 17 + WIDTH) % 112;
        const my = 26 + (mote * 23 + Math.abs(group * 13)) % 101;
        context.globalAlpha = mote % 3 === 0 ? 0.64 : 0.31;
        context.fillRect(mx, my, mote % 3 === 0 ? 2 : 1, mote % 3 === 0 ? 2 : 1);
      }
      context.globalAlpha = 1;
    }

    rim(context, '#3c3a76', 2, 60);
    rim(context, '#292a58', 1.6, 50);
    rim(context, '#1b193c', 1.3, 32);
    this.art = context.getImageData(0, 0, WIDTH, HEIGHT).data;
  }

  column(angle: number, x: number) {
    const column = Math.floor(angle / TURN * WIDTH + this.samples[x]);
    return (column % WIDTH + WIDTH) % WIDTH;
  }

  colorOffset(column: number, y: number, horizon: number) {
    return (Math.floor(y / horizon * (HEIGHT - 1)) * WIDTH + column) * 4;
  }

  paintPixel(target: Uint8ClampedArray, offset: number, column: number, y: number, horizon: number) {
    const sample = this.colorOffset(column, y, horizon);
    target[offset] = this.art[sample];
    target[offset + 1] = this.art[sample + 1];
    target[offset + 2] = this.art[sample + 2];
    target[offset + 3] = 255;
  }
}
