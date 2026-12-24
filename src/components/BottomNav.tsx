import React from 'react';
import { Heart, Calendar, Brain, MessageCircle, BookOpen, Baby } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/cn';
import { t } from '../strings';
import type { Tab } from '../types';

function NavButton({ active, onClick, icon: Icon, label, badge }: {
  active: boolean;
  onClick: () => void;
  icon: any;
  label: string;
  badge?: number;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      className={cn(
        "flex flex-1 min-w-0 flex-col items-center gap-0.5 min-h-[52px] press-effect transition-colors",
        active ? "text-brand-clay" : "text-brand-sage"
      )}
    >
      <span className="relative flex items-center justify-center w-13 h-8">
        {active && (
          <motion.span
            layoutId="nav-pill"
            className="absolute inset-0 rounded-full bg-brand-clay/15"
            transition={{ type: 'spring', stiffness: 500, damping: 36 }}
          />
        )}
        <Icon className="w-5.5 h-5.5 relative" aria-hidden="true" />
        {badge !== undefined && badge > 0 && (
          <span className="absolute -top-1 right-0.5 bg-brand-clay text-white text-[11px] font-semibold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1" aria-label={`${badge} items`}>
            {badge > 99 ? '99+' : badge}
          </span>
        )}
      </span>
      <span className={cn("text-xs", active ? "font-semibold" : "font-medium")}>{label}</span>
    </button>
  );
}

interface BottomNavProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  babyAlertCount?: number;
}

export default React.memo(function BottomNav({ activeTab, setActiveTab, babyAlertCount }: BottomNavProps) {
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 mx-auto max-w-md bg-brand-surface border-t border-brand-ink/10 px-1.5 pt-2 flex z-20 pb-[max(0.5rem,env(safe-area-inset-bottom))]" role="navigation" aria-label="Main navigation">
      <NavButton active={activeTab === 'home'} onClick={() => setActiveTab('home')} icon={Heart} label={t('home')} />
      <NavButton active={activeTab === 'mood'} onClick={() => setActiveTab('mood')} icon={Calendar} label={t('mood')} />
      <NavButton active={activeTab === 'baby'} onClick={() => setActiveTab('baby')} icon={Baby} label={t('baby')} badge={babyAlertCount && babyAlertCount > 0 ? babyAlertCount : undefined} />
      <NavButton active={activeTab === 'memory'} onClick={() => setActiveTab('memory')} icon={Brain} label={t('vault')} />
      <NavButton active={activeTab === 'chat'} onClick={() => setActiveTab('chat')} icon={MessageCircle} label={t('asha')} />
      <NavButton active={activeTab === 'help'} onClick={() => setActiveTab('help')} icon={BookOpen} label={t('help')} />
    </nav>
  );
});
