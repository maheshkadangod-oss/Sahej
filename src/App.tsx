import React, { Suspense, useState, useEffect, useCallback } from 'react';
import { Settings } from 'lucide-react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useAppData } from './hooks/useAppData';
import { useResetActivity } from './hooks/useResetActivity';
import { useBreathing } from './hooks/useBreathing';
import { useKegel } from './hooks/useKegel';
import { useGamification } from './hooks/useGamification';
import { useNutrition } from './hooks/useNutrition';
import { useMoodInsights } from './hooks/useMoodInsights';
import { useCompanion } from './hooks/useCompanion';
import { useBabyCare } from './hooks/useBabyCare';
import { useFeeding } from './hooks/useFeeding';
import { t } from './strings';
import { createShareLink, deleteServerData } from './services/adminApi';
import { notifyOverdueVaccines } from './services/notifications';
import { syncPushReminders, unsyncPush, isPushConfigured } from './services/push';
import { format } from 'date-fns';
import { microAchievements } from './data/reassurances';
import type { Tab } from './types';

// Eagerly loaded components
import WelcomeScreen from './components/WelcomeScreen';
import BottomNav from './components/BottomNav';
import Sidebar from './components/Sidebar';
import Toast from './components/Toast';
import MoodNoteModal from './components/MoodNoteModal';
import { OfflineBanner } from './components/OfflineBanner';
import InstallBanner from './components/InstallBanner';
import HomeTab from './tabs/HomeTab';

// Lazy loaded components
const MoodTab = React.lazy(() => import('./tabs/MoodTab'));
const MemoryTab = React.lazy(() => import('./tabs/MemoryTab'));
const ChatTab = React.lazy(() => import('./tabs/ChatTab'));
const HelpTab = React.lazy(() => import('./tabs/HelpTab'));
const BabyTab = React.lazy(() => import('./tabs/BabyTab'));
const SettingsModal = React.lazy(() => import('./components/SettingsModal'));
const ResetActivityModal = React.lazy(() => import('./components/ResetActivityModal'));
const FeedbackForm = React.lazy(() => import('./components/FeedbackForm'));
const AdminDashboard = React.lazy(() => import('./components/AdminDashboard'));
const ShareView = React.lazy(() => import('./components/ShareView'));
const EPDSScreening = React.lazy(() => import('./components/EPDSScreening'));
const PrintableReport = React.lazy(() => import('./components/PrintableReport'));
const PrivacyView = React.lazy(() => import('./components/PrivacyView'));

function LoadingFallback() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="w-8 h-8 border-2 border-brand-clay/30 border-t-brand-clay rounded-full animate-spin" />
    </div>
  );
}

