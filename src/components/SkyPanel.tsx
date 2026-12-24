import { MessageCircle } from 'lucide-react';
import { t } from '../strings';

type Sky = 'dawn' | 'day' | 'dusk' | 'night';

function skyAt(hour: number): Sky {
  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'dusk';
  return 'night';
}

interface SkyPanelProps {
  name: string;
  subtitle: string;
  affirmation: string;
  isLateNight: boolean;
  darkMode: boolean;
  onTalkToAsha: () => void;
}

/** The first thing on Home: her sky, right now. The sun crosses it by day; a lamp glows by night. */
export default function SkyPanel({ name, subtitle, affirmation, isLateNight, darkMode, onTalkToAsha }: SkyPanelProps) {
  const now = new Date();
  const hour = now.getHours() + now.getMinutes() / 60;
  const sky = darkMode ? 'night' : skyAt(hour);
  // 0 at 5am, 1 at 8pm. The sun climbs until midday, then sinks.
  const day = Math.min(1, Math.max(0, (hour - 5) / 15));
  const light = sky === 'night' ? { left: '86%', top: 52 } : { left: `${72 + day * 16}%`, top: 64 - Math.sin(day * Math.PI) * 24 };

  return (
    <section className={`sky sky-${sky} rounded-[28px] p-6 lg:p-8`}>
      <span className="sky-light" style={light} aria-hidden="true" />
      <div className="relative">
        <h2 className="text-[1.75rem] lg:text-4xl leading-tight max-w-[75%] break-words">
          {(t('helloName') as string).replace('{name}', name)}
        </h2>
        {subtitle && <p className="text-sm mt-1.5 opacity-90 max-w-[75%]">{subtitle}</p>}
        <p className="text-base leading-relaxed mt-6 max-w-[34ch]">
          {isLateNight ? `${t('nightComfortTitle')} ${t('nightComfortBody')}` : affirmation}
        </p>
        <button onClick={onTalkToAsha} className="sky-button press-effect mt-6 w-full sm:w-auto px-7 min-h-[54px] rounded-full font-semibold flex items-center justify-center gap-2.5">
          <MessageCircle className="w-5 h-5" aria-hidden="true" />
          {isLateNight ? 'Talk quietly with Asha' : 'Talk to Asha'}
        </button>
      </div>
    </section>
  );
}
