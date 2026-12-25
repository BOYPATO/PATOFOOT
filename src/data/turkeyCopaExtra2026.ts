import type { DetailedRole } from '../types/game';

export type TurkeyCopaExtraPlayerTuple = [string, DetailedRole, number, number, number, string];

export interface TurkeyCopaExtraClubData {
  id: string;
  name: string;
  shortName: string;
  reputation: number;
  primaryColor: string;
  stadiumName: string;
  managerName: string;
  tierLevel: 2 | 3;
  players: TurkeyCopaExtraPlayerTuple[];
}

interface TurkeyCopaExtraClubSeed {
  id: string;
  name: string;
  shortName: string;
  reputation: number;
  primaryColor: string;
  stadiumName: string;
  managerName: string;
  tierLevel: 2 | 3;
  baseOvr: number;
}

const TURKISH_FIRST_NAMES = [
  'Ahmet', 'Ali', 'Alper', 'Arda', 'Atakan', 'Aykut', 'Baran', 'Barış',
  'Batuhan', 'Berat', 'Berk', 'Berkay', 'Burak', 'Can', 'Caner', 'Cem',
  'Cengiz', 'Deniz', 'Doğukan', 'Efe', 'Emir', 'Emirhan', 'Emre', 'Enes',
  'Eren', 'Erhan', 'Fatih', 'Ferdi', 'Furkan', 'Gökhan', 'Hakan', 'Halil',
  'Hasan', 'Hüseyin', 'İbrahim', 'İrfan', 'İsmail', 'Kaan', 'Kerem', 'Koray',
  'Mehmet', 'Melih', 'Mert', 'Metehan', 'Muhammed', 'Murat', 'Mustafa', 'Oğuz',
  'Oğuzhan', 'Okan', 'Onur', 'Orkun', 'Ömer', 'Özgür', 'Salih', 'Samet',
  'Selçuk', 'Semih', 'Serdar', 'Serkan', 'Sinan', 'Taha', 'Taylan', 'Tolga',
  'Uğur', 'Umut', 'Volkan', 'Yasin', 'Yunus', 'Yusuf', 'Zeki',
];

const TURKISH_LAST_NAMES = [
  'Acar', 'Ak', 'Akbaş', 'Akbulut', 'Akçay', 'Aksoy', 'Aktaş', 'Akyüz',
  'Albayrak', 'Alkan', 'Altın', 'Altuntaş', 'Arslan', 'Aslan', 'Atalay', 'Ateş',
  'Avcı', 'Aydın', 'Ayhan', 'Bal', 'Balcı', 'Baş', 'Başaran', 'Bayrak',
  'Bayraktar', 'Bayram', 'Bilgin', 'Bozkurt', 'Bulut', 'Can', 'Ceylan', 'Coşkun',
  'Çakır', 'Çalışkan', 'Çelik', 'Çetin', 'Çınar', 'Çoban', 'Dağ', 'Demir',
  'Demirci', 'Demirel', 'Demirtaş', 'Deniz', 'Doğan', 'Duman', 'Durmaz', 'Dursun',
  'Er', 'Erdoğan', 'Eren', 'Ergün', 'Erkan', 'Ersoy', 'Ertürk', 'Güler',
  'Gültekin', 'Gümüş', 'Gündoğdu', 'Güneş', 'Güngör', 'Gür', 'Işık', 'İnan',
  'Kahraman', 'Kaplan', 'Kara', 'Karaca', 'Karadağ', 'Karahan', 'Karakaş', 'Kaya',
  'Keskin', 'Kılıç', 'Kılınç', 'Koç', 'Koçak', 'Korkmaz', 'Kurt', 'Kuru',
  'Mert', 'Mutlu', 'Oral', 'Öz', 'Özcan', 'Özdemir', 'Özer', 'Öztürk',
  'Polat', 'Sarı', 'Savaş', 'Sezer', 'Sönmez', 'Şahin', 'Şen', 'Şimşek',
  'Taş', 'Taşkın', 'Tekin', 'Topal', 'Toprak', 'Tosun', 'Turan', 'Tunç',
  'Türk', 'Türkmen', 'Uçar', 'Uslu', 'Uysal', 'Ünal', 'Ünlü', 'Vural',
  'Yalçın', 'Yaman', 'Yavuz', 'Yıldırım', 'Yıldız', 'Yılmaz', 'Yiğit', 'Yüksel',
];

