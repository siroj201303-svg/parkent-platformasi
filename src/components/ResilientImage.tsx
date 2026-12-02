import { useState } from 'react';
import {
  Apple,
  Baby,
  BedDouble,
  BookOpen,
  Car,
  Cpu,
  Dumbbell,
  Flame,
  Footprints,
  Gamepad2,
  Hammer,
  HeartHandshake,
  HeartPulse,
  Home,
  ImageOff,
  Leaf,
  Package,
  Palette,
  PawPrint,
  PenTool,
  Shirt,
  ShoppingBasket,
  Sparkles,
  SprayCan,
  Sprout,
  Trees,
  Tv,
  Watch
} from 'lucide-react';
import { IllustrationKey } from '../data/parkentData';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  illustrationKey?: IllustrationKey;
  category?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  illustrationKey,
  category
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    if (illustrationKey === 'tea') {
      return (
        <div
          className={`flex flex-col items-center justify-center bg-slate-100 text-slate-700 p-6 ${className}`}
          role="img"
          aria-label={alt}
        >
          <svg
            viewBox="0 0 160 120"
            className="w-32 h-24 text-emerald-800"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect x="28" y="34" width="104" height="64" rx="10" fill="#ECFDF5" stroke="currentColor" strokeWidth="2" />
            <path d="M52 34V24C52 20.6863 54.6863 18 58 18H102C105.314 18 108 20.6863 108 24V34" stroke="currentColor" strokeWidth="2" />
            <path d="M80 48C70 55 66 65 72 75C76 81 84 81 88 75C94 65 90 55 80 48Z" fill="#047857" fillOpacity="0.18" stroke="currentColor" strokeWidth="2" />
            <path d="M80 54V79" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M80 64L87 59M80 70L73 65" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
          <span className="mt-2 text-xs font-medium text-slate-600 text-center line-clamp-1">
            {fallbackTitle || 'Kumushkon giyohlari'}
          </span>
        </div>
      );
    }

    if (illustrationKey === 'walnut') {
      return (
        <div
          className={`flex flex-col items-center justify-center bg-slate-100 text-slate-700 p-6 ${className}`}
          role="img"
          aria-label={alt}
        >
          <svg
            viewBox="0 0 160 120"
            className="w-32 h-24 text-slate-800"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect x="34" y="24" width="92" height="74" rx="8" fill="#FFFFFF" stroke="currentColor" strokeWidth="2" />
            <circle cx="64" cy="60" r="14" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" />
            <circle cx="96" cy="60" r="14" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" />
            <path d="M64 46C60 54 60 66 64 74M96 46C100 54 100 66 96 74" stroke="#92400E" strokeWidth="1.75" strokeLinecap="round" />
            <path d="M52 84H108" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="mt-2 text-xs font-medium text-slate-600 text-center line-clamp-1">
            {fallbackTitle || 'Parkent bog\' mahsuloti'}
          </span>
        </div>
      );
    }

    const iconMap: Record<string, typeof Package> = {
      grocery: ShoppingBasket,
      clothing: Shirt,
      electronics: Cpu,
      home: Home,
      pharmacy: HeartPulse,
      apricot: Apple,
      grape: Leaf,
      generic: Package
    };

    let IconComp =
      (illustrationKey && iconMap[illustrationKey]) ||
      (hasError ? ImageOff : Package);

    if (category === "O'yinchoqlar") {
      IconComp = Gamepad2;
    } else if (category === 'Maishiy texnika') {
      IconComp = Tv;
    } else if (category === "Uy, bog' va avto") {
      IconComp = Trees;
    } else if (category === 'Mebel') {
      IconComp = BedDouble;
    } else if (category === 'Turizm, baliq ovi va ovchilik') {
      IconComp = Flame;
    } else if (category === 'Kiyim' || category === 'Kiyim-kechak') {
      IconComp = Shirt;
    } else if (category === 'Poyabzallar') {
      IconComp = Footprints;
    } else if (category === 'Aksessuarlar') {
      IconComp = Watch;
    } else if (category === "Go'zallik va parvarish") {
      IconComp = Sparkles;
    } else if (category === 'Salomatlik') {
      IconComp = HeartPulse;
    } else if (category === "Qurilish va ta'mirlash") {
      IconComp = Hammer;
    } else if (category === 'Avtotovarlar') {
      IconComp = Car;
    } else if (category === 'Bolalar tovarlari') {
      IconComp = Baby;
    } else if (category === 'Xobbi va ijod') {
      IconComp = Palette;
    } else if (category === 'Sport va hordiq') {
      IconComp = Dumbbell;
    } else if (category === 'Oziq-ovqat mahsulotlari') {
      IconComp = Apple;
    } else if (category === 'Maishiy kimyoviy moddalar') {
      IconComp = SprayCan;
    } else if (category === 'Kanselyariya tovarlari') {
      IconComp = PenTool;
    } else if (category === 'Hayvonlar uchun tovarlar' || category === 'Hayvonlar') {
      IconComp = PawPrint;
    } else if (category === 'Kitoblar') {
      IconComp = BookOpen;
    } else if (category === "Dacha, bog' va tomorqa") {
      IconComp = Sprout;
    } else if (category === 'Reabilitatsiya uchun subsidiyalangan mahsulotlar') {
      IconComp = HeartHandshake;
    }

    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200/80 text-slate-600 p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-14 h-14 rounded-xl bg-white border border-slate-200 flex items-center justify-center mb-2.5">
          <IconComp className="w-7 h-7 text-emerald-700" />
        </div>
        <span className="text-xs font-medium text-slate-700 text-center line-clamp-2 max-w-[200px]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
