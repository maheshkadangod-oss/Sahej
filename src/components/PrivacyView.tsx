import { Heart, ArrowLeft } from 'lucide-react';

// Standalone privacy policy page, served at /privacy (like /share/* and /report/print).
// Written in plain language and kept honest to the actual implementation — if the code
// changes what's collected, this page must change with it.
export default function PrivacyView() {
  return (
    <div className="min-h-screen min-h-[100dvh] bg-brand-cream text-brand-ink">
      <div className="max-w-2xl mx-auto px-6 py-10">
        <a href="/" className="inline-flex items-center gap-2 text-sm text-brand-clay mb-8 min-h-[44px]">
          <ArrowLeft className="w-4 h-4" /> Back to Sahej
        </a>

        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-brand-rose/20 rounded-full flex items-center justify-center">
            <Heart className="w-5 h-5 text-brand-rose" />
          </div>
          <h1 className="text-3xl font-serif font-semibold">Privacy Policy</h1>
        </div>
        <p className="text-sm text-brand-sage mb-10">Sahej · Updated December 2026</p>

        <div className="space-y-8 text-sm leading-relaxed text-brand-ink/85">
          <section>
            <h2 className="text-xl font-serif font-medium mb-2">The short version</h2>
            <p>
              Your story stays yours. What you write in Sahej, like moods, journals, chats with
              Asha and your baby's logs, is saved <strong>on your device</strong>, not on our
              servers. When you use an AI feature, the words it needs are sent to Google to
              write the reply. We explain exactly when below. We collect the minimum we need to run the app, we never sell data, and we
              show no ads. You can delete everything at any time.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-serif font-medium mb-2">What stays on your device</h2>
            <p>
              Mood entries, journal and gratitude entries, chat history with Asha, memory vault
              items, sleep / water / kegel logs, baby feeding and weight logs, vaccination records,
              and your preferences. These are saved in your browser's local storage. We don't keep a
              copy on our servers. The AI features below send some of them to Google when you use
              them. If you clear your browser data or use "Reset App", they're gone — we have
              no copy. You can download a backup any time with "Export My Data" in Settings.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-serif font-medium mb-2">What we store on our servers</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Your sign-up details</strong> — name, email, and (if you shared them) your
                baby's name and birth date. Used to personalize the app and, rarely, to send you
                important updates about Sahej.
              </li>
              <li>
                <strong>Share-link snapshots</strong> — if you tap "Share with Family", a summary of
                your recent mood trend (never your chats or journals) is stored so your link works.
                It expires and is deleted automatically after 30 days.
              </li>
              <li>
                <strong>Push reminders</strong> — if you enable notifications, we store your device's
                push subscription and the reminders themselves, such as vaccine due dates and feed
                times. These can include your baby's name. Turning notifications off deletes them.
              </li>
              <li>
                <strong>Feedback</strong> — anything you send through the feedback form, with your
                email if you add it.
              </li>
              <li>
                <strong>Anonymous usage counts</strong> — a random device identifier (no name, no
                email, no fingerprinting) so we can count visitors. We also use Vercel Web Analytics,
                which counts page visits without cookies.
              </li>
              <li>
                <strong>Crisis counts</strong> — when the app shows the crisis support message, we add
                one to a daily total. We don't save who it was or what was written.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-serif font-medium mb-2">Asha and the other AI features</h2>
            <p>
              These features send words through our server to Google's Gemini API, which writes the
              reply. We don't store what is sent. Each one only runs when you use it:
            </p>
            <ul className="list-disc pl-5 space-y-2 my-3">
              <li><strong>Chatting with Asha</strong> sends your recent messages in that chat and the name you asked to be called.</li>
              <li><strong>"See My Insights"</strong> sends up to your last 14 mood entries, including any notes you wrote with them.</li>
              <li><strong>Meal suggestions</strong> send your food preferences, allergies and whether you are breastfeeding.</li>
              <li><strong>Speaking instead of typing</strong> uses your browser's own voice service, so your browser's maker (such as Google or Apple) may process the audio.</li>
            </ul>
            <p>
              Checking a chat message for signs of crisis happens on your device first and works offline.
              Asha also watches for them when she writes a reply, so the app can show you the helplines.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-serif font-medium mb-2">Deleting your data</h2>
            <p>
              In Settings you'll find <strong>"Delete my data"</strong>. It removes your sign-up
              record, any feedback sent with the same email, this device's visitor number and
              reminders, and the share links made on this device. Then it wipes everything stored
              locally. If we can't reach our servers, the app will tell you. Feedback sent without
              an email can't be matched to you, so it stays. Share links made before December 2026
              expire on their own within 30 days. No questions, no retention period, no "are you sure you
              really want to leave" emails.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-serif font-medium mb-2">What we never do</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>We never sell or share your data with advertisers or data brokers.</li>
              <li>We show no ads.</li>
              <li>We never read your journals, chats, or mood entries, and we never keep them on our servers.</li>
              <li>We never contact the people in your trusted contacts — those exist only on your device for <em>you</em> to reach.</li>
              <li>Your hospital and doctor numbers are saved only on your device. The hospital search opens Google Maps and the message button opens WhatsApp. What you do there is between you and them, and Sahej can't see it.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-serif font-medium mb-2">A note on what Sahej is</h2>
            <p>
              Sahej is a wellness companion, not a medical device, and Asha is not a clinician. The
              EPDS screening and health content are general reference. They have not been reviewed by a doctor, and
              they don't replace professional medical advice. If you are in crisis, please use the
              emergency helplines in the Help tab or contact local emergency services.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-serif font-medium mb-2">Questions</h2>
            <p>
              The easiest way to reach us is the feedback form in Settings — it goes straight to the
              people who build Sahej. We'll update this page whenever our practices change, and the
              effective date above will tell you when.
            </p>
          </section>
        </div>

        <p className="text-xs text-brand-sage mt-12 pb-8">Sahej · Made with love for every mama</p>
      </div>
    </div>
  );
}
