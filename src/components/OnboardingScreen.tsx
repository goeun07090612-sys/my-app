import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  GraduationCap,
  Lock,
  ScanLine,
  Upload,
} from 'lucide-react';
import { ONBOARDING_ILLUSTRATION } from '../lib/supabase';
import { SmartImage } from './SmartImage';
import type { StudentProfile } from '../types';

interface OnboardingScreenProps {
  profile: StudentProfile;
  onComplete: (updated: Partial<StudentProfile>) => void;
  onSkip?: () => void;
}

export function OnboardingScreen({
  profile,
  onComplete,
  onSkip,
}: OnboardingScreenProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [method, setMethod] = useState<'webmail' | 'ocr'>(
    profile.verificationMethod || 'webmail',
  );
  const [emailId, setEmailId] = useState(profile.emailId || '');
  const [codeSent, setCodeSent] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [codeVerified, setCodeVerified] = useState(false);

  const [ocrScanning, setOcrScanning] = useState(false);
  const [ocrDone, setOcrDone] = useState(false);
  const [selectedDept, setSelectedDept] = useState(
    profile.department || '컴퓨터정보과',
  );
  const [selectedYear, setSelectedYear] = useState(
    profile.studentYear || '23학번',
  );
  const [nickname, setNickname] = useState(profile.nickname || '인하컴공러');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSendCode = () => {
    const cleanId = emailId.trim() || '202344012';
    setEmailId(cleanId);
    setCodeSent(true);
    setStep(2);
    setFeedback(`${cleanId}@itc.ac.kr 로 6자리 인증번호를 발송했습니다. (테스트 코드: 230104)`);
  };

  const handleVerifyCode = () => {
    if (codeInput.trim().length < 4) {
      setFeedback('인증번호 6자리를 입력하거나 자동 채우기를 눌러주세요.');
      return;
    }
    setCodeVerified(true);
    setStep(3);
    setFeedback('인하공전 재학생 웹메일 인증이 확인되었습니다.');
  };

  const handleStartOcr = () => {
    setOcrScanning(true);
    setStep(2);
    setFeedback(null);
    window.setTimeout(() => {
      setOcrScanning(false);
      setOcrDone(true);
      setStep(3);
      setFeedback('모바일 학생증 OCR 인식이 완료되었습니다.');
    }, 900);
  };

  const handleStartApp = () => {
    onComplete({
      verified: true,
      verificationMethod: method,
      emailId: emailId.trim() || '202344012',
      department: selectedDept,
      studentYear: selectedYear,
      nickname: nickname.trim() || '인하컴공러',
    });
  };

  return (
    <div className="min-h-dvh bg-[#F7F8FC] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-[#F7F8FC]/95 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              if (step > 1) {
                setStep((prev) => (prev === 3 ? 2 : 1));
              } else if (onSkip) {
                onSkip();
              }
            }}
            className="min-h-[44px] min-w-[44px] flex items-center justify-start text-slate-800 hover:text-slate-950 transition-colors"
            aria-label="이전 단계"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <span className="text-sm font-semibold text-slate-600 tabular-nums">
            {step}/3 단계
          </span>

          <button
            type="button"
            onClick={onSkip ?? handleStartApp}
            className="min-h-[44px] px-2 text-xs font-medium text-slate-500 hover:text-slate-800 whitespace-nowrap"
          >
            둘러보기
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-5 pt-6 pb-28 lg:grid lg:grid-cols-12 lg:gap-10 lg:items-center">
        {/* Left Hero / Emblem Column */}
        <div className="lg:col-span-5 flex flex-col items-center text-center">
          <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-3xl overflow-hidden bg-[#EFF3F9] border border-slate-200/70 shadow-sm mb-6">
            <SmartImage
              src={ONBOARDING_ILLUSTRATION}
              alt="인하공업전문대학 학생증 및 인증 방패"
              className="w-full h-full object-cover"
              fallbackLabel="인하공전 재학생 인증"
            />
          </div>

          <h1 className="text-[24px] sm:text-[26px] font-extrabold tracking-tight text-slate-900 leading-snug text-balance">
            인하인만을 위한 안심 캠퍼스 마켓
          </h1>
          <p className="mt-2.5 text-[14px] leading-relaxed text-slate-500 max-w-xs">
            외부인·사기 없는 100% 재학생 전용 직거래 공간에 오신 것을 환영합니다.
          </p>

          <div className="mt-5 w-full bg-[#E9ECFA] text-[#4A43EC] rounded-2xl px-4 py-3 flex items-center justify-center gap-2.5 text-left">
            <GraduationCap className="w-5 h-5 shrink-0" />
            <p className="text-[13px] font-semibold leading-snug">
              현재 인하공전 재학생 <span className="tabular-nums">78%(6,420명)</span>가 인증을 완료했어요!
            </p>
          </div>
        </div>

        {/* Right Verification Card Column */}
        <div className="lg:col-span-7 mt-6 lg:mt-0">
          <section className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5">
            {/* Segmented Verification Toggle */}
            <div className="grid grid-cols-2 p-1 bg-[#F1F3F9] rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setMethod('webmail');
                  setFeedback(null);
                }}
                className={`min-h-[44px] px-3 rounded-lg text-[13px] font-semibold transition-all whitespace-nowrap ${
                  method === 'webmail'
                    ? 'bg-[#4F46E5] text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                웹메일 인증 (@itc.ac.kr)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMethod('ocr');
                  setFeedback(null);
                }}
                className={`min-h-[44px] px-3 rounded-lg text-[13px] font-semibold transition-all whitespace-nowrap ${
                  method === 'ocr'
                    ? 'bg-[#4F46E5] text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                모바일 학생증 OCR
              </button>
            </div>

            {method === 'webmail' ? (
              <div className="mt-5 space-y-3.5">
                <div>
                  <label
                    htmlFor="itc-email-input"
                    className="block text-[13px] font-bold text-slate-800 mb-2"
                  >
                    학교 웹메일
                  </label>
                  <div className="flex items-center bg-[#F4F5F9] border border-slate-200/90 rounded-xl px-3.5 h-12 focus-within:border-[#4F46E5] focus-within:bg-white transition-colors">
                    <input
                      id="itc-email-input"
                      type="text"
                      value={emailId}
                      onChange={(e) => setEmailId(e.target.value)}
                      placeholder="학번 또는 웹메일 아이디 입력"
                      className="flex-1 min-w-0 bg-transparent text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
                    />
                    <span className="text-[13px] font-semibold text-slate-500 ml-2 shrink-0">
                      @itc.ac.kr
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSendCode}
                  className="w-full min-h-[48px] rounded-xl border-2 border-[#4F46E5] text-[#4F46E5] font-bold text-[14px] hover:bg-[#4F46E5]/5 active:scale-[0.99] transition-all"
                >
                  {codeSent ? '인증번호 재발송' : '인증번호 발송'}
                </button>

                {codeSent && (
                  <div className="pt-2 space-y-2.5 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="itc-code-input"
                        className="text-xs font-semibold text-slate-700"
                      >
                        인증번호 6자리
                      </label>
                      <button
                        type="button"
                        onClick={() => setCodeInput('230104')}
                        className="text-xs font-semibold text-[#4F46E5] hover:underline"
                      >
                        테스트 코드 자동입력
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <input
                        id="itc-code-input"
                        type="text"
                        maxLength={6}
                        value={codeInput}
                        onChange={(e) => setCodeInput(e.target.value)}
                        placeholder="230104"
                        className="flex-1 min-w-0 h-11 px-3.5 rounded-xl bg-[#F4F5F9] border border-slate-200 text-sm font-semibold tabular-nums tracking-widest focus:outline-none focus:border-[#4F46E5]"
                      />
                      <button
                        type="button"
                        onClick={handleVerifyCode}
                        className="px-4 h-11 rounded-xl bg-[#4F46E5] text-white text-sm font-semibold whitespace-nowrap hover:bg-[#4338CA] transition-colors"
                      >
                        확인
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="relative rounded-2xl border-2 border-dashed border-[#4F46E5]/40 bg-[#F5F7FF] p-5 text-center overflow-hidden">
                  {ocrScanning && (
                    <div className="absolute inset-x-0 top-0 h-1 bg-[#4F46E5] shadow-[0_0_12px_#4F46E5] animate-scan-line" />
                  )}
                  <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200/80 mx-auto flex items-center justify-center text-[#4F46E5] mb-3">
                    {ocrDone ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                    ) : (
                      <ScanLine className="w-6 h-6" />
                    )}
                  </div>
                  <p className="text-sm font-bold text-slate-800">
                    {ocrDone
                      ? '인하공전 모바일 학생증 인식 완료'
                      : ocrScanning
                        ? '학생증 학과·학번 OCR 판독 중...'
                        : '인하공전 스마트캠퍼스 학생증 캡처 업로드'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {ocrDone
                      ? `${selectedDept} · ${selectedYear} · ${nickname}`
                      : '학번과 학과만 확인하며 사진과 실명은 즉시 마스킹됩니다.'}
                  </p>

                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={handleStartOcr}
                      disabled={ocrScanning}
                      className="min-h-[44px] px-4 rounded-xl bg-[#4F46E5] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#4338CA] disabled:opacity-60 transition-colors"
                    >
                      <Upload className="w-4 h-4" />
                      {ocrDone ? '학생증 다시 스캔' : '모바일 학생증 스캔하기'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Department / Nickname Setup when Verified or Step 3 */}
            {(codeVerified || ocrDone) && (
              <div className="mt-4 p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200/70 space-y-2.5">
                <div className="flex items-center gap-2 text-emerald-800 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>재학생 인증 완료 — 내 캠퍼스 프로필 설정</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={selectedDept}
                    onChange={(e) => setSelectedDept(e.target.value)}
                    aria-label="학과 선택"
                    className="h-10 px-2.5 rounded-xl bg-white border border-emerald-200 text-xs font-semibold text-slate-800"
                  >
                    <option value="컴퓨터정보과">컴퓨터정보과</option>
                    <option value="항공운항과">항공운항과</option>
                    <option value="항공기계과">항공기계과</option>
                    <option value="실내건축과">실내건축과</option>
                    <option value="전자공학과">전자공학과</option>
                  </select>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    aria-label="학번 선택"
                    className="h-10 px-2.5 rounded-xl bg-white border border-emerald-200 text-xs font-semibold text-slate-800"
                  >
                    <option value="25학번">25학번</option>
                    <option value="24학번">24학번</option>
                    <option value="23학번">23학번</option>
                    <option value="22학번">22학번</option>
                    <option value="21학번">21학번</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="마켓 활동 닉네임"
                  aria-label="마켓 활동 닉네임"
                  className="w-full h-10 px-3 rounded-xl bg-white border border-emerald-200 text-xs font-semibold text-slate-800"
                />
              </div>
            )}

            {feedback && (
              <p className="mt-3 text-xs font-medium text-[#4F46E5] bg-[#EEF0FF] rounded-xl px-3 py-2">
                {feedback}
              </p>
            )}

            <div className="mt-4 flex items-center justify-center gap-1.5 text-[12px] text-slate-500">
              <Lock className="w-3.5 h-3.5 shrink-0 text-slate-400" />
              <span>제출된 학생 정보는 재학생 인증 후 즉시 암호화 파기됩니다.</span>
            </div>
          </section>
        </div>
      </main>

      {/* Bottom Sticky CTA */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-gradient-to-t from-[#F7F8FC] via-[#F7F8FC] to-transparent pt-4 pb-5 px-5">
        <div className="max-w-3xl mx-auto">
          <button
            type="button"
            onClick={handleStartApp}
            className="w-full h-14 rounded-2xl bg-[#E24A24] hover:bg-[#CF3F1A] active:scale-[0.99] text-white font-bold text-[16px] shadow-lg shadow-[#E24A24]/25 transition-all"
          >
            인하공전 인증하고 시작하기
          </button>
        </div>
      </div>
    </div>
  );
}
