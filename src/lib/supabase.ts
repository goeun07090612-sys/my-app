import { createClient } from '@supabase/supabase-js';
import type { Listing } from '../types';

const SUPABASE_URL = 'https://mrtyiifyujjqtfovpsix.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_93Eh4osngovrhQVl5HUfIQ_i6Q_C_k7';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export const CATEGORIES = [
  '전체',
  '전공서적',
  '실습기자재·노트북',
  '과잠·유니폼',
  '자취·생활용품',
] as const;

export const CAMPUS_ZONES = [
  {
    id: 'student-hall',
    name: '학생회관 1층 로비',
    shortLabel: '학생회관 1층 로비 안심부스',
    walkTime: '도보 3분',
    badge: 'CCTV 상시 녹화',
    x: 48,
    y: 52,
  },
  {
    id: 'library',
    name: '도서관 앞 안심벤치',
    shortLabel: '도서관 앞 안심벤치(CCTV존)',
    walkTime: '도보 4분',
    badge: '야간 조명 구역',
    x: 72,
    y: 35,
  },
  {
    id: 'building-7',
    name: '7호관/종합관 중앙홀',
    shortLabel: '7호관/종합관 중앙홀',
    walkTime: '도보 2분',
    badge: '공학계열 최다 이용',
    x: 28,
    y: 44,
  },
  {
    id: 'main-gate',
    name: '정문 경비초소 앞',
    shortLabel: '정문 경비초소 앞',
    walkTime: '도보 5분',
    badge: '24시간 안전 거점',
    x: 52,
    y: 78,
  },
] as const;

export const IMAGE_PRESETS = [
  {
    label: '공학용 계산기',
    category: '실습기자재·노트북',
    url: '/src/assets/images/item_calculator_1796096302779.jpg',
  },
  {
    label: '항공운항과 정복',
    category: '과잠·유니폼',
    url: '/src/assets/images/item_uniform_1796096302626.jpg',
  },
  {
    label: '전공교재 묶음',
    category: '전공서적',
    url: '/src/assets/images/item_textbooks_1796096303800.jpg',
  },
  {
    label: '원룸 미니밥솥',
    category: '자취·생활용품',
    url: '/src/assets/images/item_rice_cooker_1796096304444.jpg',
  },
  {
    label: '알고리즘 3판',
    category: '전공서적',
    url: '/src/assets/images/item_algorithm_book_1796096304355.jpg',
  },
] as const;

export const ONBOARDING_ILLUSTRATION =
  '/src/assets/images/onboarding_id_shield_1796096301664.jpg';

export const SEED_LISTINGS: Listing[] = [
  {
    id: 'seed-1',
    title: '컴정 필수 공학용 계산기 A급 풀박스',
    price_krw: 25000,
    category: '실습기자재·노트북',
    seller_name: "컴정선배 (컴퓨터정보과 '22)",
    campus_zone: '7호관/종합관 중앙홀',
    urgency_badge: '수강신청 특가',
    image_url: '/src/assets/images/item_calculator_1796096302779.jpg',
    created_at: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
  },
  {
    id: 'seed-2',
    title: '항공운항과 정복 유니폼 세트 (자켓+스커트, 55사이즈, 드라이 완료)',
    price_krw: 55000,
    category: '과잠·유니폼',
    seller_name: '인하비행이 (항공운항과 22학번 인증)',
    campus_zone: '학생회관 1층 로비',
    urgency_badge: '인기 급상승',
    image_url: '/src/assets/images/item_uniform_1796096302626.jpg',
    created_at: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
  },
  {
    id: 'seed-3',
    title: '항공운항과 1학년 전공교재 3권 일괄',
    price_krw: 32000,
    category: '전공서적',
    seller_name: "항공운항 '23 • 매너 4.5/A+",
    campus_zone: '학생회관 1층 로비',
    urgency_badge: 'A급(필기없음)',
    image_url: '/src/assets/images/item_textbooks_1796096303800.jpg',
    created_at: new Date(Date.now() - 34 * 60 * 1000).toISOString(),
  },
  {
    id: 'seed-4',
    title: '인하대 후문 원룸 미니밥솥 (1인용, 상태 깨끗)',
    price_krw: 15000,
    category: '자취·생활용품',
    seller_name: "실내건축 '22 • 매너 4.4/A",
    campus_zone: '정문 경비초소 앞',
    urgency_badge: '급처',
    image_url: '/src/assets/images/item_rice_cooker_1796096304444.jpg',
    created_at: new Date(Date.now() - 52 * 60 * 1000).toISOString(),
  },
  {
    id: 'seed-5',
    title: '쉽게 배우는 알고리즘 3판 (필기 거의 없음)',
    price_krw: 20000,
    category: '전공서적',
    seller_name: "컴공선배 (컴퓨터정보과 '21 • 4.5 A+)",
    campus_zone: '학생회관 1층 로비',
    urgency_badge: '거래 예약중',
    image_url: '/src/assets/images/item_algorithm_book_1796096304355.jpg',
    created_at: new Date(Date.now() - 78 * 60 * 1000).toISOString(),
  },
];

export function formatKrw(amount: number | string | null | undefined): string {
  const num = typeof amount === 'string' ? Number(amount) : Number(amount ?? 0);
  if (!Number.isFinite(num)) return '₩0';
  return `₩${num.toLocaleString('ko-KR')}`;
}

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 60_000) return '방금 전';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}분 전`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}시간 전`;
  const days = Math.floor(hours / 24);
  return `${days}일 전`;
}
