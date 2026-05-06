import { useEffect, useRef } from 'react';

interface Props {
  value: number;
  max: number;
  color: string;
  label: string;
}

const HISTORY = 40;

const SensorWaveform = ({ value, max, color, label }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const historyRef = useRef<number[]>(Array(HISTORY).fill(0));

  useEffect(() => {
    historyRef.current.push(value);
    if (historyRef.current.length > HISTORY) historyRef.current.shift();

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const data = historyRef.current;
    const step = W / (HISTORY - 1);

    // gradient fill
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, color + '55');
    grad.addColorStop(1, color + '00');

    ctx.beginPath();
    ctx.moveTo(0, H);
    data.forEach((v, i) => {
      const x = i * step;
      const y = H - (v / max) * H * 0.9;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // line
    ctx.beginPath();
    data.forEach((v, i) => {
      const x = i * step;
      const y = H - (v / max) * H * 0.9;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.shadowColor = color;
    ctx.shadowBlur = 6;
    ctx.stroke();
    ctx.shadowBlur = 0;
  }, [value, max, color]);

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs" style={{ color }}>
        <span className="uppercase tracking-widest opacity-70">{label}</span>
        <span className="font-bold">{value.toFixed(1)}</span>
      </div>
      <canvas
        ref={canvasRef}
        width={220}
        height={40}
        className="w-full rounded"
        style={{ display: 'block' }}
      />
    </div>
  );
};

export default SensorWaveform;
