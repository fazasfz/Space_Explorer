import { useEffect, useRef } from 'react';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  LinearScale,
  Tooltip
} from 'chart.js';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

export default function ObservationsChart({ observations }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const obs = Array.isArray(observations) ? observations : [];
    const months = [];
    const counts = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push(d.toLocaleString('default', { month: 'short' }));
      counts.push(
        obs.filter((o) => {
          const od = new Date(o.observedAt || o.datetime || o.date);
          return (
            !Number.isNaN(od.getTime()) &&
            od.getMonth() === d.getMonth() &&
            od.getFullYear() === d.getFullYear()
          );
        }).length
      );
    }

    chartRef.current = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: months,
        datasets: [
          {
            label: 'Observations',
            data: counts,
            backgroundColor: 'rgba(0,255,204,0.3)',
            borderColor: '#00ffcc',
            borderWidth: 2,
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            ticks: { color: '#7a9bbf', font: { family: 'JetBrains Mono', size: 10 } },
            grid: { color: 'rgba(0,212,255,0.06)' }
          },
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1,
              color: '#7a9bbf',
              font: { family: 'JetBrains Mono', size: 10 }
            },
            grid: { color: 'rgba(0,212,255,0.06)' }
          }
        }
      }
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [observations]);

  return (
    <div style={{ height: '160px', position: 'relative' }}>
      <canvas ref={canvasRef} />
    </div>
  );
}

