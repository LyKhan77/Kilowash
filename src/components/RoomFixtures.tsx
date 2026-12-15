import React, { useRef } from 'react';
import { FileText, Film, Image as ImageIcon, Upload, Droplets, Gauge, Sparkles, Wrench, X } from 'lucide-react';
import { PdfTargetField, type PdfTargetFieldProps } from './PdfTargetField';
import type { LoadedPdf } from '../types/pdf';
import { playMechanicalClick } from '../utils/laundrySfx';
import type {
  ClarifyEngineMode,
  ClarifyOptions,
  ImageOutputFormat,
  LaundryCycle,
  LoadedMedia,
  VideoOutputFormat,
} from '../types/laundry';

interface LaundryBasketFixtureProps {
  media: LoadedMedia | null;
  pdfLoad?: LoadedPdf | null;
  queue: LoadedMedia[];
  activeQueueIndex: number;
  isProcessing: boolean;
  isGeneratingSample: boolean;
  onFilesSelected: (files: File[]) => void;
  onSelectQueueItem: (index: number) => void;
  onRemoveQueueItem: (index: number) => void;
  onLoadSampleImage: () => void;
  onLoadSampleVideo: () => void;
  onLoadSampleBlurryImage: () => void;
  onLoadSamplePdf: () => void;
}

/**
 * Diegetic Dirty Laundry Basket sitting on the left floor of the Laundromat room.
 * Holds single or multi-image batch loads & pulls out sample meme garments.
 */
