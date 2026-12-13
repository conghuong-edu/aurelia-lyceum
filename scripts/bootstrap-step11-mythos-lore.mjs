import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function writeFile(relPath, content) {
    const fullPath = path.join(ROOT, relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content.replace(/\r\n/g, '\n'), 'utf8');
    console.log('[WRITE]', relPath);
}

// ============================================================================
// 1. SRC/MODULES/REALM-ENGINE/HEROES-LORE.TS (6 HEROES x 3 CHAPTERS, 0 VND)
// ============================================================================
writeFile(
    'src/modules/realm-engine/heroes-lore.ts',
    `import type { ArchitectureZone, MapCoords2D, WorldCoords3D } from './types';

export type HeroId =
  | 'athena'
  | 'pythagoras'
  | 'euclid'
  | 'eratosthenes'
  | 'poseidon'
  | 'archimedes';

export type HeroPropType =
  | 'aegis_spear'
  | 'lyre_triangle'
  | 'compass_scroll'
  | 'armillary_sun'
  | 'trident_wave'
  | 'lever_sphere';

export type HeroChapterKind = 'myth_battle' | 'ancient_math' | 'badge_trial';

export interface HeroChapter {
  index: 1 | 2 | 3;
  kind: HeroChapterKind;
  titleVi: string;
  titleEn: string;
  bodyVi: string;
  bodyEn: string;
  formulaTex?: string;
}

export interface HeroTrialQuestion {
  promptVi: string;
  promptEn: string;
  optionsVi: string[];
  optionsEn: string[];
  correctIndex: number;
  explanationVi: string;
  explanationEn: string;
}

export interface MythosHeroProfile {
  id: HeroId;
  zone: ArchitectureZone;
  order: number;
  nameVi: string;
  nameEn: string;
  epithetVi: string;
  epithetEn: string;
  eraLabelVi: string;
  eraLabelEn: string;
  accentColor: string;
  robeColor: string;
  propType: HeroPropType;
  worldPos: WorldCoords3D;
  cameraFocusPos: WorldCoords3D;
  cameraLookAt: WorldCoords3D;
  mapPos2D: MapCoords2D;
  badgeId: string;
  badgeTitleVi: string;
  badgeTitleEn: string;
  chapters: [HeroChapter, HeroChapter, HeroChapter];
  trial: HeroTrialQuestion;
}

export interface HeroTrialEvaluation {
  heroId: HeroId;
  passed: boolean;
  badgeId: string;
  explanationVi: string;
  explanationEn: string;
}

export interface HeroBadgeSummary {
  totalHeroes: number;
  unlockedCount: number;
  unlockedHeroIds: HeroId[];
  progressPercent: number;
  allUnlocked: boolean;
}

export const MYTHOS_HEROES: MythosHeroProfile[] = [
  {
    id: 'athena',
    zone: 'lyceum',
    order: 1,
    nameVi: 'Athena',
    nameEn: 'Athena',
    epithetVi: 'Nữ thần Trí tuệ & Chiến lược',
    epithetEn: 'Goddess of Wisdom & Strategy',
    eraLabelVi: 'Thần thoại Athens · Thế kỷ V TCN',
    eraLabelEn: 'Athenian Mythos · 5th Century BCE',
    accentColor: '#E6C24A',
    robeColor: '#1E3A5F',
    propType: 'aegis_spear',
    worldPos: { x: -3.2, y: 0, z: 6.4 },
    cameraFocusPos: { x: -6.2, y: 3.1, z: 11.4 },
    cameraLookAt: { x: -3.2, y: 1.5, z: 6.4 },
    mapPos2D: { x: 19, y: 61 },
    badgeId: 'badge_athena_aegis',
    badgeTitleVi: 'Huy hiệu Khiên Aegis',
    badgeTitleEn: 'Aegis of Logic Badge',
    chapters: [
      {
        index: 1,
        kind: 'myth_battle',
        titleVi: 'Chương I · Cuộc phân tranh thành Athens',
        titleEn: 'Chapter I · Contest for Athens',
        bodyVi:
          'Trước hội đồng thần Olympus, Athena không dùng cuồng phong để khuất phục thành bang mà chạm mũi giáo xuống đá, gieo lên cây ô-liu bất tử. Bà dạy các học giả Lyceum rằng chiến thắng bền vững nhất luôn khởi đầu từ lập luận chặt chẽ và ranh giới rõ ràng.',
        bodyEn:
          'Before the Olympian council, Athena did not summon a storm to claim the city; she struck the rock with her spear and raised the immortal olive tree. She taught Lyceum scholars that lasting victory begins with rigorous reasoning and clear boundaries.',
      },
      {
        index: 2,
        kind: 'ancient_math',
        titleVi: 'Chương II · Logic mệnh đề & Tỉ lệ Vàng',
        titleEn: 'Chapter II · Propositional Logic & Golden Ratio',
        bodyVi:
          'Kiến trúc đền Parthenon thờ Athena ẩn chứa tỉ lệ vàng $\\\\varphi$ nghiệm dương của phương trình $x^2 - x - 1 = 0$, kết hợp phép chứng minh phản chứng ($P \\\\Rightarrow Q \\\\equiv \\\\neg Q \\\\Rightarrow \\\\neg P$) giúp phân tách đúng sai không một kẽ hở.',
        bodyEn:
          'The Parthenon built for Athena encodes the golden ratio $\\\\varphi$, the positive root of $x^2 - x - 1 = 0$, paired with proof by contrapositive ($P \\\\Rightarrow Q \\\\equiv \\\\neg Q \\\\Rightarrow \\\\neg P$) to separate truth from fallacy.',
        formulaTex: '$$\\\\varphi = \\\\frac{1 + \\\\sqrt{5}}{2} \\\\approx 1{,}618, \\\\quad (P \\\\Rightarrow Q) \\\\Leftrightarrow (\\\\neg Q \\\\Rightarrow \\\\neg P)$$',
      },
      {
        index: 3,
        kind: 'badge_trial',
        titleVi: 'Chương III · Thử thách Khiên Aegis',
        titleEn: 'Chapter III · Trial of the Aegis',
        bodyVi:
          'Vượt qua câu hỏi suy luận của Athena để khai mở Huy hiệu Khiên Aegis tại Thánh đường Lyceum.',
        bodyEn:
          'Pass Athena’s deductive challenge to unlock the Aegis of Logic Badge at the Lyceum.',
      },
    ],
    trial: {
      promptVi: 'Mệnh đề đảo ngược phản chứng (tương đương logic) của mệnh đề $P \\\\Rightarrow Q$ là gì?',
      promptEn: 'Which statement is logically equivalent (the contrapositive) to $P \\\\Rightarrow Q$?',
      optionsVi: [
        '$Q \\\\Rightarrow P$',
        '$\\\\neg Q \\\\Rightarrow \\\\neg P$',
        '$\\\\neg P \\\\Rightarrow \\\\neg Q$',
        '$P \\\\wedge \\\\neg Q$',
      ],
      optionsEn: [
        '$Q \\\\Rightarrow P$',
        '$\\\\neg Q \\\\Rightarrow \\\\neg P$',
        '$\\\\neg P \\\\Rightarrow \\\\neg Q$',
        '$P \\\\wedge \\\\neg Q$',
      ],
      correctIndex: 1,
      explanationVi: 'Phép chứng minh phản chứng khẳng định $(P \\\\Rightarrow Q) \\\\Leftrightarrow (\\\\neg Q \\\\Rightarrow \\\\neg P)$.',
      explanationEn: 'Proof by contrapositive states $(P \\\\Rightarrow Q) \\\\Leftrightarrow (\\\\neg Q \\\\Rightarrow \\\\neg P)$.',
    },
  },
  {
    id: 'pythagoras',
    zone: 'lyceum',
    order: 2,
    nameVi: 'Pythagoras',
    nameEn: 'Pythagoras',
    epithetVi: 'Bậc thầy Hòa âm & Con số',
    epithetEn: 'Master of Harmony & Numbers',
    eraLabelVi: 'Samos – Croton · ~570–495 TCN',
    eraLabelEn: 'Samos – Croton · c. 570–495 BCE',
    accentColor: '#F59E0B',
    robeColor: '#2B3A55',
    propType: 'lyre_triangle',
    worldPos: { x: 3.2, y: 0, z: 6.4 },
    cameraFocusPos: { x: 6.2, y: 3.1, z: 11.4 },
    cameraLookAt: { x: 3.2, y: 1.5, z: 6.4 },
    mapPos2D: { x: 29, y: 61 },
    badgeId: 'badge_pythagoras_lyre',
    badgeTitleVi: 'Huy hiệu Tam giác Hòa âm',
    badgeTitleEn: 'Harmonic Triangle Badge',
    chapters: [
      {
        index: 1,
        kind: 'myth_battle',
        titleVi: 'Chương I · Cuộc nổi dậy ở Croton & Bí mật dây đàn',
        titleEn: 'Chapter I · Siege of Croton & Secret of the Lyre',
        bodyVi:
          'Giữa vòng vây chính trị tại thành Croton, môn phái Pythagoras vẫn giữ gìn ngọn đuốc tri thức qua biểu tượng ngôi sao năm cánh. Từ tiếng búa rèn đồng vọng trong xưởng thợ, ông khám phá ra tỷ số độ dài dây đàn tạo nên quãng tám, quãng năm và trật tự vũ trụ.',
        bodyEn:
          'Amid political turmoil in Croton, the Pythagorean brotherhood guarded its mathematical creed behind the golden pentagram. Listening to harmonic intervals on the lyre, Pythagoras uncovered that whole-number ratios govern musical consonance and cosmic order.',
      },
      {
        index: 2,
        kind: 'ancient_math',
        titleVi: 'Chương II · Định lý Pythagoras & Số vô tỉ',
        titleEn: 'Chapter II · Pythagorean Theorem & Irrationals',
        bodyVi:
          'Trong mọi tam giác vuông có hai cạnh góc vuông $a, b$ và cạnh huyền $c$, diện tích hình vuông dựng trên cạnh huyền bằng tổng diện tích hai hình vuông dựng trên hai cạnh góc vuông. Chính định lý này làm lộ diện đường chéo hình vuông đơn vị $\\\\sqrt{2} \\\\notin \\\\mathbb{Q}$.',
        bodyEn:
          'In every right triangle with legs $a, b$ and hypotenuse $c$, the square on the hypotenuse equals the sum of the squares on the legs. This very identity revealed that the unit square diagonal $\\\\sqrt{2} \\\\notin \\\\mathbb{Q}$.',
        formulaTex: '$$a^2 + b^2 = c^2, \\\\qquad d = \\\\sqrt{1^2 + 1^2} = \\\\sqrt{2} \\\\notin \\\\mathbb{Q}$$',
      },
      {
        index: 3,
        kind: 'badge_trial',
        titleVi: 'Chương III · Thử thách Tam giác Hòa âm',
        titleEn: 'Chapter III · Trial of the Harmonic Triangle',
        bodyVi:
          'Giải mã bộ ba Pythagoras để nhận Huy hiệu Tam giác Hòa âm.',
        bodyEn:
          'Decode the Pythagorean triple to claim the Harmonic Triangle Badge.',
      },
    ],
    trial: {
      promptVi: 'Một tam giác vuông có hai cạnh góc vuông lần lượt bằng $5$ và $12$. Độ dài cạnh huyền $c$ bằng bao nhiêu?',
      promptEn: 'A right triangle has legs of lengths $5$ and $12$. What is the length of its hypotenuse $c$?',
      optionsVi: ['$13$', '$14$', '$15$', '$17$'],
      optionsEn: ['$13$', '$14$', '$15$', '$17$'],
      correctIndex: 0,
      explanationVi: 'Theo định lý Pythagoras: $c = \\\\sqrt{5^2 + 12^2} = \\\\sqrt{25 + 144} = \\\\sqrt{169} = 13$.',
      explanationEn: 'By the Pythagorean theorem: $c = \\\\sqrt{5^2 + 12^2} = \\\\sqrt{169} = 13$.',
    },
  },
  {
    id: 'euclid',
    zone: 'alexandria',
    order: 3,
    nameVi: 'Euclid',
    nameEn: 'Euclid',
    epithetVi: 'Cha đẻ Hình học Tiên đề',
    epithetEn: 'Father of Axiomatic Geometry',
    eraLabelVi: 'Alexandria · ~325–265 TCN',
    eraLabelEn: 'Alexandria · c. 325–265 BCE',
    accentColor: '#38BDF8',
    robeColor: '#1B365D',
    propType: 'compass_scroll',
    worldPos: { x: 12.8, y: 1, z: -7.4 },
    cameraFocusPos: { x: 9.8, y: 4.1, z: -2.4 },
    cameraLookAt: { x: 12.8, y: 2.5, z: -7.4 },
    mapPos2D: { x: 49, y: 37 },
    badgeId: 'badge_euclid_elements',
    badgeTitleVi: 'Huy hiệu Cuộn giấy Cơ sở',
    badgeTitleEn: 'Scroll of Elements Badge',
    chapters: [
      {
        index: 1,
        kind: 'myth_battle',
        titleVi: 'Chương I · Lời đáp trước vua Ptolemy I',
        titleEn: 'Chapter I · Answer to King Ptolemy I',
        bodyVi:
          'Khi vua Ptolemy I hỏi liệu có con đường tắt nào để học Hình học nhanh hơn bộ sách Cơ sở (Elements) đồ sộ hay không, Euclid điềm tĩnh đáp: “Tâu bệ hạ, trong Hình học không có con đường riêng dành cho bậc đế vương.”',
        bodyEn:
          'When King Ptolemy I asked whether there was a shorter road to geometry than mastering the thirteen books of the Elements, Euclid calmly replied: “There is no royal road to geometry.”',
      },
      {
        index: 2,
        kind: 'ancient_math',
        titleVi: 'Chương II · Vô hạn số nguyên tố & Thuật toán Euclid',
        titleEn: 'Chapter II · Infinitude of Primes & Euclidean Algorithm',
        bodyVi:
          'Trong Quyển IX của bộ *Elements*, Euclid chứng minh tập hợp số nguyên tố là vô hạn bằng cách xét $N = p_1 p_2 \\\\cdots p_n + 1$, đồng thời xây dựng thuật toán chia liên tiếp tìm ước chung lớn nhất $\\\\gcd(a, b) = \\\\gcd(b, a \\\\bmod b)$ chạy nhanh suốt hơn hai thiên niên kỷ.',
        bodyEn:
          'In Book IX of the *Elements*, Euclid proved there are infinitely many primes via $N = p_1 p_2 \\\\cdots p_n + 1$, and presented the division algorithm $\\\\gcd(a, b) = \\\\gcd(b, a \\\\bmod b)$ still used in modern cryptography.',
        formulaTex: '$$\\\\gcd(a, b) = \\\\gcd(b, r) \\\\quad (a = bq + r, \\\\; 0 \\\\le r < b)$$',
      },
      {
        index: 3,
        kind: 'badge_trial',
        titleVi: 'Chương III · Thử thách Cuộn giấy Cơ sở',
        titleEn: 'Chapter III · Trial of the Elements',
        bodyVi:
          'Vận dụng thuật toán Euclid để mở khóa Huy hiệu Cuộn giấy Cơ sở tại Thư viện Alexandria.',
        bodyEn:
          'Apply the Euclidean algorithm to unlock the Scroll of Elements Badge at Alexandria.',
      },
    ],
    trial: {
      promptVi: 'Áp dụng thuật toán Euclid, ước chung lớn nhất $\\\\gcd(84, 36)$ bằng bao nhiêu?',
      promptEn: 'Using the Euclidean algorithm, what is $\\\\gcd(84, 36)$?',
      optionsVi: ['$6$', '$12$', '$18$', '$24$'],
      optionsEn: ['$6$', '$12$', '$18$', '$24$'],
      correctIndex: 1,
      explanationVi: 'Ta có $84 = 2 \\\\cdot 36 + 12$ và $36 = 3 \\\\cdot 12 + 0$, suy ra $\\\\gcd(84, 36) = 12$.',
      explanationEn: 'Since $84 = 2 \\\\cdot 36 + 12$ and $36 = 3 \\\\cdot 12 + 0$, we obtain $\\\\gcd(84, 36) = 12$.',
    },
  },
  {
    id: 'eratosthenes',
    zone: 'alexandria',
    order: 4,
    nameVi: 'Eratosthenes',
    nameEn: 'Eratosthenes',
    epithetVi: 'Quản thủ Thư viện & Người đo Trái Đất',
    epithetEn: 'Chief Librarian & Measurer of Earth',
    eraLabelVi: 'Cyrene – Alexandria · ~276–194 TCN',
    eraLabelEn: 'Cyrene – Alexandria · c. 276–194 BCE',
    accentColor: '#34D399',
    robeColor: '#164E63',
    propType: 'armillary_sun',
    worldPos: { x: 19.2, y: 1, z: -7.4 },
    cameraFocusPos: { x: 22.2, y: 4.1, z: -2.4 },
    cameraLookAt: { x: 19.2, y: 2.5, z: -7.4 },
    mapPos2D: { x: 59, y: 37 },
    badgeId: 'badge_eratosthenes_globe',
    badgeTitleVi: 'Huy hiệu Thiên cầu Alexandria',
    badgeTitleEn: 'Alexandrian Globe Badge',
    chapters: [
      {
        index: 1,
        kind: 'myth_battle',
        titleVi: 'Chương I · Cuộc chạy đua cùng bóng nắng hạ chí',
        titleEn: 'Chapter I · Race Against the Solstice Shadow',
        bodyVi:
          'Không cần rời khỏi Ai Cập hay dong buồm vòng quanh đại dương, Eratosthenes chỉ cần một cái giếng sâu ở Syene và cột đo bóng ở Alexandria đúng trưa ngày Hạ chí. Bằng trí tuệ quan sát sắc bén, ông đã “cân đo” cả hành tinh ngay trên trang giấy papyrus.',
        bodyEn:
          'Without ever sailing around the globe, Eratosthenes used a deep well in Syene and a shadow-casting obelisk in Alexandria at summer solstice noon—measuring the entire planet purely through geometry.',
      },
      {
        index: 2,
        kind: 'ancient_math',
        titleVi: 'Chương II · Góc so le trong & Chu vi Trái Đất',
        titleEn: 'Chapter II · Alternate Angles & Earth’s Circumference',
        bodyVi:
          'Đo được góc lệch bóng nắng $\\\\alpha \\\\approx 7{,}2^\\\\circ = \\\\dfrac{1}{50}$ vòng tròn trên cung đường $d \\\\approx 5000$ stadia, ông suy ra chu vi Trái Đất $C = \\\\dfrac{360^\\\\circ}{\\\\alpha} \\\\cdot d \\\\approx 250\\,000$ stadia (~$40\\,000$ km), đồng thời sáng tạo Sàng Eratosthenes lọc số nguyên tố.',
        bodyEn:
          'Measuring a shadow angle $\\\\alpha \\\\approx 7.2^\\\\circ = \\\\dfrac{1}{50}$ of a full circle across distance $d \\\\approx 5000$ stadia, he deduced Earth’s circumference $C = \\\\dfrac{360^\\\\circ}{\\\\alpha} \\\\cdot d \\\\approx 250\\,000$ stadia (~$40\\,000$ km), and invented the Sieve of Eratosthenes.',
        formulaTex: '$$C = \\\\frac{360^\\\\circ}{7{,}2^\\\\circ} \\\\cdot d = 50d \\\\approx 40\\,000\\\\text{ km}$$',
      },
      {
        index: 3,
        kind: 'badge_trial',
        titleVi: 'Chương III · Thử thách Thiên cầu Alexandria',
        titleEn: 'Chapter III · Trial of the Alexandrian Globe',
        bodyVi:
          'Tính lại phép đo vĩ đại của Eratosthenes để nhận Huy hiệu Thiên cầu Alexandria.',
        bodyEn:
          'Reproduce Eratosthenes’ calculation to earn the Alexandrian Globe Badge.',
      },
    ],
    trial: {
      promptVi: 'Nếu khoảng cách giữa hai thành phố trên cùng kinh tuyến là $d = 800\\\\text{ km}$ và góc lệch tia nắng đo được là $\\\\alpha = 7{,}2^\\\\circ$, chu vi Trái Đất tính theo công thức Eratosthenes bằng bao nhiêu?',
      promptEn: 'If two cities on the same meridian are $d = 800\\\\text{ km}$ apart and the solstice shadow angle is $\\\\alpha = 7.2^\\\\circ$, what is Earth’s circumference?',
      optionsVi: ['$32\\,000\\\\text{ km}$', '$40\\,000\\\\text{ km}$', '$45\\,000\\\\text{ km}$', '$50\\,000\\\\text{ km}$'],
      optionsEn: ['$32\\,000\\\\text{ km}$', '$40\\,000\\\\text{ km}$', '$45\\,000\\\\text{ km}$', '$50\\,000\\\\text{ km}$'],
      correctIndex: 1,
      explanationVi: 'Vì $\\\\dfrac{360^\\\\circ}{7{,}2^\\\\circ} = 50$, nên $C = 50 \\\\times 800 = 40\\,000\\\\text{ km}$.',
      explanationEn: 'Since $\\\\dfrac{360^\\\\circ}{7.2^\\\\circ} = 50$, we get $C = 50 \\\\times 800 = 40\\,000\\\\text{ km}$.',
    },
  },
  {
    id: 'poseidon',
    zone: 'atlantis',
    order: 5,
    nameVi: 'Poseidon',
    nameEn: 'Poseidon',
    epithetVi: 'Chúa tể Đại dương & Nhịp sóng Atlantis',
    epithetEn: 'Lord of the Seas & Tides of Atlantis',
    eraLabelVi: 'Huyền thoại Atlantis · Địa Trung Hải Cổ đại',
    eraLabelEn: 'Atlantis Mythos · Ancient Mediterranean',
    accentColor: '#0EA5E9',
    robeColor: '#0C4A6E',
    propType: 'trident_wave',
    worldPos: { x: -19.2, y: 0.5, z: -8.2 },
    cameraFocusPos: { x: -22.2, y: 3.6, z: -3.2 },
    cameraLookAt: { x: -19.2, y: 2.0, z: -8.2 },
    mapPos2D: { x: 75, y: 63 },
    badgeId: 'badge_poseidon_trident',
    badgeTitleVi: 'Huy hiệu Đinh ba Sóng hài',
    badgeTitleEn: 'Harmonic Trident Badge',
    chapters: [
      {
        index: 1,
        kind: 'myth_battle',
        titleVi: 'Chương I · Ngọn sóng vòng đồng tâm của Atlantis',
        titleEn: 'Chapter I · Concentric Waves of Atlantis',
        bodyVi:
          'Từ lòng biển Aegean, Poseidon giáng đinh ba khắc nên ba vòng kênh đào đồng tâm bảo vệ thành Atlantis. Đằng sau những cơn sóng dữ là quy luật tuần hoàn chính xác đến từng chu kỳ thủy triều mà chỉ các nhà hàng hải am hiểu lượng giác mới chinh phục được.',
        bodyEn:
          'Rising from the Aegean depths, Poseidon struck his trident to carve three concentric rings of water guarding Atlantis. Beneath the tempest lies exact periodic harmony mastered only by navigators fluent in trigonometry.',
      },
      {
        index: 2,
        kind: 'ancient_math',
        titleVi: 'Chương II · Hàm số lượng giác & Chu kỳ sóng biển',
        titleEn: 'Chapter II · Trigonometric Waves & Periodicity',
        bodyVi:
          'Độ cao con sóng điều hòa $y = A \\\\sin(\\\\omega x + \\\\varphi)$ luôn bị chặn trong đoạn $[-|A|; |A|]$ và lặp lại đúng sau mỗi chu kỳ $T = \\\\dfrac{2\\\\pi}{|\\\\omega|}$, tạo nên nền móng phân tích dao động và hải đồ cổ đại.',
        bodyEn:
          'A harmonic ocean wave $y = A \\\\sin(\\\\omega x + \\\\varphi)$ remains bounded within $[-|A|, |A|]$ and repeats every period $T = \\\\dfrac{2\\\\pi}{|\\\\omega|}$, forming the foundation of oscillation analysis and ancient navigation.',
        formulaTex: '$$y = A \\\\sin(\\\\omega x + \\\\varphi), \\\\qquad T = \\\\frac{2\\\\pi}{|\\\\omega|}, \\\\qquad \\\\sin^2 x + \\\\cos^2 x = 1$$',
      },
      {
        index: 3,
        kind: 'badge_trial',
        titleVi: 'Chương III · Thử thách Đinh ba Sóng hài',
        titleEn: 'Chapter III · Trial of the Harmonic Trident',
        bodyVi:
          'Xác định chu kỳ con sóng của Poseidon để mở khóa Huy hiệu Đinh ba Sóng hài.',
        bodyEn:
          'Determine the period of Poseidon’s wave to unlock the Harmonic Trident Badge.',
      },
    ],
    trial: {
      promptVi: 'Chu kỳ tuần hoàn dương nhỏ nhất $T$ của hàm số sóng $y = 3\\\\sin(2x - \\\\frac{\\\\pi}{4})$ là bao nhiêu?',
      promptEn: 'What is the fundamental positive period $T$ of the wave function $y = 3\\\\sin(2x - \\\\frac{\\\\pi}{4})$?',
      optionsVi: ['$\\\\frac{\\\\pi}{2}$', '$\\\\pi$', '$2\\\\pi$', '$4\\\\pi$'],
      optionsEn: ['$\\\\frac{\\\\pi}{2}$', '$\\\\pi$', '$2\\\\pi$', '$4\\\\pi$'],
      correctIndex: 1,
      explanationVi: 'Với $\\\\omega = 2$, chu kỳ nhỏ nhất của hàm số là $T = \\\\dfrac{2\\\\pi}{2} = \\\\pi$.',
      explanationEn: 'With $\\\\omega = 2$, the fundamental period is $T = \\\\dfrac{2\\\\pi}{2} = \\\\pi$.',
    },
  },
  {
    id: 'archimedes',
    zone: 'atlantis',
    order: 6,
    nameVi: 'Archimedes',
    nameEn: 'Archimedes',
    epithetVi: 'Thiên tài Cơ học & Tiên phong Tích phân',
    epithetEn: 'Genius of Mechanics & Pioneer of Calculus',
    eraLabelVi: 'Syracuse · ~287–212 TCN',
    eraLabelEn: 'Syracuse · c. 287–212 BCE',
    accentColor: '#E6C24A',
    robeColor: '#3B2F2F',
    propType: 'lever_sphere',
    worldPos: { x: -12.8, y: 0.5, z: -8.2 },
    cameraFocusPos: { x: -9.8, y: 3.6, z: -3.2 },
    cameraLookAt: { x: -12.8, y: 2.0, z: -8.2 },
    mapPos2D: { x: 85, y: 63 },
    badgeId: 'badge_archimedes_sphere',
    badgeTitleVi: 'Huy hiệu Khối cầu & Đòn bẩy',
    badgeTitleEn: 'Sphere & Lever Badge',
    chapters: [
      {
        index: 1,
        kind: 'myth_battle',
        titleVi: 'Chương I · Trận bảo vệ thành Syracuse',
        titleEn: 'Chapter I · Defense of Syracuse',
        bodyVi:
          'Khi hạm đội La Mã vây hãm Syracuse năm 214 TCN, Archimedes biến đòn bẩy, ròng rọc và móc sắt “Móng vuốt Archimedes” thành lá chắn thép nhấc bổng chiến thuyền địch. Ông từng tuyên bố bất hủ: “Hãy cho tôi một điểm tựa, tôi sẽ nhấc bổng cả Trái Đất.”',
        bodyEn:
          'During the Roman siege of Syracuse in 214 BCE, Archimedes turned levers, compound pulleys, and the iron “Claw of Archimedes” into formidable defenses. His immortal boast echoed across millennia: “Give me a place to stand, and I shall move the Earth.”',
      },
      {
        index: 2,
        kind: 'ancient_math',
        titleVi: 'Chương II · Phương pháp vét cạn & Khối cầu nội tiếp hình trụ',
        titleEn: 'Chapter II · Method of Exhaustion & Sphere-in-Cylinder',
        bodyVi:
          'Đi trước Giải tích hiện đại hai nghìn năm, Archimedes kẹp số $\\\\pi$ giữa đa giác đều 96 cạnh ($\\\\dfrac{223}{71} < \\\\pi < \\\\dfrac{22}{7}$) và chứng minh thể tích khối cầu bán kính $R$ bằng đúng $\\\\dfrac{2}{3}$ thể tích hình trụ ngoại tiếp nó — hình vẽ ông xin khắc lên bia mộ mình.',
        bodyEn:
          'Two millennia before modern calculus, Archimedes bounded $\\\\pi$ with 96-gons ($\\\\dfrac{223}{71} < \\\\pi < \\\\dfrac{22}{7}$) and proved that a sphere’s volume is exactly $\\\\dfrac{2}{3}$ of its circumscribing cylinder—the diagram engraved on his tombstone.',
        formulaTex: '$$\\\\frac{223}{71} < \\\\pi < \\\\frac{22}{7}, \\\\qquad V_{\\\\text{cầu}} = \\\\frac{4}{3}\\\\pi R^3 = \\\\frac{2}{3} V_{\\\\text{trụ}}$$',
      },
      {
        index: 3,
        kind: 'badge_trial',
        titleVi: 'Chương III · Thử thách Khối cầu & Đòn bẩy',
        titleEn: 'Chapter III · Trial of the Sphere & Lever',
        bodyVi:
          'Giải bài toán tỷ số thể tích của Archimedes để mở Huy hiệu Khối cầu & Đòn bẩy.',
        bodyEn:
          'Solve Archimedes’ volume ratio challenge to unlock the Sphere & Lever Badge.',
      },
    ],
    trial: {
      promptVi: 'Một hình trụ có bán kính đáy $R$ và chiều cao $h = 2R$ ngoại tiếp một khối cầu bán kính $R$. Tỉ số thể tích $\\\\dfrac{V_{\\\\text{cầu}}}{V_{\\\\text{trụ}}}$ bằng bao nhiêu?',
      promptEn: 'A cylinder of radius $R$ and height $h = 2R$ circumscribes a sphere of radius $R$. What is the volume ratio $\\\\dfrac{V_{\\\\text{sphere}}}{V_{\\\\text{cylinder}}}$?',
      optionsVi: ['$\\\\dfrac{1}{2}$', '$\\\\dfrac{2}{3}$', '$\\\\dfrac{3}{4}$', '$\\\\dfrac{1}{3}$'],
      optionsEn: ['$\\\\dfrac{1}{2}$', '$\\\\dfrac{2}{3}$', '$\\\\dfrac{3}{4}$', '$\\\\dfrac{1}{3}$'],
      correctIndex: 1,
      explanationVi: 'Ta có $V_{\\\\text{cầu}} = \\\\dfrac{4}{3}\\\\pi R^3$ và $V_{\\\\text{trụ}} = \\\\pi R^2 (2R) = 2\\\\pi R^3$, nên tỉ số bằng $\\\\dfrac{2}{3}$.',
      explanationEn: 'Since $V_{\\\\text{sphere}} = \\\\dfrac{4}{3}\\\\pi R^3$ and $V_{\\\\text{cylinder}} = 2\\\\pi R^3$, their exact ratio is $\\\\dfrac{2}{3}$.',
    },
  },
];

export function getHeroById(id: HeroId): MythosHeroProfile {
  return MYTHOS_HEROES.find((h) => h.id === id) ?? MYTHOS_HEROES[0];
}

export function getHeroesByZone(zone: ArchitectureZone): MythosHeroProfile[] {
  return MYTHOS_HEROES.filter((h) => h.zone === zone).sort((a, b) => a.order - b.order);
}

export function evaluateHeroTrial(heroId: HeroId, selectedIndex: number): HeroTrialEvaluation {
  const hero = getHeroById(heroId);
  const passed = selectedIndex === hero.trial.correctIndex;
  return {
    heroId: hero.id,
    passed,
    badgeId: hero.badgeId,
    explanationVi: hero.trial.explanationVi,
    explanationEn: hero.trial.explanationEn,
  };
}

export function computeHeroBadgeSummary(unlockedBadgeIds: string[]): HeroBadgeSummary {
  const badgeSet = new Set(unlockedBadgeIds);
  const unlockedHeroIds = MYTHOS_HEROES.filter((h) => badgeSet.has(h.badgeId)).map((h) => h.id);
  const totalHeroes = MYTHOS_HEROES.length;
  const unlockedCount = unlockedHeroIds.length;
  return {
    totalHeroes,
    unlockedCount,
    unlockedHeroIds,
    progressPercent: totalHeroes === 0 ? 0 : Math.round((unlockedCount / totalHeroes) * 100),
    allUnlocked: unlockedCount === totalHeroes,
  };
}

export function stripLatexForSpeech(raw: string, locale: 'vi' | 'en'): string {
  const approxWord = locale === 'vi' ? 'xấp xỉ' : 'approximately';
  const piWord = locale === 'vi' ? 'pi' : 'pi';
  const sqrtWord = locale === 'vi' ? 'căn bậc hai của ' : 'square root of ';
  const fracWord = locale === 'vi' ? ' phần ' : ' over ';

  return raw
    .replace(/\\$\\$/g, ' ')
    .replace(/\\$/g, ' ')
    .replace(/\\\\d?frac\\{([^}]+)\\}\\{([^}]+)\\}/g, '$1' + fracWord + '$2')
    .replace(/\\\\sqrt\\{([^}]+)\\}/g, sqrtWord + '$1')
    .replace(/\\\\pi(?![a-zA-Z])/g, ' ' + piWord + ' ')
    .replace(/\\\\approx(?![a-zA-Z])/g, ' ' + approxWord + ' ')
    .replace(/\\\\varphi(?![a-zA-Z])/g, 'phi')
    .replace(/\\\\alpha(?![a-zA-Z])/g, 'alpha')
    .replace(/\\\\omega(?![a-zA-Z])/g, 'omega')
    .replace(/\\\\Leftrightarrow|\\\\Rightarrow/g, locale === 'vi' ? ' suy ra ' : ' implies ')
    .replace(/\\\\text\\{([^}]+)\\}/g, '$1')
    .replace(/\\\\[a-zA-Z]+/g, ' ')
    .replace(/[{}^_\\\\]/g, ' ')
    .replace(/\\s+/g, ' ')
    .trim();
}

export function buildHeroNarrationScript(
  hero: MythosHeroProfile,
  chapterIndex: 1 | 2 | 3,
  locale: 'vi' | 'en'
): string {
  const ch = hero.chapters.find((c) => c.index === chapterIndex) ?? hero.chapters[0];
  const heroTitle = locale === 'vi' ? hero.nameVi + ' — ' + hero.epithetVi : hero.nameEn + ' — ' + hero.epithetEn;
  const chapterTitle = locale === 'vi' ? ch.titleVi : ch.titleEn;
  const chapterBody = locale === 'vi' ? ch.bodyVi : ch.bodyEn;
  return stripLatexForSpeech(heroTitle + '. ' + chapterTitle + '. ' + chapterBody, locale);
}
`
);

