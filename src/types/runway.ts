export type RunwayMode = 'ring' | 'cinema' | 'queue';

export type PreviewDevice = 'desktop' | 'mobile';

export interface RunwaySettings {
  desktopStyle: RunwayMode;
  mobileStyle: RunwayMode;
  mobileCardRadius: number;
  heightPreset: 'full' | 'custom';
  customHeightVh: number;
}

export type GarmentCategory = 'tops' | 'bottoms' | 'footwear';

export type ArtworkKind = 'knit' | 'tee' | 'sweatshirt' | 'denim' | 'trouser' | 'sneaker';

export interface GarmentPiece {
  id: string;
  pinNumber: 1 | 2 | 3;
  brand: string;
  name: string;
  colorway: string;
  category: GarmentCategory;
  artwork: ArtworkKind;
  imageUrl: string;
  primaryColor: string;
  secondaryColor?: string;
  price: number;
  sizes: string[];
  defaultSize: string;
  pinPosition: {
    top: string;
    left: string;
  };
  materialNote: string;
}

export interface RunwayLook {
  id: string;
  indexLabel: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  pieces: [GarmentPiece, GarmentPiece, GarmentPiece];
}

export interface CartItem {
  key: string;
  piece: GarmentPiece;
  lookId: string;
  lookTitle: string;
  size: string;
  quantity: number;
}
