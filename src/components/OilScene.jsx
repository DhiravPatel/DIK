import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { createOilScene } from "../lib/oilScene";
import OilDrop from "./ui/OilDrop";

/**
 * The hero's live 3D oil drop (see lib/oilScene.js). Where the browser cannot draw
 * it, or the device is too slow to animate it, the flat SVG drop is shown instead.
 * `onDrip` is called each time a drip reaches the pool under the drop.
 */
export default function OilScene({ ready, onDrip }) {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const dripRef = useRef(onDrip);
  const reduce = useReducedMotion();
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    dripRef.current = onDrip;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const scene = createOilScene(canvas, {
      onDrip: () => dripRef.current?.(),
      onTooSlow: () => setFlat(true),
    });
    if (!scene) {
      setFlat(true);
      return undefined;
    }
    sceneRef.current = scene;

    const sizes = new ResizeObserver(() => scene.resize());
    sizes.observe(canvas);

    // Only spend GPU time while the drop is on screen and the tab is in front.
    let onScreen = false;
    const sync = () => {
      if (onScreen && !document.hidden && !reduce) scene.start();
      else scene.stop();
    };
    const watcher = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    watcher.observe(canvas);
    document.addEventListener("visibilitychange", sync);

    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      scene.setPointer((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      sizes.disconnect();
      watcher.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", onMove);
      scene.destroy();
      sceneRef.current = null;
    };
  }, [reduce, flat]);

  // The drop forms a moment after the preloader starts to lift.
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return undefined;
    if (reduce) {
      scene.setIntro(ready ? 1 : 0, true);
      scene.still();
      return undefined;
    }
    if (!ready) {
      scene.setIntro(0, true);
      return undefined;
    }
    const timer = setTimeout(() => scene.setIntro(1), 420);
    return () => clearTimeout(timer);
  }, [ready, reduce, flat]);

  if (flat) return <OilDrop className="oil-scene oil-scene--flat" />;
  return <canvas ref={canvasRef} className="oil-scene" aria-hidden="true" />;
}
