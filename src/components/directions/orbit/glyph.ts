// The apps' icons, drawn on a canvas inside a circle of radius r. Orbit draws
// them, and so does Liftoff, which borrows Orbit's apps.

import { type Glyph, INK } from "./data";

const TAU = Math.PI * 2;

export function glyph(c: CanvasRenderingContext2D, kind: Glyph, x: number, y: number, r: number) {
  const u = r * 0.52;
  c.save();
  c.translate(x, y);
  c.scale(u, u);
  c.lineWidth = 1.1 / u;
  c.strokeStyle = INK;
  c.fillStyle = INK;
  c.beginPath();
  switch (kind) {
    case "book":
      c.moveTo(0, -0.5);
      c.lineTo(0, 0.72);
      c.moveTo(0, -0.5);
      c.quadraticCurveTo(-0.45, -0.78, -0.95, -0.62);
      c.lineTo(-0.95, 0.56);
      c.quadraticCurveTo(-0.45, 0.42, 0, 0.72);
      c.moveTo(0, -0.5);
      c.quadraticCurveTo(0.45, -0.78, 0.95, -0.62);
      c.lineTo(0.95, 0.56);
      c.quadraticCurveTo(0.45, 0.42, 0, 0.72);
      c.stroke();
      break;
    case "calendar":
      c.rect(-0.8, -0.62, 1.6, 1.4);
      c.moveTo(-0.8, -0.24);
      c.lineTo(0.8, -0.24);
      c.moveTo(-0.38, -0.85);
      c.lineTo(-0.38, -0.45);
      c.moveTo(0.38, -0.85);
      c.lineTo(0.38, -0.45);
      c.stroke();
      c.beginPath();
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 2; j++) {
          c.rect(-0.5 + i * 0.4 - 0.08, 0.08 + j * 0.34 - 0.08, 0.16, 0.16);
        }
      }
      c.fill();
      break;
    case "photo":
      c.rect(-0.85, -0.62, 1.7, 1.3);
      c.moveTo(-0.85, 0.5);
      c.lineTo(-0.25, -0.05);
      c.lineTo(0.15, 0.32);
      c.lineTo(0.4, 0.1);
      c.lineTo(0.85, 0.5);
      c.stroke();
      c.beginPath();
      c.arc(0.42, -0.26, 0.15, 0, TAU);
      c.fill();
      break;
    case "chat":
      c.moveTo(-0.85, -0.6);
      c.lineTo(0.85, -0.6);
      c.lineTo(0.85, 0.36);
      c.lineTo(-0.1, 0.36);
      c.lineTo(-0.5, 0.78);
      c.lineTo(-0.5, 0.36);
      c.lineTo(-0.85, 0.36);
      c.closePath();
      c.stroke();
      break;
    case "site":
      c.rect(-0.88, -0.66, 1.76, 1.34);
      c.moveTo(-0.88, -0.3);
      c.lineTo(0.88, -0.3);
      c.moveTo(-0.6, 0.02);
      c.lineTo(0.3, 0.02);
      c.moveTo(-0.6, 0.3);
      c.lineTo(0.55, 0.3);
      c.stroke();
      break;
    case "plus":
      c.moveTo(-0.6, 0);
      c.lineTo(0.6, 0);
      c.moveTo(0, -0.6);
      c.lineTo(0, 0.6);
      c.stroke();
      break;
  }
  c.restore();
}