// ============================================================================
// 2. EXPORT HEROES-LORE FROM SRC/MODULES/REALM-ENGINE/INDEX.TS (IDEMPOTENT)
// ============================================================================
const realmIndexPath = path.join(ROOT, 'src/modules/realm-engine/index.ts');
if (fs.existsSync(realmIndexPath)) {
    let idxSrc = fs.readFileSync(realmIndexPath, 'utf8');
    if (!idxSrc.includes('./heroes-lore')) {
        idxSrc = idxSrc.trimEnd() + "\nexport * from './heroes-lore';\n";
        fs.writeFileSync(realmIndexPath, idxSrc, 'utf8');
        console.log('[PATCH] src/modules/realm-engine/index.ts');
    } else {
        console.log('[OK] src/modules/realm-engine/index.ts already exports heroes-lore');
    }
}

// ============================================================================
// 3. MERGE I18N KEYS (1:1 PARITY FOR check:i18n)
// ============================================================================
function mergeI18n(relPath, payload) {
    const full = path.join(ROOT, relPath);
    if (!fs.existsSync(full)) return;
    const json = JSON.parse(fs.readFileSync(full, 'utf8'));
    json.mythosHeroes = payload;
    fs.writeFileSync(full, JSON.stringify(json, null, 2) + '\n', 'utf8');
    console.log('[PATCH]', relPath);
}

