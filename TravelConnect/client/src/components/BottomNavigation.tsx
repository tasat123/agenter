import { Home, MessageCircle, Map, Calendar, User } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { cn } from '@/lib/utils';
import { useTravelStore } from '../store/travel-store';
import { translations } from '../lib/translations';

export function BottomNavigation() {
  const [location] = useLocation();
  const { currentLanguage } = useTravelStore();
  const t = translations[currentLanguage];

  const navItems = [
    { icon: Home, labelKey: 'home' as keyof typeof t, href: '/home' },
    { icon: MessageCircle, labelKey: 'chat' as keyof typeof t, href: '/chat' },
    { icon: Map, labelKey: 'map' as keyof typeof t, href: '/map' },
    { icon: Calendar, labelKey: 'calendar' as keyof typeof t, href: '/calendar' },
    { icon: User, labelKey: 'user' as keyof typeof t, href: '/user' },
  ];

  return (
    <nav className="fixed bottom-4 left-4 right-4 z-50">
      <div className="gradient-blue-pink rounded-2xl shadow-xl p-2">
        <div className="flex items-center justify-around">
          {navItems.map(({ icon: Icon, labelKey, href }) => {
            const isActive = location === href;
            return (
              <Link key={href} href={href}>
                <button
                  className={cn(
                    "flex flex-col items-center justify-center px-3 py-2 text-xs font-medium transition-all rounded-lg min-w-[60px]",
                    isActive 
                      ? "bg-white/20 text-white scale-105" 
                      : "text-white/70 hover:text-white hover:bg-white/10"
                  )}
                >
                  <Icon size={20} className="mb-1" />
                  <span>{t[labelKey]}</span>
                </button>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}