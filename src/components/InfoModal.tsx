import { X } from 'lucide-react';
import { InfoSectionKey } from './Navbar';

interface InfoModalProps {
  section: InfoSectionKey | null;
  onClose: () => void;
  onBuyNow: () => void;
}

const SECTION_CONTENT: Record<
  InfoSectionKey,
  {
    kicker: string;
    title: string;
    body: string;
    items: Array<{ label: string; detail: string }>;
  }
> = {
  products: {
    kicker: 'Hardware Architecture',
    title: 'LOOP Portable Recorder',
    body: 'Machined anodized aluminum chassis with tactile rotary encoders, four mechanical transport keys, and studio-grade internal preamps.',
    items: [
      { label: 'Battery Life', detail: '60 hours continuous field recording via USB-C fast charge' },
      { label: 'Chassis Weight', detail: '258g pocket-ready sculpted aluminum enclosure' },
      { label: 'Frequency Response', detail: '10–5000Hz warm analog-voiced capture engine' },
      { label: 'Onboard DSP', detail: '300+ curated presets, tape saturation, and stereo reverb' },
    ],
  },
  company: {
    kicker: 'Design Studio',
    title: 'Built for Spontaneous Sound',
    body: 'LOOP strips away menus and touchscreens in favor of pure muscle memory—every knob and transport key stays right under your thumb.',
    items: [
      { label: 'Zero-Menu Workflow', detail: 'Boot to record in under 0.4 seconds from standby' },
      { label: 'Tactile Controls', detail: 'Stepped rotary crown and dual continuous filter pots' },
      { label: 'Built to Travel', detail: 'Reinforced side grip ribs and recessed acoustic speaker grille' },
    ],
  },
  faq: {
    kicker: 'Frequently Asked Questions',
    title: 'Everything About LOOP',
    body: 'Answers about recording formats, battery endurance, and preset management.',
    items: [
      {
        label: 'How do I transfer tracks to my DAW?',
        detail: 'Connect via USB-C for instant drag-and-drop 24-bit WAV stems.',
      },
      {
        label: 'Can I customize the 300+ presets?',
        detail: 'Yes. Turn the left and right rotary dials to sculpt filter slope and mix depth live.',
      },
      {
        label: 'Does it have an internal microphone and speaker?',
        detail: 'Yes—a low-noise MEMS condenser pair plus the front 5-slot acoustic monitor speaker.',
      },
    ],
  },
  support: {
    kicker: 'Customer Care',
    title: 'Firmware & Hardware Support',
    body: 'Every LOOP unit includes firmware updates, preset packs, and direct hardware replacement coverage.',
    items: [
      { label: 'Warranty', detail: '2-year global hardware warranty on chassis, knobs, and battery' },
      { label: 'Firmware v2.4', detail: 'Includes 40 new lo-fi tape and spatial room presets' },
      { label: 'Direct Help', detail: 'support@loop-audio.studio · 24h response time' },
    ],
  },
};

export function InfoModal({ section, onClose, onBuyNow }: InfoModalProps) {
  if (!section) return null;
  const content = SECTION_CONTENT[section];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={content.title}
    >
      <div className="w-full max-w-lg bg-[#F5F5F7] text-[#141416] p-7 md:p-9 shadow-2xl border border-black/10">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-black/10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.12em] text-[#6E6E73]">
              {content.kicker}
            </p>
            <h2 className="font-display text-2xl font-semibold tracking-tight mt-1">
              {content.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-[#52525B] hover:text-[#141416] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-[#4A4A50] leading-relaxed mt-5">{content.body}</p>

        <div className="mt-6 divide-y divide-black/8 border-y border-black/8">
          {content.items.map((item) => (
            <div key={item.label} className="py-3.5 flex flex-col gap-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#141416]">
                {item.label}
              </span>
              <span className="text-sm text-[#52525B]">{item.detail}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-xs font-medium text-[#141416] hover:bg-black/5 transition-colors cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onBuyNow();
            }}
            className="px-5 py-2.5 bg-[#EE5550] hover:bg-[#DC433E] text-white text-xs font-medium transition-colors cursor-pointer"
          >
            $299 — Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}