mergeI18n('src/i18n/dictionaries/vi.json', {
    rosterTitle: '6 Huyền thoại Toán học & Thần thoại',
    rosterSubtitle: 'Chọn nhân vật để camera bay tới Đền đài và mở thanh kể chuyện 3 chương',
    chapter1Tab: 'I. Chiến trận',
    chapter2Tab: 'II. Tri thức TCN',
    chapter3Tab: 'III. Thử thách',
    listenBtn: 'Nghe kể chuyện (0đ)',
    pauseBtn: 'Tạm dừng',
    resumeBtn: 'Tiếp tục',
    stopBtn: 'Dừng đọc',
    speechUnsupported: 'Trình duyệt hiện tại chưa hỗ trợ giọng đọc Web Speech API.',
    speedLabel: 'Tốc độ',
    submitTrialBtn: 'Xác nhận mở Huy hiệu',
    badgeUnlocked: 'Đã mở khóa Huy hiệu',
    badgeLocked: 'Chưa mở Huy hiệu',
    trialWrong: 'Chưa chính xác — hãy đọc lại Chương II và thử lại nhé!',
    trialPassed: 'Xuất sắc! Bạn đã chinh phục thử thách và mở khóa Huy hiệu.',
    badgesProgress: 'Huy hiệu đã thu thập',
    resetCameraBtn: 'Toàn cảnh 3 Đền đài',
    closeStoryBtn: 'Đóng truyện',
});

