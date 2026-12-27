import { useState } from 'react';
import { Phone, Send } from 'lucide-react';
import { cn } from '../lib/cn';
import { usePersistedState } from '../hooks/usePersistedState';
import { telHref } from '../data/helplines';
import { whatsappLink } from '../data/emergency';
import type { TrustedContact } from '../types';

const asks = [
  "I'm having a hard day. Can you call me?",
  'Can you take the baby for an hour so I can rest?',
  "I don't want to be alone tonight. Can you stay with me?",
];

/** The words are often the hardest part, so they are ready. Nothing is sent until she sends it. */
export default function AskSomeone({ title = 'Ask someone for help' }: { title?: string }) {
  const [contacts] = usePersistedState<TrustedContact[]>('sahej_trusted_contacts', []);
  const [message, setMessage] = useState(asks[0]);

  return (
    <section className="glass-card rounded-3xl p-5 space-y-3">
      <div>
        <h3 className="text-lg">{title}</h3>
        <p className="text-sm text-brand-sage mt-1">Pick the words, then choose who gets them. You press send, not us.</p>
      </div>
      <div className="space-y-2" role="group" aria-label="Choose a message">
        {asks.map(a => (
          <button key={a} onClick={() => setMessage(a)} aria-pressed={message === a} className={cn('w-full text-left px-4 py-3 rounded-2xl border min-h-[48px]', message === a ? 'border-brand-clay bg-brand-clay/10 font-medium' : 'border-brand-ink/15')}>
            {a}
          </button>
        ))}
      </div>
      <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full min-h-[52px] rounded-full bg-brand-clay text-white font-semibold press-effect">
        <Send className="w-5 h-5" aria-hidden="true" />Send on WhatsApp
      </a>
      {contacts.map(c => (
        <a key={c.id} href={telHref(c.phone)} className="flex items-center justify-center gap-2 w-full min-h-[48px] rounded-full border border-brand-ink/20 font-medium press-effect">
          <Phone className="w-4 h-4" aria-hidden="true" />Call {c.name}
        </a>
      ))}
    </section>
  );
}
