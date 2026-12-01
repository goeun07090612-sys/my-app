import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Hourglass,
  MapPin,
  MoreVertical,
  Plus,
  Send,
  Sparkles,
} from 'lucide-react';
import { formatKrw } from '../lib/supabase';
import { SmartImage } from './SmartImage';
import type { ChatThread } from '../types';

interface ChatSchedulerScreenProps {
  threads: ChatThread[];
  activeThreadId: string;
  onSelectThread: (id: string) => void;
  onBack: () => void;
  onSendMessage: (threadId: string, text: string) => void;
  onConfirmSchedule: (threadId: string, slot: string) => void;
  onToggleRemitted: (threadId: string) => void;
}

const MUTUAL_FREE_SLOTS = [
  '오늘 12:00 ~ 13:00 (점심시간)',
  '오늘 15:00 ~ 16:00 (5·6교시 공강)',
  '내일 10:30 ~ 11:30 (오전 공강)',
] as const;

export function ChatSchedulerScreen({
  threads,
  activeThreadId,
  onSelectThread,
  onBack,
  onSendMessage,
  onConfirmSchedule,
  onToggleRemitted,
}: ChatSchedulerScreenProps) {
  const activeThread =
    threads.find((t) => t.id === activeThreadId) || threads[0];

  const [inputText, setInputText] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<string>(
    activeThread?.scheduledSlot || MUTUAL_FREE_SLOTS[0],
  );
  const [secondsLeft, setSecondsLeft] = useState(14 * 60 + 59);
  const [showQuickTemplates, setShowQuickTemplates] = useState(false);

  useEffect(() => {
    if (!activeThread || activeThread.status === 'confirmed') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeThread]);

  if (!activeThread) {
    return null;
  }

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(activeThread.id, inputText.trim());
    setInputText('');
  };

  return (
    <div className="min-h-dvh bg-[#F7F8FC] flex flex-col lg:max-w-5xl lg:mx-auto lg:border-x lg:border-slate-200/70">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80">
        <div className="px-4 h-14 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="뒤로 가기"
            className="min-h-[44px] min-w-[44px] flex items-center justify-start text-slate-800"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <h1 className="text-[15px] font-extrabold text-slate-900 truncate">
            {activeThread.partnerName}
          </h1>

          <button
            type="button"
            onClick={() => setShowQuickTemplates((v) => !v)}
            aria-label="채팅 옵션"
            className="min-h-[44px] min-w-[44px] flex items-center justify-end text-slate-700"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>

        {/* Thread Switcher when multiple chats exist */}
        {threads.length > 1 && (
          <div className="px-4 pb-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
            {threads.map((thread) => {
              const active = thread.id === activeThread.id;
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => onSelectThread(thread.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#4F46E5] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {thread.listingTitle.slice(0, 14)}
                  {thread.listingTitle.length > 14 ? '...' : ''}
                </button>
              );
            })}
          </div>
        )}

        {/* Pinned Item Summary */}
        <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 shrink-0">
              <SmartImage
                src={activeThread.listingImage}
                alt={activeThread.listingTitle}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-bold whitespace-nowrap ${
                    activeThread.status === 'confirmed'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#E24A24] text-white'
                  }`}
                >
                  {activeThread.status === 'confirmed'
                    ? '약속 확정됨'
                    : '거래 예약중'}
                </span>
                <p className="text-[14px] font-bold text-slate-900 truncate">
                  {activeThread.listingTitle}
                </p>
              </div>
              <p className="mt-0.5 text-[15px] font-extrabold text-slate-900 tabular-nums">
                {formatKrw(activeThread.listingPrice)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleRemitted(activeThread.id)}
            className={`min-h-[38px] px-3 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 border transition-colors ${
              activeThread.remitted
                ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {activeThread.remitted ? '안심송금 완료' : '송금 확인'}
          </button>
        </div>

        {/* Countdown / Confirmation Alert Banner */}
        {activeThread.status === 'confirmed' ? (
          <div className="px-4 py-2.5 bg-emerald-50 text-emerald-800 text-[12px] font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              공강 직거래 확정: {activeThread.scheduledSlot} · {activeThread.campusZone}
            </span>
          </div>
        ) : (
          <div className="px-4 py-2.5 bg-[#FFF1EC] text-[#C83D19] text-[12px] font-semibold flex items-start gap-2">
            <Hourglass className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="tabular-nums leading-snug">
              약속 확정 대기 중: {mins}분 {secs}초 내 미수락 시 다음 문의자에게 기회가 넘어갑니다.
            </span>
          </div>
        )}
      </header>

      {/* Message Stream + Interactive Free-Period Scheduler Card */}
      <main className="flex-1 px-4 py-5 space-y-4 overflow-y-auto pb-28">
        {activeThread.messages.map((msg) => {
          if (msg.sender === 'system') {
            return (
              <div key={msg.id} className="flex justify-center">
                <span className="px-3.5 py-1.5 rounded-full bg-[#EEF0FF] text-[#4F46E5] text-xs font-semibold text-center">
                  {msg.text}
                </span>
              </div>
            );
          }

          const isMe = msg.sender === 'me';
          return (
            <div
              key={msg.id}
              className={`flex items-end gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}
            >
              {isMe && (
                <span className="text-[11px] text-slate-400 tabular-nums shrink-0 mb-1">
                  {msg.timestamp}
                </span>
              )}
              <div
                className={`max-w-[78%] sm:max-w-[65%] px-4 py-3 rounded-2xl text-[14px] leading-relaxed ${
                  isMe
                    ? 'bg-[#4F46E5] text-white rounded-br-sm'
                    : 'bg-[#EEF1F7] text-slate-900 rounded-bl-sm'
                }`}
              >
                {msg.text}
              </div>
              {!isMe && (
                <span className="text-[11px] text-slate-400 tabular-nums shrink-0 mb-1">
                  {msg.timestamp}
                </span>
              )}
            </div>
          );
        })}

        {/* Free-Period Timetable Matcher & Meetup Scheduler Card */}
        <section className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-4 sm:p-5 space-y-3.5 mt-2">
          <div className="flex items-center gap-2 text-[15px] font-extrabold text-slate-900">
            <Calendar className="w-5 h-5 text-[#4F46E5]" />
            <span>공강 시간표 매칭 & 직거래 약속 잡기</span>
          </div>

          <div className="space-y-2">
            {MUTUAL_FREE_SLOTS.map((slot) => {
              const active = selectedSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-left text-[13px] font-bold flex items-center gap-2 transition-all ${
                    active
                      ? 'bg-[#E6F8EE] text-[#059669] ring-1 ring-emerald-400/50'
                      : 'bg-[#F5F7FA] text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>상호 공강 시간 발견: {slot}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-700 px-1">
            <MapPin className="w-4 h-4 text-[#4F46E5] shrink-0" />
            <span>인하공전 {activeThread.campusZone} 안내데스크 앞 (도보 3분)</span>
          </div>

          <button
            type="button"
            onClick={() => onConfirmSchedule(activeThread.id, selectedSlot)}
            className="w-full h-12 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] active:scale-[0.99] text-white font-bold text-[14px] transition-all"
          >
            {activeThread.status === 'confirmed'
              ? '약속 시간 변경하기'
              : '이 시간으로 직거래 약속 확정하기'}
          </button>
        </section>
      </main>

      {/* Bottom Composer */}
      <div className="sticky bottom-0 z-30 bg-white border-t border-slate-200/80 px-3 py-2.5">
        {showQuickTemplates && (
          <div className="pb-2.5 flex gap-2 overflow-x-auto no-scrollbar">
            {[
              '학생회관 1층 로비 도착했습니다!',
              '공강 시간표 확인했습니다. 그때 봬요!',
              '안심예약 결제 확인 부탁드립니다.',
            ].map((tpl) => (
              <button
                key={tpl}
                type="button"
                onClick={() => {
                  onSendMessage(activeThread.id, tpl);
                  setShowQuickTemplates(false);
                }}
                className="px-3 py-1.5 rounded-full bg-[#EEF0FF] text-[#4F46E5] text-xs font-semibold whitespace-nowrap shrink-0"
              >
                {tpl}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowQuickTemplates((v) => !v)}
            aria-label="빠른 메시지 템플릿"
            className="w-11 h-11 rounded-full flex items-center justify-center text-slate-600 hover:bg-slate-100 shrink-0"
          >
            <Plus className="w-5 h-5" />
          </button>
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="메시지를 입력하세요..."
            aria-label="메시지 입력"
            className="flex-1 min-w-0 h-11 px-4 rounded-full bg-[#EEF0F6] text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30"
          />
          <button
            type="submit"
            aria-label="전송"
            className="w-11 h-11 rounded-full bg-[#E24A24] hover:bg-[#CF3F1A] text-white flex items-center justify-center shrink-0 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
