import { useState } from 'react';
import {
  Camera,
  Check,
  GraduationCap,
  ImagePlus,
  Loader2,
  MapPin,
  X,
} from 'lucide-react';
import {
  CAMPUS_ZONES,
  CATEGORIES,
  IMAGE_PRESETS,
} from '../lib/supabase';
import { SmartImage } from './SmartImage';
import type { NewListingInput, StudentProfile } from '../types';

interface PostItemScreenProps {
  profile: StudentProfile;
  onClose: () => void;
  onSubmitListing: (payload: NewListingInput) => Promise<{ ok: boolean; error?: string }>;
}

const URGENCY_BADGES = [
  '수강신청 특가',
  '인기 급상승',
  'A급(필기없음)',
  '급처',
  '새상품',
] as const;

export function PostItemScreen({
  profile,
  onClose,
  onSubmitListing,
}: PostItemScreenProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('전공서적');
  const [priceText, setPriceText] = useState<string>('18000');
  const [sellerName, setSellerName] = useState<string>(
    `${profile.nickname} (${profile.department} '${profile.studentYear.replace('학번', '')})`,
  );
  const [campusZone, setCampusZone] = useState<string>('학생회관 1층 로비');
  const [urgencyBadge, setUrgencyBadge] = useState<string>('A급(필기없음)');
  const [imageUrl, setImageUrl] = useState<string>(IMAGE_PRESETS[2].url);
  const [description, setDescription] = useState('');
  const [acceptOffer, setAcceptOffer] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const numericPrice = Number(priceText.replace(/[^0-9]/g, '')) || 0;

  const handleAddPrice = (delta: number) => {
    setPriceText(String(numericPrice + delta));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!title.trim()) {
      setErrorMsg('글 제목을 입력해 주세요.');
      return;
    }
    if (numericPrice <= 0) {
      setErrorMsg('판매 가격을 1원 이상 입력해 주세요.');
      return;
    }
    if (!sellerName.trim()) {
      setErrorMsg('판매자명을 입력해 주세요.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await onSubmitListing({
        title: title.trim(),
        price_krw: numericPrice,
        category,
        seller_name: sellerName.trim(),
        campus_zone: campusZone,
        urgency_badge: urgencyBadge,
        image_url: imageUrl.trim() || IMAGE_PRESETS[2].url,
      });

      if (!result.ok) {
        setErrorMsg(
          result.error || '등록 중 오류가 발생했습니다. 다시 시도해 주세요.',
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#F7F8FC] pb-28">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="min-h-[44px] min-w-[44px] flex items-center justify-start text-slate-800 hover:text-slate-950"
          >
            <X className="w-5 h-5" />
          </button>
          <h1 className="text-[16px] font-extrabold text-slate-900">
            내 물건 판매 등록
          </h1>
          <button
            type="button"
            onClick={() => {
              setTitle('');
              setPriceText('18000');
              setDescription('');
              setErrorMsg(null);
            }}
            className="min-h-[44px] px-2 text-xs font-semibold text-slate-500 hover:text-slate-900 whitespace-nowrap"
          >
            초기화
          </button>
        </div>
      </header>

      <form
        onSubmit={handleSubmit}
        className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 space-y-4"
      >
        {/* Photo Selector & URL Row */}
        <section className="space-y-3">
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
            <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-[#E24A24]/60 bg-[#FFF5F2] flex flex-col items-center justify-center text-[#E24A24] shrink-0">
              <Camera className="w-5 h-5 mb-1" />
              <span className="text-[11px] font-bold tabular-nums">
                {imageUrl ? '1/10' : '0/10'}
              </span>
            </div>

            {IMAGE_PRESETS.map((preset) => {
              const selected = imageUrl === preset.url;
              return (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => {
                    setImageUrl(preset.url);
                    setCategory(preset.category);
                  }}
                  className={`relative w-20 h-20 rounded-2xl overflow-hidden border-2 shrink-0 transition-all ${
                    selected
                      ? 'border-[#4F46E5] ring-2 ring-[#4F46E5]/20'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <SmartImage
                    src={preset.url}
                    alt={preset.label}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-black/55 text-white text-[10px] font-semibold py-0.5 text-center truncate px-1">
                    {preset.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 space-y-2">
            <label
              htmlFor="listing-image-url"
              className="flex items-center gap-1.5 text-[12px] font-bold text-slate-700"
            >
              <ImagePlus className="w-4 h-4 text-[#4F46E5]" />
              <span>이미지 URL (image_url)</span>
            </label>
            <input
              id="listing-image-url"
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="이미지 URL을 입력하거나 위 샘플 사진을 선택하세요"
              className="w-full h-11 px-3.5 rounded-xl bg-[#F4F5F9] border border-slate-200/80 text-xs text-slate-800 focus:bg-white focus:border-[#4F46E5] focus:outline-none"
            />
          </div>
        </section>

        {/* Smart Price Tip Banner */}
        <div className="bg-[#EEF0FF] rounded-2xl px-4 py-3 flex items-center gap-2.5 text-[#4F46E5]">
          <GraduationCap className="w-5 h-5 shrink-0" />
          <p className="text-[13px] font-semibold leading-snug">
            {profile.department} {category} 매물은 평균 ₩18,000에 3일 내 판매완료 돼요!
          </p>
        </div>

        {/* Main Form Card */}
        <section className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-5 space-y-4">
          {/* Title */}
          <div>
            <label
              htmlFor="listing-title"
              className="block text-[13px] font-bold text-slate-800 mb-1.5"
            >
              제목
            </label>
            <input
              id="listing-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="글 제목 (예: [컴정 1학년] C언어 콘서트 개정판 팝니다)"
              className="w-full h-12 px-4 rounded-xl bg-[#F4F5F9] border border-slate-200/70 text-[14px] text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#4F46E5] focus:outline-none"
            />
          </div>

          {/* Category & Seller Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="listing-category"
                className="block text-[13px] font-bold text-slate-800 mb-1.5"
              >
                카테고리
              </label>
              <select
                id="listing-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-12 px-3.5 rounded-xl bg-[#F4F5F9] border border-slate-200/70 text-[14px] font-semibold text-slate-900 focus:bg-white focus:border-[#4F46E5] focus:outline-none"
              >
                {CATEGORIES.filter((c) => c !== '전체').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="listing-seller"
                className="block text-[13px] font-bold text-slate-800 mb-1.5"
              >
                판매자명
              </label>
              <input
                id="listing-seller"
                type="text"
                value={sellerName}
                onChange={(e) => setSellerName(e.target.value)}
                placeholder="예: 인하컴공러 (컴정 '23)"
                className="w-full h-12 px-4 rounded-xl bg-[#F4F5F9] border border-slate-200/70 text-[14px] text-slate-900 focus:bg-white focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
          </div>

          {/* Price */}
          <div>
            <label
              htmlFor="listing-price"
              className="block text-[13px] font-bold text-slate-800 mb-1.5"
            >
              판매 가격
            </label>
            <div className="flex items-center h-12 px-4 rounded-xl bg-[#F4F5F9] border border-slate-200/70 focus-within:bg-white focus-within:border-[#4F46E5]">
              <span className="text-[15px] font-extrabold text-slate-800 mr-2">
                ₩
              </span>
              <input
                id="listing-price"
                type="text"
                inputMode="numeric"
                value={numericPrice > 0 ? numericPrice.toLocaleString('ko-KR') : ''}
                onChange={(e) => setPriceText(e.target.value)}
                placeholder="18,000"
                className="flex-1 min-w-0 bg-transparent text-[16px] font-extrabold text-slate-900 tabular-nums focus:outline-none"
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleAddPrice(1000)}
                  className="px-3 py-1.5 rounded-full bg-[#F1F3F9] hover:bg-slate-200 text-xs font-bold text-slate-700"
                >
                  +1,000원
                </button>
                <button
                  type="button"
                  onClick={() => handleAddPrice(5000)}
                  className="px-3 py-1.5 rounded-full bg-[#F1F3F9] hover:bg-slate-200 text-xs font-bold text-slate-700"
                >
                  +5,000원
                </button>
              </div>
              <button
                type="button"
                onClick={() => setAcceptOffer((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 min-h-[36px]"
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center ${
                    acceptOffer
                      ? 'bg-[#4F46E5] text-white'
                      : 'border border-slate-300 bg-white'
                  }`}
                >
                  {acceptOffer && <Check className="w-3 h-3" />}
                </span>
                <span>가격 제안 받기</span>
              </button>
            </div>
          </div>

          {/* Condition / Urgency Badge */}
          <div>
            <span className="block text-[13px] font-bold text-slate-800 mb-2">
              물품 상태 및 강조 배지 (urgency_badge)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {URGENCY_BADGES.map((badge) => {
                const active = urgencyBadge === badge;
                return (
                  <button
                    key={badge}
                    type="button"
                    onClick={() => setUrgencyBadge(badge)}
                    className={`min-h-[44px] px-3 rounded-xl text-[13px] font-semibold transition-all ${
                      active
                        ? 'bg-[#4F46E5] text-white shadow-sm'
                        : 'bg-[#F4F5F9] text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    {badge}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description (UI helper) */}
          <div>
            <label
              htmlFor="listing-desc"
              className="block text-[13px] font-bold text-slate-800 mb-1.5"
            >
              자세한 설명
            </label>
            <textarea
              id="listing-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="물품 상태, 수업명, 교수님 성함, 필기 유무 등을 자세히 적어주시면 더 빨리 거래돼요."
              className="w-full p-3.5 rounded-xl bg-[#F4F5F9] border border-slate-200/70 text-[13px] text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#4F46E5] focus:outline-none resize-none"
            />
          </div>
        </section>

        {/* Preferred Campus Pickup Zone */}
        <section className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-1.5 text-[14px] font-extrabold text-slate-900">
            <MapPin className="w-4 h-4 text-[#4F46E5]" />
            <span>희망하는 캠퍼스 직거래 장소 선택 (campus_zone)</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              ...CAMPUS_ZONES.map((z) => z.name),
              '인하대 후문 고민사거리',
            ].map((zoneName) => {
              const active = campusZone === zoneName;
              return (
                <button
                  key={zoneName}
                  type="button"
                  onClick={() => setCampusZone(zoneName)}
                  className={`min-h-[42px] px-3.5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 transition-all ${
                    active
                      ? 'bg-[#4F46E5] text-white shadow-sm'
                      : 'bg-[#F4F5F9] text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  {active && <Check className="w-3.5 h-3.5" />}
                  <span>{zoneName}</span>
                </button>
              );
            })}
          </div>
        </section>

        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
            {errorMsg}
          </div>
        )}

        {/* Sticky Submit CTA */}
        <div className="fixed bottom-0 inset-x-0 z-30 bg-gradient-to-t from-[#F7F8FC] via-[#F7F8FC] to-transparent pt-3 pb-5 px-4">
          <div className="max-w-3xl mx-auto">
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-14 rounded-2xl bg-[#E24A24] hover:bg-[#CF3F1A] active:scale-[0.99] text-white font-bold text-[16px] shadow-lg shadow-[#E24A24]/25 flex items-center justify-center gap-2 disabled:opacity-60 transition-all"
            >
              {submitting && <Loader2 className="w-5 h-5 animate-spin" />}
              <span>{submitting ? 'Supabase에 등록 중...' : '인하공전에 등록하기'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