const SQUAD_TEMPLATE: ReadonlyArray<{
  role: DetailedRole;
  ovrOffset: number;
  baseAge: number;
  shirt: number;
}> = [
  // Goleiros (2)
  { role: 'GOL', ovrOffset: 1, baseAge: 28, shirt: 1 },
  { role: 'GOL', ovrOffset: -2, baseAge: 22, shirt: 12 },
  // Zagueiros (4)
  { role: 'ZAG', ovrOffset: 2, baseAge: 28, shirt: 4 },
  { role: 'ZAG', ovrOffset: 1, baseAge: 25, shirt: 5 },
  { role: 'ZAG', ovrOffset: -1, baseAge: 23, shirt: 15 },
  { role: 'ZAG', ovrOffset: -2, baseAge: 20, shirt: 24 },
  // Laterais (4)
  { role: 'LAT', ovrOffset: 1, baseAge: 26, shirt: 2 },
  { role: 'LAT', ovrOffset: -2, baseAge: 22, shirt: 14 },
  { role: 'LAT', ovrOffset: 1, baseAge: 25, shirt: 3 },
  { role: 'LAT', ovrOffset: -2, baseAge: 21, shirt: 18 },
  // Meio-campo (7)
  { role: 'VOL', ovrOffset: 2, baseAge: 27, shirt: 6 },
  { role: 'VOL', ovrOffset: 0, baseAge: 24, shirt: 16 },
  { role: 'VOL', ovrOffset: -2, baseAge: 21, shirt: 21 },
  { role: 'MEI', ovrOffset: 2, baseAge: 26, shirt: 8 },
  { role: 'MEI', ovrOffset: 0, baseAge: 23, shirt: 13 },
  { role: 'MEI', ovrOffset: 2, baseAge: 25, shirt: 10 },
  { role: 'MEI', ovrOffset: -1, baseAge: 22, shirt: 20 },
  // Ataque (5)
  { role: 'ATA', ovrOffset: 1, baseAge: 25, shirt: 7 },
  { role: 'ATA', ovrOffset: 1, baseAge: 24, shirt: 11 },
  { role: 'ATA', ovrOffset: -2, baseAge: 20, shirt: 17 },
  { role: 'ATA', ovrOffset: 2, baseAge: 27, shirt: 9 },
  { role: 'ATA', ovrOffset: -1, baseAge: 23, shirt: 19 },
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function generateTurkishSquad(
  clubId: string,
  baseOvr: number
): TurkeyCopaExtraPlayerTuple[] {
  let seed = hashString(clubId) || 911;
  const nextRand = (): number => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const usedNames = new Set<string>();
  return SQUAD_TEMPLATE.map((slot) => {
    let fullName = '';
    for (let attempt = 0; attempt < 25; attempt++) {
      const fn = TURKISH_FIRST_NAMES[Math.floor(nextRand() * TURKISH_FIRST_NAMES.length)];
      const ln = TURKISH_LAST_NAMES[Math.floor(nextRand() * TURKISH_LAST_NAMES.length)];
      const candidate = `${fn} ${ln}`;
      if (!usedNames.has(candidate)) {
        fullName = candidate;
        usedNames.add(candidate);
        break;
      }
    }
    if (!fullName) fullName = `Emre Yılmaz ${slot.shirt}`;
    const jitter = Math.floor(nextRand() * 3) - 1;
    const ovr = Math.max(54, Math.min(73, baseOvr + slot.ovrOffset + jitter));
    const age = Math.max(18, Math.min(35, slot.baseAge + Math.floor(nextRand() * 5) - 2));
    return [fullName, slot.role, ovr, age, slot.shirt, 'Turquia'];
  });
}

const TURKEY_COPA_EXTRA_SEEDS: TurkeyCopaExtraClubSeed[] = [
  {
    id: 'eu_tur2_bursaspor',
    name: 'Bursaspor',
    shortName: 'BUR',
    reputation: 3,
    primaryColor: '#15803d',
    stadiumName: 'Yüzüncü Yıl Atatürk Stadyumu (Bursa)',
    managerName: 'Pablo Batalla',
    tierLevel: 2,
    baseOvr: 66,
  },
  {
    id: 'eu_tur2_kayserispor',
    name: 'Kayserispor',
    shortName: 'KAY',
    reputation: 3,
    primaryColor: '#dc2626',
    stadiumName: 'RHG Enertürk Enerji Stadyumu (Kayseri)',
    managerName: 'Sinan Kaloğlu',
    tierLevel: 2,
    baseOvr: 69,
  },
  {
    id: 'eu_tur2_batman',
    name: 'Batman Petrolspor',
    shortName: 'BAT',
    reputation: 2,
    primaryColor: '#b91c1c',
    stadiumName: 'Batman Yeni Şehir Stadyumu (Batman)',
    managerName: 'Serdar Bozkurt',
    tierLevel: 3,
    baseOvr: 63,
  },
  {
    id: 'eu_tur2_igdir',
    name: 'Iğdır FK',
    shortName: 'IGD',
    reputation: 2,
    primaryColor: '#16a34a',
    stadiumName: 'Iğdır Şehir Stadyumu (Iğdır)',
    managerName: 'Yalçın Koşukavak',
    tierLevel: 2,
    baseOvr: 65,
  },
  {
    id: 'eu_tur2_bodrum',
    name: 'Bodrumspor',
    shortName: 'BOD',
    reputation: 3,
    primaryColor: '#15803d',
    stadiumName: 'Grey Beton Bodrum Stadyumu (Bodrum)',
    managerName: 'Volkan Demirel',
    tierLevel: 2,
    baseOvr: 68,
  },
  {
    id: 'eu_tur2_keciorengucu',
    name: 'Ankara Keçiörengücü',
    shortName: 'KEC',
    reputation: 2,
    primaryColor: '#7e22ce',
    stadiumName: 'Aktepe Stadyumu (Ancara)',
    managerName: 'Erkan Sözeri',
    tierLevel: 2,
    baseOvr: 66,
  },
  {
    id: 'eu_tur2_mardin',
    name: 'Mardin 1969 Spor',
    shortName: 'MAR',
    reputation: 2,
    primaryColor: '#dc2626',
    stadiumName: '21 Kasım Şehir Stadyumu (Mardin)',
    managerName: 'Ulaş Ulusan',
    tierLevel: 3,
    baseOvr: 62,
  },
  {
    id: 'eu_tur2_erokspor',
    name: 'Erokspor',
    shortName: 'ERO',
    reputation: 2,
    primaryColor: '#16a34a',
    stadiumName: 'Esenler Erokspor Stadyumu (Istambul)',
    managerName: 'Mehmet Altıparmak',
    tierLevel: 2,
    baseOvr: 65,
  },
  {
    id: 'eu_tur2_muglaspor',
    name: 'Muğlaspor',
    shortName: 'MUG',
    reputation: 2,
    primaryColor: '#15803d',
    stadiumName: 'Muğla Atatürk Stadyumu (Muğla)',
    managerName: 'Besim Durmuş',
    tierLevel: 3,
    baseOvr: 62,
  },
  {
    id: 'eu_tur2_karagumruk',
    name: 'Fatih Karagümrük',
    shortName: 'KAR',
    reputation: 3,
    primaryColor: '#dc2626',
    stadiumName: 'Atatürk Olimpiyat Stadyumu (Istambul)',
    managerName: 'Şenol Can',
    tierLevel: 2,
    baseOvr: 69,
  },
  {
    id: 'eu_tur2_antalyaspor',
    name: 'Antalyaspor',
    shortName: 'ANT',
    reputation: 3,
    primaryColor: '#e11d48',
    stadiumName: 'Corendon Airlines Park (Antália)',
    managerName: 'Emre Belözoğlu',
    tierLevel: 2,
    baseOvr: 70,
  },
  {
    id: 'eu_tur2_sariyer',
    name: 'Sarıyer',
    shortName: 'SAR',
    reputation: 2,
    primaryColor: '#1d4ed8',
    stadiumName: 'Yusuf Ziya Öniş Stadyumu (Istambul)',
    managerName: 'Mustafa Sarıgül',
    tierLevel: 3,
    baseOvr: 63,
  },
  {
    id: 'eu_tur2_umraniyespor',
    name: 'Ümraniyespor',
    shortName: 'UMR',
    reputation: 2,
    primaryColor: '#b91c1c',
    stadiumName: 'Ümraniye Belediyesi Şehir Stadyumu (Istambul)',
    managerName: 'Tuncay Şanlı',
    tierLevel: 2,
    baseOvr: 66,
  },
  {
    id: 'eu_tur2_manisa',
    name: 'Manisa FK',
    shortName: 'MAN',
    reputation: 2,
    primaryColor: '#18181b',
    stadiumName: 'Manisa 19 Mayıs Stadyumu (Manisa)',
    managerName: 'Çağdaş Çavuş',
    tierLevel: 2,
    baseOvr: 66,
  },
];

export const TURKEY_COPA_EXTRA_2026: TurkeyCopaExtraClubData[] =
  TURKEY_COPA_EXTRA_SEEDS.map((seed) => ({
    id: seed.id,
    name: seed.name,
    shortName: seed.shortName,
    reputation: seed.reputation,
    primaryColor: seed.primaryColor,
    stadiumName: seed.stadiumName,
    managerName: seed.managerName,
    tierLevel: seed.tierLevel,
    players: generateTurkishSquad(seed.id, seed.baseOvr),
  }));
