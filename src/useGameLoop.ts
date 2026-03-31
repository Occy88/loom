import { useEffect, useRef } from 'react';
import { EngineClockConfig } from './schemas/config';

export const useGameLoop = (callback: (delta: number) => void, clockConfig: EngineClockConfig) => {
  const rafId = useRef<number | null>(null);
  const intervalId = useRef<NodeJS.Timeout | null>(null);
  const previousTimeRef = useRef<number>(0);

  useEffect(() => {
    const cleanup = () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
      if (intervalId.current) clearInterval(intervalId.current);
      previousTimeRef.current = 0;
    };

    if (clockConfig.type === 'lazy') {
      // No active loop for lazy clock, rely on external triggers
      return cleanup;
    }

    const loop = (time: number) => {
      if (previousTimeRef.current > 0) {
        const delta = time - previousTimeRef.current;
        callback(delta);
      }
      previousTimeRef.current = time;

      if (clockConfig.type === 'requestAnimationFrame') {
        rafId.current = requestAnimationFrame(loop);
      }
    };

    if (clockConfig.type === 'requestAnimationFrame') {
      rafId.current = requestAnimationFrame(loop);
    } else if (clockConfig.type === 'fixed') {
      const interval = 1000 / clockConfig.hz;
      intervalId.current = setInterval(() => loop(performance.now()), interval);
    }

    return cleanup;
  }, [callback, clockConfig]);
};
