import { useMemo, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Database,
  Eye,
  Flame,
  Heart,
  MapPin,
  MessageSquare,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
  Zap,
} from 'lucide-react';
import {
  CAMPUS_ZONES,
  CATEGORIES,
  formatKrw,
  formatRelativeTime,
} from '../lib/supabase';
import { SmartImage } from './SmartImage';
import type { Listing } from '../types';

interface HomeFeedScreenProps {
  listings: Listing[];
  loading: boolean;
  dbError: string | null;
  usingFallback: boolean;
  likedIds: Array<string | number>;
  reservedIds: Array<string | number>;
  recentTicker: string;
  onRefresh: () => void;
  onSeedSampleData: () => Promise<void>;
  onSelectItem: (item: Listing) => void;
  onToggleLike: (id: string | number) => void;
  onOpenPost: () => void;
}

export function HomeFeedScreen({
  listings,
  loading,
  dbError,
  usingFallback,
  likedIds,
  reservedIds,
  recentTicker,
  onRefresh,
  onSeedSampleData,
  onSelectItem,
  onToggleLike,
  onOpenPost,
}: HomeFeedScreenProps) {
  const [selectedZone, setSelectedZone] = useState<string>('전체');
  const [zoneMenuOpen, setZoneMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('전체');
  const [sortBy, setSortBy] = useState<'latest' | 'price_asc'>('latest');
  const [showNotifSheet, setShowNotifSheet] = useState(false);
  const [showDbHelp, setShowDbHelp] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = listings.filter((item) => {
      const matchesCat =
        selectedCategory === '전체' || item.category === selectedCategory;
      const matchesZone =
        selectedZone === '전체' || item.campus_zone.includes(selectedZone);
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.seller_name.toLowerCase().includes(q) ||
        item.campus_zone.toLowerCase().includes(q);
      return matchesCat && matchesZone && matchesQuery;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.price_krw - b.price_krw);
    }
    return [...list].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
  }, [listings, searchQuery, selectedCategory, selectedZone, sortBy]);

  const hotDeals = useMemo(() => {
    const withBadge = filteredListings.filter(
      (item) => item.urgency_badge && item.urgency_badge.trim().length > 0,
    );
    return (withBadge.length > 0 ? withBadge : filteredListings).slice(0, 6);
  }, [filteredListings]);

  const handleSeedClick = async () => {
    setSeeding(true);
    try {
      await onSeedSampleData();
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="pb-28 lg:pb-12">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#F7F8FC]/95 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="relative">
            <button
              type="button"
              onClick={() => setZoneMenuOpen((prev) => !prev)}
              className="min-h-[44px] flex items-center gap-1 text-[18px] font-extrabold text-slate-900 tracking-tight whitespace-nowrap"
            >
              <span>
                {selectedZone === '전체' ? '인하공전 캠퍼스' : selectedZone}
              </span>
              <ChevronDown className="w-4 h-4 text-slate-700" />
            </button>

            {zoneMenuOpen && (
              <div className="absolute left-0 top-12 w-56 bg-white rounded-2xl border border-slate-200 shadow-xl p-1.5 z-40">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedZone('전체');
                    setZoneMenuOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold ${
                    selectedZone === '전체'
                      ? 'bg-[#EEF0FF] text-[#4F46E5]'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  인하공전 캠퍼스 전체
                </button>
                {CAMPUS_ZONES.map((zone) => (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => {
                      setSelectedZone(zone.name);
                      setZoneMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold ${
                      selectedZone === zone.name
                        ? 'bg-[#EEF0FF] text-[#4F46E5]'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {zone.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onRefresh}
              aria-label="새로고침"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-200/60 transition-colors"
            >
              <RefreshCw
                className={`w-5 h-5 ${loading ? 'animate-spin text-[#4F46E5]' : ''}`}
              />
            </button>
            <button
              type="button"
              onClick={() =>
                setSortBy((prev) =>
                  prev === 'latest' ? 'price_asc' : 'latest',
                )
              }
              aria-label="정렬 전환"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-200/60 transition-colors"
            >
              <SlidersHorizontal className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setShowNotifSheet((prev) => !prev)}
              aria-label="캠퍼스 알림"
              className="relative min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-200/60 transition-colors"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#E24A24]" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-3 space-y-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="전공서적, 실습 기자재, 원룸 자취용품 검색..."
            aria-label="캠퍼스 매물 검색"
            className="w-full h-12 pl-11 pr-10 rounded-full bg-[#EEF0F6] border border-transparent focus:bg-white focus:border-[#4F46E5]/50 text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="검색어 지우기"
              className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Live Ticker Banner */}
        <div className="bg-[#EEF0FF] border border-[#4F46E5]/10 rounded-2xl px-4 py-3 flex items-center gap-2.5">
          <Zap className="w-4 h-4 text-[#4F46E5] fill-[#4F46E5] shrink-0" />
          <p className="text-[13px] font-semibold text-[#4F46E5] truncate">
            {recentTicker}
          </p>
        </div>

        {/* Supabase Notice if permissions/empty */}
        {dbError && (
          <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-3.5 text-xs text-amber-900">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold">
                <Database className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  {usingFallback
                    ? 'Supabase `listings` 테이블 권한 대기 중 — 기본 캠퍼스 매물로 미리보기 중입니다.'
                    : dbError}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowDbHelp((v) => !v)}
                className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 font-semibold whitespace-nowrap"
              >
                {showDbHelp ? '닫기' : 'SQL 안내'}
              </button>
            </div>
            {showDbHelp && (
              <div className="mt-2.5 pt-2.5 border-t border-amber-200/80 space-y-1.5">
                <p className="text-amber-800">
                  Supabase SQL Editor에서 아래 권한을 실행하면 실시간 DB 조회/등록이 즉시 활성화됩니다:
                </p>
                <pre className="bg-white/80 rounded-xl p-2.5 text-[11px] font-mono text-slate-800 overflow-x-auto">
                  {`GRANT SELECT, INSERT ON public.listings TO anon;\nALTER TABLE public.listings DISABLE ROW LEVEL SECURITY;`}
                </pre>
                <button
                  type="button"
                  onClick={onRefresh}
                  className="px-3 py-1.5 rounded-lg bg-[#4F46E5] text-white font-semibold"
                >
                  Supabase 연결 다시 확인
                </button>
              </div>
            )}
          </div>
        )}

        {!dbError && listings.length === 0 && !loading && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 text-center space-y-3">
            <p className="text-sm font-bold text-slate-800">
              Supabase `listings` 테이블이 비어 있습니다.
            </p>
            <p className="text-xs text-slate-500">
              직접 첫 물품을 등록하거나 샘플 인하공전 매물 5건을 DB에 바로 채울 수 있습니다.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={handleSeedClick}
                disabled={seeding}
                className="min-h-[44px] px-4 rounded-xl bg-[#4F46E5] text-white text-xs font-bold hover:bg-[#4338CA] disabled:opacity-60"
              >
                {seeding ? '등록 중...' : '샘플 캠퍼스 매물 5건 채우기'}
              </button>
              <button
                type="button"
                onClick={onOpenPost}
                className="min-h-[44px] px-4 rounded-xl bg-[#E24A24] text-white text-xs font-bold hover:bg-[#CF3F1A]"
              >
                + 직접 물품 등록하기
              </button>
            </div>
          </div>
        )}

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[40px] px-4 rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 transition-all ${
                  active
                    ? 'bg-[#4F46E5] text-white shadow-sm'
                    : 'bg-white border border-slate-200/90 text-slate-700 hover:border-slate-300'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Realtime Campus Hot Deals */}
        <section className="pt-1">
          <div className="flex items-center justify-between mb-3">
            <h2 className="flex items-center gap-1.5 text-[16px] font-extrabold text-slate-900">
              <Flame className="w-4 h-4 text-[#E24A24] fill-[#E24A24]" />
              <span>실시간 캠퍼스 핫딜</span>
            </h2>
            <span className="text-[12px] font-medium text-slate-400">
              수강신청 시즌
            </span>
          </div>

          <div className="flex gap-3.5 overflow-x-auto no-scrollbar pb-1 lg:grid lg:grid-cols-3 lg:overflow-visible">
            {hotDeals.map((item, idx) => {
              const isReserved = reservedIds.includes(item.id);
              return (
                <article
                  key={`hot-${item.id}`}
                  onClick={() => onSelectItem(item)}
                  className="w-[260px] sm:w-[280px] lg:w-auto shrink-0 bg-white rounded-2xl border border-slate-200/80 overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
                >
                  <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                    <SmartImage
                      src={item.image_url}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      fallbackLabel={item.category}
                    />
                    {isReserved && (
                      <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md bg-slate-900/80 text-white text-[11px] font-bold">
                        안심예약 완료
                      </div>
                    )}
                  </div>
                  <div className="p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      {item.urgency_badge ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#E24A24] text-white text-[11px] font-bold whitespace-nowrap">
                          {item.urgency_badge}
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-slate-400">
                          {item.category}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 tabular-nums whitespace-nowrap">
                        <Eye className="w-3.5 h-3.5 text-slate-400" />
                        {5 + ((idx * 3) % 9)}명 보는 중
                      </span>
                    </div>
                    <h3 className="text-[14px] font-bold text-slate-900 line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="text-[16px] font-extrabold text-slate-900 tabular-nums">
                      {formatKrw(item.price_krw)}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Latest Campus Listings Feed */}
        <section className="pt-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[16px] font-extrabold text-slate-900">
              방금 올라온 캠퍼스 매물
            </h2>
            <button
              type="button"
              onClick={() =>
                setSortBy((prev) =>
                  prev === 'latest' ? 'price_asc' : 'latest',
                )
              }
              className="text-[12px] font-semibold text-slate-500 hover:text-[#4F46E5] min-h-[32px] px-1"
            >
              {sortBy === 'latest' ? '최신순' : '낮은가격순'}
            </button>
          </div>

          {filteredListings.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center">
              <p className="text-sm font-bold text-slate-800">
                조건에 맞는 매물이 없습니다.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                검색어나 카테고리 필터를 변경해 보세요.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {filteredListings.map((item, idx) => {
                const liked = likedIds.includes(item.id);
                const isReserved = reservedIds.includes(item.id);
                return (
                  <article
                    key={item.id}
                    onClick={() => onSelectItem(item)}
                    className="bg-white rounded-2xl border border-slate-200/80 p-3.5 flex gap-3.5 cursor-pointer hover:border-[#4F46E5]/30 hover:shadow-sm transition-all"
                  >
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-slate-100 shrink-0 relative">
                      <SmartImage
                        src={item.image_url}
                        alt={item.title}
                        className="w-full h-full object-cover"
                        fallbackLabel={item.category}
                      />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-[15px] font-bold text-slate-900 leading-snug line-clamp-2">
                            {item.title}
                          </h3>
                          {isReserved && (
                            <span className="shrink-0 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                              예약중
                            </span>
                          )}
                        </div>
                        <div className="mt-1 flex items-center gap-1 text-[12px] font-medium text-[#4F46E5]">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{item.campus_zone} 직거래</span>
                        </div>
                      </div>

                      <div className="mt-2.5 flex items-end justify-between gap-2">
                        <div>
                          <p className="text-[16px] font-extrabold text-slate-900 tabular-nums">
                            {formatKrw(item.price_krw)}
                          </p>
                          <p className="text-[11px] text-slate-400 truncate max-w-[180px] sm:max-w-[230px]">
                            {item.seller_name} · {formatRelativeTime(item.created_at)}
                          </p>
                        </div>

                        <div
                          className="flex items-center gap-2.5 text-[12px] text-slate-500 tabular-nums"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onToggleLike(item.id)}
                            aria-label="찜하기"
                            className="inline-flex items-center gap-1 min-h-[36px] px-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                          >
                            <Heart
                              className={`w-4 h-4 ${
                                liked
                                  ? 'fill-[#E24A24] text-[#E24A24]'
                                  : 'text-slate-400'
                              }`}
                            />
                            <span>{(idx % 5) + 3 + (liked ? 1 : 0)}</span>
                          </button>
                          <span className="inline-flex items-center gap-1">
                            <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                            <span>{(idx % 4) + 1}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Notification Drawer / Modal */}
      {showNotifSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowNotifSheet(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                캠퍼스 실시간 알림
              </h3>
              <button
                type="button"
                onClick={() => setShowNotifSheet(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-2xl bg-[#EEF0FF] text-[#4F46E5] font-semibold">
                {recentTicker}
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 text-slate-700">
                학생회관 1층 로비 안심부스 CCTV 점검이 완료되어 정상 운영 중입니다.
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 text-slate-700">
                현재 등록된 인하공전 캠퍼스 매물 <strong className="tabular-nums">{listings.length}건</strong>을 확인할 수 있습니다.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
