'use client';

import { useEffect, useRef, useState } from 'react';
import type { SignatureValue } from './types';
import { emptySignature } from './types';

type SignaturePadProps = {
  id: string;
  label: string;
  value: SignatureValue;
  onChange: (value: SignatureValue) => void;
  compact?: boolean;
  required?: boolean;
};

const CURSIVE = '"Great Vibes", "Segoe Script", "Snell Roundhand", "Apple Chancery", cursive';

const paintBlank = (canvas: HTMLCanvasElement, height: number) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.clientWidth, height);
};

const drawTypedSignature = (canvas: HTMLCanvasElement, name: string, height: number) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  paintBlank(canvas, height);
  if (!name.trim()) return '';
  ctx.fillStyle = '#0A2540';
  ctx.font = `${Math.max(28, Math.floor(height / 3))}px ${CURSIVE}`;
  ctx.textBaseline = 'middle';
  ctx.fillText(name.trim(), 16, height / 2, canvas.clientWidth - 32);
  return canvas.toDataURL('image/png');
};

export const SignaturePad = ({
  id,
  label,
  value,
  onChange,
  compact = false,
  required = false,
}: SignaturePadProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [mode, setMode] = useState<'draw' | 'type'>(value.mode);
  const height = compact ? 96 : 160;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ratio = window.devicePixelRatio || 1;
    const width = canvas.clientWidth || 320;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    paintBlank(canvas, height);
    if (value.pngDataUrl) {
      const image = new Image();
      image.onload = () => {
        ctx.drawImage(image, 0, 0, width, height);
      };
      image.src = value.pngDataUrl;
    }
  }, [height, value.pngDataUrl]);

  const point = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const startDraw = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (mode !== 'draw') return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    drawing.current = true;
    canvas.setPointerCapture(event.pointerId);
    const { x, y } = point(event);
    ctx.strokeStyle = '#0A2540';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const moveDraw = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || mode !== 'draw') return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = point(event);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const endDraw = () => {
    if (!drawing.current) return;
    drawing.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    onChange({
      mode: 'draw',
      typedName: value.typedName,
      pngDataUrl: canvas.toDataURL('image/png'),
    });
  };

  const clear = () => {
    const canvas = canvasRef.current;
    if (canvas) paintBlank(canvas, height);
    setMode('draw');
    onChange(emptySignature());
  };

  const switchMode = (next: 'draw' | 'type') => {
    setMode(next);
    const canvas = canvasRef.current;
    if (next === 'type' && canvas) {
      const png = drawTypedSignature(canvas, value.typedName, height);
      onChange({ mode: 'type', typedName: value.typedName, pngDataUrl: png });
      return;
    }
    if (canvas) paintBlank(canvas, height);
    onChange({ mode: 'draw', typedName: value.typedName, pngDataUrl: '' });
  };

  const onTypedName = (typedName: string) => {
    const canvas = canvasRef.current;
    const paint = () => {
      const png = canvas ? drawTypedSignature(canvas, typedName, height) : '';
      onChange({ mode: 'type', typedName, pngDataUrl: png });
    };
    if (document.fonts?.load) {
      void document.fonts.load(`48px "Great Vibes"`).then(paint);
      return;
    }
    paint();
  };

  return (
    <div id={id} className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-gray-800">
          {label}
          {required ? ' *' : ''}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => switchMode('draw')}
            className={`min-h-11 rounded-lg px-3 text-sm font-medium ${
              mode === 'draw' ? 'bg-[#556B2F] text-white' : 'border border-gray-300 text-gray-700'
            }`}
          >
            Draw
          </button>
          <button
            type="button"
            onClick={() => switchMode('type')}
            className={`min-h-11 rounded-lg px-3 text-sm font-medium ${
              mode === 'type' ? 'bg-[#556B2F] text-white' : 'border border-gray-300 text-gray-700'
            }`}
          >
            Type
          </button>
          <button
            type="button"
            onClick={clear}
            className="min-h-11 rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-700"
          >
            Clear
          </button>
        </div>
      </div>
      {mode === 'type' && (
        <label className="mb-3 block text-sm text-gray-700" htmlFor={`${id}-typed`}>
          Type name
          <input
            id={`${id}-typed`}
            type="text"
            value={value.typedName}
            onChange={(event) => onTypedName(event.target.value)}
            className="mt-2 min-h-12 w-full rounded-lg border border-gray-300 px-4 py-3 text-2xl"
            style={{ fontFamily: CURSIVE }}
            autoComplete="name"
          />
        </label>
      )}
      <canvas
        ref={canvasRef}
        id={id}
        aria-label={label}
        className="w-full touch-none rounded-lg border border-dashed border-gray-300 bg-white"
        style={{ height }}
        onPointerDown={startDraw}
        onPointerMove={moveDraw}
        onPointerUp={endDraw}
        onPointerLeave={endDraw}
      />
      <p className="mt-2 text-xs text-gray-500">
        {mode === 'draw'
          ? 'Draw with your finger or mouse. Use Clear to start again.'
          : 'The typed name is shown in a cursive signature style.'}
      </p>
    </div>
  );
};
