export interface MoodEntry {
  id: string;
  timestamp: number;
  level: number; // 1-5
  note: string;
}

export interface MemoryEntry {
  id: string;
  timestamp: number;
  category: 'location' | 'task' | 'milestone' | 'other';
  content: string;
}

export interface UserProfile {
  name: string;
  babyName?: string;
  birthDate?: string;
  avatarColor?: string;
  /** What the user wants Asha (and the home greeting) to call them. Falls back to a warm
   *  default ("wonderful mom") when unset. See src/utils/sanitizeName.ts. */
  addressAs?: string;
  /** Sign-up email, kept locally so "Delete my data" can remove the server record. */
  email?: string;
}

export interface SleepEntry {
  id: string;
  timestamp: number;
  hours: number;
  quality: number;
}

export interface KegelEntry {
  id: string;
  timestamp: number;
  reps: number;
}

export interface WaterEntry {
  id: string;
  timestamp: number;
  glasses: number;
}

export interface JournalEntry {
  id: string;
  timestamp: number;
  prompt: string;
  entry: string;
}

export interface GratitudeEntry {
  id: string;
  timestamp: number;
  items: string[];
}

export interface BabyMilestone {
  id: string;
  timestamp: number;
  milestone: string;
}

export interface ChatMessage {
  role: string;
  parts: { text: string }[];
  timestamp: number;
  /**
   * Set on user messages that were sent while offline. The message is persisted in chat
   * history so the user sees her message posted immediately, and a background drain effect
   * sends it to Asha as soon as connectivity returns. Cleared once the AI response arrives.
   */
  pending?: boolean;
}

export interface ChecklistItem {
  id: string;
  completed: boolean;
}

export interface BabysLast {
  feed: number | null;
  sleep: number | null;
  diaper: number | null;
}

export type FeedType = 'breast' | 'bottle';

export interface FeedEntry {
  id: string;
  /** Start of the feed (epoch ms). */
  timestamp: number;
  type: FeedType;
  /** Total feeding duration in seconds (sum of L+R for breast, or stopwatch for bottle). */
  durationSec?: number;
  /** Per-side duration in seconds (breast only). */
  breastLeftSec?: number;
  breastRightSec?: number;
  /** Volume in millilitres (bottle only). */
  volumeMl?: number;
  notes?: string;
}

export interface FeedSettings {
  /** Recurring reminder for newborns (every N hours since last feed). */
  intervalEnabled: boolean;
  /** Default 3 hours; clamped to 2–4 in the UI. */
  intervalHours: number;
}

export interface WeightEntry {
  id: string;
  timestamp: number;
  weightKg: number;
  /** Baby's age in months at the time of weighing, if a birth date is set. */
  ageMonths?: number;
}

export interface VaccineRecord {
  id: string;
  /** Links to a VaccineDose id from the reference schedule, or undefined for a custom entry. */
  doseId?: string;
  /** Vaccine name(s) — the dose label for scheduled, or free text for custom. */
  name: string;
  /** ISO date (yyyy-mm-dd) the vaccine was given. */
  givenDate: string;
  notes?: string;
}

export type Tab = 'home' | 'mood' | 'memory' | 'chat' | 'help' | 'baby';
export type ResourceSubTab = 'helplines' | 'growth' | 'tips' | 'resources' | 'partner' | 'redflags' | 'doctorsays' | 'mycare';

// Nutrition
export interface NutritionProfile {
  breastfeeding: 'exclusive' | 'partial' | 'none' | null;
  dietType: 'vegetarian' | 'vegan' | 'nonVeg' | 'pescatarian' | null;
  culturalPreference: string;
  allergies: string[];
}

export interface MealSuggestion {
  id: string;
  timestamp: number;
  suggestion: string;
  isFavorite: boolean;
}

// Mood Insights
export interface MoodInsight {
  id: string;
  generatedAt: number;
  summary: string;
  concernLevel: 'normal' | 'watchful' | 'concerning';
  moodDataHash: string;
}
export type ResetActivity = 'grounding' | 'shoulder' | 'handOnHeart' | 'boxBreathing' | 'gratitudeReset' | 'bodyScan' | 'tenBreath' | 'nameFeeling' | 'microStretch' | 'kindSentence' | 'visualization' | 'pmr' | 'lovingKindness' | 'worryBox' | 'selfCompassion' | 'energyBoost' | 'gratitudeLetter' | 'smilePractice' | null;

// Gamification
export type BadgeId =
  | 'firstWeekWarrior' | 'hydrationHero' | 'pelvicFloorPro' | 'mindfulMama'
  | 'memoryKeeper' | 'gratitudeGuardian' | 'sleepScout' | 'journalJourney';

export interface BadgeDefinition {
  id: BadgeId;
  emoji: string;
  label: string;
  description: string;
  threshold: number;
}

export interface EarnedBadge {
  id: BadgeId;
  earnedAt: number;
  seen: boolean;
}

export type QuestId = 'hydrationQuest' | 'mindfulWeek' | 'gratitudeFlow';

export interface ActiveQuest {
  id: QuestId;
  startDate: string;
  completedDays: string[];
}

export interface ResetCompletionEntry {
  id: string;
  timestamp: number;
  activity: string;
}

export interface LegacyLetter {
  id: string;
  timestamp: number;
  prompt: string;
  content: string;
}

// Companion
export type CompanionSpecies = 'butterfly' | 'bird' | 'deer' | 'fox' | 'rabbit';

export interface CompanionState {
  species: CompanionSpecies;
  name: string;
  xp: number;
  level: number;
  lastInteraction: number;
  tapCount: number;
  setupComplete: boolean;
}

export interface TrustedContact {
  id: string;
  name: string;
  phone: string;
}
