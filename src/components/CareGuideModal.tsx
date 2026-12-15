import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Compass, FileText, Image as ImageIcon, Sparkles, X } from 'lucide-react';
import { playMechanicalClick } from '../utils/laundrySfx';

export interface CareGuideModalProps {
  open: boolean;
  isBusy: boolean;
  isGeneratingSample: boolean;
  onClose: () => void;
  onStartTour: () => void;
  onTrySampleImage: () => void;
  onTrySampleBlurry: () => void;
  onTrySamplePdf: () => void;
}

const MODE_CARDS = [
  {
    pill: 'WASH • BG AI',
    title: 'AI Background Removal',
    desc: 'Cuts out subjects on images, GIFs, and short videos locally with RMBG-1.4 AI. Refine edges at the Drying Line.',
    accent: 'var(--wash-accent)',
    isNew: false,
  },
  {
    pill: 'SPIN • TARGET MB',
    title: 'Target-Size Compression',
    desc: 'Compresses PNG, JPG, WebP, GIF, or WebM under your chosen MB cap without uploading anywhere.',
    accent: 'var(--spin-accent)',
    isNew: false,
  },
  {
    pill: 'BOTH • FULL CYCLE',
    title: 'Remove BG + Compress',
    desc: 'Runs background removal first, then fits the cutout neatly below your target MB limit.',
    accent: 'var(--both-accent)',
    isNew: false,
  },
  {
    pill: 'CLARIFY • HD 4X',
    title: 'Sharpen & Upscale Images',
    desc: 'Fixes blurry photos via Steam DSP or AI 4× — optionally stack with +BG AI and +Target MB.',
    accent: 'var(--clarify-accent)',
    isNew: false,
  },
  {
    pill: 'PDF SPIN • NEW',
    title: 'Exact-Target PDF Compression',
    desc: 'Drop a static PDF → set MB or exact byte cap → inspect pages, zoom, Care Tag & download at Pickup Counter.',
    accent: 'var(--spin-accent)',
    isNew: true,
  },
] as const;

const WORKFLOW_STEPS = [
  {
    num: 'STEP 01 // LOAD',
    title: 'Basket or Drum Drop',
    desc: 'Single image, up to 12 images (Bulk ZIP), short video/GIF (≤ 8s), or 1 static PDF.',
    accent: '#FF5416',
  },
  {
    num: 'STEP 02 // CONFIGURE',
    title: 'Pick Pod & Target Size',
    desc: 'Choose Wash, Spin, Both, or Clarify. Static PDFs switch automatically to PDF Spin (MB or exact bytes).',
    accent: '#00B4CC',
  },
  {
    num: 'STEP 03 // COLLECT',
    title: 'Drying Line or Pickup',
    desc: 'Media hangs at 02 DRYING (Touch-Up, Hanger Studio, ZIP). PDFs go to 02 PICKUP (page zoom & Care Tag).',
    accent: '#22C55E',
  },
] as const;

