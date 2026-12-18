import { createSoftCore } from './soft-core';
import type { Renderer } from './points';

/** Runs the processor renderer off the main thread, on up to four cores, when the browser allows it. */
export function createSoft(stage: HTMLElement, ready: () => void): Renderer {
  const main = document.createElement('canvas');
  const wall = document.createElement('canvas');
  stage.prepend(wall, main);
  const remove = () => {
    main.remove();
    wall.remove();
  };

  if (typeof Worker === 'undefined' || !main.transferControlToOffscreen) {
    const core = createSoftCore(main, wall);
    return {
      size: core.size,
      theme: core.theme,
      draw(p, scene) {
        core.draw(p, scene);
        core.present();
        return true;
      },
      destroy: remove,
    };
  }

  // leave at least half of the cores to the page
  const parts = Math.min(4, Math.max(1, (navigator.hardwareConcurrency || 2) >> 1));
  const crew = Array.from({ length: parts }, () => new Worker(new URL('./soft.worker.ts', import.meta.url)));
  const helpers = crew.slice(1).map((worker, i) => {
    const { port1, port2 } = new MessageChannel();
    worker.postMessage({ part: i + 1, parts, lead: port2 }, [port2]);
    return port1;
  });
  const a = main.transferControlToOffscreen();
  const b = wall.transferControlToOffscreen();
  crew[0].postMessage({ part: 0, parts, main: a, wall: b, helpers }, [a, b, ...helpers]);

  const all = (message: object) => crew.forEach((worker) => worker.postMessage(message));
  let busy = false;
  crew[0].onmessage = () => {
    busy = false;
    ready();
  };
  return {
    size: (...size) => all({ size }),
    theme: (theme) => all({ theme }),
    draw(pts, scene) {
      if (busy) return false;
      busy = true;
      all({ pts, scene });
      return true;
    },
    destroy() {
      crew.forEach((worker) => worker.terminate());
      remove();
    },
  };
}
