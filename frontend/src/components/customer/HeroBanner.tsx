import React from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Sparkles, Flame, Clock, Star, ShieldCheck, Heart } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const HeroBanner: React.FC = () => {
  const { t } = useTranslation();
  const { setRole, setSelectedFilter } = useStore();

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#1C1512] via-[#2A1D16] to-[#1E140F] text-white py-10 sm:py-16 lg:py-20 px-5 sm:px-10 lg:px-14 rounded-3xl sm:rounded-[2.5rem] my-4 sm:my-6 border border-amber-900/40 shadow-2xl">
      {/* Warm Ambient Glow Effects */}
      <div className="absolute top-1/2 -left-20 -translate-y-1/2 w-96 h-96 bg-[#D9383A]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -right-20 w-96 h-96 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />

      {/* Subtle Culinary Pattern Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#38281E_1px,transparent_1px),linear-gradient(to_bottom,#38281E_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000_60%,transparent_100%)] opacity-35 pointer-events-none" />

      <div className="relative max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-10 sm:gap-14">
        {/* Left Editorial Content */}
        <div className="flex-1 text-center lg:text-left space-y-5 sm:space-y-6">
          {/* Artisanal Culinary Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs font-bold tracking-wider uppercase backdrop-blur-md shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            <span>Bí Quyết 12 Loại Gia Vị Thảo Mộc Gia Truyền</span>
          </div>

          {/* Headline in Appetizing Font */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.12] text-white font-display">
            Gà Rán Giòn Rụm,{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-[#D9383A] inline-block drop-shadow-sm">
              Đậm Đà Mọng Nước
            </span>
          </h1>

          <p className="text-xs sm:text-base text-stone-300 max-w-xl font-normal leading-relaxed mx-auto lg:mx-0">
            Từng thớ thịt gà tươi sạch được tẩm ướp kỳ công suốt 6 giờ, chiên ngập dầu kiểm soát nhiệt kép ở 175°C. Vỏ ngoài vàng ươm rôm rốp, bên trong mềm mọng ngọt tự nhiên.
          </p>

          {/* Action Row */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setSelectedFilter('combo')}
              className="cursor-pointer w-full sm:w-auto bg-gradient-to-r from-[#D9383A] to-[#E54848] hover:from-[#c42f31] hover:to-[#D9383A] text-white font-black text-xs sm:text-sm px-7 py-3.5 rounded-2xl shadow-lg shadow-red-950/40 hover:shadow-xl hover:shadow-red-900/50 transition-all active:scale-95 flex items-center justify-center gap-2 border border-white/20"
            >
              <Flame className="w-4 h-4 text-amber-300" />
              <span>Khám Phá Menu Combo Tiết Kiệm</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setRole('seller')}
              className="cursor-pointer w-full sm:w-auto bg-stone-800/80 hover:bg-stone-700/80 border border-stone-700/90 text-stone-200 font-bold text-xs sm:text-sm px-5 py-3.5 rounded-2xl transition flex items-center justify-center gap-2 backdrop-blur-xs"
            >
              <span>{t('banner.ctaPos')}</span>
            </button>
          </div>

          {/* Culinary Assurances & Social Proof */}
          <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-6 text-xs text-stone-300 font-medium">
            <div className="flex items-center gap-1.5 bg-black/30 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-white/10">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>Đánh giá <strong className="text-white">4.9 / 5</strong> (15.000+ khách)</span>
            </div>

            <div className="flex items-center gap-1.5 bg-black/30 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-white/10">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>100% Thịt gà tươi VietGAP</span>
            </div>

            <div className="flex items-center gap-1.5 bg-black/30 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-white/10">
              <Clock className="w-3.5 h-3.5 text-amber-300" />
              <span>Giao nóng trong <strong className="text-white">25 - 35 phút</strong></span>
            </div>
          </div>
        </div>

        {/* Right Hero Image in Multi-layered Artistic Culinary Frame */}
        <div className="relative shrink-0 w-full max-w-[320px] sm:max-w-sm lg:w-[380px] mx-auto lg:mx-0">
          {/* Subtle Golden Halo behind Platter */}
          <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/30 via-[#D9383A]/20 to-transparent rounded-full blur-2xl transform scale-110 pointer-events-none" />

          {/* Main Dish Frame */}
          <div className="relative bg-gradient-to-b from-stone-800/90 to-stone-900/95 p-3 rounded-3xl border border-amber-500/30 shadow-2xl backdrop-blur-sm group">
            {/* Dish Image */}
            <div className="relative overflow-hidden rounded-2xl">
              <img
                src="https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=900&q=85"
                alt="Gà Rán Giòn Rụm Thượng Hạng"
                className="w-full h-64 sm:h-80 object-cover group-hover:scale-106 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20 pointer-events-none" />

              {/* Top Floating Badge */}
              <div className="absolute top-3 left-3 bg-stone-900/90 text-amber-400 border border-amber-500/40 text-[10px] sm:text-xs font-black px-3 py-1.5 rounded-xl shadow-lg backdrop-blur-md flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-red-500 animate-bounce" />
                <span>Chiên Nóng Theo Đơn</span>
              </div>

              {/* Quality Guarantee Seal */}
              <div className="absolute top-3 right-3 w-10 h-10 rounded-full bg-amber-500/90 text-stone-950 flex flex-col items-center justify-center font-black text-[8px] leading-tight shadow-md border border-amber-300">
                <span>100%</span>
                <span className="text-[7px]">TƯƠI</span>
              </div>
            </div>

            {/* Bottom Floating Card: Signature Dish Preview */}
            <div className="absolute -bottom-4 -left-3 sm:-bottom-5 sm:-left-5 bg-white/95 backdrop-blur-md text-stone-900 p-2.5 sm:p-3 rounded-2xl shadow-xl border border-stone-200/90 flex items-center gap-3 max-w-[240px]">
              <img
                src="https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=120&q=80"
                alt="Mini Preview"
                className="w-11 h-11 rounded-xl object-cover shrink-0 border border-amber-200"
              />
              <div className="min-w-0">
                <div className="text-[9px] font-bold text-amber-800 uppercase tracking-wider">Món Bán Chạy Nhất</div>
                <div className="text-xs font-black text-stone-900 truncate">Combo Gà Giòn Đậm Vị</div>
                <div className="text-xs font-black text-[#D9383A]">Chỉ từ 36.000 đ</div>
              </div>
            </div>

            {/* Floating Top-Right Mini Badge */}
            <div className="absolute -top-3 -right-2 sm:-top-4 sm:-right-4 bg-gradient-to-r from-red-600 to-[#D9383A] text-white text-[10px] sm:text-xs font-black px-3 py-1.5 rounded-xl shadow-lg border border-red-400/50 flex items-center gap-1.5">
              <span>★ 4.9 Đánh Giá</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
