import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { loopAudio } from './audio/loopSynth';
import { CartDrawer } from './components/CartDrawer';
import { EqCurveWidget } from './components/EqCurveWidget';
import { InfoModal } from './components/InfoModal';
import { LoopCanvas } from './components/LoopCanvas';
import { InfoSectionKey, Navbar } from './components/Navbar';
import { TransportSymbol } from './three/proceduralTextures';

gsap.registerPlugin(ScrollTrigger);

const PRESETS = [
  { name: 'Warm Analog', knobA: 0.36, knobB: 0.5 },
  { name: 'Tape Echo', knobA: 0.72, knobB: 0.78 },
  { name: 'Studio Crisp', knobA: 0.18, knobB: 0.3 },
] as const;

export default function App() {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const warmBgRef = useRef<HTMLDivElement | null>(null);
  const scrollProgressRef = useRef(0);
  const triggerRenderRef = useRef<(() => void) | null>(null);

  const [cartOpen, setCartOpen] = useState(false);
  const [cartQty, setCartQty] = useState(0);
  const [finish, setFinish] = useState<'Matte Charcoal' | 'Studio Graphite'>('Matte Charcoal');
  const [activeInfoSection, setActiveInfoSection] = useState<InfoSectionKey | null>(null);

  const [presetIdx, setPresetIdx] = useState(0);
  const [knobA, setKnobA] = useState<number>(PRESETS[0].knobA);
  const [knobB, setKnobB] = useState<number>(PRESETS[0].knobB);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  const handleScrollPoseChange = useCallback((warmMix: number) => {
    if (warmBgRef.current) {
      warmBgRef.current.style.opacity = String(Math.max(0, Math.min(1, warmMix)));
    }
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: pageRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
          triggerRenderRef.current?.();
        },
      });

      // Subtle entrance stagger for hero copy
      gsap.from('[data-hero-reveal]', {
        y: 18,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, pageRef);

    return () => {
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    return () => {
      loopAudio.dispose();
    };
  }, []);

  const handleTransportAction = useCallback((symbol: TransportSymbol) => {
    loopAudio.playMechanicalClick(symbol === 'rec' ? 760 : 620);
    if (symbol === 'play') {
      const playing = loopAudio.togglePlayback(true);
      setIsPlaying(playing);
    } else if (symbol === 'pause') {
      loopAudio.togglePlayback(false);
      setIsPlaying(false);
      setIsRecording(false);
    } else if (symbol === 'rec') {
      loopAudio.triggerRecordCue();
      setIsRecording((prev) => !prev);
    } else if (symbol === 'prev') {
      loopAudio.rewindStep();
    }
  }, []);

  const handleKnobChange = useCallback((which: 'left' | 'right', nextValue: number) => {
    loopAudio.playMechanicalClick(540);
    if (which === 'left') {
      setKnobA(nextValue);
      loopAudio.setKnobParams(nextValue, knobB);
    } else {
      setKnobB(nextValue);
      loopAudio.setKnobParams(knobA, nextValue);
    }
  }, [knobA, knobB]);

  const handleCyclePreset = useCallback(() => {
    loopAudio.playMechanicalClick(680);
    setPresetIdx((prev) => {
      const nextIdx = (prev + 1) % PRESETS.length;
      const preset = PRESETS[nextIdx];
      setKnobA(preset.knobA);
      setKnobB(preset.knobB);
      loopAudio.setKnobParams(preset.knobA, preset.knobB);
      return nextIdx;
    });
  }, []);

  const handleBuyNow = useCallback(() => {
    setCartQty((q) => (q === 0 ? 1 : q));
    setCartOpen(true);
  }, []);

  const handleScrollTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div ref={pageRef} className="relative min-h-[300vh] w-full selection:bg-[#EE5550] selection:text-white">
      {/* Studio Backdrop Layers (Cool Gray -> Warm Golden Cream) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 64% 48%, #EDEDEF 0%, #DFDFE2 48%, #CECED3 100%)',
        }}
      />
      <div
        ref={warmBgRef}
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none opacity-0"
        style={{
          background:
            'radial-gradient(circle at 82% 76%, #F6E2AE 0%, #FAF0D3 45%, #FCF9F0 100%)',
        }}
      />

      {/* Interactive 3D Hardware Viewport */}
      <LoopCanvas
        scrollProgressRef={scrollProgressRef}
        knobA={knobA}
        knobB={knobB}
        isPlaying={isPlaying}
        isRecording={isRecording}
        onTransportAction={handleTransportAction}
        onKnobChange={handleKnobChange}
        onScrollPoseChange={handleScrollPoseChange}
        triggerRenderRef={triggerRenderRef}
      />

      {/* Pinned Top Bar */}
      <Navbar
        cartCount={cartQty}
        onOpenSection={setActiveInfoSection}
        onAddToCart={handleBuyNow}
        onScrollTop={handleScrollTop}
      />

      {/* Scroll-Choreographed Editorial Sections */}
      <main className="relative z-20 pointer-events-none">
        {/* SECTION 1: HERO */}
        <section
          aria-label="Hero"
          className="relative h-screen min-h-[640px] w-full flex flex-col justify-between pt-20 md:pt-24 pb-8 md:pb-10 px-7 md:px-16 lg:px-24"
        >
          <div className="pt-2 md:my-auto max-w-md md:pt-6">
            <p
              data-hero-reveal
              className="text-[11px] font-semibold tracking-[0.06em] uppercase text-[#6E6E73] mb-2.5"
            >
              NEW
            </p>
            <h1
              data-hero-reveal
              className="font-display text-[42px] sm:text-[48px] md:text-[54px] lg:text-[58px] font-medium leading-[1.06] tracking-[-0.03em] text-[#111113] text-balance"
            >
              Record
              <br />
              music easily
              <br />
              on the go.
            </h1>
            <div data-hero-reveal className="mt-7 pointer-events-auto inline-block">
              <button
                type="button"
                onClick={handleBuyNow}
                className="px-6 py-2.5 bg-[#EE5550] hover:bg-[#DC433E] active:bg-[#C93934] text-white text-[13px] font-medium tracking-[0.01em] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111113]"
              >
                $299 - Buy Now
              </button>
            </div>
          </div>

          <div data-hero-reveal className="max-w-[205px]">
            <p className="text-[10px] leading-[1.45] tracking-[0.025em] uppercase text-[#7E7E84]">
              This concept was made by Andrew Ehrensperger using 100% Spline and Webflow
            </p>
          </div>
        </section>

        {/* SECTION 2: READY. STEADY. RECORD. */}
        <section
          aria-label="Hardware Specifications"
          className="relative h-screen min-h-[680px] w-full pt-24 md:pt-28 px-7 md:px-16 lg:px-24"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-4">
              <h2 className="font-display text-[38px] sm:text-[44px] md:text-[50px] font-medium leading-[1.06] tracking-[-0.03em] text-[#111113]">
                Ready.
                <br />
                Steady.
                <br />
                Record.
              </h2>
            </div>

            <div className="md:col-span-4 md:pt-2">
              <p className="max-w-[200px] text-[11px] font-medium leading-[1.45] tracking-[0.02em] uppercase text-[#242427]">
                It&apos;s really that easy. Simply take it on the go and you&apos;re to record.
              </p>
            </div>

            <div className="md:col-span-4 md:pt-2 md:justify-self-end w-full max-w-[240px]">
              <dl className="grid grid-cols-2 gap-y-1.5 gap-x-6 text-[13px]">
                <dt className="uppercase tracking-[0.04em] text-[#7A7A80] text-[12px]">
                  Battery
                </dt>
                <dd className="text-right font-medium text-[#18181B] tabular-nums">
                  60h
                </dd>

                <dt className="uppercase tracking-[0.04em] text-[#7A7A80] text-[12px]">
                  Weight
                </dt>
                <dd className="text-right font-medium text-[#18181B] tabular-nums">
                  258g
                </dd>

                <dt className="uppercase tracking-[0.04em] text-[#7A7A80] text-[12px]">
                  Quality
                </dt>
                <dd className="text-right font-medium text-[#18181B] tabular-nums">
                  10-5000Hz
                </dd>
              </dl>
            </div>
          </div>
        </section>

        {/* SECTION 3: 300+ PRESETS & EFFECTS */}
        <section
          aria-label="Presets and Effects"
          className="relative h-screen min-h-[680px] w-full flex flex-col justify-end pb-12 md:pb-16 px-7 md:px-16 lg:px-24"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
            <div className="md:col-span-4">
              <h2 className="font-display text-[38px] sm:text-[44px] md:text-[50px] font-medium leading-[1.06] tracking-[-0.03em] text-[#111113]">
                300+
                <br />
                Presets
                <br />
                &amp; Effects
              </h2>
            </div>

            <div className="md:col-span-4 pb-1">
              <p className="max-w-[200px] text-[11px] font-medium leading-[1.45] tracking-[0.02em] uppercase text-[#242427]">
                It&apos;s really that easy. Simply take it on the go and you&apos;re to record.
              </p>
            </div>

            <div className="md:col-span-4 md:justify-self-end pointer-events-auto">
              <EqCurveWidget
                knobA={knobA}
                knobB={knobB}
                onCyclePreset={handleCyclePreset}
                presetName={PRESETS[presetIdx].name}
              />
            </div>
          </div>
        </section>
      </main>

      {/* Interactive Cart Drawer */}
      <CartDrawer
        open={cartOpen}
        quantity={cartQty}
        finish={finish}
        onChangeQuantity={(n) => setCartQty(Math.max(0, n))}
        onChangeFinish={setFinish}
        onClose={() => setCartOpen(false)}
      />

      {/* Info Modal for Products / Company / FAQ / Support */}
      <InfoModal
        section={activeInfoSection}
        onClose={() => setActiveInfoSection(null)}
        onBuyNow={handleBuyNow}
      />
    </div>
  );
}
