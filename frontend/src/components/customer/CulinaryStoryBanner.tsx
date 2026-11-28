import React from 'react';
import { Sparkles, Flame, Clock, Award, ShieldCheck, Heart, ChefHat } from 'lucide-react';

export const CulinaryStoryBanner: React.FC = () => {
  const pillars = [
    {
      icon: <ShieldCheck className="w-5 h-5 text-amber-500" />,
      badge: 'CHUẨN VIETGAP',
      title: '100% Gà Tươi Trong Ngày',
      description: 'Tuyển chọn từ trang trại kiểm định nghiêm ngặt, tươi mới mỗi sáng, nói KHÔNG với thịt gà đông lạnh dài ngày.',
      accent: 'from-amber-500/10 to-amber-600/5',
      border: 'border-amber-200/80',
      badgeBg: 'bg-amber-100 text-amber-800'
    },
    {
      icon: <Sparkles className="w-5 h-5 text-[#D9383A]" />,
      badge: 'CÔNG THỨC GIA TRUYỀN',
      title: '12 Loại Gia Vị Thảo Mộc',
      description: 'Tẩm ướp độc quyền suốt 6 giờ giúp tinh chất thảo mộc thấm sâu vào từng thớ thịt, thơm lừng từ miếng cắn đầu tiên.',
      accent: 'from-red-500/10 to-red-600/5',
      border: 'border-red-200/80',
      badgeBg: 'bg-red-100 text-red-800'
    },
    {
      icon: <Flame className="w-5 h-5 text-orange-500" />,
      badge: 'NHIỆT ĐỘ VÀNG 175°C',
      title: 'Giòn Rụm & Mọng Nước',
      description: 'Kỹ thuật chiên áp suất kép khóa trọn vị ngọt tự nhiên của thịt gà. Lớp da vàng ươm giòn tan, thịt mềm ngọt đậm đà.',
      accent: 'from-orange-500/10 to-orange-600/5',
      border: 'border-orange-200/80',
      badgeBg: 'bg-orange-100 text-orange-800'
    },
    {
      icon: <Clock className="w-5 h-5 text-emerald-600" />,
      badge: 'GIAO HÀNG SIÊU TỐC',
      title: 'Nóng Giòn Tận Cửa 25P',
      description: 'Chỉ chiên khi có đơn hàng và đóng gói với túi kraft thông khí nhiệt đặc biệt, giữ trọn độ giòn bốc khói khi đến tay bạn.',
      accent: 'from-emerald-500/10 to-emerald-600/5',
      border: 'border-emerald-200/80',
      badgeBg: 'bg-emerald-100 text-emerald-800'
    }
  ];

  return (
    <section className="my-8 sm:my-12">
      {/* Editorial Section Header with Culinary Artistic Motif */}
      <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10 space-y-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-black uppercase tracking-widest shadow-2xs">
          <ChefHat className="w-4 h-4 text-[#D9383A]" />
          <span>Nghệ Thuật Ẩm Thực ChickenFun</span>
        </div>

        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-stone-900 tracking-tight font-display">
          Bí Quyết Vàng Tạo Nên Vị Giòn Độc Bản
        </h2>

        <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-lg mx-auto">
          Mỗi miếng gà là sự kết hợp tinh tế giữa nguyên liệu thượng hạng, bí quyết tẩm ướp kỳ công và niềm đam mê ẩm thực cháy bỏng.
        </p>

        {/* Decorative Divider */}
        <div className="flex items-center justify-center gap-2 pt-2 text-stone-300">
          <div className="w-12 h-px bg-gradient-to-r from-transparent to-stone-300" />
          <span className="text-[#D9383A] text-sm">✦</span>
          <span className="text-amber-500 text-base">★</span>
          <span className="text-[#D9383A] text-sm">✦</span>
          <div className="w-12 h-px bg-gradient-to-l from-transparent to-stone-300" />
        </div>
      </div>

      {/* 4 Pillars Grid with Culinary Card Styling */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {pillars.map((pillar, idx) => (
          <div
            key={idx}
            className={`group relative bg-white/90 backdrop-blur-xs rounded-3xl p-5 sm:p-6 border ${pillar.border} shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden`}
          >
            {/* Ambient Background Gradient Accent */}
            <div className={`absolute -right-8 -top-8 w-28 h-28 bg-gradient-to-br ${pillar.accent} rounded-full blur-xl group-hover:scale-150 transition-transform duration-500 pointer-events-none`} />

            <div className="space-y-3 relative z-10">
              {/* Top Row: Icon & Badge */}
              <div className="flex items-center justify-between gap-2">
                <div className="w-10 h-10 rounded-2xl bg-stone-50 border border-stone-200/80 flex items-center justify-center shadow-2xs group-hover:scale-110 transition-transform">
                  {pillar.icon}
                </div>
                <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${pillar.badgeBg}`}>
                  {pillar.badge}
                </span>
              </div>

              {/* Title */}
              <h3 className="font-extrabold text-stone-900 text-base group-hover:text-[#D9383A] transition-colors leading-snug font-display">
                {pillar.title}
              </h3>

              {/* Description */}
              <p className="text-xs text-stone-600 leading-relaxed">
                {pillar.description}
              </p>
            </div>

            {/* Bottom Culinary Stamp Accent */}
            <div className="pt-4 mt-3 border-t border-stone-100 flex items-center justify-between text-[11px] font-bold text-stone-400 group-hover:text-stone-700 transition">
              <span>Cam kết chất lượng</span>
              <span className="text-[#D9383A] font-black">100%</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
