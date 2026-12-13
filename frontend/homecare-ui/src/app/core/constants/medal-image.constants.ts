import { MedalType } from '../enums/medal-type.enum';

export const MEDAL_IMAGE: Record<MedalType, string> = {
  [MedalType.Gold]:   'assets/images/gold-medal.svg',
  [MedalType.Silver]: 'assets/images/silver-medal.svg',
  [MedalType.Bronze]: 'assets/images/bronze-medal.svg',
};