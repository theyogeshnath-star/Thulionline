import type { Paise } from '@thuli/types';
import funkyThodakkamImg from '../assets/catalogue-v2/01-thodakkam.webp';
import funkyAnbuDuoImg from '../assets/catalogue-v2/02-anbu-duo.webp';
import funkyNalamTrioImg from '../assets/catalogue-v2/03-nalam-trio.webp';
import funkyApplyImg from '../assets/catalogue-v2/04-apply.webp';
import funkyMassageImg from '../assets/catalogue-v2/05-massage.webp';
import funkyExternalUseImg from '../assets/catalogue-v2/06-external-use-only.webp';
import funkyCareWithCareImg from '../assets/catalogue-v2/07-care-with-care.webp';
import thodakkamYellowImg from '../assets/products/01-thodakkam-yellow-master.webp';
import thodakkamWhiteImg from '../assets/products/02-thodakkam-white.webp';
import anbuDuoYellowImg from '../assets/products/04-anbu-duo-yellow.webp';
import transparentBottleImg from '../assets/products/05-transparent-bottle.webp';
import nalamTrioYellowImg from '../assets/products/06-nalam-trio-yellow.webp';

export const PRODUCT_PHOTOS = {
  thodakkamYellow: thodakkamYellowImg,
  thodakkamWhite: thodakkamWhiteImg,
  anbuDuoYellow: anbuDuoYellowImg,
  transparentBottle: transparentBottleImg,
  nalamTrioYellow: nalamTrioYellowImg,
} as const;

export interface GallerySlide {
  readonly id: string;
  readonly src: string;
  readonly alt: string;
  readonly label: string;
  readonly caption?: string;
}

export const SHARED_EDUCATION_GALLERY: readonly GallerySlide[] = [
  {
    id: 'apply',
    src: funkyApplyImg,
    label: 'Step 1 · Apply',
    alt: 'Apply Authentic Aroma hair growth oil directly onto the scalp',
    caption: 'Apply oil on the scalp.',
  },
  {
    id: 'massage',
    src: funkyMassageImg,
    label: 'Step 2 · Massage',
    alt: 'Massage scalp gently with fingertips in a circular motion',
    caption: 'Massage gently with fingertips in circular motion.',
  },
  {
    id: 'external-use',
    src: funkyExternalUseImg,
    label: 'External Use Only',
    alt: 'External use only — avoid contact with eyes',
    caption: 'External use only. Avoid contact with eyes.',
  },
  {
    id: 'care-with-care',
    src: funkyCareWithCareImg,
    label: 'Care With Care',
    alt: 'Do not use on red, painful, scraped, or infected skin',
    caption: 'Do not use on red, painful, scraped, or infected skin.',
  },
];

export interface LaunchPack {
  readonly id: 'AA-THODAKKAM' | 'AA-ANBU-DUO' | 'AA-NALAM-TRIO';
  readonly name: string;
  readonly tamilName: string;
  readonly bottleCount: 1 | 2 | 3;
  readonly volumeMlPerBottle: 100;
  readonly regularPricePaise: Paise;
  readonly offerPricePaise: Paise;
  readonly effectivePerBottlePaise: Paise;
  readonly comparatorLabel: string | null;
  readonly description: string;
  readonly badge?: string;
  readonly checkoutEnabled: boolean;
  readonly cleanPhoto: string;
  readonly cleanPhotoAlt: string;
  readonly promoCreative: string;
  readonly promoCreativeAlt: string;
}

