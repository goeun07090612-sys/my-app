import { useState } from 'react';
import {
  BookOpen,
  Check,
  Clock,
  Coffee,
  MessageSquare,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { formatKrw, formatRelativeTime } from '../lib/supabase';
import type { Listing, StudentProfile } from '../types';

interface ProfileScreenProps {
  profile: StudentProfile;
  listings: Listing[];
  likedIds: Array<string | number>;
  reservedIds: Array<string | number>;
  onSelectItem: (item: Listing) => void;
  onReverify: () => void;
}

const COMPLIMENT_TAGS = [
  { id: 'punctual', label: '#수업전칼약속', count: 15, icon: Clock },
  { id: 'condition', label: '#전공책상태특A', count: 12, icon: BookOpen },
  { id: 'fast', label: '#친절하고빠른답장', count: 18, icon: MessageSquare },
  { id: 'mate', label: '#학식메이트같은매너', count: 9, icon: Coffee },
] as const;

export function ProfileScreen({
  profile,
  listings,
  likedIds,
  reservedIds,
  onSelectItem,
  onReverify,
}: ProfileScreenProps) {
  const [activeTab, setActiveTab] = useState<'sales' | 'purchases' | 'likes'>(
    'sales',
  );

  const mySales = listings.filter((item) =>
    item.seller_name.includes(profile.nickname),
  );
  const purchaseItems = listings.filter((item) =>
    reservedIds.includes(item.id),
  );
  const likedItems = listings.filter((item) => likedIds.includes(item.id));

  return (
    <div className="min-h-dvh bg-[#F7F8FC] pb-28 lg:pb-12">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#F7F8FC]/95 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <h1 className="text-[18px] font-extrabold text-slate-900">
            내 프로필
          </h1>
          <button
            type="button"
            onClick={onReverify}
            aria-label="재학생 인증 설정"
            className="min-h-[44px] min-w-[44px] flex items-center justify-end text-slate-700 hover:text-[#4F46E5]"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 space-y-4">
        {/* Identity Card */}
        <section className="bg-white rounded-3xl border border-slate-200/80 p-6 flex flex-col items-center text-center shadow-xs">
          <div className="relative w-20 h-20 rounded-full border-2 border-slate-200 bg-[#F4F6FC] flex items-center justify-center text-2xl font-extrabold text-[#4F46E5]">
            {profile.nickname.slice(0, 1)}
            <span className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center border-2 border-white">
              <Check className="w-4 h-4 stroke-[3]" />
            </span>
          </div>

          <h2 className="mt-3.5 text-[20px] font-extrabold text-slate-900">
            {profile.nickname}
          </h2>

          <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[12px] font-bold">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              인하공업전문대학 {profile.department} {profile.studentYear} 인증 학우
            </span>
          </div>

          <p className="mt-2 text-[12px] text-slate-400">
            @itc.ac.kr 메일 및 모바일 학생증 인증 완료
          </p>
        </section>

        {/* Manner Grade Card */}
        <section className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-extrabold text-slate-900">
              나의 매너학점
            </h3>
            <span className="px-2.5 py-1 rounded-full bg-[#EEF0FF] text-[#4F46E5] text-[11px] font-bold">
              A+ 우수학우
            </span>
          </div>

          <p className="text-[34px] font-extrabold text-[#4F46E5] tracking-tight leading-none tabular-nums">
            {profile.mannerScore.toFixed(1)} / 4.5
          </p>

          {/* Gradient Progress Meter */}
          <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] via-[#9333EA] to-[#E24A24]"
              style={{ width: `${(profile.mannerScore / 4.5) * 100}%` }}
            />
          </div>

          {/* 3-Column Stats */}
          <div className="pt-2 border-t border-slate-100 grid grid-cols-3 divide-x divide-slate-100 text-center">
            <div className="px-1">
              <p className="text-[11px] text-slate-400 font-medium">
                성사된 직거래
              </p>
              <p className="mt-1 text-[16px] font-extrabold text-slate-900 tabular-nums">
                {profile.tradeCount + reservedIds.length}회
              </p>
            </div>
            <div className="px-1">
              <p className="text-[11px] text-slate-400 font-medium">
                약속 시간 준수율
              </p>
              <p className="mt-1 text-[16px] font-extrabold text-slate-900 tabular-nums">
                {profile.punctualityRate}%
              </p>
            </div>
            <div className="px-1">
              <p className="text-[11px] text-slate-400 font-medium">
                절약한 전공비
              </p>
              <p className="mt-1 text-[16px] font-extrabold text-[#4F46E5] tabular-nums">
                {formatKrw(profile.savedAmountKrw)}
              </p>
            </div>
          </div>
        </section>

        {/* Compliment Tags */}
        <section className="space-y-2.5 pt-1">
          <h3 className="text-[15px] font-extrabold text-slate-900 px-1">
            학우들이 남긴 매너 칭찬
          </h3>
          <div className="flex flex-wrap gap-2">
            {COMPLIMENT_TAGS.map((tag) => {
              const Icon = tag.icon;
              return (
                <div
                  key={tag.id}
                  className="bg-white border border-slate-200/80 rounded-full px-3.5 py-2 inline-flex items-center gap-1.5 text-[12px] font-bold text-slate-700"
                >
                  <Icon className="w-3.5 h-3.5 text-[#4F46E5]" />
                  <span>
                    {tag.label} <span className="tabular-nums">({tag.count})</span>
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Sales / Purchases / Likes Tabs */}
        <section className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs">
          <div className="grid grid-cols-3 border-b border-slate-100">
            <button
              type="button"
              onClick={() => setActiveTab('sales')}
              className={`min-h-[48px] text-[13px] font-bold transition-colors border-b-2 tabular-nums ${
                activeTab === 'sales'
                  ? 'border-[#4F46E5] text-[#4F46E5]'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              판매내역 ({14 + mySales.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('purchases')}
              className={`min-h-[48px] text-[13px] font-bold transition-colors border-b-2 tabular-nums ${
                activeTab === 'purchases'
                  ? 'border-[#4F46E5] text-[#4F46E5]'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              구매내역 ({5 + purchaseItems.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('likes')}
              className={`min-h-[48px] text-[13px] font-bold transition-colors border-b-2 tabular-nums ${
                activeTab === 'likes'
                  ? 'border-[#4F46E5] text-[#4F46E5]'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              찜 목록 ({likedItems.length})
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {activeTab === 'sales' && (
              <>
                {mySales.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectItem(item)}
                    className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-[14px] font-bold text-slate-900 truncate">
                        {item.title}
                      </p>
                      <p className="mt-1 text-[12px] text-slate-400 tabular-nums">
                        {formatKrw(item.price_krw)} • {item.campus_zone} ({formatRelativeTime(item.created_at)})
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#EEF0FF] text-[#4F46E5] text-[11px] font-bold shrink-0">
                      판매중
                    </span>
                  </button>
                ))}
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[14px] font-bold text-slate-900 truncate">
                      자바 프로그래밍 입문 교재
                    </p>
                    <p className="mt-1 text-[12px] text-slate-400 tabular-nums">
                      ₩15,000 • 학생회관 앞 거래완료 (2일 전)
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 text-[11px] font-bold shrink-0">
                    거래완료
                  </span>
                </div>
              </>
            )}

            {activeTab === 'purchases' && (
              <>
                {purchaseItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectItem(item)}
                    className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-[14px] font-bold text-slate-900 truncate">
                        {item.title}
                      </p>
                      <p className="mt-1 text-[12px] text-slate-400 tabular-nums">
                        {formatKrw(item.price_krw)} • {item.campus_zone} 안심예약
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold shrink-0">
                      예약중
                    </span>
                  </button>
                ))}
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[14px] font-bold text-slate-900 truncate">
                      컴퓨터구조와 운영체제 전공서적
                    </p>
                    <p className="mt-1 text-[12px] text-slate-400 tabular-nums">
                      ₩14,000 • 7호관 로비 거래완료 (5일 전)
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 text-[11px] font-bold shrink-0">
                    구매완료
                  </span>
                </div>
              </>
            )}

            {activeTab === 'likes' && (
              <>
                {likedItems.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500">
                    아직 찜한 캠퍼스 매물이 없습니다. 홈 피드에서 하트를 눌러보세요.
                  </div>
                ) : (
                  likedItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectItem(item)}
                      className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-[14px] font-bold text-slate-900 truncate">
                          {item.title}
                        </p>
                        <p className="mt-1 text-[12px] text-slate-400 tabular-nums">
                          {formatKrw(item.price_krw)} • {item.campus_zone}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-[#FFF1EC] text-[#E24A24] text-[11px] font-bold shrink-0">
                        찜한 매물
                      </span>
                    </button>
                  ))
                )}
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
