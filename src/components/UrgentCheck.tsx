import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Check, Phone } from 'lucide-react';
import { cn } from '../lib/cn';
import { usePersistedState } from '../hooks/usePersistedState';
import { redFlags } from '../data/redFlags';
import { localEmergency, urgencyOf } from '../data/emergency';
import { CareCalls, NearbyHospitals, emptyCare, type CareContacts } from './MyCare';

/** She ticks what is happening; the most serious answer, with the numbers to call, is always one tap away. */
export default function UrgentCheck({ onViewHelplines }: { onViewHelplines: () => void }) {
  const [ticked, setTicked] = useState<string[]>([]);
  const [care] = usePersistedState<CareContacts>('sahej_care_contacts', emptyCare);
  const chosen = redFlags.filter(f => ticked.includes(f.id));
  const urgency = urgencyOf(chosen.map(f => f.severity));
  const emergency = localEmergency();
  const answer = useRef<HTMLDivElement>(null);
  const [answerSeen, setAnswerSeen] = useState(true);
  useEffect(() => {
    if (!answer.current) return;
    const watcher = new IntersectionObserver(([entry]) => setAnswerSeen(entry.isIntersecting));
    watcher.observe(answer.current);
    return () => watcher.disconnect();
  }, [urgency]);
  const thoughts = ticked.includes('selfharm');

  const group = (severity: 'now' | 'today', title: string) => (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold mb-2 px-1">{title}</legend>
      {redFlags.filter(f => f.severity === severity).map(f => {
        const on = ticked.includes(f.id);
        return (
          <label key={f.id} className={cn('relative flex items-start gap-3 rounded-2xl border p-4 cursor-pointer', on ? 'bg-brand-rose/10 border-brand-rose' : 'bg-brand-surface border-brand-ink/12')}>
            <input type="checkbox" checked={on} onChange={() => setTicked(on ? ticked.filter(id => id !== f.id) : [...ticked, f.id])} className="peer sr-only" />
            <span aria-hidden="true" className={cn('w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 mt-0.5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-clay', on ? 'bg-brand-rose border-brand-rose text-white' : 'border-brand-ink/40')}>
              {on && <Check className="w-4 h-4" strokeWidth={3} />}
            </span>
            <span>
              <span className="block text-base font-medium leading-snug">{f.title}</span>
              <span className="block text-sm text-brand-ink/80 mt-1">{f.detail}</span>
            </span>
          </label>
        );
      })}
    </fieldset>
  );

  return (
    <div className={cn('space-y-5', urgency && 'pb-20')}>
      <div>
        <h3 className="text-xl flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-brand-rose shrink-0" aria-hidden="true" />Is this urgent?</h3>
        <p className="text-sm text-brand-ink/80 mt-1">Tick anything that is happening to you or your baby now.</p>
      </div>

      <div role="status" ref={answer} className="scroll-mt-4">
        {urgency && (
          <section className={cn('rounded-3xl p-5 space-y-3 border', urgency === 'now' ? 'bg-brand-rose/12 border-brand-rose' : 'bg-lamp/20 border-lamp')}>
            <h4 className="text-xl">{urgency === 'now' ? 'Get medical help now' : 'Call your doctor today'}</h4>
            <p className="text-sm text-brand-ink">
              {urgency === 'now' ? "Don't wait to see if it passes. If you can, have someone stay with you." : 'If it gets worse, or you feel frightened, get help now instead.'}
            </p>
            {urgency === 'now' && (emergency ? (
              <a href={`tel:${emergency.number}`} className="flex items-center justify-center gap-2 w-full min-h-[56px] rounded-2xl bg-brand-rose text-white font-semibold press-effect">
                <Phone className="w-5 h-5" aria-hidden="true" />Call {emergency.number} for an ambulance
              </a>
            ) : (
              <button onClick={onViewHelplines} className="w-full min-h-[56px] rounded-2xl bg-brand-rose text-white font-semibold press-effect">Find my emergency number</button>
            ))}
            <CareCalls care={care} />
            {thoughts && <button onClick={onViewHelplines} className="w-full min-h-[52px] rounded-2xl border border-brand-rose text-brand-rose font-semibold press-effect">See helplines to talk to someone</button>}
            <NearbyHospitals />
            {urgency === 'now' && emergency && (
              <p className="text-xs text-brand-ink/80">{emergency.number} is the number for {emergency.country}. <button onClick={onViewHelplines} className="underline underline-offset-2">Somewhere else?</button></p>
            )}
          </section>
        )}
      </div>

      {group('now', 'Needs help now')}
      {group('today', 'Needs a doctor today')}

      {/* The answer sits at the top of a long list, so this follows her down it */}
      {urgency && !answerSeen && (
        <button
          onClick={() => answer.current?.scrollIntoView({ block: 'start' })}
          className={cn('fixed bottom-24 inset-x-5 mx-auto max-w-sm lg:bottom-6 lg:left-60 z-10 min-h-[56px] rounded-full font-semibold shadow-lg press-effect', urgency === 'now' ? 'bg-brand-rose text-white' : 'bg-lamp text-night')}
        >
          {urgency === 'now' ? 'Get help now: who to call' : 'Call today: who to call'}
        </button>
      )}

      <p className="text-sm text-brand-ink/80">
        This list can't cover everything, and Sahej can't examine you. If something feels wrong and it isn't here, call anyway.
        {' '}Read the NHS pages on <a className="underline underline-offset-2 text-brand-clay" href="https://www.nhs.uk/pregnancy/labour-and-birth/your-body/" target="_blank" rel="noopener noreferrer">your body after birth</a> and <a className="underline underline-offset-2 text-brand-clay" href="https://www.nhs.uk/baby/health/when-to-get-urgent-medical-help-for-babies-and-children-under-5/" target="_blank" rel="noopener noreferrer">when a baby needs urgent help</a>.
      </p>
    </div>
  );
}