export default function App() {
  // Share view route — render a read-only mood summary without the rest of the app.
  // Done at the top-level (before any hooks) so we never mount the main app's hooks on the share page.
  const shareMatch = typeof window !== 'undefined' ? window.location.pathname.match(/^\/share\/([^/?#]+)/) : null;
  if (shareMatch) {
    return (
      <MotionConfig reducedMotion="never">
        <Suspense fallback={<LoadingFallback />}>
          <ShareView token={shareMatch[1]} />
        </Suspense>
      </MotionConfig>
    );
  }
  // Printable OB report route
  const isPrintRoute = typeof window !== 'undefined' && window.location.pathname.startsWith('/report/print');
  if (isPrintRoute) {
    return (
      <Suspense fallback={<LoadingFallback />}>
        <PrintableReport />
      </Suspense>
    );
  }
  // Privacy policy route — public, no app state needed
  const isPrivacyRoute = typeof window !== 'undefined' && window.location.pathname.startsWith('/privacy');
  if (isPrivacyRoute) {
    return (
      <Suspense fallback={<LoadingFallback />}>
        <PrivacyView />
      </Suspense>
    );
  }
  // reducedMotion="never" — Motion automatically snaps transforms & rotations to their
  // final state when the OS sets prefers-reduced-motion: reduce. Opacity still fades
  // (a safe, non-vestibular effect), so content doesn't remain invisible.
  return (
    <MotionConfig reducedMotion="never">
      <MainApp />
    </MotionConfig>
  );
}

// Initial tab from ?tab= — used by the PWA manifest shortcuts (long-press app icon →
// "Talk to Asha" / "Baby care"), and harmless to share as a plain link.
function initialTabFromURL(): Tab {
  try {
    const t = new URLSearchParams(window.location.search).get('tab');
    if (t && ['home', 'mood', 'memory', 'chat', 'help', 'baby'].includes(t)) return t as Tab;
  } catch { /* ignore malformed URLs */ }
  return 'home';
}

function MainApp() {
  const [activeTab, setActiveTab] = useState<Tab>(initialTabFromURL);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [showEPDS, setShowEPDS] = useState(false);
  const data = useAppData();
  const resetActivity = useResetActivity();
  const breathing = useBreathing();
  const kegel = useKegel();
  const gamification = useGamification({
    moods: data.moods,
    moodStreak: data.moodStreak,
    waterLog: data.waterLog,
    kegelLog: data.kegelLog,
    memories: data.memories,
    gratitudeEntries: data.gratitudeEntries,
    sleepLog: data.sleepLog,
    journalEntries: data.journalEntries,
    todayWater: data.todayWater,
    todayStr: data.todayStr,
    dayOfYear: data.dayOfYear,
    showToast: data.showToast,
    addMemory: data.addMemory,
  });

  const nutrition = useNutrition({
    dayOfYear: data.dayOfYear,
    showToast: data.showToast,
  });

  const moodInsights = useMoodInsights({
    moods: data.moods,
    todayStr: data.todayStr,
    showToast: data.showToast,
  });

  const companion = useCompanion({
    moods: data.moods,
    waterLog: data.waterLog,
    kegelLog: data.kegelLog,
    journalEntries: data.journalEntries,
    gratitudeEntries: data.gratitudeEntries,
    sleepLog: data.sleepLog,
    memories: data.memories,
    earnedBadges: gamification.earnedBadges,
    wellnessStreak: gamification.wellnessStreak,
    moodStreak: data.moodStreak,
    todayStr: data.todayStr,
    showToast: data.showToast,
  });

  const babyCare = useBabyCare({
    birthDate: data.userProfile?.birthDate,
    babyName: data.userProfile?.babyName,
    showToast: data.showToast,
  });

  const feeding = useFeeding({
    babyName: data.userProfile?.babyName,
    ageMonths: babyCare.ageMonths,
    showToast: data.showToast,
  });

  const onTalkToAsha = useCallback((message: string) => {
    data.setInputMessage(message);
    setActiveTab('chat');
  }, [data.setInputMessage]);

  // Every "see helplines" button must land on the numbers, whichever Help section was open last.
  const openHelplines = useCallback(() => {
    data.setResourceSubTab('helplines');
    setActiveTab('help');
  }, [data.setResourceSubTab]);

  // Full erasure: server records + push subscription + share links + everything on-device.
  const handleDeleteMyData = useCallback(async () => {
    let email = data.userProfile?.email || '';
    if (!email) {
      // Older profiles didn't store the sign-up email. Cancelling this prompt aborts the
      // whole deletion — Escape must never destroy data.
      const entered = window.prompt('To remove your sign-up record from our servers, confirm the email you signed up with:');
      if (entered === null) return;
      email = entered.trim();
    }
    data.showToast('Deleting your data…');
    const [recordsGone, pushGone] = await Promise.all([deleteServerData(email), unsyncPush()]);
    // Never say it is all gone when it is not. Clearing the device also clears the email and
    // link ids needed to try again, so let her choose.
    if (!(recordsGone && pushGone) && !window.confirm(
      "We couldn't reach our servers, so some of your data may still be there. Nothing on this device has been erased yet.\n\nTap Cancel to keep things as they are and try again when you're online. Tap OK to erase this device only.",
    )) return;
    data.handleResetApp();                     // wipes device + reloads
  }, [data.userProfile?.email, data.showToast, data.handleResetApp]);

  const handleShareWithFamily = useCallback(async () => {
    const displayName = data.displayName || 'Mama';
    const weekMoodsForShare = data.weekMoods.slice(0, 7).map(m => ({
      date: format(m.timestamp, 'MMM d'),
      level: m.level,
    }));
    data.showToast('Creating share link...');
    const url = await createShareLink(displayName, {
      avgMood: data.avgMood ? parseFloat(data.avgMood) : null,
      streak: data.moodStreak,
      trend: data.moodTrend,
      weekMoods: weekMoodsForShare,
    });
    if (!url) {
      data.showToast('Could not create link. Try again later.');
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      data.showToast('Link copied! Expires in 30 days.');
    } catch {
      // Clipboard API not available — show the link in a prompt fallback
      window.prompt('Copy this link to share:', url);
    }
  }, [data.displayName, data.weekMoods, data.avgMood, data.moodStreak, data.moodTrend, data.showToast]);

  // Log kegel completion
  useEffect(() => {
    if (!kegel.kegelActive && kegel.kegelReps >= 10) {
      data.setKegelLog(prev => [{ id: Date.now().toString(), timestamp: Date.now(), reps: 10 }, ...prev]);
    }
  }, [kegel.kegelActive, kegel.kegelReps]);

  // Micro-achievement: gentle toast once per day on app open
  useEffect(() => {
    if (data.showWelcome) return;
    if (data.lastMicroAchievement === data.todayStr) return;
    const msg = microAchievements[data.dayOfYear % microAchievements.length];
    // Small delay so it doesn't collide with mount transitions
    const t = setTimeout(() => {
      data.showToast(msg);
      localStorage.setItem('sahej_last_microachievement', data.todayStr);
      data.setLastMicroAchievement(data.todayStr);
    }, 900);
    return () => clearTimeout(t);
  }, [data.showWelcome, data.lastMicroAchievement, data.todayStr, data.dayOfYear]);

  // Tab change scroll
  useEffect(() => {
    data.mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  // Best-effort device nudge for overdue vaccines when the app is open (phase 1).
  useEffect(() => {
    if (data.showWelcome) return;
    const overdue = babyCare.reminders.filter(r => r.severity === 'overdue').map(r => r.text);
    if (overdue.length) notifyOverdueVaccines(overdue);
  }, [babyCare.reminders, data.showWelcome]);

  // Phase 2: sync future-dated reminders to the push backend when notifications are on.
  // Includes both vaccine reminders (babyCare) and the recurring feed-interval (feeding).
  // No-op if push isn't configured (VAPID unset) — Phase-1 in-app reminders still cover it.
  useEffect(() => {
    if (data.showWelcome || !data.notificationsOn || !isPushConfigured()) return;
    void syncPushReminders([...babyCare.pushReminders, ...feeding.pushReminders]);
  }, [data.notificationsOn, babyCare.pushReminders, feeding.pushReminders, data.showWelcome]);

  // Welcome screen
  if (data.showWelcome) {
    return (
      <WelcomeScreen
        welcomeName={data.welcomeName}
        setWelcomeName={data.setWelcomeName}
        welcomeAddressAs={data.welcomeAddressAs}
        setWelcomeAddressAs={data.setWelcomeAddressAs}
        welcomeBabyName={data.welcomeBabyName}
        setWelcomeBabyName={data.setWelcomeBabyName}
        welcomeBabyBirth={data.welcomeBabyBirth}
        setWelcomeBabyBirth={data.setWelcomeBabyBirth}
        welcomeEmail={data.welcomeEmail}
        setWelcomeEmail={data.setWelcomeEmail}
        onGetStarted={data.handleGetStarted}
      />
    );
  }

  return (
    <div className="min-h-screen min-h-[100dvh] bg-brand-cream relative overflow-x-hidden">
      {/* Skip link — keyboard-only affordance to bypass the header */}
      <a href="#main-content" className="skip-to-content">Skip to content</a>

      {/* Offline banner — slides in from top when network is lost, reassuring copy */}
      <OfflineBanner />

      {/* Ambient blobs — fixed to the viewport so the whole canvas (incl. desktop) has depth */}
      <div aria-hidden="true" className="fixed top-[-10%] right-[-10%] w-72 h-72 lg:w-[34rem] lg:h-[34rem] bg-brand-rose/15 rounded-full blur-3xl pointer-events-none ambient-blob-1" />
      <div aria-hidden="true" className="fixed bottom-[-5%] left-[-5%] w-56 h-56 lg:w-[26rem] lg:h-[26rem] bg-brand-sage/10 rounded-full blur-3xl pointer-events-none ambient-blob-2" />
      <div aria-hidden="true" className="fixed top-[40%] left-[50%] w-40 h-40 bg-brand-gold/8 rounded-full blur-3xl pointer-events-none ambient-blob-1" />

      <div className="relative z-10 flex w-full">
        {/* Desktop sidebar navigation */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          moodsCount={data.moods.length}
          memoriesCount={data.memories.length}
          babyAlertCount={babyCare.overdueCount}
          onOpenSettings={() => data.setShowSettings(true)}
        />

        {/* App column — a centered phone-width column on mobile, fills the space on desktop */}
        <div className="flex flex-col flex-1 min-w-0 w-full max-w-md mx-auto min-h-[100dvh] lg:max-w-none lg:mx-0 lg:h-[100dvh] lg:overflow-hidden">
          {/* Mobile header — on desktop the sidebar carries the brand + settings */}
          <header className="lg:hidden px-6 pt-8 pb-4 flex justify-between items-start z-10 safe-top">
            <div>
              <h1 className="text-3xl font-semibold text-brand-ink">{t('appName')}</h1>
              <p className="text-brand-sage text-sm italic">{t('tagline')}</p>
            </div>
            <button
              onClick={() => data.setShowSettings(true)}
              className="p-3 rounded-full hover:bg-black/5 active:bg-black/10 transition-colors min-w-[52px] min-h-[52px] flex items-center justify-center"
              aria-label={t('settings')}
            >
              <Settings className="w-6 h-6 text-brand-ink/60" />
            </button>
          </header>

          {/* Main content — sidebar at the left edge, content uses the remaining space generously
              while staying readable (cap stops individual cards from becoming awkwardly large). */}
          <main id="main-content" ref={data.mainRef} className="flex-1 overflow-y-auto px-6 pb-28 lg:px-12 lg:pt-10 lg:pb-12 z-10 custom-scrollbar">
            <div className="w-full lg:max-w-4xl lg:mx-auto">
              {/* Outside the tab AnimatePresence — mode="wait" supports exactly one child,
                  and the banner manages its own enter/exit animation. */}
              {activeTab === 'home' && <InstallBanner />}
              <ErrorBoundary>
                <AnimatePresence mode="wait">
            {activeTab === 'home' && (
              <HomeTab
                data={data}
                gamification={gamification}
                moodInsights={moodInsights}
                companion={companion}
                startResetActivity={resetActivity.startResetActivity}
                setActiveTab={setActiveTab}
                onViewHelplines={openHelplines}
                onTalkToAsha={onTalkToAsha}
                isBreathing={breathing.isBreathing}
                setIsBreathing={breathing.setIsBreathing}
                breathPhase={breathing.breathPhase}
                breathLabel={breathing.breathLabel}
                kegelActive={kegel.kegelActive}
                setKegelActive={kegel.setKegelActive}
                kegelPhase={kegel.kegelPhase}
                kegelReps={kegel.kegelReps}
              />
            )}
            {activeTab === 'mood' && (
              <Suspense fallback={<LoadingFallback />}>
                <MoodTab
                  moods={data.moods}
                  setMoods={data.setMoods}
                  chartData={data.chartData}
                  weekMoods={data.weekMoods}
                  avgMood={data.avgMood}
                  moodTrend={data.moodTrend}
                  darkMode={data.darkMode}
                  moodLabel={data.moodLabel}
                  onStartEPDS={() => setShowEPDS(true)}
                />
              </Suspense>
            )}
            {activeTab === 'memory' && (
              <Suspense fallback={<LoadingFallback />}>
                <MemoryTab
                  searchQuery={data.searchQuery}
                  setSearchQuery={data.setSearchQuery}
                  memoryInput={data.memoryInput}
                  setMemoryInput={data.setMemoryInput}
                  winInput={data.winInput}
                  setWinInput={data.setWinInput}
                  handleAddMemory={data.handleAddMemory}
                  handleAddWin={data.handleAddWin}
                  deleteMemory={data.deleteMemory}
                  filteredMemories={data.filteredMemories}
                />
              </Suspense>
            )}
            {activeTab === 'chat' && (
              <Suspense fallback={<LoadingFallback />}>
                <ChatTab
                  chatHistory={data.chatHistory}
                  setChatHistory={data.setChatHistory}
                  isTyping={data.isTyping}
                  inputMessage={data.inputMessage}
                  setInputMessage={data.setInputMessage}
                  chatError={data.chatError}
                  setChatError={data.setChatError}
                  chatEndRef={data.chatEndRef}
                  handleSendMessage={data.handleSendMessage}
                  chatPrompts={data.chatPrompts}
                  crisisSurfaceShown={data.crisisSurfaceShown}
                  setCrisisSurfaceShown={data.setCrisisSurfaceShown}
                  fallbackModeShown={data.fallbackModeShown}
                  setFallbackModeShown={data.setFallbackModeShown}
                  onViewHelplines={openHelplines}
                />
              </Suspense>
            )}
            {activeTab === 'help' && (
              <Suspense fallback={<LoadingFallback />}>
                <HelpTab
                  resourceSubTab={data.resourceSubTab}
                  setResourceSubTab={data.setResourceSubTab}
                  expandedCountry={data.expandedCountry}
                  setExpandedCountry={data.setExpandedCountry}
                  expandedMilestone={data.expandedMilestone}
                  setExpandedMilestone={data.setExpandedMilestone}
                  expandedPartnerSection={data.expandedPartnerSection}
                  setExpandedPartnerSection={data.setExpandedPartnerSection}
                />
              </Suspense>
            )}
            {activeTab === 'baby' && (
              <Suspense fallback={<LoadingFallback />}>
                <BabyTab
                  babyName={data.userProfile?.babyName}
                  babyCare={babyCare}
                  feeding={feeding}
                  onOpenSettings={() => data.setShowSettings(true)}
                />
              </Suspense>
            )}
              </AnimatePresence>
            </ErrorBoundary>
            </div>
          </main>
        </div>
      </div>

      {/* Bottom Navigation — mobile only (desktop uses the sidebar) */}
      <BottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        moodsCount={data.moods.length}
        memoriesCount={data.memories.length}
        babyAlertCount={babyCare.overdueCount}
      />

      {/* Mood Note Modal */}
      <MoodNoteModal
        showMoodNote={data.showMoodNote}
        pendingMoodLevel={data.pendingMoodLevel}
        moodNoteInput={data.moodNoteInput}
        setMoodNoteInput={data.setMoodNoteInput}
        onConfirm={data.confirmMood}
        onSkip={data.skipMoodNote}
        moodLabel={data.moodLabel}
      />

      {/* Toast */}
      <Toast message={data.toastMessage} />

      {/* Settings Modal */}
      <Suspense fallback={null}>
        <SettingsModal
          showSettings={data.showSettings}
          setShowSettings={data.setShowSettings}
          darkMode={data.darkMode}
          setDarkMode={data.setDarkMode}
          notificationsOn={data.notificationsOn}
          handleToggleNotifications={data.handleToggleNotifications}
          handleExportData={data.handleExportData}
          handleImportData={data.handleImportData}
          handleResetApp={data.handleResetApp}
          trustedContacts={companion.trustedContacts}
          addTrustedContact={companion.addTrustedContact}
          removeTrustedContact={companion.removeTrustedContact}
          onShowFeedback={() => setShowFeedback(true)}
          onShowAdmin={() => setShowAdmin(true)}
          onShareWithFamily={handleShareWithFamily}
          onStartEPDS={() => setShowEPDS(true)}
          addressAs={data.userProfile?.addressAs || ''}
          onUpdateAddressAs={data.handleUpdateAddressAs}
          onDeleteMyData={handleDeleteMyData}
        />
      </Suspense>

      {/* Feedback Form */}
      <Suspense fallback={null}>
        <FeedbackForm
          show={showFeedback}
          onClose={() => setShowFeedback(false)}
          showToast={data.showToast}
        />
      </Suspense>

      {/* Admin Dashboard */}
      <Suspense fallback={null}>
        <AdminDashboard
          show={showAdmin}
          onClose={() => setShowAdmin(false)}
        />
      </Suspense>

      {/* EPDS Screening */}
      <Suspense fallback={null}>
        <EPDSScreening
          show={showEPDS}
          onClose={() => setShowEPDS(false)}
          onViewHelplines={() => { setShowEPDS(false); openHelplines(); }}
        />
      </Suspense>

      {/* 2-Minute Reset Activity Modal */}
      <Suspense fallback={null}>
        <ResetActivityModal
          {...resetActivity}
          addMemory={data.addMemory}
          setGratitudeEntries={data.setGratitudeEntries}
          showToast={data.showToast}
          onComplete={gamification.logResetCompletion}
        />
      </Suspense>
    </div>
  );
}
