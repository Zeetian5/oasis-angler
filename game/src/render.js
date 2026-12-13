// Oasis Angler — frame composition. Pure: render(ctx, state) draws one
// 1280x800 frame from state alone, in the browser or in Node.

import { drawScene, W, H } from './art.js';
import { drawBanner, drawPanel } from './panel.js';
import {
  drawMessageBar, drawCharge, drawFightPlate, drawBitePrompt,
  drawLanded, drawShop, drawTitle, drawSummary, drawSpotCard,
} from './overlays.js';

export function render(ctx, s) {
  ctx.fillStyle = '#082a36';
  ctx.fillRect(0, 0, W, H);
  drawScene(ctx, s);
  drawSpotCard(ctx, s);
  drawCharge(ctx, s);
  drawFightPlate(ctx, s);
  drawBitePrompt(ctx, s);
  drawMessageBar(ctx, s);
  drawPanel(ctx, s);
  drawBanner(ctx, s);
  drawLanded(ctx, s);
  drawSummary(ctx, s);
  drawShop(ctx, s);
  drawTitle(ctx, s);
}
