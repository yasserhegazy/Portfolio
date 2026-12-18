import { createSoftCore, type Piece } from './soft-core';

type Core = ReturnType<typeof createSoftCore>;

// The first worker owns the canvases. The others draw their band and hand it over,
// so a frame always appears in one piece.
let core: Core;
let part = 0;
let parts = 1;
let lead: MessagePort | undefined;
let pieces: Piece[] = [];
let drawn = false;

const finish = () => {
  if (!drawn || pieces.length < parts - 1) return;
  pieces.forEach(core.put);
  core.present();
  pieces = [];
  drawn = false;
  self.postMessage(null);
};

self.onmessage = ({ data }: MessageEvent) => {
  if (data.parts) {
    ({ part, parts } = data);
    core = createSoftCore(data.main, data.wall);
    lead = data.lead;
    for (const port of (data.helpers ?? []) as MessagePort[])
      port.onmessage = (e: MessageEvent<Piece>) => {
        pieces.push(e.data);
        finish();
      };
  } else if (data.size) core.size(...(data.size as Parameters<Core['size']>));
  else if (data.theme) core.theme(data.theme);
  else if (data.pts) {
    core.draw(data.pts, data.scene, part, parts);
    if (lead) {
      const piece = core.take();
      lead.postMessage(piece, piece ? [piece.data.buffer] : []);
    } else {
      drawn = true;
      finish();
    }
  }
};