export const LaundryBasketFixture: React.FC<LaundryBasketFixtureProps> = ({
  media,
  pdfLoad,
  queue,
  activeQueueIndex,
  isProcessing,
  isGeneratingSample,
  onFilesSelected,
  onSelectQueueItem,
  onRemoveQueueItem,
  onLoadSampleImage,
  onLoadSampleVideo,
  onLoadSampleBlurryImage,
  onLoadSamplePdf,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="w-full max-w-[250px] flex flex-col">
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/*,video/*,application/pdf,.pdf"
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length > 0) onFilesSelected(files);
          e.target.value = '';
        }}
      />

      {/* Sample Garment Tags sticking out of the top of the basket */}
      <div className="flex items-end gap-1 px-1.5 -mb-1 relative z-10">
        <button
          type="button"
          disabled={isProcessing || isGeneratingSample}
          onClick={onLoadSampleImage}
          className="neo-btn px-1.5 py-1.5 font-mono text-[9px] font-bold uppercase flex items-center gap-1 -rotate-2 whitespace-nowrap"
          style={{
            backgroundColor: '#FFE600',
            color: '#111111',
          }}
          title="Load sample meme image"
        >
          <ImageIcon size={10} />
          MEME IMG
        </button>

        <button
          type="button"
          disabled={isProcessing || isGeneratingSample}
          onClick={onLoadSampleBlurryImage}
          className="neo-btn px-1.5 py-1.5 font-mono text-[9px] font-bold uppercase flex items-center gap-1 rotate-1 whitespace-nowrap"
          style={{
            backgroundColor: '#22C55E',
            color: '#111111',
          }}
          title="Load low-res blurry JPEG sample to test Clarify 4x"
        >
          <Sparkles size={10} />
          BLUR
        </button>

        <button
          type="button"
          disabled={isProcessing || isGeneratingSample}
          onClick={onLoadSampleVideo}
          className="neo-btn px-1.5 py-1.5 font-mono text-[9px] font-bold uppercase flex items-center gap-1 rotate-2 whitespace-nowrap"
          style={{
            backgroundColor: '#00E5FF',
            color: '#111111',
          }}
          title="Load sample meme video"
        >
          <Film size={10} />
          {isGeneratingSample ? 'WAIT...' : 'MEME VID'}
        </button>

        <button
          type="button"
          disabled={isProcessing || isGeneratingSample}
          onClick={onLoadSamplePdf}
          className="neo-btn px-1.5 py-1.5 font-mono text-[9px] font-bold uppercase flex items-center gap-1 -rotate-1 whitespace-nowrap"
          style={{
            backgroundColor: '#FF5416',
            color: '#111111',
          }}
          title="Load sample multi-page PDF to test PDF Spin"
        >
          <FileText size={10} />
          PDF
        </button>
      </div>

      {/* Basket Rim */}
      <div
        className="h-4 rounded-sm relative z-20"
        style={{
          backgroundColor: 'var(--basket-rim)',
          border: '3px solid var(--ink)',
          boxShadow: '4px 4px 0 var(--shadow-color)',
        }}
      />

      {/* Basket Body */}
      <div
        className="p-3 relative z-10"
        style={{
          backgroundColor: 'var(--basket-body)',
          color: 'var(--ui-text)',
          border: '3px solid var(--ink)',
          borderTop: 'none',
          boxShadow: '5px 5px 0 var(--shadow-color)',
        }}
      >
        {/* Woven ventilation slots */}
        <div className="grid grid-cols-4 gap-1.5 mb-2.5">
          {[0, 1, 2, 3].map((slot) => (
            <div
              key={slot}
              className="h-2 rounded-full"
              style={{ backgroundColor: 'var(--ink)', opacity: 0.45 }}
            />
          ))}
        </div>

        <button
          type="button"
          disabled={isProcessing || isGeneratingSample}
          onClick={() => inputRef.current?.click()}
          className="neo-btn w-full py-2 px-2.5 font-bold text-xs uppercase flex items-center justify-center gap-1.5"
          style={{
            backgroundColor: 'var(--active-accent)',
            color: '#111111',
          }}
        >
          <Upload size={14} />
          {queue.length > 1
            ? `BATCH (${queue.length}/12)`
            : media || pdfLoad
            ? 'CHANGE LOAD'
            : 'LOAD BASKET'}
        </button>

        {pdfLoad ? (
          <div className="mt-2 neo-card p-2 flex items-center gap-2 font-mono text-[10px] text-adaptive">
            <FileText size={16} className="shrink-0" />
            <div className="min-w-0">
              <p title={pdfLoad.file.name} className="font-bold truncate">{pdfLoad.file.name}</p>
              <p>{pdfLoad.pageCount} {pdfLoad.pageCount === 1 ? 'PAGE' : 'PAGES'} · {(pdfLoad.file.size / 1_048_576).toFixed(2)} MB</p>
            </div>
          </div>
        ) : queue.length > 1 ? (
          <div
            className="mt-2 p-1.5 border-2 font-mono text-[10px] leading-tight flex flex-col gap-1 max-h-[112px] overflow-y-auto"
            style={{
              borderColor: 'var(--ink)',
              backgroundColor: 'var(--ui-card)',
              color: 'var(--ui-text)',
            }}
          >
            <div className="font-bold uppercase text-[9px] opacity-75">
              BULK QUEUE ({queue.length} IMAGES)
            </div>
            {queue.map((item, idx) => {
              const active = idx === activeQueueIndex;
              return (
                <div
                  key={`${item.file.name}-${idx}`}
                  className="flex items-center justify-between gap-1 px-1 py-0.5 border"
                  style={{
                    borderColor: 'var(--ink)',
                    backgroundColor: active ? 'var(--active-accent)' : 'var(--ui-subtle)',
                    color: active ? '#111111' : 'var(--ui-text)',
                  }}
                >
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => {
                      playMechanicalClick(660);
                      onSelectQueueItem(idx);
                    }}
                    className="truncate text-left flex-1 font-bold"
                    title={item.file.name}
                  >
                    {idx + 1}. {item.file.name}
                  </button>
                  <button
                    type="button"
                    disabled={isProcessing}
                    aria-label={`Remove ${item.file.name}`}
                    onClick={() => {
                      playMechanicalClick(560);
                      onRemoveQueueItem(idx);
                    }}
                    className="shrink-0 opacity-80 hover:opacity-100 disabled:opacity-30"
                  >
                    <X size={11} />
                  </button>
                </div>
              );
            })}
          </div>
        ) : media ? (
          <div
            className="mt-2 p-1.5 border-2 font-mono text-[10px] leading-tight"
            style={{
              borderColor: 'var(--ink)',
              backgroundColor: 'var(--ui-card)',
              color: 'var(--ui-text)',
            }}
          >
            <div className="font-bold truncate">{media.file.name}</div>
            <div className="opacity-80 mt-0.5">
              {media.width}×{media.height} • {media.sizeMB.toFixed(2)} MB
            </div>
          </div>
        ) : (
          <p className="font-mono text-[10px] mt-2 leading-snug text-adaptive opacity-90">
            Load 1–12 images, GIF/video, or a static PDF — or pull a sample tag.
          </p>
        )}
      </div>
    </div>
  );
};