mergeI18n('src/i18n/dictionaries/en.json', {
    rosterTitle: '6 Mythic & Mathematical Legends',
    rosterSubtitle: 'Select a hero to glide the 3D camera and open their 3-chapter chronicle',
    chapter1Tab: 'I. Mythic Battle',
    chapter2Tab: 'II. Ancient Math',
    chapter3Tab: 'III. Badge Trial',
    listenBtn: 'Listen (Free TTS)',
    pauseBtn: 'Pause',
    resumeBtn: 'Resume',
    stopBtn: 'Stop',
    speechUnsupported: 'Web Speech API narration is not supported in this browser.',
    speedLabel: 'Speed',
    submitTrialBtn: 'Unlock Badge',
    badgeUnlocked: 'Badge Unlocked',
    badgeLocked: 'Locked Badge',
    trialWrong: 'Not quite — review Chapter II and try again!',
    trialPassed: 'Brilliant! You passed the trial and unlocked this Badge.',
    badgesProgress: 'Badges Collected',
    resetCameraBtn: '3-Sanctuary Overview',
    closeStoryBtn: 'Close Story',
});

// ============================================================================
// 4. VITEST SUITE FOR STEP 11 (HEROES LORE, TRIALS, SPEECH SANITIZER)
// ============================================================================
writeFile(
    'tests/realm-engine/heroes-lore.test.ts',
    `import { describe, expect, it } from 'vitest';
import {
  MYTHOS_HEROES,
  buildHeroNarrationScript,
  computeHeroBadgeSummary,
  evaluateHeroTrial,
  getHeroById,
  getHeroesByZone,
  stripLatexForSpeech,
} from '@/modules/realm-engine';

describe('Step 11 — Phase 2 Mythos Heroes Lore & Badge Engine', () => {
  it('defines exactly 6 heroes distributed evenly (2 per sanctuary)', () => {
    expect(MYTHOS_HEROES).toHaveLength(6);
    expect(getHeroesByZone('lyceum')).toHaveLength(2);
    expect(getHeroesByZone('alexandria')).toHaveLength(2);
    expect(getHeroesByZone('atlantis')).toHaveLength(2);

    const ids = new Set(MYTHOS_HEROES.map((h) => h.id));
    expect(ids).toEqual(
      new Set(['athena', 'pythagoras', 'euclid', 'eratosthenes', 'poseidon', 'archimedes'])
    );
  });

  it('provides 3 bilingual chapters and valid escaped KaTeX without broken backslashes', () => {
    for (const hero of MYTHOS_HEROES) {
      expect(hero.chapters).toHaveLength(3);
      expect(hero.chapters[0].kind).toBe('myth_battle');
      expect(hero.chapters[1].kind).toBe('ancient_math');
      expect(hero.chapters[1].formulaTex).toBeTruthy();
      expect(hero.chapters[2].kind).toBe('badge_trial');
      expect(hero.trial.optionsVi).toHaveLength(4);
      expect(hero.trial.optionsEn).toHaveLength(4);

      const combined = JSON.stringify(hero);
      expect(combined).not.toMatch(/(?<![\\\\a-zA-Z])(?:d?frac|sqrt)\\{/);
    }
  });

  it('evaluates hero badge trials accurately', () => {
    const arch = getHeroById('archimedes');
    const ok = evaluateHeroTrial('archimedes', arch.trial.correctIndex);
    expect(ok.passed).toBe(true);
    expect(ok.badgeId).toBe('badge_archimedes_sphere');

    const wrong = evaluateHeroTrial('archimedes', (arch.trial.correctIndex + 1) % 4);
    expect(wrong.passed).toBe(false);
  });

  it('computes badge collection progress across all 6 heroes', () => {
    const empty = computeHeroBadgeSummary([]);
    expect(empty.unlockedCount).toBe(0);
    expect(empty.progressPercent).toBe(0);
    expect(empty.allUnlocked).toBe(false);

    const half = computeHeroBadgeSummary([
      'badge_athena_aegis',
      'badge_euclid_elements',
      'badge_archimedes_sphere',
    ]);
    expect(half.unlockedCount).toBe(3);
    expect(half.progressPercent).toBe(50);

    const all = computeHeroBadgeSummary(MYTHOS_HEROES.map((h) => h.badgeId));
    expect(all.allUnlocked).toBe(true);
    expect(all.progressPercent).toBe(100);
  });

  it('strips KaTeX markup into natural spoken text for Web Speech API (0 VND)', () => {
    const spokenVi = stripLatexForSpeech('Chu vi $C = \\\\frac{360}{7} \\\\approx 51$ và $\\\\sqrt{2}$.', 'vi');
    expect(spokenVi).toContain('phần');
    expect(spokenVi).toContain('xấp xỉ');
    expect(spokenVi).toContain('căn bậc hai của 2');
    expect(spokenVi).not.toContain('$');

    const scriptEn = buildHeroNarrationScript(getHeroById('pythagoras'), 2, 'en');
    expect(scriptEn).toContain('Pythagoras');
    expect(scriptEn).not.toContain('\\\\');
  });
});
`
);

console.log('\n=== HOAN TAT BOOTSTRAP STEP 11 (MYTHOS HEROES LORE & BADGES) ===');