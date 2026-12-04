export type FlowerSpeciesId =
  | 'cherryBlossom'
  | 'chamomile'
  | 'tulip'
  | 'lavender'
  | 'sunflower';

export interface FlowerSpeciesMeta {
  id: FlowerSpeciesId;
  name: string;
  petalPrimary: string;
  petalSecondary: string;
  centerColor: string;
  potColor: string;
  potRimColor: string;
}

export const FLOWER_SPECIES: Record<FlowerSpeciesId, FlowerSpeciesMeta> = {
  cherryBlossom: {
    id: 'cherryBlossom',
    name: 'Sakura Blossom',
    petalPrimary: '#F3A3A0',
    petalSecondary: '#F8C4C0',
    centerColor: '#FCE19B',
    potColor: '#E5A287',
    potRimColor: '#ECAFA0',
  },
  chamomile: {
    id: 'chamomile',
    name: 'Sunny Chamomile',
    petalPrimary: '#FFFDF8',
    petalSecondary: '#F7E9DB',
    centerColor: '#F5C469',
    potColor: '#9AB89F',
    potRimColor: '#AFC8B3',
  },
  tulip: {
    id: 'tulip',
    name: 'Peach Tulip',
    petalPrimary: '#EE937B',
    petalSecondary: '#F7B7A5',
    centerColor: '#FDE2A6',
    potColor: '#E0B28D',
    potRimColor: '#EBC2A1',
  },
  lavender: {
    id: 'lavender',
    name: 'Wild Lavender',
    petalPrimary: '#B6A2D4',
    petalSecondary: '#CEC0E5',
    centerColor: '#F6E2B3',
    potColor: '#CFA8A4',
    potRimColor: '#DCBCB8',
  },
  sunflower: {
    id: 'sunflower',
    name: 'Honey Sunflower',
    petalPrimary: '#F5C76A',
    petalSecondary: '#FAD992',
    centerColor: '#7D5742',
    potColor: '#DF9B80',
    potRimColor: '#E9AE97',
  },
};

export const FLOWER_SPECIES_ORDER: FlowerSpeciesId[] = [
  'cherryBlossom',
  'chamomile',
  'tulip',
  'lavender',
  'sunflower',
];

export function getSpeciesForSessionIndex(sessionIndex: number): FlowerSpeciesMeta {
  const safeIdx = Math.abs(Math.floor(sessionIndex)) % FLOWER_SPECIES_ORDER.length;
  return FLOWER_SPECIES[FLOWER_SPECIES_ORDER[safeIdx]];
}
