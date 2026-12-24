import { Baby, Lock, MessageCircle, Phone, Smile } from 'lucide-react';
import { t } from '../strings';
import { registerUser } from '../services/adminApi';

interface WelcomeScreenProps {
  welcomeName: string;
  setWelcomeName: (v: string) => void;
  welcomeAddressAs: string;
  setWelcomeAddressAs: (v: string) => void;
  welcomeBabyName: string;
  setWelcomeBabyName: (v: string) => void;
  welcomeBabyBirth: string;
  setWelcomeBabyBirth: (v: string) => void;
  welcomeEmail: string;
  setWelcomeEmail: (v: string) => void;
  onGetStarted: () => void;
}

export default function WelcomeScreen({
  welcomeName, setWelcomeName,
  welcomeAddressAs, setWelcomeAddressAs,
  welcomeBabyName, setWelcomeBabyName,
  welcomeBabyBirth, setWelcomeBabyBirth,
  welcomeEmail, setWelcomeEmail,
  onGetStarted,
}: WelcomeScreenProps) {
  const nameOk = welcomeName.trim().length > 0;
  const emailOk = /^\S+@\S+\.\S+$/.test(welcomeEmail.trim());
  const canSubmit = nameOk && emailOk;

  const handleGetStarted = () => {
    if (!canSubmit) return;
    // Signup is required now — always register the mother.
    registerUser(welcomeName.trim(), welcomeEmail.trim(), {
      babyName: welcomeBabyName.trim() || undefined,
      babyBirthDate: welcomeBabyBirth || undefined,
    });
    onGetStarted();
  };
  const field = 'w-full bg-brand-surface border border-brand-ink/25 rounded-2xl py-3 px-4 min-h-[52px] focus:outline-none focus:border-brand-clay focus:ring-2 focus:ring-brand-clay/30';
  const label = 'block text-sm font-medium text-brand-ink mb-1.5';
  const optional = <span className="font-normal text-brand-sage"> (optional)</span>;

  // Also rendered to plain HTML at build time (see vite.config.ts), so it paints before any
  // JavaScript runs and search engines can read it. Keep it free of animation and browser APIs.
  return (
    <main className="min-h-[100dvh] bg-brand-cream lg:grid lg:grid-cols-2">
      <section className="sky sky-dawn px-6 pt-12 pb-16 lg:p-16 lg:flex lg:flex-col lg:justify-center rounded-b-[36px] lg:rounded-none">
        <span className="sky-light" style={{ left: '82%', top: '20%' }} aria-hidden="true" />
        <div className="max-w-md mx-auto lg:mx-0 w-full relative">
          <p className="font-serif text-2xl">{t('appName')}</p>
          <h1 className="text-[2.1rem] lg:text-6xl leading-[1.12] mt-10 lg:mt-14 max-w-[11ch]">Awake at 3am? You have company.</h1>
          <p className="text-base lg:text-xl leading-relaxed mt-4 max-w-[34ch]">
            Sahej is a gentle companion for the months after birth.
          </p>
          <ul className="mt-8 space-y-3.5">
            {[
              [MessageCircle, 'Talk to Asha, an AI companion, at any hour'],
              [Smile, 'Check in on your mood, with a 10-question wellbeing screen'],
              [Baby, "Keep track of your baby's feeds, growth and vaccines"],
              [Phone, 'Find helplines and emergency numbers in 14 countries'],
            ].map(([Icon, text]) => {
              const I = Icon as typeof Baby;
              return (
                <li key={text as string} className="flex items-start gap-3 text-base leading-snug">
                  <I className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{text as string}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="px-6 py-10 lg:p-16 lg:flex lg:flex-col lg:justify-center">
        <form className="max-w-md mx-auto lg:mx-0 w-full" noValidate onSubmit={(e) => { e.preventDefault(); handleGetStarted(); }}>
          <h2 className="text-2xl mb-6">Tell Asha who she's meeting</h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="w-name" className={label}>{t('yourName')}</label>
              <input id="w-name" type="text" autoComplete="name" required value={welcomeName} onChange={(e) => setWelcomeName(e.target.value)} enterKeyHint="next" className={field} />
            </div>
            <div>
              <label htmlFor="w-email" className={label}>Your email</label>
              <input id="w-email" type="email" autoComplete="email" required value={welcomeEmail} onChange={(e) => setWelcomeEmail(e.target.value)} enterKeyHint="next" className={field} />
            </div>
            <div>
              <label htmlFor="w-address" className={label}>What should Asha call you?{optional}</label>
              <input id="w-address" type="text" value={welcomeAddressAs} onChange={(e) => setWelcomeAddressAs(e.target.value)} enterKeyHint="next" maxLength={30} className={field} />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="min-w-0">
                <label htmlFor="w-baby" className={label}>Baby's name{optional}</label>
                <input id="w-baby" type="text" value={welcomeBabyName} onChange={(e) => setWelcomeBabyName(e.target.value)} enterKeyHint="next" className={field} />
              </div>
              <div className="min-w-0">
                <label htmlFor="w-birth" className={label}>Birth date{optional}</label>
                <input id="w-birth" type="date" value={welcomeBabyBirth} onChange={(e) => setWelcomeBabyBirth(e.target.value)} max={typeof window === 'undefined' ? undefined : new Date().toISOString().split('T')[0]} className={field} />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full mt-7 bg-brand-clay text-white rounded-full text-base font-semibold press-effect min-h-[56px] disabled:bg-brand-ink/15 disabled:text-brand-ink disabled:cursor-not-allowed"
          >
            {t('getStarted')}
          </button>
          <p className="text-sm text-brand-sage mt-3">
            {canSubmit ? 'We use these to personalize Sahej and, rarely, to send you updates. We never sell them.' : 'Name and email are required to continue.'}
          </p>

          <div className="mt-8 pt-6 border-t border-brand-ink/10 text-sm text-brand-ink space-y-3">
            <p className="flex items-start gap-2.5">
              <Lock className="w-4 h-4 shrink-0 mt-1 text-brand-clay" aria-hidden="true" />
              <span>Your logs are saved on your phone. When you chat with Asha, Google's AI writes the reply. <a href="/privacy" className="underline underline-offset-2 text-brand-clay">Privacy policy</a></span>
            </p>
            <p>Sahej is a wellness companion, not a medical device, and it doesn't replace your doctor. If you or your baby are in danger, call your local emergency number now. In India that is <a href="tel:112" className="underline underline-offset-2 text-brand-clay">112</a>, and <a href="tel:14416" className="underline underline-offset-2 text-brand-clay">14416</a> reaches Tele MANAS, the government mental health line, day and night.</p>
          </div>
        </form>
      </section>
    </main>
  );
}
