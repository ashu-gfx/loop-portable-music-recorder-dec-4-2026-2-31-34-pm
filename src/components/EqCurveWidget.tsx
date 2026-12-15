import { useEffect, useState } from 'react';
import { computeEqCurvePath } from '../utils/scrollChoreography';

interface EqCurveWidgetProps {
  knobA: number;
  knobB: number;
  onCyclePreset: () => void;
  presetName: string;
}

export function EqCurveWidget({
  knobA,
  knobB,
  onCyclePreset,
  presetName,
}: EqCurveWidgetProps) {
  const [phase, setPhase] = useState(0.4);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) return;

    const timer = window.setInterval(() => {
      setPhase((p) => (p + 0.08) % (Math.PI * 2));
    }, 80);

    return () => window.clearInterval(timer);
  }, []);

  const pathD = computeEqCurvePath(knobA, knobB, phase);

  return (
    <button
      type="button"
      onClick={onCyclePreset}
      aria-label={`Filter curve preset: ${presetName}. Click to cycle preset`}
      title={`Preset: ${presetName} — click to cycle`}
      className="group relative w-[112px] h-[88px] md:w-[132px] md:h-[104px] flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111113]"
    >
      {/* Left Bracket [ */}
      <span
        aria-hidden="true"
        className="absolute left-0 top-0 bottom-0 w-3 border-l-[1.5px] border-t-[1.5px] border-b-[1.5px] border-[#9B968B] group-hover:border-[#141416] transition-colors"
      />
      {/* Right Bracket ] */}
      <span
        aria-hidden="true"
        className="absolute right-0 top-0 bottom-0 w-3 border-r-[1.5px] border-t-[1.5px] border-b-[1.5px] border-[#9B968B] group-hover:border-[#141416] transition-colors"
      />

      <svg
        viewBox="0 0 120 80"
        className="w-[88%] h-[82%] overflow-visible"
        aria-hidden="true"
      >
        <path
          d={pathD}
          fill="none"
          stroke="#EE5550"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
