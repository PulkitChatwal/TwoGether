/**
 * Client-side "couple screenshot" compositor. Draws every active video feed
 * onto one canvas with a warm frame + date + heart motif, and returns a PNG
 * blob. Runs entirely in the browser — no video ever leaves the client except
 * the final composited image (which the capturer chooses to save).
 */

export type CompositeTile = {
  /** The live <video> element, or null if the camera is off. */
  el: HTMLVideoElement | null;
  name: string;
  /** Mirror horizontally (for the local self-view, to match what's on screen). */
  mirror?: boolean;
};

const TILE_W = 640;
const TILE_H = 360;
const GAP = 16;
const PAD = 28;
const FOOTER_H = 72;

// Palette (matches the app's dusk theme).
const C = {
  bgTop: "#2c1840",
  bgBottom: "#1a1222",
  tileBg: "#30213e",
  text: "#f7f0f5",
  muted: "#b09eba",
  blush: "#ff7a91",
};

/** Photo-booth strip for 2, grid otherwise. Returns [cols, rows]. */
function layoutFor(n: number): [number, number] {
  if (n <= 1) return [1, 1];
  if (n === 2) return [1, 2]; // vertical strip
  if (n <= 4) return [2, Math.ceil(n / 2)];
  return [3, Math.ceil(n / 3)];
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  mirror: boolean,
) {
  const vw = video.videoWidth || dw;
  const vh = video.videoHeight || dh;
  const scale = Math.max(dw / vw, dh / vh);
  const sw = dw / scale;
  const sh = dh / scale;
  const sx = (vw - sw) / 2;
  const sy = (vh - sh) / 2;

  ctx.save();
  if (mirror) {
    ctx.translate(dx + dw, dy);
    ctx.scale(-1, 1);
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, dw, dh);
  } else {
    ctx.drawImage(video, sx, sy, sw, sh, dx, dy, dw, dh);
  }
  ctx.restore();
}

function drawPlaceholder(
  ctx: CanvasRenderingContext2D,
  name: string,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
) {
  ctx.fillStyle = C.tileBg;
  ctx.fillRect(dx, dy, dw, dh);
  const initials =
    name
      .split(/\s+/)
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "♥";
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.beginPath();
  ctx.arc(dx + dw / 2, dy + dh / 2, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.text;
  ctx.font = "600 40px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(initials, dx + dw / 2, dy + dh / 2);
}

export async function compositeScreenshot(
  tiles: CompositeTile[],
): Promise<Blob> {
  const n = Math.max(1, tiles.length);
  const [cols, rows] = layoutFor(n);

  const width = PAD * 2 + cols * TILE_W + (cols - 1) * GAP;
  const height = PAD * 2 + rows * TILE_H + (rows - 1) * GAP + FOOTER_H;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  // Background gradient.
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, C.bgTop);
  grad.addColorStop(1, C.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Tiles.
  tiles.forEach((tile, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const dx = PAD + col * (TILE_W + GAP);
    const dy = PAD + row * (TILE_H + GAP);

    ctx.save();
    roundRect(ctx, dx, dy, TILE_W, TILE_H, 24);
    ctx.clip();
    if (tile.el && tile.el.videoWidth > 0) {
      drawCover(ctx, tile.el, dx, dy, TILE_W, TILE_H, tile.mirror ?? false);
    } else {
      drawPlaceholder(ctx, tile.name, dx, dy, TILE_W, TILE_H);
    }
    ctx.restore();

    // Name chip.
    ctx.font = "500 22px -apple-system, system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    const label = tile.name;
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    roundRect(ctx, dx + 14, dy + TILE_H - 46, tw + 28, 32, 16);
    ctx.fill();
    ctx.fillStyle = C.text;
    ctx.fillText(label, dx + 28, dy + TILE_H - 24);
  });

  // Footer: heart + date + wordmark.
  const footerY = height - FOOTER_H;
  const date = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  // heart
  ctx.fillStyle = C.blush;
  ctx.font = "28px serif";
  ctx.fillText("♥", PAD, footerY + FOOTER_H / 2 + 2);
  // wordmark
  ctx.fillStyle = C.text;
  ctx.font = "600 24px Georgia, serif";
  ctx.fillText("TwoGether", PAD + 34, footerY + FOOTER_H / 2 + 1);
  // date, right-aligned
  ctx.fillStyle = C.muted;
  ctx.font = "400 20px -apple-system, system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(date, width - PAD, footerY + FOOTER_H / 2 + 1);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))),
      "image/png",
    );
  });
}