interface WallDispenserRackFixtureProps {
  media: LoadedMedia | null;
  pdfTarget?: Omit<PdfTargetFieldProps, 'presets' | 'disabled'>;
  cycle: LaundryCycle;
  onChangeCycle: (c: LaundryCycle) => void;
  clarify: ClarifyOptions;
  onChangeClarify: (next: ClarifyOptions) => void;
  targetMB: number;
  onChangeTargetMB: (mb: number) => void;
  imageFormat: ImageOutputFormat;
  onChangeImageFormat: (fmt: ImageOutputFormat) => void;
  videoFormat: VideoOutputFormat;
  onChangeVideoFormat: (fmt: VideoOutputFormat) => void;
  onHoverCycle?: (cycle: LaundryCycle | null) => void;
  isProcessing: boolean;
}

const TARGET_PRESETS = [0.2, 0.5, 1.0, 2.0, 5.0, 8.0];

/**
 * Diegetic Wall-Mounted Detergent Dispenser, Digital MB Scale & Drain Valve Unit
 * fixed on the right tiled wall of the Laundromat room.
 */
export const WallDispenserRackFixture: React.FC<WallDispenserRackFixtureProps> = ({
  media,
  pdfTarget,
  cycle,
  onChangeCycle,
  clarify,
  onChangeClarify,
  targetMB,
  onChangeTargetMB,
  imageFormat,
  onChangeImageFormat,
  videoFormat,
  onChangeVideoFormat,
  onHoverCycle,
  isProcessing,
}) => {
  if (pdfTarget) return <PdfTargetField {...pdfTarget} presets={TARGET_PRESETS} disabled={isProcessing} />;
  const isVideo = media?.kind === 'video';
  const spinEnabled =
    cycle === 'spin' || cycle === 'both' || (cycle === 'clarify' && clarify.withSpin);
  const activeKind = media?.kind ?? 'image';

  return (
    <div className="w-full flex flex-col gap-3 relative">
      {/* Wall Pipe Connecting Dispenser to Machine */}
      <div
        className="hidden lg:block absolute -left-6 top-12 w-6 h-3"
        style={{
          backgroundColor: 'var(--pipe)',
          borderTop: '3px solid var(--ink)',
          borderBottom: '3px solid var(--ink)',
        }}
      />

      {/* UNIT 01: DETERGENT POD DISPENSER (SELECT CYCLE) */}
      <div className="neo-card p-3">
        <div
          className="flex items-center justify-between border-b-2 pb-1.5 mb-2.5"
          style={{ borderColor: 'var(--ink)' }}
        >
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-adaptive">
            01 // DETERGENT PODS
          </span>
          <Droplets size={14} className="text-adaptive" />
        </div>

        <div className="grid grid-cols-2 gap-2">
          {[
            {
              id: 'wash' as const,
              title: 'WASH',
              sub: 'BG AI',
              color: 'var(--wash-accent)',
              disabled: false,
            },
            {
              id: 'spin' as const,
              title: 'SPIN',
              sub: 'MB',
              color: 'var(--spin-accent)',
              disabled: false,
            },
            {
              id: 'both' as const,
              title: 'BOTH',
              sub: 'FULL',
              color: 'var(--both-accent)',
              disabled: false,
            },
            {
              id: 'clarify' as const,
              title: 'CLARIFY',
              sub: isVideo ? 'IMG ONLY' : 'HD 4X',
              color: 'var(--clarify-accent)',
              disabled: isVideo,
            },
          ].map((pod) => {
            const active = cycle === pod.id;
            return (
              <button
                key={pod.id}
                type="button"
                disabled={isProcessing || pod.disabled}
                onClick={() => {
                  playMechanicalClick(740);
                  onChangeCycle(pod.id);
                }}
                onMouseEnter={() => onHoverCycle?.(pod.id)}
                onMouseLeave={() => onHoverCycle?.(null)}
                onFocus={() => onHoverCycle?.(pod.id)}
                onBlur={() => onHoverCycle?.(null)}
                title={
                  pod.disabled
                    ? 'Clarify enhancement currently supports images only'
                    : undefined
                }
                className="neo-btn p-2 flex flex-col items-center text-center relative disabled:opacity-45 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: active ? pod.color : 'var(--ui-subtle)',
                  color: active ? '#111111' : 'var(--ui-text)',
                }}
              >
                <span
                  className="w-5 h-1.5 mb-1.5"
                  style={{
                    backgroundColor: active ? '#111111' : pod.color,
                    border: '1px solid #111111',
                  }}
                />
                <span className="font-extrabold text-[11px] leading-none">{pod.title}</span>
                <span className="font-mono text-[9px] mt-1 opacity-85">{pod.sub}</span>
              </button>
            );
          })}
        </div>

        {cycle === 'clarify' && (
          <div
            className="mt-2.5 pt-2.5 border-t-2 border-dashed flex flex-col gap-2"
            style={{ borderColor: 'var(--ink)' }}
          >
            <div className="grid grid-cols-3 gap-1">
              {(['auto', 'steam', 'ai'] as ClarifyEngineMode[]).map((m) => {
                const selected = clarify.mode === m;
                const label = m === 'ai' ? 'AI 4X' : m.toUpperCase();
                return (
                  <button
                    key={m}
                    type="button"
                    disabled={isProcessing}
                    onClick={() => {
                      playMechanicalClick(720);
                      onChangeClarify({ ...clarify, mode: m });
                    }}
                    className="neo-btn py-1 font-mono text-[10px] font-bold uppercase"
                    style={{
                      backgroundColor: selected ? 'var(--clarify-accent)' : 'var(--ui-subtle)',
                      color: selected ? '#111111' : 'var(--ui-text)',
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => {
                  playMechanicalClick(680);
                  onChangeClarify({ ...clarify, withWash: !clarify.withWash });
                }}
                className="neo-btn py-1 px-1.5 font-mono text-[10px] font-bold uppercase"
                style={{
                  backgroundColor: clarify.withWash ? 'var(--wash-accent)' : 'var(--ui-subtle)',
                  color: clarify.withWash ? '#111111' : 'var(--ui-text)',
                }}
              >
                {clarify.withWash ? '[✓] + BG AI' : '[ ] + BG AI'}
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => {
                  playMechanicalClick(680);
                  onChangeClarify({ ...clarify, withSpin: !clarify.withSpin });
                }}
                className="neo-btn py-1 px-1.5 font-mono text-[10px] font-bold uppercase"
                style={{
                  backgroundColor: clarify.withSpin ? 'var(--spin-accent)' : 'var(--ui-subtle)',
                  color: clarify.withSpin ? '#111111' : 'var(--ui-text)',
                }}
              >
                {clarify.withSpin ? '[✓] + TARGET MB' : '[ ] + TARGET MB'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* UNIT 02: DIGITAL WEIGHT SCALE (TARGET IN MB) */}
      <div
        className="neo-card p-3 transition-opacity"
        style={{ opacity: spinEnabled ? 1 : 0.6 }}
      >
        <div
          className="flex items-center justify-between border-b-2 pb-1.5 mb-2.5"
          style={{ borderColor: 'var(--ink)' }}
        >
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-adaptive">
            02 // WEIGHT SCALE (MB)
          </span>
          <Gauge size={14} className="text-adaptive" />
        </div>

        {/* Scale Digital LCD */}
        <div
          className="p-2 mb-2 flex items-center gap-1.5"
          style={{
            backgroundColor: '#0B1014',
            border: '2.5px solid var(--ink)',
          }}
        >
          <button
            type="button"
            disabled={!spinEnabled || isProcessing}
            onClick={() => {
              playMechanicalClick(620);
              onChangeTargetMB(Math.max(0.05, Number((targetMB - 0.25).toFixed(2))));
            }}
            className="px-2 py-1 font-mono font-bold text-xs border border-slate-600 text-white hover:bg-slate-800 disabled:opacity-40"
          >
            -
          </button>
          <input
            type="number"
            min={0.05}
            max={50}
            step={0.05}
            disabled={!spinEnabled || isProcessing}
            value={targetMB}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              if (!Number.isNaN(val)) {
                onChangeTargetMB(Math.max(0.05, Math.min(50, val)));
              }
            }}
            className="w-full bg-transparent text-center font-mono font-bold text-sm outline-none"
            style={{ color: 'var(--active-accent)' }}
          />
          <span className="font-mono text-[11px] font-bold text-slate-300 pr-1">MB</span>
          <button
            type="button"
            disabled={!spinEnabled || isProcessing}
            onClick={() => {
              playMechanicalClick(760);
              onChangeTargetMB(Math.min(50, Number((targetMB + 0.25).toFixed(2))));
            }}
            className="px-2 py-1 font-mono font-bold text-xs border border-slate-600 text-white hover:bg-slate-800 disabled:opacity-40"
          >
            +
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {TARGET_PRESETS.map((preset) => {
            const active = Math.abs(targetMB - preset) < 0.01 && spinEnabled;
            return (
              <button
                key={preset}
                type="button"
                disabled={!spinEnabled || isProcessing}
                onClick={() => {
                  playMechanicalClick(700);
                  onChangeTargetMB(preset);
                }}
                className="neo-btn py-1 font-mono text-[10px] font-bold"
                style={{
                  backgroundColor: active ? 'var(--spin-accent)' : 'var(--ui-subtle)',
                  color: active ? '#111111' : 'var(--ui-text)',
                }}
              >
                {preset}MB
              </button>
            );
          })}
        </div>
      </div>

      {/* UNIT 03: DRAIN VALVE FORMAT SELECTOR */}
      <div className="neo-card p-3">
        <div
          className="flex items-center justify-between border-b-2 pb-1.5 mb-2.5"
          style={{ borderColor: 'var(--ink)' }}
        >
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-adaptive">
            03 // OUTPUT VALVE ({activeKind.toUpperCase()})
          </span>
          <Wrench size={14} className="text-adaptive" />
        </div>

        {activeKind === 'image' ? (
          <div className="flex flex-col gap-1.5">
            {[
              { id: 'webp' as const, label: 'WebP Transparent', tag: 'BEST MB' },
              { id: 'png' as const, label: 'PNG Transparent', tag: 'PNG' },
              { id: 'jpeg' as const, label: 'JPG Solid White', tag: 'JPG' },
            ].map((fmt) => {
              const active = imageFormat === fmt.id;
              return (
                <button
                  key={fmt.id}
                  type="button"
                  disabled={isProcessing}
                  onClick={() => {
                    playMechanicalClick(660);
                    onChangeImageFormat(fmt.id);
                  }}
                  className="neo-btn px-2.5 py-1.5 text-[11px] font-bold flex items-center justify-between"
                  style={{
                    backgroundColor: active ? 'var(--active-accent)' : 'var(--ui-subtle)',
                    color: active ? '#111111' : 'var(--ui-text)',
                  }}
                >
                  <span>{fmt.label}</span>
                  <span className="font-mono text-[9px]">{fmt.tag}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            {[
              { id: 'gif' as const, label: 'GIF Transparent', tag: 'MEME' },
              { id: 'webm' as const, label: 'WebM Transparent', tag: 'ALPHA' },
              { id: 'greenscreen' as const, label: 'Green Screen', tag: '#00FF00' },
            ].map((fmt) => {
              const active = videoFormat === fmt.id;
              return (
                <button
                  key={fmt.id}
                  type="button"
                  disabled={isProcessing}
                  onClick={() => {
                    playMechanicalClick(660);
                    onChangeVideoFormat(fmt.id);
                  }}
                  className="neo-btn px-2.5 py-1.5 text-[11px] font-bold flex items-center justify-between"
                  style={{
                    backgroundColor: active ? 'var(--active-accent)' : 'var(--ui-subtle)',
                    color: active ? '#111111' : 'var(--ui-text)',
                  }}
                >
                  <span>{fmt.label}</span>
                  <span className="font-mono text-[9px]">{fmt.tag}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
