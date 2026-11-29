import { DetailedRole } from '../types/game';

export interface UefaConferenceExtraClubData {
  id: string;
  name: string;
  shortName: string;
  country: string;
  stateCode: string;
  reputation: number;
  primaryColor: string;
  stadiumName: string;
  managerName: string;
  players: Array<[string, DetailedRole, number, number, number, string]>;
}

/**
 * Clubes europeus extras exclusivos da UEFA Conference League 2026/27
 * (não integram ligas nacionais europeias jogáveis, evitando alterar o número de clubes das ligas domésticas):
 * - FC Iberia 1999 Tbilisi (Geórgia)
 * - Universitatea Craiova (Romênia)
 */
export const UEFA_CONFERENCE_EXTRA_2026: UefaConferenceExtraClubData[] = [
  {
    id: 'eu_ibe',
    name: 'FC Iberia 1999 Tbilisi',
    shortName: 'Iberia Tbilisi',
    country: 'Geórgia',
    stateCode: 'GEO',
    reputation: 2,
    primaryColor: '#DC2626',
    stadiumName: 'Mikheil Meskhi Stadium',
    managerName: 'Levan Korgalidze',
    players: [
      ['Giorgi Makaridze', 'GOL', 71, 35, 1, 'Geórgia'],
      ['Tornike Megrelishvili', 'GOL', 67, 25, 13, 'Geórgia'],
      ['Revaz Kurtanidze', 'GOL', 64, 21, 30, 'Geórgia'],
      ['Giorgi Jgerenaia', 'ZAG', 71, 32, 4, 'Geórgia'],
      ['Derek Agyakwa', 'ZAG', 70, 24, 5, 'Holanda'],
      ['Jemal-Giorgi Jinjolava', 'ZAG', 70, 25, 3, 'Geórgia'],
      ['Iva Gelashvili', 'ZAG', 69, 25, 15, 'Geórgia'],
      ['Luka Silagadze', 'ZAG', 67, 22, 24, 'Geórgia'],
      ['Tsotne Kapanadze', 'LAT', 71, 24, 2, 'Geórgia'],
      ['Gizo Mamageishvili', 'LAT', 70, 23, 22, 'Geórgia'],
      ['Nika Mali', 'LAT', 69, 27, 16, 'Geórgia'],
      ['Saba Mamatsashvili', 'LAT', 68, 23, 19, 'Geórgia'],
      ['Bakar Kardava', 'VOL', 71, 31, 6, 'Geórgia'],
      ['Otar Mamageishvili', 'VOL', 72, 23, 8, 'Geórgia'],
      ['Sandro Altunashvili', 'VOL', 70, 28, 14, 'Geórgia'],
      ['Shota Nonikashvili', 'MEI', 72, 25, 10, 'Geórgia'],
      ['Giorgi Kokhreidze', 'MEI', 71, 27, 7, 'Geórgia'],
      ['Levan Nonikashvili', 'MEI', 69, 27, 17, 'Geórgia'],
      ['Irakli Sikharulidze', 'MEI', 69, 34, 21, 'Geórgia'],
      ['Dachi Tsnobiladze', 'MEI', 68, 29, 20, 'Geórgia'],
      ['Cheikne Sylla', 'ATA', 72, 31, 9, 'Mali'],
      ['Iuri Tabatadze', 'ATA', 71, 26, 11, 'Geórgia'],
      ['Amiran Dzagania', 'ATA', 69, 23, 18, 'Geórgia'],
      ['Giorgi Gagua', 'ATA', 70, 24, 29, 'Geórgia'],
    ],
  },
  {
    id: 'eu_ucr',
    name: 'Universitatea Craiova',
    shortName: 'Univ. Craiova',
    country: 'Romênia',
    stateCode: 'ROU',
    reputation: 3,
    primaryColor: '#1D4ED8',
    stadiumName: 'Stadionul Ion Oblemenco',
    managerName: 'Mirel Rădoi',
    players: [
      ['Laurențiu Popescu', 'GOL', 74, 29, 21, 'Romênia'],
      ['Silviu Lung Jr.', 'GOL', 71, 36, 1, 'Romênia'],
      ['Relu Stoian', 'GOL', 67, 29, 33, 'Romênia'],
      ['Denil Maldonado', 'ZAG', 75, 27, 3, 'Honduras'],
      ['Vladimir Screciu', 'ZAG', 74, 26, 6, 'Romênia'],
      ['Gjoko Zajkov', 'ZAG', 73, 30, 15, 'Macedônia do Norte'],
      ['Juraj Badelj', 'ZAG', 72, 22, 26, 'Croácia'],
      ['Iago López', 'LAT', 72, 26, 2, 'Espanha'],
      ['Nicușor Bancu', 'LAT', 76, 33, 11, 'Romênia'],
      ['Carlos Mora', 'LAT', 73, 25, 17, 'Costa Rica'],
      ['Ștefan Vlădoiu', 'LAT', 71, 27, 12, 'Romênia'],
      ['Basilio Ndong', 'LAT', 71, 27, 23, 'Guiné Equatorial'],
      ['Anzor Mekvabishvili', 'VOL', 74, 24, 5, 'Geórgia'],
      ['Takuto Oshima', 'VOL', 73, 27, 8, 'Japão'],
      ['Alexandru Cicâldău', 'MEI', 75, 28, 20, 'Romênia'],
      ['Lyes Houri', 'MEI', 74, 30, 14, 'França'],
      ['Alexandru Mitriță', 'MEI', 77, 31, 28, 'Romênia'],
      ['Ștefan Baiaram', 'MEI', 74, 23, 10, 'Romênia'],
      ['Mihai Căpățînă', 'MEI', 71, 30, 4, 'Romênia'],
      ['David Barbu', 'MEI', 69, 20, 29, 'Romênia'],
      ['Alisson Safira', 'ATA', 74, 31, 9, 'Brasil'],
      ['Jovo Lukić', 'ATA', 73, 27, 19, 'Bósnia e Herzegovina'],
      ['Luis Paradela', 'ATA', 73, 29, 7, 'Cuba'],
      ['Andrei Ivan', 'ATA', 72, 29, 27, 'Romênia'],
    ],
  },
];
