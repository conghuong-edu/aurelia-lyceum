export interface SixRealmZoneSpec {
  id: string;
  order: 1 | 2 | 3 | 4 | 5 | 6;
  branchVi: string;
  branchEn: string;
  nameVi: string;
  nameEn: string;
  landmarkVi: string;
  landmarkEn: string;
  accentHex: string;
  eveningGathering: boolean;
}

export const SIX_REALM_ZONES: SixRealmZoneSpec[] = [
  {
    id: 'samos-number-theory',
    order: 1,
    branchVi: 'Số học',
    branchEn: 'Number Theory',
    nameVi: 'Đảo Samos — Vườn Hòa âm',
    nameEn: 'Samos Isle — Harmony Grove',
    landmarkVi: 'Sàng số nguyên tố & Cung âm thanh',
    landmarkEn: 'Prime Sieve & Harmonic Arc',
    accentHex: '#F59E0B',
    eveningGathering: false,
  },
  {
    id: 'baghdad-algebra',
    order: 2,
    branchVi: 'Đại số',
    branchEn: 'Algebra',
    nameVi: 'Lầu Baghdad — Ngôi nhà Trí tuệ',
    nameEn: 'Baghdad Dome — House of Wisdom',
    landmarkVi: 'Vòm cân phương trình & Tỉ lệ ánh kim',
    landmarkEn: 'Equation Balance Dome & Golden Ratio',
    accentHex: '#EAB308',
    eveningGathering: false,
  },
  {
    id: 'atlantis-geometry',
    order: 3,
    branchVi: 'Hình học',
    branchEn: 'Geometry',
    nameVi: 'Quần đảo Atlantis — Vòng thành Hình học',
    nameEn: 'Atlantis Ring — Geometry Citadel',
    landmarkVi: 'Ba vòng kênh đồng tâm & Khối đa diện',
    landmarkEn: 'Concentric Canals & Polyhedra',
    accentHex: '#38BDF8',
    eveningGathering: false,
  },
  {
    id: 'lyceum-calculus',
    order: 4,
    branchVi: 'Giải tích',
    branchEn: 'Calculus',
    nameVi: 'Học viện Lyceum — Sân tròn Giải tích',
    nameEn: 'Lyceum Court — Calculus Rotunda',
    landmarkVi: 'Hỗn thiên nghi cực trị & Đường cong',
    landmarkEn: 'Extremum Armillary & Curves',
    accentHex: '#E6C24A',
    eveningGathering: false,
  },
  {
    id: 'alexandria-combinatorics',
    order: 5,
    branchVi: 'Tổ hợp & Xác suất',
    branchEn: 'Combinatorics & Probability',
    nameVi: 'Thư viện Alexandria — Hải đăng Tổ hợp',
    nameEn: 'Alexandria Pharos — Combinatorics Beacon',
    landmarkVi: 'Hải đăng mạng đồ thị & Không gian mẫu',
    landmarkEn: 'Graph Lighthouse & Sample Space',
    accentHex: '#2DD4BF',
    eveningGathering: false,
  },
  {
    id: 'aurelia-star-symposium',
    order: 6,
    branchVi: 'Toán Vui & Giao lưu',
    branchEn: 'Math Symposium & Stars',
    nameVi: 'Quảng trường Ánh sao — Toán Vui',
    nameEn: 'Starlight Plaza — Math Symposium',
    landmarkVi: 'Đài thiên văn đêm — Tụ họp Agent ngắm sao',
    landmarkEn: 'Night Observatory — Evening Agent Gathering',
    accentHex: '#C084FC',
    eveningGathering: true,
  },
];

export function isEveningGatheringMode(weatherMode: string): boolean {
  const normalized = weatherMode.toLowerCase();
  return (
    normalized.includes('night') ||
    normalized.includes('dusk') ||
    normalized.includes('sunset') ||
    normalized.includes('twilight') ||
    normalized.includes('star') ||
    normalized.includes('evening') ||
    normalized.includes('dem')
  );
}
