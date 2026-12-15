import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { playMechanicalClick } from '../utils/laundrySfx';

export interface RoomSpotlightTourProps {
  open: boolean;
  onClose: () => void;
}

interface TourStep {
  target: 'basket' | 'wall' | 'machine' | 'output';
  label: string;
  title: string;
  body: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    target: 'basket',
    label: 'STEP 1 OF 4 // LAUNDRY BASKET',
    title: 'Load Images, Video/GIF, or PDF',
    body: 'Load 1–12 images (Bulk ZIP), a short GIF/video, or 1 static PDF — or pull a sample tag (MEME IMG, BLUR, MEME VID, PDF).',
  },
  {
    target: 'wall',
    label: 'STEP 2 OF 4 // WALL DISPENSER & SCALE',
    title: 'Choose a Mode & Target Size',
    body: 'Select Wash (BG AI), Spin (Target MB), Both, or Clarify (HD 4×). Loading a PDF switches this rack to exact MB/Bytes PDF Spin.',
  },
  {
    target: 'machine',
    label: 'STEP 3 OF 4 // WASHER DRUM & START',
    title: 'Drop Directly, Pre-Treat & Start',
    body: 'Drop files straight into the glass drum, adjust crop or video trim, then press START on the machine.',
  },
  {
    target: 'output',
    label: 'STEP 4 OF 4 // DRYING LINE & PICKUP',
    title: 'Collect Your Finished Output',
    body: 'Media finishes at 02 DRYING (before/after, Touch-Up brush, Hanger Studio, ZIP). PDFs finish at 02 PICKUP (page zoom, Care Tag, download).',
  },
];

const POPOVER_WIDTH = 320;
const POPOVER_EST_HEIGHT = 228;

export const RoomSpotlightTour: React.FC<RoomSpotlightTourProps> = ({ open, onClose }) => {
  const reducedMotion = useReducedMotion();
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  useEffect(() => {
    if (open) {
      setStepIndex(0);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const step = TOUR_STEPS[stepIndex];
    const measure = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
      const el = document.querySelector<HTMLElement>(`[data-tour-step="${step.target}"]`);
      setRect(el ? el.getBoundingClientRect() : null);
    };

    const el = document.querySelector<HTMLElement>(`[data-tour-step="${step.target}"]`);
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    }

    measure();
    const rafId = window.requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, { capture: true, passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [open, stepIndex, reducedMotion]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        playMechanicalClick(580);
        onClose();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        playMechanicalClick(720);
        if (stepIndex < TOUR_STEPS.length - 1) {
          setStepIndex((cur) => cur + 1);
        } else {
          onClose();
        }
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        if (stepIndex > 0) {
          playMechanicalClick(640);
          setStepIndex((cur) => cur - 1);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, stepIndex, onClose]);

  if (!open) return null;

  const step = TOUR_STEPS[stepIndex];
  const isMobile = viewport.w < 768;

  let desktopPos: React.CSSProperties | undefined;
  if (!isMobile) {
    let left = (viewport.w - POPOVER_WIDTH) / 2;
    let top = (viewport.h - POPOVER_EST_HEIGHT) / 2;

    if (rect) {
      if (step.target === 'basket') {
        left = rect.right + 18;
        top = rect.top + 10;
      } else if (step.target === 'wall') {
        left = rect.left - POPOVER_WIDTH - 18;
        top = rect.top + 16;
      } else if (step.target === 'machine') {
        left = rect.left + (rect.width - POPOVER_WIDTH) / 2;
        top = rect.bottom + 16;
        if (top + POPOVER_EST_HEIGHT > viewport.h - 16) {
          top = Math.max(16, rect.top + 24);
          left = rect.right + 16;
          if (left + POPOVER_WIDTH > viewport.w - 16) {
            left = rect.left - POPOVER_WIDTH - 16;
          }
        }
      } else {
        left = rect.right - POPOVER_WIDTH;
        top = rect.bottom + 14;
      }
    }

    const clampedLeft = Math.max(16, Math.min(left, viewport.w - POPOVER_WIDTH - 16));
    const clampedTop = Math.max(16, Math.min(top, viewport.h - POPOVER_EST_HEIGHT - 16));
    desktopPos = { left: `${clampedLeft}px`, top: `${clampedTop}px`, width: `${POPOVER_WIDTH}px` };
  }

  return (
    <div className="fixed inset-0 z-[70]">
      {/* Backdrop */}
      <div
        className="fixed inset-0"
        style={{ backgroundColor: 'rgba(6, 10, 18, 0.58)' }}
        onClick={() => {
          playMechanicalClick(580);
          onClose();
        }}
      />

      {/* Highlight cutout ring */}
      {rect && (
        <div
          aria-hidden="true"
          className="fixed pointer-events-none z-[75]"
          style={{
            left: `${Math.max(4, rect.left - 6)}px`,
            top: `${Math.max(4, rect.top - 6)}px`,
            width: `${Math.min(viewport.w - 8, rect.width + 12)}px`,
            height: `${Math.min(viewport.h - 8, rect.height + 12)}px`,
            border: '4px solid #FFE600',
            boxShadow: '0 0 0 4px #111111, 0 0 24px rgba(255, 230, 0, 0.55)',
          }}
        />
      )}

      {/* Step Popover */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Room Spotlight Tour"
        className={`neo-card p-3.5 fixed z-[80] ${
          isMobile ? 'left-3 right-3 bottom-3' : ''
        }`}
        style={desktopPos}
      >
        <div className="font-mono text-[10px] font-extrabold uppercase text-adaptive opacity-75">
          {step.label}
        </div>
        <h3 className="font-extrabold text-sm uppercase mt-1 text-adaptive">{step.title}</h3>
        <p className="text-xs leading-snug mt-1.5 text-adaptive opacity-90">{step.body}</p>

        <div className="flex items-center justify-between gap-2 mt-3.5">
          <button
            type="button"
            onClick={() => {
              playMechanicalClick(580);
              onClose();
            }}
            className="neo-btn px-2.5 py-1 font-mono text-[10px] font-bold uppercase"
            style={{ backgroundColor: 'var(--ui-subtle)', color: 'var(--ui-text)' }}
          >
            SKIP TOUR
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => {
                playMechanicalClick(640);
                setStepIndex((cur) => Math.max(0, cur - 1));
              }}
              className="neo-btn px-2.5 py-1 font-mono text-[10px] font-bold uppercase"
              style={{ backgroundColor: 'var(--ui-subtle)', color: 'var(--ui-text)' }}
            >
              BACK
            </button>
            <button
              type="button"
              onClick={() => {
                playMechanicalClick(740);
                if (stepIndex < TOUR_STEPS.length - 1) {
                  setStepIndex((cur) => cur + 1);
                } else {
                  onClose();
                }
              }}
              className="neo-btn px-3 py-1 font-mono text-[10px] font-extrabold uppercase text-on-accent"
              style={{ backgroundColor: '#FFE600' }}
            >
              {stepIndex === TOUR_STEPS.length - 1 ? 'DONE' : 'NEXT →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
