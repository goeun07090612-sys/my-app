import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Flag,
  Heart,
  Lightbulb,
  MapPin,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import {
  CAMPUS_ZONES,
  formatKrw,
  formatRelativeTime,
} from '../lib/supabase';
import { SmartImage } from './SmartImage';
import type { Listing } from '../types';

interface ItemDetailScreenProps {
  item: Listing;
  isLiked: boolean;
  isReserved: boolean;
  onBack: () => void;
  onToggleLike: (id: string | number) => void;
  onStartChat: (item: Listing, selectedZone: string) => void;
  onReserveItem: (item: Listing, selectedZone: string) => void;
}

export function ItemDetailScreen({
  item,
  isLiked,
  isReserved,
  onBack,
  onToggleLike,
  onStartChat,
  onReserveItem,
}: ItemDetailScreenProps) {
  const initialZone =
    CAMPUS_ZONES.find((z) => item.campus_zone.includes(z.name.slice(0, 3)))
      ?.name || CAMPUS_ZONES[0].name;

  const [selectedZone, setSelectedZone] = useState<string>(initialZone);
  const [showReserveModal, setShowReserveModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const activeZoneObj =
    CAMPUS_ZONES.find((z) => z.name === selectedZone) || CAMPUS_ZONES[0];

  const handleShare = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(
          `[인하공전 마켓] ${item.title} (${formatKrw(item.price_krw)})`,
        );
      }
      setToastMsg('상품 링크가 클립보드에 복사되었습니다.');
    } catch {
      setToastMsg('공유 준비가 완료되었습니다.');
    }
    window.setTimeout(() => setToastMsg(null), 2400);
  };

  return (
    <div className="min-h-dvh bg-[#F7F8FC] pb-28 lg:pb-14">
      {/* Desktop Sticky Back Header */}
      <header className="hidden lg:flex sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-5xl w-full mx-auto px-6 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] inline-flex items-center gap-2 text-sm font-bold text-slate-800 hover:text-[#4F46E5]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>캠퍼스 피드로 돌아가기</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
            >
              <Share2 className="w-4 h-4" />
              공유
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto lg:px-6 lg:pt-6 lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">
        {/* Product Media Column */}
        <div className="lg:col-span-6 relative">
          <div className="relative aspect-[4/3] lg:rounded-3xl overflow-hidden bg-slate-200">
            <SmartImage
              src={item.image_url}
              alt={item.title}
              className="w-full h-full object-cover"
              fallbackLabel={item.category}
            />

            {/* Mobile Floating Overlay Header */}
            <div className="lg:hidden absolute top-3 inset-x-3 flex items-center justify-between">
              <button
                type="button"
                onClick={onBack}
                aria-label="뒤로 가기"
                className="w-11 h-11 rounded-full bg-black/45 backdrop-blur-xs text-white flex items-center justify-center"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="공유하기"
                  className="w-11 h-11 rounded-full bg-black/45 backdrop-blur-xs text-white flex items-center justify-center"
                >
                  <Share2 className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setToastMsg('안심거래 모니터링에 신고 접수 가이드가 표시됩니다.');
                    window.setTimeout(() => setToastMsg(null), 2400);
                  }}
                  aria-label="신고하기"
                  className="w-11 h-11 rounded-full bg-black/45 backdrop-blur-xs text-white flex items-center justify-center"
                >
                  <Flag className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Bottom Carousel Dots & Counter */}
            <div className="absolute bottom-3 inset-x-4 flex items-center justify-center">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-white" />
                <span className="w-1.5 h-1.5 rounded-full bg-white/50" />
                <span className="w-1.5 h-1.5 rounded-full bg-white/50" />
                <span className="w-1.5 h-1.5 rounded-full bg-white/50" />
              </div>
              <span className="absolute right-0 px-2.5 py-0.5 rounded-full bg-black/55 text-white text-[11px] font-semibold tabular-nums">
                1/4
              </span>
            </div>
          </div>

          {toastMsg && (
            <div className="mt-3 mx-4 lg:mx-0 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold">
              {toastMsg}
            </div>
          )}
        </div>

        {/* Details & Safe Zone Column */}
        <div className="lg:col-span-6 px-4 lg:px-0 pt-4 lg:pt-0 space-y-5">
          {/* Seller Profile Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-12 h-12 rounded-full bg-[#EEF0FF] border border-slate-200 flex items-center justify-center text-[#4F46E5] font-extrabold text-base shrink-0">
                {item.seller_name.slice(0, 1)}
                <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center border-2 border-white">
                  <CheckCircle2 className="w-3 h-3" />
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-[14px] font-bold text-slate-900 truncate">
                  {item.seller_name}
                </p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                  매너학점 4.5 / 4.5 (A+ 장학생)
                </span>
              </div>
            </div>
            <div className="text-right text-[11px] text-slate-500 shrink-0 tabular-nums">
              <p className="font-semibold text-slate-700">거래 24회</p>
              <p>응답 5분 이내</p>
            </div>
          </div>

          {/* Item Metadata & Price */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-600">{item.category}</span>
              {item.urgency_badge && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-bold text-[#E24A24]">
                    {item.urgency_badge}
                  </span>
                </>
              )}
            </div>

            <h1 className="text-[20px] sm:text-[22px] font-extrabold text-slate-900 leading-snug text-balance">
              {item.title}
            </h1>

            <p className="text-[12px] text-slate-400 tabular-nums">
              {formatRelativeTime(item.created_at)} · 조회 84회 · 찜 {isLiked ? 8 : 7}
            </p>

            <p className="text-[24px] font-extrabold text-slate-900 tabular-nums pt-0.5">
              {formatKrw(item.price_krw)}
            </p>

            <p className="text-[14px] leading-relaxed text-slate-600 pt-1">
              인하공전 수업·캠퍼스 생활에서 실제로 사용한 A급 매물입니다. 오염이나 파손 없이 깔끔하게 보관했으며,{' '}
              <strong className="text-slate-800">{item.campus_zone}</strong>{' '}
              일대에서 공강 시간에 맞춰 편하게 직거래 가능합니다.
            </p>
          </div>

          {/* Official Campus Safe Zone Card */}
          <section className="bg-white rounded-3xl border border-slate-200/80 p-4 space-y-3.5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#4F46E5]" />
              <h2 className="text-[15px] font-extrabold text-slate-900">
                인하공전 캠퍼스 공식 안심거래 구역
              </h2>
            </div>

            {/* Interactive Mini Campus Map Box */}
            <div className="relative h-36 rounded-2xl bg-[#EEF1FA] border border-slate-200/70 overflow-hidden flex items-center justify-center">
              <div className="absolute inset-0 opacity-30 bg-[radial-gradient(#4F46E5_1px,transparent_1px)] [background-size:16px_16px]" />
              <div className="relative flex flex-col items-center">
                <span className="px-3.5 py-1.5 rounded-full bg-[#4F46E5] text-white text-xs font-bold shadow-md">
                  {activeZoneObj.name}
                </span>
                <MapPin className="w-5 h-5 text-[#4F46E5] fill-[#4F46E5] mt-1" />
                <span className="mt-1 text-[11px] font-semibold text-slate-600">
                  {activeZoneObj.badge} · {activeZoneObj.walkTime}
                </span>
              </div>
            </div>

            {/* 2x2 Selectable Safe Zone Grid */}
            <div className="grid grid-cols-2 gap-2">
              {CAMPUS_ZONES.map((zone) => {
                const active = selectedZone === zone.name;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setSelectedZone(zone.name)}
                    className={`min-h-[48px] px-3 py-2 rounded-xl border text-left text-[12px] font-semibold transition-all flex items-center gap-1.5 ${
                      active
                        ? 'border-[#4F46E5] bg-[#EEF0FF]/60 text-[#4F46E5]'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {active && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                    <span className="leading-tight line-clamp-2">
                      {zone.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="bg-[#EEF0FF] rounded-2xl p-3 flex items-start gap-2 text-[12px] text-[#4338CA] leading-relaxed">
              <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-[#4F46E5]" />
              <span>
                CCTV가 상시 녹화되는 교내 공식 거점입니다. 노쇼 및 사기 걱정 없이 학우와 안전하게 만나세요.
              </span>
            </div>
          </section>

          {/* Desktop Action Row */}
          <div className="hidden lg:flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onToggleLike(item.id)}
              aria-label="찜하기"
              className="w-12 h-12 rounded-xl border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-50"
            >
              <Heart
                className={`w-5 h-5 ${
                  isLiked ? 'fill-[#E24A24] text-[#E24A24]' : 'text-slate-600'
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => onStartChat(item, selectedZone)}
              className="flex-1 h-12 rounded-xl border-2 border-[#4F46E5] text-[#4F46E5] font-bold text-sm hover:bg-[#4F46E5]/5 transition-colors"
            >
              1:1 채팅
            </button>
            <button
              type="button"
              onClick={() => setShowReserveModal(true)}
              className="flex-[1.5] h-12 rounded-xl bg-[#E24A24] hover:bg-[#CF3F1A] text-white font-bold text-sm shadow-lg shadow-[#E24A24]/20 transition-colors tabular-nums"
            >
              {isReserved
                ? '안심예약 완료됨'
                : `안심예약·결제 (${formatKrw(item.price_krw)})`}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => onToggleLike(item.id)}
          aria-label="찜하기"
          className="w-12 h-12 rounded-xl border border-slate-200 flex items-center justify-center shrink-0"
        >
          <Heart
            className={`w-5 h-5 ${
              isLiked ? 'fill-[#E24A24] text-[#E24A24]' : 'text-slate-600'
            }`}
          />
        </button>
        <button
          type="button"
          onClick={() => onStartChat(item, selectedZone)}
          className="h-12 px-5 rounded-xl border-2 border-[#4F46E5] text-[#4F46E5] font-bold text-[14px] whitespace-nowrap shrink-0"
        >
          1:1 채팅
        </button>
        <button
          type="button"
          onClick={() => setShowReserveModal(true)}
          className="flex-1 h-12 rounded-xl bg-[#E24A24] text-white font-bold text-[14px] whitespace-nowrap tabular-nums shadow-md shadow-[#E24A24]/20"
        >
          {isReserved
            ? '안심예약 완료됨'
            : `안심예약·결제 (${formatKrw(item.price_krw)})`}
        </button>
      </div>

      {/* Safe Escrow Reservation Modal */}
      {showReserveModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowReserveModal(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 text-[#4F46E5]">
              <ShieldCheck className="w-6 h-6" />
              <h3 className="text-lg font-extrabold text-slate-900">
                인하공전 안심예약 에스크로
              </h3>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3.5 space-y-1.5 text-sm">
              <p className="font-bold text-slate-900 line-clamp-1">{item.title}</p>
              <p className="text-xs text-slate-600">
                거래 장소: <strong className="text-[#4F46E5]">{selectedZone}</strong>
              </p>
              <p className="text-base font-extrabold text-slate-900 tabular-nums">
                예치 금액: {formatKrw(item.price_krw)}
              </p>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              직거래 현장에서 물품 상태를 직접 확인하고 구매확정을 누르기 전까지 대금이 안전하게 보호됩니다.
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setShowReserveModal(false)}
                className="flex-1 h-12 rounded-xl border border-slate-200 text-slate-700 font-bold text-sm"
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => {
                  onReserveItem(item, selectedZone);
                  setShowReserveModal(false);
                  onStartChat(item, selectedZone);
                }}
                className="flex-[1.6] h-12 rounded-xl bg-[#E24A24] text-white font-bold text-sm"
              >
                안심예약 확정 및 채팅하기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