export const CareGuideModal: React.FC<CareGuideModalProps> = ({
  open,
  isBusy,
  isGeneratingSample,
  onClose,
  onStartTour,
  onTrySampleImage,
  onTrySampleBlurry,
  onTrySamplePdf,
}) => {
  const reducedMotion = useReducedMotion();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        playMechanicalClick(580);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const sampleDisabled = isBusy || isGeneratingSample;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      style={{ backgroundColor: 'rgba(6, 10, 18, 0.72)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          playMechanicalClick(580);
          onClose();
        }
      }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="care-guide-title"
        initial={reducedMotion ? false : { opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.18 }}
        className="w-full max-w-[780px] max-h-[90vh] overflow-y-auto p-4 sm:p-5"
        style={{
          backgroundColor: 'var(--ui-card)',
          color: 'var(--ui-text)',
          border: '4px solid var(--ink)',
          boxShadow: '10px 10px 0 var(--shadow-color)',
          outline: '1px solid var(--night-rim)',
          outlineOffset: '-5px',
        }}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between gap-3 pb-3 mb-4"
          style={{ borderBottom: '3px solid var(--ink)' }}
        >
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-adaptive opacity-75">
              KILOWASH // SYS-24H LAUNDROMAT MANUAL
            </div>
            <h2
              id="care-guide-title"
              className="font-extrabold text-lg sm:text-xl uppercase tracking-tight text-adaptive mt-0.5"
            >
              CARE GUIDE &amp; WORKFLOWS
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            aria-label="Close Care Guide"
            onClick={() => {
              playMechanicalClick(580);
              onClose();
            }}
            className="neo-btn px-3 py-1.5 font-mono text-[11px] font-bold uppercase flex items-center gap-1.5 shrink-0 text-on-accent"
            style={{ backgroundColor: '#FF5416' }}
          >
            <X size={13} strokeWidth={3} />
            CLOSE
          </button>
        </div>

        {/* 01 // 3-Step Workflow */}
        <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-adaptive opacity-80 mb-2">
          01 // 3-STEP WORKFLOW (100% LOCAL IN YOUR BROWSER)
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 mb-4">
          {WORKFLOW_STEPS.map((step) => (
            <div
              key={step.num}
              className="p-2.5"
              style={{
                backgroundColor: 'var(--ui-subtle)',
                border: '2.5px solid var(--ink)',
              }}
            >
              <div
                className="font-mono text-[10px] font-extrabold uppercase"
                style={{ color: step.accent }}
              >
                {step.num}
              </div>
              <div className="font-extrabold text-xs uppercase mt-1 text-adaptive">
                {step.title}
              </div>
              <p className="text-[11.5px] leading-snug mt-1 text-adaptive opacity-85">
                {step.desc}
              </p>
            </div>
          ))}
        </div>

        {/* 02 // Cycles & Modes */}
        <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-adaptive opacity-80 mb-2">
          02 // CYCLES &amp; MODES
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 mb-4">
          {MODE_CARDS.map((card) => (
            <div
              key={card.pill}
              className="p-2.5"
              style={{
                backgroundColor: card.isNew ? 'var(--ui-card)' : 'var(--ui-subtle)',
                border: card.isNew ? '3px solid var(--ink)' : '2.5px solid var(--ink)',
                boxShadow: '3px 3px 0 var(--shadow-color)',
              }}
            >
              <span
                className="inline-block font-mono text-[10px] font-extrabold uppercase px-1.5 py-0.5 text-on-accent mb-1.5"
                style={{
                  backgroundColor: card.accent,
                  border: '2px solid #111111',
                }}
              >
                {card.pill}
              </span>
              <div className="font-extrabold text-xs text-adaptive">{card.title}</div>
              <p className="text-[11px] leading-snug mt-1 text-adaptive opacity-85">
                {card.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Footer: Quick Samples + Tour Launch */}
        <div
          className="pt-3 flex flex-wrap items-center justify-between gap-2.5"
          style={{ borderTop: '2px dashed var(--ink)' }}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10px] font-bold uppercase text-adaptive mr-1">
              TRY SAMPLE:
            </span>
            <button
              type="button"
              disabled={sampleDisabled}
              onClick={() => {
                playMechanicalClick(720);
                onClose();
                onTrySampleImage();
              }}
              className="neo-btn px-2 py-1 font-mono text-[10px] font-bold uppercase flex items-center gap-1 text-on-accent"
              style={{ backgroundColor: '#FFE600' }}
            >
              <ImageIcon size={11} />
              TRY IMAGE
            </button>
            <button
              type="button"
              disabled={sampleDisabled}
              onClick={() => {
                playMechanicalClick(720);
                onClose();
                onTrySampleBlurry();
              }}
              className="neo-btn px-2 py-1 font-mono text-[10px] font-bold uppercase flex items-center gap-1 text-on-accent"
              style={{ backgroundColor: '#22C55E' }}
            >
              <Sparkles size={11} />
              TRY BLUR
            </button>
            <button
              type="button"
              disabled={sampleDisabled}
              onClick={() => {
                playMechanicalClick(720);
                onClose();
                onTrySamplePdf();
              }}
              className="neo-btn px-2 py-1 font-mono text-[10px] font-bold uppercase flex items-center gap-1 text-on-accent"
              style={{ backgroundColor: '#FF5416' }}
            >
              <FileText size={11} />
              TRY PDF
            </button>
          </div>

          <button
            type="button"
            disabled={isBusy}
            onClick={() => {
              playMechanicalClick(740);
              onStartTour();
            }}
            className="neo-btn px-3 py-1.5 font-mono text-[11px] font-bold uppercase flex items-center gap-1.5 text-on-accent"
            style={{ backgroundColor: '#00E5FF' }}
          >
            <Compass size={13} />
            START 4-STEP TOUR
          </button>
        </div>
      </motion.div>
    </div>
  );
};
