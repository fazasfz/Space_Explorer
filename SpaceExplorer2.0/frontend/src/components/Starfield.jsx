import { useEffect } from 'react';
import { loadFull } from 'tsparticles';
import { tsParticles } from 'tsparticles-engine';

export default function Starfield() {
  useEffect(() => {
    let cancelled = false;
    let containerInstance = null;

    async function initParticles() {
      try {
        await loadFull(tsParticles);
        if (cancelled) return;

        const container = await tsParticles.load('tsparticles', {
          background: { color: { value: 'transparent' } },
          fpsLimit: 60,
          particles: {
            number: { value: 140, density: { enable: true, value_area: 900 } },
            color: { value: ['#ffffff', '#00d4ff', '#00ffcc'] },
            opacity: {
              value: 0.6,
              random: true,
              anim: { enable: true, speed: 0.3, opacity_min: 0.1 }
            },
            size: { value: 1.8, random: true },
            move: {
              enable: true,
              speed: 0.15,
              direction: 'none',
              random: true,
              out_mode: 'out'
            },
            twinkle: { particles: { enable: true, frequency: 0.05, opacity: 1 } }
          },
          interactivity: {
            events: {
              onhover: { enable: true, mode: 'grab' },
              onclick: { enable: true, mode: 'push' }
            },
            modes: {
              grab: { distance: 120, links: { opacity: 0.15 } },
              push: { quantity: 2 }
            }
          },
          detectRetina: true
        });

        if (cancelled) {
          container?.destroy();
        } else {
          containerInstance = container;
        }
      } catch {
        console.warn('tsParticles failed to load — star field unavailable');
      }
    }

    initParticles();

    return () => {
      cancelled = true;
      containerInstance?.destroy();
    };
  }, []);

  return <div id="tsparticles" />;
}
