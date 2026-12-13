import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

interface RetroDialogProps {
  title: string;
  icon?: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
  widthClass?: string;
}

export const RetroDialog: React.FC<RetroDialogProps> = ({
  title,
  icon,
  onClose,
  children,
  widthClass = 'max-w-lg',
}) => {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      setOffset({
        x: Math.max(-280, Math.min(280, dragRef.current.origX + dx)),
        y: Math.max(-180, Math.min(180, dragRef.current.origY + dy)),
      });
    };
    const onPointerUp = () => {
      dragRef.current = null;
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-[#0a2346]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`win-bevel-out w-full ${widthClass} shadow-[0_14px_34px_rgba(7,28,64,0.52)] overflow-hidden`}
        style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
      >
        <div
          onPointerDown={handleDragStart}
          className="aero-titlebar flex items-center justify-between px-2.5 py-1.5 cursor-move select-none"
        >
          <div className="flex items-center gap-2 min-w-0">
            {icon && <span className="shrink-0">{icon}</span>}
            <span className="text-[13px] font-bold tracking-tight truncate">{title}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="win-btn w-6 h-6 flex items-center justify-center shrink-0"
          >
            <X className="w-3.5 h-3.5 text-[#0f1c2e]" strokeWidth={2.5} />
          </button>
        </div>
        <div className="p-3.5 bg-[#eceef2] text-[#0f1c2e] max-h-[82vh] overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};
