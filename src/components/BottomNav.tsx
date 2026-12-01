import {
  Home,
  Map,
  MessageSquare,
  Plus,
  ShieldCheck,
  User,
} from 'lucide-react';
import type { AppScreen, StudentProfile } from '../types';

interface BottomNavProps {
  currentScreen: AppScreen;
  profile: StudentProfile;
  unreadChatCount: number;
  onNavigate: (screen: AppScreen) => void;
}

export function BottomNav({
  currentScreen,
  profile,
  unreadChatCount,
  onNavigate,
}: BottomNavProps) {
  return (
    <>
      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="하단 메인 내비게이션"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-2 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="max-w-lg mx-auto h-16 grid grid-cols-5 items-center">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              currentScreen === 'home' ? 'text-[#4F46E5]' : 'text-slate-400'
            }`}
          >
            <Home
              className="w-5 h-5"
              strokeWidth={currentScreen === 'home' ? 2.4 : 1.9}
            />
            <span className="text-[11px] font-bold">홈</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('map')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              currentScreen === 'map' ? 'text-[#4F46E5]' : 'text-slate-400'
            }`}
          >
            <Map
              className="w-5 h-5"
              strokeWidth={currentScreen === 'map' ? 2.4 : 1.9}
            />
            <span className="text-[11px] font-bold">캠퍼스맵</span>
          </button>

          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => onNavigate('post')}
              aria-label="중고 물품 등록하기"
              className="w-13 h-13 -mt-3 rounded-full bg-[#E24A24] hover:bg-[#CF3F1A] active:scale-95 text-white shadow-lg shadow-[#E24A24]/30 flex items-center justify-center transition-all"
            >
              <Plus className="w-7 h-7 stroke-[2.5]" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('chat')}
            className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              currentScreen === 'chat' ? 'text-[#4F46E5]' : 'text-slate-400'
            }`}
          >
            <div className="relative">
              <MessageSquare
                className="w-5 h-5"
                strokeWidth={currentScreen === 'chat' ? 2.4 : 1.9}
              />
              {unreadChatCount > 0 && (
                <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#E24A24] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadChatCount}
                </span>
              )}
            </div>
            <span className="text-[11px] font-bold">채팅</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              currentScreen === 'profile' ? 'text-[#4F46E5]' : 'text-slate-400'
            }`}
          >
            <User
              className="w-5 h-5"
              strokeWidth={currentScreen === 'profile' ? 2.4 : 1.9}
            />
            <span className="text-[11px] font-bold">내 정보</span>
          </button>
        </div>
      </nav>

      {/* Desktop Left Navigation Rail */}
      <aside
        aria-label="데스크톱 사이드 내비게이션"
        className="hidden lg:flex fixed left-0 top-0 bottom-0 w-60 bg-white border-r border-slate-200/80 flex-col justify-between p-5 z-40"
      >
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="text-left group"
          >
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center font-extrabold text-sm">
                인하
              </div>
              <div>
                <p className="text-[16px] font-extrabold text-slate-900 tracking-tight group-hover:text-[#4F46E5] transition-colors">
                  인하공전 마켓
                </p>
                <p className="text-[11px] font-medium text-slate-400">
                  InhaTC Campus Market
                </p>
              </div>
            </div>
          </button>

          <nav className="space-y-1.5">
            {[
              { id: 'home' as const, label: '홈 마켓피드', icon: Home },
              { id: 'map' as const, label: '캠퍼스 안심맵', icon: Map },
              {
                id: 'chat' as const,
                label: '1:1 채팅 · 공강',
                icon: MessageSquare,
                badge: unreadChatCount,
              },
              { id: 'profile' as const, label: '내 정보 · 매너학점', icon: User },
            ].map((navItem) => {
              const Icon = navItem.icon;
              const active = currentScreen === navItem.id;
              return (
                <button
                  key={navItem.id}
                  type="button"
                  onClick={() => onNavigate(navItem.id)}
                  className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center justify-between text-[14px] font-bold transition-colors ${
                    active
                      ? 'bg-[#EEF0FF] text-[#4F46E5]'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{navItem.label}</span>
                  </span>
                  {navItem.badge ? (
                    <span className="px-2 py-0.5 rounded-full bg-[#E24A24] text-white text-[11px] font-bold tabular-nums">
                      {navItem.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => onNavigate('post')}
            className="w-full h-12 rounded-2xl bg-[#E24A24] hover:bg-[#CF3F1A] text-white font-bold text-sm shadow-md shadow-[#E24A24]/20 flex items-center justify-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>+ 물품 등록하기</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('onboarding')}
          className="p-3.5 rounded-2xl bg-[#F7F8FC] border border-slate-200/80 text-left hover:border-[#4F46E5]/40 transition-colors"
        >
          <div className="flex items-center gap-1.5 text-emerald-700 text-xs font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>{profile.verified ? '재학생 인증 완료' : '학생 인증 필요'}</span>
          </div>
          <p className="mt-1 text-xs font-bold text-slate-900 truncate">
            {profile.nickname}
          </p>
          <p className="text-[11px] text-slate-500 truncate">
            {profile.department} {profile.studentYear}
          </p>
        </button>
      </aside>
    </>
  );
}
