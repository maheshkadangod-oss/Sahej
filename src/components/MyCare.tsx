import { useState } from 'react';
import { Hospital, MapPin, Phone, Stethoscope } from 'lucide-react';
import { usePersistedState } from '../hooks/usePersistedState';
import { telHref } from '../data/helplines';
import { mapsLink } from '../data/emergency';

export interface CareContacts {
  hospitalName: string;
  hospitalPhone: string;
  doctorName: string;
  doctorPhone: string;
}

export const emptyCare: CareContacts = { hospitalName: '', hospitalPhone: '', doctorName: '', doctorPhone: '' };
const dialable = (phone: string) => phone.replace(/\D/g, '').length >= 3;

export function CallButton({ name, phone, icon: Icon }: { name: string; phone: string; icon: typeof Phone }) {
  return (
    <a href={telHref(phone)} className="flex items-center gap-3 w-full px-5 min-h-[56px] rounded-2xl bg-brand-clay text-white press-effect">
      <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
      <span className="flex-1 min-w-0">
        <span className="block font-semibold truncate">Call {name}</span>
        <span className="block text-sm">{phone}</span>
      </span>
      <Phone className="w-5 h-5 shrink-0" aria-hidden="true" />
    </a>
  );
}

/** Her saved hospital and doctor as call buttons. Shows nothing when neither is saved. */
export function CareCalls({ care }: { care: CareContacts }) {
  return (
    <>
      {dialable(care.hospitalPhone) && <CallButton name={care.hospitalName || 'my hospital'} phone={care.hospitalPhone} icon={Hospital} />}
      {dialable(care.doctorPhone) && <CallButton name={care.doctorName || 'my doctor'} phone={care.doctorPhone} icon={Stethoscope} />}
    </>
  );
}

export function NearbyHospitals() {
  return (
    <a href={mapsLink} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full px-5 min-h-[52px] rounded-2xl border border-brand-ink/20 text-brand-ink font-medium press-effect">
      <MapPin className="w-5 h-5" aria-hidden="true" />
      Find maternity hospitals near me
    </a>
  );
}

const fields = [
  { key: 'hospitalName', label: 'Hospital name', type: 'text' },
  { key: 'hospitalPhone', label: 'Hospital phone', type: 'tel' },
  { key: 'doctorName', label: "Doctor's name", type: 'text' },
  { key: 'doctorPhone', label: "Doctor's phone", type: 'tel' },
] as const;

export default function MyCare() {
  const [care, setCare] = usePersistedState<CareContacts>('sahej_care_contacts', emptyCare);
  const [draft, setDraft] = useState<CareContacts | null>(null);
  const saved = dialable(care.hospitalPhone) || dialable(care.doctorPhone);

  return (
    <section className="glass-card rounded-3xl p-5 space-y-3">
      <div>
        <h3 className="text-lg">My hospital and doctor</h3>
        {!saved && !draft && <p className="text-sm text-brand-sage mt-1">Save the numbers now, so you don't have to look for them in a hurry.</p>}
      </div>

      {draft ? (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            setCare({ hospitalName: draft.hospitalName.trim(), hospitalPhone: draft.hospitalPhone.trim(), doctorName: draft.doctorName.trim(), doctorPhone: draft.doctorPhone.trim() });
            setDraft(null);
          }}
        >
          {fields.map(f => (
            <div key={f.key}>
              <label htmlFor={`care-${f.key}`} className="block text-sm font-medium mb-1">{f.label}</label>
              <input
                id={`care-${f.key}`}
                type={f.type}
                maxLength={60}
                value={draft[f.key]}
                onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
                className="w-full bg-brand-surface border border-brand-ink/25 rounded-2xl px-4 min-h-[48px] focus:outline-none focus:ring-2 focus:ring-brand-clay/40"
              />
            </div>
          ))}
          <div className="flex gap-2">
            <button type="submit" className="flex-1 bg-brand-clay text-white rounded-full font-semibold min-h-[48px] press-effect">Save</button>
            <button type="button" onClick={() => setDraft(null)} className="px-6 rounded-full border border-brand-ink/20 min-h-[48px]">Cancel</button>
          </div>
        </form>
      ) : (
        <>
          <CareCalls care={care} />
          <button onClick={() => setDraft(care)} className={saved ? 'text-sm font-medium text-brand-clay underline underline-offset-2 min-h-[44px]' : 'w-full bg-brand-clay text-white rounded-full font-semibold min-h-[52px] press-effect'}>
            {saved ? 'Change these numbers' : 'Add my hospital and doctor'}
          </button>
        </>
      )}

      <NearbyHospitals />
      <p className="text-xs text-brand-sage">The numbers stay on this phone. The search opens Google Maps, and Sahej never sees your location. Not every hospital handles births, so call before you go.</p>
    </section>
  );
}
