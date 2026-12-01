import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { SEED_LISTINGS, supabase } from './lib/supabase';
import { OnboardingScreen } from './components/OnboardingScreen';
import { HomeFeedScreen } from './components/HomeFeedScreen';
import { ItemDetailScreen } from './components/ItemDetailScreen';
import { PostItemScreen } from './components/PostItemScreen';
import { ChatSchedulerScreen } from './components/ChatSchedulerScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { CampusMapScreen } from './components/CampusMapScreen';
import { BottomNav } from './components/BottomNav';
import type {
  AppScreen,
  ChatThread,
  Listing,
  NewListingInput,
  StudentProfile,
} from './types';

const INITIAL_PROFILE: StudentProfile = {
  nickname: '인하컴공러',
  department: '컴퓨터정보과',
  studentYear: '23학번',
  emailId: '202344012',
  verified: false,
  verificationMethod: 'webmail',
  mannerScore: 4.5,
  tradeCount: 19,
  punctualityRate: 100,
  savedAmountKrw: 215000,
};

const INITIAL_THREADS: ChatThread[] = [
  {
    id: 'thread-default',
    listingId: 'seed-5',
    listingTitle: '쉽게 배우는 알고리즘 3판',
    listingPrice: 20000,
    listingImage: '/src/assets/images/item_algorithm_book_1796096304355.jpg',
    partnerName: "컴공선배 (컴퓨터정보과 '21 • 4.5 A+)",
    campusZone: '학생회관 1층',
    status: 'reserved',
    remitted: false,
    scheduledSlot: null,
    messages: [
      {
        id: 'm-1',
        sender: 'partner',
        text: '안녕하세요 학우님! 오늘 7호관 수업 끝나고 직거래 가능하신가요?',
        timestamp: '11:20 AM',
      },
      {
        id: 'm-2',
        sender: 'me',
        text: '네 좋아요! 오늘 점심 공강 때 만나요.',
        timestamp: '11:22 AM',
      },
    ],
  },
];

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('onboarding');
  const [profile, setProfile] = useState<StudentProfile>(INITIAL_PROFILE);

  const [listings, setListings] = useState<Listing[]>([]);
  const [loadingListings, setLoadingListings] = useState<boolean>(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [usingFallback, setUsingFallback] = useState<boolean>(false);

  const [selectedItem, setSelectedItem] = useState<Listing | null>(null);
  const [likedIds, setLikedIds] = useState<Array<string | number>>(['seed-2']);
  const [reservedIds, setReservedIds] = useState<Array<string | number>>([
    'seed-5',
  ]);
  const [recentTicker, setRecentTicker] = useState<string>(
    "방금 전 항공기계과 학우가 '기계공학개론' 거래 완료!",
  );

  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>('thread-default');
  const [globalToast, setGlobalToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setGlobalToast(msg);
    window.setTimeout(() => setGlobalToast(null), 3000);
  }, []);

  const fetchListings = useCallback(async () => {
    setLoadingListings(true);
    try {
      const { data, error } = await supabase
        .from('listings')
        .select(
          'id, title, price_krw, category, seller_name, campus_zone, urgency_badge, image_url, created_at',
        )
        .order('created_at', { ascending: false });

      if (error) {
        setDbError(error.message);
        setUsingFallback(true);
        setListings((prev) => (prev.length > 0 ? prev : SEED_LISTINGS));
      } else {
        setDbError(null);
        setUsingFallback(false);
        setListings((data as Listing[]) || []);
      }
    } catch (err) {
      setDbError(err instanceof Error ? err.message : 'Supabase 조회 실패');
      setUsingFallback(true);
      setListings((prev) => (prev.length > 0 ? prev : SEED_LISTINGS));
    } finally {
      setLoadingListings(false);
    }
  }, []);

  useEffect(() => {
    fetchListings();

    const channel = supabase
      .channel('listings-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'listings' },
        (payload) => {
          if (payload.eventType === 'INSERT' && payload.new) {
            const newItem = payload.new as Listing;
            setListings((prev) => {
              if (prev.some((i) => String(i.id) === String(newItem.id))) {
                return prev;
              }
              return [newItem, ...prev];
            });
            setRecentTicker(
              `방금 ${newItem.seller_name} 학우가 '${newItem.title}' 등록!`,
            );
          } else {
            fetchListings();
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchListings]);

  const handleCompleteOnboarding = (updated: Partial<StudentProfile>) => {
    setProfile((prev) => ({ ...prev, ...updated, verified: true }));
    setScreen('home');
    showToast('인하공전 재학생 인증이 완료되었습니다.');
  };

  const handleSeedSampleData = async () => {
    const payloads = SEED_LISTINGS.map((item) => ({
      title: item.title,
      price_krw: item.price_krw,
      category: item.category,
      seller_name: item.seller_name,
      campus_zone: item.campus_zone,
      urgency_badge: item.urgency_badge,
      image_url: item.image_url,
    }));

    const { error } = await supabase.from('listings').insert(payloads);
    if (error) {
      setDbError(error.message);
      showToast(`샘플 등록 오류: ${error.message}`);
      return;
    }
    await fetchListings();
    showToast('인하공전 샘플 매물 5건이 Supabase에 저장되었습니다.');
  };

  const handleSubmitListing = async (
    payload: NewListingInput,
  ): Promise<{ ok: boolean; error?: string }> => {
    const { data, error } = await supabase
      .from('listings')
      .insert([
        {
          title: payload.title,
          price_krw: payload.price_krw,
          category: payload.category,
          seller_name: payload.seller_name,
          campus_zone: payload.campus_zone,
          urgency_badge: payload.urgency_badge,
          image_url: payload.image_url,
        },
      ])
      .select(
        'id, title, price_krw, category, seller_name, campus_zone, urgency_badge, image_url, created_at',
      );

    if (error) {
      return { ok: false, error: error.message };
    }

    if (data && data.length > 0) {
      const created = data[0] as Listing;
      setListings((prev) => [
        created,
        ...prev.filter((i) => String(i.id) !== String(created.id)),
      ]);
    } else {
      await fetchListings();
    }

    setRecentTicker(
      `방금 ${payload.seller_name} 학우가 '${payload.title}' 등록 완료!`,
    );
    setScreen('home');
    showToast('Supabase에 새 매물이 등록되어 피드에 즉시 반영되었습니다.');
    return { ok: true };
  };

  const handleSelectItem = (item: Listing) => {
    setSelectedItem(item);
    setScreen('detail');
  };

  const handleToggleLike = (id: string | number) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleStartChat = (item: Listing, chosenZone: string) => {
    const existing = threads.find(
      (t) => String(t.listingId) === String(item.id),
    );
    if (existing) {
      setActiveThreadId(existing.id);
      setScreen('chat');
      return;
    }

    const newThread: ChatThread = {
      id: `thread-${item.id}-${Date.now()}`,
      listingId: item.id,
      listingTitle: item.title,
      listingPrice: item.price_krw,
      listingImage: item.image_url,
      partnerName: item.seller_name,
      campusZone: chosenZone || item.campus_zone,
      status: reservedIds.includes(item.id) ? 'reserved' : 'pending',
      remitted: false,
      scheduledSlot: null,
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: 'partner',
          text: `안녕하세요! '${item.title}' 문의 감사해요. ${chosenZone || item.campus_zone}에서 공강 시간에 직거래 가능하신가요?`,
          timestamp: new Date().toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ],
    };

    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThread.id);
    setScreen('chat');
  };

  const handleReserveItem = (item: Listing, chosenZone: string) => {
    setReservedIds((prev) =>
      prev.includes(item.id) ? prev : [...prev, item.id],
    );
    setRecentTicker(
      `방금 전 ${profile.department} 학우가 '${item.title}' 안심예약 완료!`,
    );
    setThreads((prev) =>
      prev.map((t) =>
        String(t.listingId) === String(item.id)
          ? { ...t, status: 'reserved', campusZone: chosenZone }
          : t,
      ),
    );
    showToast(`${chosenZone} 안심예약이 완료되었습니다.`);
  };

  const handleSendMessage = (threadId: string, text: string) => {
    const nowLabel = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: `me-${Date.now()}`,
                  sender: 'me',
                  text,
                  timestamp: nowLabel,
                },
              ],
            }
          : t,
      ),
    );

    window.setTimeout(() => {
      const replyTime = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                messages: [
                  ...t.messages,
                  {
                    id: `partner-${Date.now()}`,
                    sender: 'partner',
                    text: '네 확인했습니다! 공강 시간표 매칭 카드로 약속 시간 확정해 주세요 :)',
                    timestamp: replyTime,
                  },
                ],
              }
            : t,
        ),
      );
    }, 650);
  };

  const handleConfirmSchedule = (threadId: string, slot: string) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              status: 'confirmed',
              scheduledSlot: slot,
              messages: [
                ...t.messages,
                {
                  id: `sys-${Date.now()}`,
                  sender: 'system',
                  text: `공강 직거래 약속 확정: ${slot} (${t.campusZone} 안심부스)`,
                  timestamp: '방금 전',
                },
              ],
            }
          : t,
      ),
    );
    showToast(`직거래 약속이 확정되었습니다 (${slot})`);
  };

  const handleToggleRemitted = (threadId: string) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId ? { ...t, remitted: !t.remitted } : t,
      ),
    );
    showToast('안심결제 에스크로 입금 상태를 확인했습니다.');
  };

  const showNav =
    screen === 'home' ||
    screen === 'map' ||
    screen === 'profile';

  const desktopPadding =
    screen !== 'onboarding' &&
    screen !== 'post' &&
    screen !== 'detail' &&
    screen !== 'chat'
      ? 'lg:pl-60'
      : '';

  return (
    <div className="min-h-dvh bg-[#F7F8FC] text-[#111827]">
      {globalToast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-slate-900/95 text-white text-xs font-bold shadow-xl flex items-center gap-2 whitespace-nowrap max-w-[92vw] truncate">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="truncate">{globalToast}</span>
        </div>
      )}

      {showNav && (
        <BottomNav
          currentScreen={screen}
          profile={profile}
          unreadChatCount={threads.filter((t) => t.status !== 'confirmed').length}
          onNavigate={setScreen}
        />
      )}

      <div className={desktopPadding}>
        {screen === 'onboarding' && (
          <OnboardingScreen
            profile={profile}
            onComplete={handleCompleteOnboarding}
            onSkip={() => setScreen('home')}
          />
        )}

        {screen === 'home' && (
          <HomeFeedScreen
            listings={listings}
            loading={loadingListings}
            dbError={dbError}
            usingFallback={usingFallback}
            likedIds={likedIds}
            reservedIds={reservedIds}
            recentTicker={recentTicker}
            onRefresh={fetchListings}
            onSeedSampleData={handleSeedSampleData}
            onSelectItem={handleSelectItem}
            onToggleLike={handleToggleLike}
            onOpenPost={() => setScreen('post')}
          />
        )}

        {screen === 'map' && (
          <CampusMapScreen
            listings={listings}
            onSelectItem={handleSelectItem}
          />
        )}

        {screen === 'detail' && selectedItem && (
          <ItemDetailScreen
            item={selectedItem}
            isLiked={likedIds.includes(selectedItem.id)}
            isReserved={reservedIds.includes(selectedItem.id)}
            onBack={() => setScreen('home')}
            onToggleLike={handleToggleLike}
            onStartChat={handleStartChat}
            onReserveItem={handleReserveItem}
          />
        )}

        {screen === 'post' && (
          <PostItemScreen
            profile={profile}
            onClose={() => setScreen('home')}
            onSubmitListing={handleSubmitListing}
          />
        )}

        {screen === 'chat' && (
          <ChatSchedulerScreen
            threads={threads}
            activeThreadId={activeThreadId}
            onSelectThread={setActiveThreadId}
            onBack={() => setScreen('home')}
            onSendMessage={handleSendMessage}
            onConfirmSchedule={handleConfirmSchedule}
            onToggleRemitted={handleToggleRemitted}
          />
        )}

        {screen === 'profile' && (
          <ProfileScreen
            profile={profile}
            listings={listings}
            likedIds={likedIds}
            reservedIds={reservedIds}
            onSelectItem={handleSelectItem}
            onReverify={() => setScreen('onboarding')}
          />
        )}
      </div>
    </div>
  );
}
