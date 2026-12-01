import { useMemo, useState } from 'react';
import { MapPin, ShieldCheck } from 'lucide-react';
import { CAMPUS_ZONES, formatKrw } from '../lib/supabase';
import { SmartImage } from './SmartImage';
import type { Listing } from '../types';

interface CampusMapScreenProps {
  listings: Listing[];
  onSelectItem: (item: Listing) => void;
}

export function CampusMapScreen({
  listings,
  onSelectItem,
}: CampusMapScreenProps) {
  const [selectedZoneId, setSelectedZoneId] = useState<string>(
    CAMPUS_ZONES[0].id,
  );

  const selectedZone =
    CAMPUS_ZONES.find((z) => z.id === selectedZoneId) || CAMPUS_ZONES[0];

  const zoneListings = useMemo(() => {
    const key = selectedZone.name.slice(0, 3);
    return listings.filter((item) => item.campus_zone.includes(key));
  }, [listings, selectedZone]);

  return (
    <div className="min-h-dvh bg-[#F7F8FC] pb-28 lg:pb-12">
      <header className="sticky top-0 z-30 bg-[#F7F8FC]/95 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <h1 className="text-[18px] font-extrabold text-slate-900">
            인하공전 안심직거래 캠퍼스맵
          </h1>
          <span className="text-xs font-semibold text-[#4F46E5]">
            공식 CCTV 거점 4곳
          </span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 space-y-5">
        {/* Interactive Campus Map Canvas */}
        <section className="relative h-64 sm:h-72 rounded-3xl bg-white border border-slate-200/80 overflow-hidden shadow-xs">
          <div className="absolute inset-0 bg-[#EEF1FA]/70 bg-[radial-gradient(#4F46E5_1px,transparent_1px)] [background-size:20px_20px]" />

          {/* Campus Building Blocks */}
          <div className="absolute left-[18%] top-[34%] w-24 h-16 rounded-xl bg-white/85 border border-slate-200/90 flex items-center justify-center text-[11px] font-bold text-slate-500">
            7호관·종합관
          </div>
          <div className="absolute left-[43%] top-[44%] w-24 h-14 rounded-xl bg-white/85 border border-slate-200/90 flex items-center justify-center text-[11px] font-bold text-slate-500">
            학생회관
          </div>
          <div className="absolute left-[66%] top-[24%] w-20 h-16 rounded-xl bg-white/85 border border-slate-200/90 flex items-center justify-center text-[11px] font-bold text-slate-500">
            도서관
          </div>

          {CAMPUS_ZONES.map((zone) => {
            const active = zone.id === selectedZone.id;
            const count = listings.filter((i) =>
              i.campus_zone.includes(zone.name.slice(0, 3)),
            ).length;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => setSelectedZoneId(zone.id)}
                style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1 shadow-md transition-all ${
                  active
                    ? 'bg-[#4F46E5] text-white scale-105 z-20'
                    : 'bg-white text-slate-800 border border-slate-200 hover:border-[#4F46E5] z-10'
                }`}
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>{zone.name.split(' ')[0]}</span>
                <span className="tabular-nums opacity-80">({count})</span>
              </button>
            );
          })}
        </section>

        {/* Selected Zone Info & Listings */}
        <section className="bg-white rounded-3xl border border-slate-200/80 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-extrabold text-slate-900">
                {selectedZone.shortLabel}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {selectedZone.badge} · 정문 기준 {selectedZone.walkTime}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold shrink-0">
              <ShieldCheck className="w-3.5 h-3.5" />
              안심존
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {zoneListings.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                현재 이 구역에 등록된 매물이 없습니다. 다른 캠퍼스 구역을 눌러보세요.
              </p>
            ) : (
              zoneListings.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectItem(item)}
                  className="w-full py-3 flex items-center gap-3 text-left hover:bg-slate-50 rounded-xl px-2 transition-colors"
                >
                  <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                    <SmartImage
                      src={item.image_url}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-bold text-slate-900 truncate">
                      {item.title}
                    </p>
                    <p className="text-[12px] text-slate-500 truncate">
                      {item.seller_name}
                    </p>
                  </div>
                  <p className="text-[14px] font-extrabold text-slate-900 tabular-nums shrink-0">
                    {formatKrw(item.price_krw)}
                  </p>
                </button>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
