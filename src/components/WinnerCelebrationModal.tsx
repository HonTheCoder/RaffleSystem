import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Crown, Sparkles, Trophy, X } from 'lucide-react';
import { HostCharacter3D } from './HostCharacter3D';
import type { Winner } from '../lib/raffle';
import { selectWinnerDance } from '../lib/winnerDance';
import { WINNER_ENTRANCE_MS } from '../lib/drawSequence';

interface Props {
  winner: Winner;
  eventTitle: string;
  mascot: string;
  accent: string;
  animated: boolean;
  expressions: boolean;
  onContinue: () => void;
  /** Play fanfare, upbeat music and confetti exactly when the entrance lands. */
  onImpact: () => void;
}

/** The real selection was recorded before this purely decorative celebration opened. */
export function WinnerCelebrationModal({ winner, eventTitle, mascot, accent, animated, expressions, onContinue, onImpact }: Props) {
  const continueRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const launchRef = useRef<HTMLDivElement>(null);
  // Chosen exactly once per new winner modal; dance and reveal use the same clip.
  const [selectedDance] = useState(selectWinnerDance);
  const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const doWhirl = animated && !reducedMotion;
  const [landed, setLanded] = useState(false);
  const landedRef = useRef(false);
  const onImpactRef = useRef(onImpact);
  onImpactRef.current = onImpact;
  const land = () => {
    if (landedRef.current) return;
    landedRef.current = true;
    setLanded(true);
    onImpactRef.current();
  };
  useLayoutEffect(() => {
    if (!doWhirl || !dialogRef.current || !launchRef.current) return;
    // Match the actual responsive dialog dimensions before the browser paints.
    // The rotating layer remains a lightweight card without a live WebGL canvas.
    const { width, height } = dialogRef.current.getBoundingClientRect();
    launchRef.current.style.width = `${width}px`;
    launchRef.current.style.height = `${height}px`;
  }, [doWhirl]);

  useEffect(() => {
    // Animation events can be suppressed on iOS, background tabs and reduced-motion
    // browsers; the fallback ensures the winner is announced exactly once.
    const fallback = window.setTimeout(land, doWhirl ? WINNER_ENTRANCE_MS + 100 : 0);
    return () => window.clearTimeout(fallback);
    // The winner modal only mounts once per draw.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const previous = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const background = document.querySelector<HTMLElement>('.main-shell');
    const sidebar = document.querySelector<HTMLElement>('.sidebar');
    const prevBackgroundInert = background?.inert;
    const prevSidebarInert = sidebar?.inert;
    document.body.style.overflow = 'hidden';
    if(background)background.inert = true;
    if(sidebar)sidebar.inert = true;
    dialogRef.current?.focus({preventScroll:true});
    return () => {
      document.body.style.overflow = previous;
      if(background)background.inert = prevBackgroundInert ?? false;
      if(sidebar)sidebar.inert = prevSidebarInert ?? false;
      previousFocus?.focus({preventScroll:true});
    };
  }, []);

  useEffect(() => { if (landed) continueRef.current?.focus({ preventScroll: true }); }, [landed]);

  useEffect(() => {
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') onContinue(); };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [onContinue]);

  return (
    <div className={"victory-backdrop" + (landed ? " victory-impact" : "")} role="presentation">
      {doWhirl && !landed && (
        <div className="victory-launch-layer" aria-hidden="true">
          <div ref={launchRef} className="victory-launch-grow"
            style={{ '--victory-entrance-duration': `${WINNER_ENTRANCE_MS}ms` } as React.CSSProperties}
            onAnimationEnd={e => {
              if (e.target === e.currentTarget && e.animationName === 'victory-launch-grow-in') land();
            }}>
            <div className="victory-launch-turn">
              <div className="victory-launch-card">
                <div className="victory-launch-mark"><Sparkles size={48} strokeWidth={1.4} /></div>
                <span>WINNER MOMENT</span>
              </div>
            </div>
          </div>
        </div>
      )}
      <section ref={dialogRef} tabIndex={-1}
        className={'victory-dialog victory-revealed' + (landed ? ' victory-landed' : ' victory-pending')}
        role="dialog" aria-modal="true" aria-label="Winner announcement">
        <div className="victory-radiance" aria-hidden="true" />
        <div className="victory-topline">
          <span className="victory-kicker"><Sparkles size={15} /> PULLTHELEVER / WINNER MOMENT</span>
          <span className="victory-draw-id">DRAW {String(winner.drawNumber).padStart(2, '0')}</span>
        </div>
        <button type="button" className="victory-close" aria-label="Close winner announcement" onClick={onContinue}><X size={21}/></button>
        <div className={'victory-content' + (mascot === 'none' ? ' victory-content--solo' : '')}>
          {mascot !== 'none' ? (
            <div className="victory-character" aria-label="3D Host celebrating the winner">
              <div className="victory-character-halo" aria-hidden="true" />
              {landed && <HostCharacter3D phase="victory" accent={accent} dance={true} expressions={expressions} presentation presentationStage="reveal" presentationMotion={animated} presentationDance={selectedDance} />}
              <span className="victory-character-label">THE HOST PRESENTS YOUR WINNER</span>
            </div>
          ) : (
            <div className="victory-symbol" aria-hidden="true"><Trophy size={82} strokeWidth={1.2}/></div>
          )}
          <div className="victory-copy">
            <span className="victory-event">{eventTitle}</span>
            <div className="victory-emblem" aria-hidden="true"><Crown size={28} strokeWidth={1.5}/></div>
            <p className="victory-eyebrow">THE LUCKY WINNER IS</p>
            <h2 id="victory-heading" className="victory-heading" aria-live="polite">Congratulations!</h2>
            <div id="victory-description" className="victory-name-frame" aria-live="polite" aria-atomic="true">
              {landed && <strong className="victory-name">{winner.name}</strong>}
            </div>
            <p className="victory-subcopy">A moment worth celebrating.</p>
            <button ref={continueRef} type="button" className="victory-continue" onClick={onContinue}>Continue the raffle <ArrowRight size={18}/></button>
          </div>
        </div>
      </section>
    </div>
  );
}