export const LAUNCH_PACKS: readonly LaunchPack[] = [
  {
    id: 'AA-THODAKKAM',
    name: 'THULI Thodakkam',
    tamilName: 'தொடக்கம்',
    bottleCount: 1,
    volumeMlPerBottle: 100,
    regularPricePaise: 25000,
    offerPricePaise: 25000,
    effectivePerBottlePaise: 25000,
    comparatorLabel: null,
    description: 'Your first drop of everyday care.',
    checkoutEnabled: true,
    cleanPhoto: PRODUCT_PHOTOS.thodakkamYellow,
    cleanPhotoAlt: 'THULI Thodakkam — 100 ml Authentic Aroma Hair Growth Oil bottle',
    promoCreative: funkyThodakkamImg,
    promoCreativeAlt: 'THULI Thodakkam promotional artwork — 1 × 100 ml at ₹250',
  },
  {
    id: 'AA-ANBU-DUO',
    name: 'THULI Anbu Duo',
    tamilName: 'அன்பு',
    bottleCount: 2,
    volumeMlPerBottle: 100,
    regularPricePaise: 50000,
    offerPricePaise: 48900,
    effectivePerBottlePaise: 24450,
    comparatorLabel: '₹500 for 2 singles',
    description: 'Double the love. Share the care.',
    checkoutEnabled: true,
    cleanPhoto: PRODUCT_PHOTOS.anbuDuoYellow,
    cleanPhotoAlt: 'THULI Anbu Duo — Two 100 ml Authentic Aroma Hair Growth Oil bottles',
    promoCreative: funkyAnbuDuoImg,
    promoCreativeAlt: 'THULI Anbu Duo promotional artwork — 2 × 100 ml at ₹489 vs ₹500',
  },
  {
    id: 'AA-NALAM-TRIO',
    name: 'THULI Nalam Trio',
    tamilName: 'நலம்',
    bottleCount: 3,
    volumeMlPerBottle: 100,
    regularPricePaise: 75000,
    offerPricePaise: 69900,
    effectivePerBottlePaise: 23300,
    comparatorLabel: '₹750 for 3 singles',
    description: 'More care, better value.',
    badge: 'Best Value',
    checkoutEnabled: false,
    cleanPhoto: PRODUCT_PHOTOS.nalamTrioYellow,
    cleanPhotoAlt: 'THULI Nalam Trio — Three 100 ml Authentic Aroma Hair Growth Oil bottles',
    promoCreative: funkyNalamTrioImg,
    promoCreativeAlt: 'THULI Nalam Trio promotional artwork — 3 × 100 ml at ₹699 vs ₹750',
  },
];

export function getPackGallery(pack: LaunchPack): readonly GallerySlide[] {
  const base: GallerySlide[] = [
    {
      id: `${pack.id}-clean`,
      src: pack.cleanPhoto,
      alt: pack.cleanPhotoAlt,
      label: pack.name,
    },
    {
      id: `${pack.id}-promo`,
      src: pack.promoCreative,
      alt: pack.promoCreativeAlt,
      label: `${pack.tamilName} Creative`,
    },
  ];

  return [...base, ...SHARED_EDUCATION_GALLERY];
}

export function getCartPackInfo(quantity: number): {
  packName: string;
  tamilName: string | null;
  thumbnail: string;
  thumbnailAlt: string;
  regularPaise: Paise;
  offerPaise: Paise;
  comparatorLabel: string | null;
} {
  if (quantity === 2) {
    const duo = LAUNCH_PACKS[1]!;
    return {
      packName: duo.name,
      tamilName: duo.tamilName,
      thumbnail: duo.cleanPhoto,
      thumbnailAlt: duo.cleanPhotoAlt,
      regularPaise: duo.regularPricePaise,
      offerPaise: duo.offerPricePaise,
      comparatorLabel: duo.comparatorLabel,
    };
  }
  if (quantity === 3) {
    const trio = LAUNCH_PACKS[2]!;
    return {
      packName: trio.name,
      tamilName: trio.tamilName,
      thumbnail: trio.cleanPhoto,
      thumbnailAlt: trio.cleanPhotoAlt,
      regularPaise: trio.regularPricePaise,
      offerPaise: trio.offerPricePaise,
      comparatorLabel: trio.comparatorLabel,
    };
  }
  const single = LAUNCH_PACKS[0]!;
  return {
    packName: quantity <= 1 ? single.name : `Authentic Aroma (${quantity} bottles)`,
    tamilName: quantity <= 1 ? single.tamilName : null,
    thumbnail: PRODUCT_PHOTOS.thodakkamWhite,
    thumbnailAlt: 'Authentic Aroma 100 ml Hair Growth Oil bottle',
    regularPaise: quantity * 25000,
    offerPaise: quantity * 25000,
    comparatorLabel: null,
  };
}
