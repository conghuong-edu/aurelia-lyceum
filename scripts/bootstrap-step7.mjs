import fs from 'node:fs';
import path from 'node:path';

function writeUtf8(relPath, content) {
    const abs = path.resolve(relPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
    console.log('[WRITE] ' + relPath);
}

// ============================================================================
// 1. MIGRATION RLS TIEN DO DEN DAI (STUDENT_REALM_PROGRESS)
// ============================================================================
writeUtf8(
    'supabase/migrations/20261213_004_realm_progress_rls.sql',
    `-- ============================================================================
-- AURELIA LYCEUM — STEP 7: BANG & RLS TIEN DO VONG LAP 4 BUOC (REALM PROGRESS)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.student_realm_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  realm_id uuid NOT NULL REFERENCES public.learning_realms(id) ON DELETE CASCADE,
  mastery_score numeric(5,2) NOT NULL DEFAULT 0,
  completed_steps integer[] NOT NULL DEFAULT '{}',
  is_unlocked boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_id, realm_id)
);

ALTER TABLE public.student_realm_progress
  ADD COLUMN IF NOT EXISTS completed_steps integer[] NOT NULL DEFAULT '{}';
ALTER TABLE public.student_realm_progress
  ADD COLUMN IF NOT EXISTS mastery_score numeric(5,2) NOT NULL DEFAULT 0;
ALTER TABLE public.student_realm_progress
  ADD COLUMN IF NOT EXISTS is_unlocked boolean NOT NULL DEFAULT false;
ALTER TABLE public.student_realm_progress
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.student_realm_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "realm_progress_own_all" ON public.student_realm_progress;
CREATE POLICY "realm_progress_own_all" ON public.student_realm_progress
  FOR ALL USING (
    student_id = auth.uid() OR public.current_user_role() = 'admin'
  )
  WITH CHECK (
    student_id = auth.uid() OR public.current_user_role() = 'admin'
  );
`
);

// ============================================================================
// 2. CAP NHAT TU DIEN SONG NGU VN/EN DONG BO 1:1 (MIEN REALM3D)
// ============================================================================
function mergeDictionary(relPath, extra) {
    const abs = path.resolve(relPath);
    const current = JSON.parse(fs.readFileSync(abs, 'utf8'));
    const merged = { ...current, ...extra };
    fs.writeFileSync(abs, JSON.stringify(merged, null, 2) + '\n', 'utf8');
    console.log('[MERGE] ' + relPath);
}

mergeDictionary('src/i18n/dictionaries/vi.json', {
    realm3d: {
        canvasHint: 'Kéo chuột để xoay 360°, lăn chuột thu phóng, bấm trực tiếp vào Đền đài để khám phá.',
        webglFallback: 'Trình duyệt không hỗ trợ WebGL 3D — hãy chuyển sang Bản đồ 2D mượt mà ở góc trên.',
        switch3d: 'Thế giới 3D',
        switch2d: 'Bản đồ 2D',
        statusUnlocked: 'Đã mở khóa',
        statusMastered: 'Đã chinh phục',
        statusLocked: 'Chưa mở khóa',
        unlockHint: 'Hoàn thành Đền đài trước đạt tối thiểu 70% ở Bước 4 để mở khóa.',
        enterSanctuary: 'Vào Đền đài',
        selectedBadge: 'Đang chọn',
        masteryLabel: 'Độ thành thạo',
        loopTitle: 'Vòng lặp Chinh phục 4 Bước',
        step1: '1. Chẩn đoán',
        step2: '2. Bài giảng & Đồ thị',
        step3: '3. Đấu trí Mini-game',
        step4: '4. Test Mở khóa',
        diagIntro: 'Hoàn thành nhanh 2 câu chẩn đoán để đánh giá nền tảng trước khi vào bài giảng.',
        diagCheckBtn: 'Chấm chẩn đoán & Sang Bước 2',
        diagResultPrefix: 'Kết quả chẩn đoán:',
        lectureIntro: 'Tương tác trực tiếp với tham số đồ thị bên dưới để cảm nhận bản chất hình học — giải tích.',
        lectureCompleteBtn: 'Đã nắm vững bài giảng — Sang Đấu trí',
        duelIntro: 'Trả lời nhanh 3 câu đấu trí liên hoàn trước khi hết thời gian để tích lũy chuỗi combo.',
        duelStartBtn: 'Bắt đầu Đấu trí (45 giây)',
        duelRetryBtn: 'Đấu lại',
        duelTimer: 'Thời gian',
        duelCombo: 'Chuỗi đúng',
        duelDone: 'Hoàn thành Đấu trí! Bạn đã sẵn sàng cho chốt Test Mở khóa.',
        duelNextBtn: 'Sang Bước 4: Test Mở khóa',
        testIntro: 'Đạt tối thiểu 70% (từ 2/3 câu đúng trở lên) để chinh phục Đền đài này và mở khóa Đền đài kế tiếp.',
        testSubmitBtn: 'Nộp bài Test Mở khóa',
        testPassed: 'Chúc mừng! Bạn đã chinh phục Đền đài và mở khóa chặng tiếp theo.',
        testFailed: 'Chưa đạt ngưỡng 70%. Hãy xem lại đồ thị ở Bước 2 rồi thử lại nhé.',
        savingProgress: 'Đang đồng bộ tiến độ thật lên Supabase...',
        savedReal: 'Đã lưu tiến độ thật vào tài khoản.',
        savedGuest: 'Chế độ Khách (Demo): tiến độ chỉ giữ tạm trong phiên trình duyệt, không ghi CSDL.',
        mapLegendTitle: 'Hải đồ 2D Địa Trung Hải Cổ đại',
        mapLegendHint: 'Bấm trực tiếp vào biểu tượng Đền đài trên hải đồ để mở Vòng lặp 4 bước.',
        labResetBtn: 'Đặt lại tham số',
    },
});

mergeDictionary('src/i18n/dictionaries/en.json', {
    realm3d: {
        canvasHint: 'Drag to orbit 360°, scroll to zoom, and click any Sanctuary directly to explore.',
        webglFallback: 'WebGL 3D is unavailable — switch to the lightweight 2D Map above.',
        switch3d: '3D World',
        switch2d: '2D Map',
        statusUnlocked: 'Unlocked',
        statusMastered: 'Mastered',
        statusLocked: 'Locked',
        unlockHint: 'Reach at least 70% in Step 4 of the previous sanctuary to unlock.',
        enterSanctuary: 'Enter Sanctuary',
        selectedBadge: 'Selected',
        masteryLabel: 'Mastery',
        loopTitle: '4-Step Mastery Learning Loop',
        step1: '1. Diagnostic',
        step2: '2. Interactive Lab',
        step3: '3. Arena Mini-Game',
        step4: '4. Unlock Test',
        diagIntro: 'Answer 2 quick diagnostic prompts to gauge your baseline before entering the lecture.',
        diagCheckBtn: 'Check Diagnostic & Go to Step 2',
        diagResultPrefix: 'Diagnostic result:',
        lectureIntro: 'Adjust the interactive sliders below to explore the geometric and analytical behavior.',
        lectureCompleteBtn: 'Concept Mastered — Enter Arena Duel',
        duelIntro: 'Clear 3 rapid-fire math prompts before the clock runs out to build your combo streak.',
        duelStartBtn: 'Start Arena Duel (45s)',
        duelRetryBtn: 'Retry Duel',
        duelTimer: 'Time',
        duelCombo: 'Combo',
        duelDone: 'Arena Duel complete! You are ready for the Unlock Mastery Test.',
        duelNextBtn: 'Proceed to Step 4: Unlock Test',
        testIntro: 'Score at least 70% (2/3 or higher) to master this sanctuary and unlock the next one.',
        testSubmitBtn: 'Submit Unlock Test',
        testPassed: 'Sanctuary mastered! The next ancient sanctuary is now unlocked.',
        testFailed: 'Below the 70% threshold. Revisit the Interactive Lab and try again.',
        savingProgress: 'Syncing live progress to Supabase...',
        savedReal: 'Live mastery progress saved to your account.',
        savedGuest: 'Guest Demo Mode: progress stays in this browser session only (no DB writes).',
        mapLegendTitle: 'Ancient Mediterranean 2D Nautical Chart',
        mapLegendHint: 'Click any Sanctuary marker on the chart to launch the 4-step mastery loop.',
        labResetBtn: 'Reset Parameters',
    },
});

// ============================================================================
// 3. MO-DUN SRC/MODULES/REALM-ENGINE (THUAN TYPESCRIPT 0D)
// ============================================================================
writeUtf8(
    'src/modules/realm-engine/types.ts',
    `import type { WeatherMode } from '@/i18n/AppProviders';

export type ArchitectureZone = 'lyceum' | 'alexandria' | 'atlantis';

export interface WorldCoords3D {
  x: number;
  y: number;
  z: number;
}

export interface MapCoords2D {
  x: number;
  y: number;
}

export interface RealmRecord {
  id: string;
  slug: string;
  mythos_title_vi: string;
  mythos_title_en: string;
  architecture_zone: string;
  world_coords_3d?: WorldCoords3D | null;
  map_coords_2d?: MapCoords2D | null;
  unlock_rule?: { min_mastery_score?: number } | null;
  sort_order?: number | null;
  is_demo_public: boolean;
}

export interface RealmProgressRecord {
  realmId: string;
  masteryScore: number;
  completedSteps: number[];
  isUnlocked: boolean;
}

export interface ComputedRealmState {
  realm: RealmRecord;
  zone: ArchitectureZone;
  coords3d: WorldCoords3D;
  coords2d: MapCoords2D;
  minMasteryScore: number;
  masteryScore: number;
  completedSteps: number[];
  isUnlocked: boolean;
  isMastered: boolean;
}

export interface WeatherPreset {
  mode: WeatherMode;
  skyHex: string;
  horizonHex: string;
  fogHex: string;
  fogDensity: number;
  sunHex: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  ambientHex: string;
  ambientIntensity: number;
  waterHex: string;
  particleHex: string;
  particleCount: number;
  particleDriftY: number;
}

export interface LoopQuestion {
  id: string;
  promptVi: string;
  promptEn: string;
  options: string[];
  correctIndex: number;
  hintVi: string;
  hintEn: string;
}

export interface SanctuaryCurriculumPack {
  zone: ArchitectureZone;
  lectureTitleVi: string;
  lectureTitleEn: string;
  lectureBulletsVi: string[];
  lectureBulletsEn: string[];
  diagnostic: LoopQuestion[];
  duel: LoopQuestion[];
  masteryTest: LoopQuestion[];
}
`
);

writeUtf8(
    'src/modules/realm-engine/weather-presets.ts',
    `import type { WeatherMode } from '@/i18n/AppProviders';
import type { WeatherPreset } from './types';

export const WEATHER_PRESETS: Record<WeatherMode, WeatherPreset> = {
  mediterranean_dawn: {
    mode: 'mediterranean_dawn',
    skyHex: '#1A2742',
    horizonHex: '#5B4A68',
    fogHex: '#25324F',
    fogDensity: 0.011,
    sunHex: '#FFBE86',
    sunIntensity: 1.55,
    sunPosition: [26, 16, 18],
    ambientHex: '#8AA4D6',
    ambientIntensity: 0.72,
    waterHex: '#154663',
    particleHex: '#FFE2B3',
    particleCount: 160,
    particleDriftY: 0.008,
  },
  golden_antiquity: {
    mode: 'golden_antiquity',
    skyHex: '#163554',
    horizonHex: '#356E8C',
    fogHex: '#1E4666',
    fogDensity: 0.008,
    sunHex: '#FFE39E',
    sunIntensity: 1.9,
    sunPosition: [18, 32, 22],
    ambientHex: '#B7D4EB',
    ambientIntensity: 0.82,
    waterHex: '#196682',
    particleHex: '#F3D35E',
    particleCount: 130,
    particleDriftY: 0.004,
  },
  aegean_dusk: {
    mode: 'aegean_dusk',
    skyHex: '#0F1B33',
    horizonHex: '#3B2C4A',
    fogHex: '#17233B',
    fogDensity: 0.012,
    sunHex: '#E6A85C',
    sunIntensity: 1.4,
    sunPosition: [-26, 14, -12],
    ambientHex: '#6F86B0',
    ambientIntensity: 0.65,
    waterHex: '#123D57',
    particleHex: '#E6C24A',
    particleCount: 190,
    particleDriftY: 0.005,
  },
  philosopher_night: {
    mode: 'philosopher_night',
    skyHex: '#070D1A',
    horizonHex: '#101C33',
    fogHex: '#0B1324',
    fogDensity: 0.013,
    sunHex: '#9EC5FF',
    sunIntensity: 0.95,
    sunPosition: [-12, 28, -20],
    ambientHex: '#48608A',
    ambientIntensity: 0.55,
    waterHex: '#0B2438',
    particleHex: '#F1ECE1',
    particleCount: 280,
    particleDriftY: 0.002,
  },
  temple_mist: {
    mode: 'temple_mist',
    skyHex: '#152434',
    horizonHex: '#283F52',
    fogHex: '#1D3347',
    fogDensity: 0.022,
    sunHex: '#CBE4F5',
    sunIntensity: 1.1,
    sunPosition: [10, 22, 16],
    ambientHex: '#8FB1C9',
    ambientIntensity: 0.78,
    waterHex: '#163B4D',
    particleHex: '#D4E9F7',
    particleCount: 220,
    particleDriftY: -0.006,
  },
};

export function getWeatherPreset(mode: WeatherMode): WeatherPreset {
  return WEATHER_PRESETS[mode] ?? WEATHER_PRESETS.aegean_dusk;
}
`
);

writeUtf8(
    'src/modules/realm-engine/mastery-engine.ts',
    `import type {
  ArchitectureZone,
  ComputedRealmState,
  LoopQuestion,
  MapCoords2D,
  RealmProgressRecord,
  RealmRecord,
  SanctuaryCurriculumPack,
  WorldCoords3D,
} from './types';

const DEFAULT_3D: Record<ArchitectureZone, WorldCoords3D> = {
  lyceum: { x: 0, y: 0, z: 4 },
  alexandria: { x: 16, y: 1, z: -10 },
  atlantis: { x: -16, y: 0.5, z: -11 },
};

const DEFAULT_2D: Record<ArchitectureZone, MapCoords2D> = {
  lyceum: { x: 24, y: 58 },
  alexandria: { x: 54, y: 34 },
  atlantis: { x: 80, y: 60 },
};

export function normalizeZone(raw: string): ArchitectureZone {
  if (raw === 'alexandria' || raw === 'atlantis') return raw;
  return 'lyceum';
}

export function computeRealmUnlockChain(
  realms: RealmRecord[],
  progressByRealmId: Record<string, RealmProgressRecord>
): ComputedRealmState[] {
  const sorted = [...realms].sort((a, b) => (a.sort_order ?? 99) - (b.sort_order ?? 99));
  const result: ComputedRealmState[] = [];

  for (let i = 0; i < sorted.length; i += 1) {
    const realm = sorted[i];
    const zone = normalizeZone(realm.architecture_zone);
    const minMasteryScore = realm.unlock_rule?.min_mastery_score ?? 70;
    const saved = progressByRealmId[realm.id];
    const masteryScore = saved ? Math.max(0, Math.min(100, saved.masteryScore)) : 0;
    const completedSteps = saved ? Array.from(new Set(saved.completedSteps)).sort((a, b) => a - b) : [];

    const prevState = i > 0 ? result[i - 1] : null;
    const unlockedByChain = i === 0 || Boolean(prevState?.isMastered);
    const isUnlocked = unlockedByChain || Boolean(saved?.isUnlocked);
    const isMastered = masteryScore >= minMasteryScore && completedSteps.includes(4);

    result.push({
      realm,
      zone,
      coords3d: realm.world_coords_3d ?? DEFAULT_3D[zone],
      coords2d: realm.map_coords_2d ?? DEFAULT_2D[zone],
      minMasteryScore,
      masteryScore,
      completedSteps,
      isUnlocked,
      isMastered,
    });
  }

  return result;
}

export function evaluateQuestionSet(
  questions: LoopQuestion[],
  selectedIndices: Record<string, number>
): { correctCount: number; total: number; scorePercent: number } {
  if (questions.length === 0) {
    return { correctCount: 0, total: 0, scorePercent: 0 };
  }
  let correctCount = 0;
  for (const q of questions) {
    if (selectedIndices[q.id] === q.correctIndex) {
      correctCount += 1;
    }
  }
  const scorePercent = Math.round((correctCount / questions.length) * 100);
  return { correctCount, total: questions.length, scorePercent };
}

export function mergeStepCompletion(
  existingSteps: number[],
  completedStep: number
): number[] {
  const set = new Set(existingSteps);
  if (completedStep >= 1 && completedStep <= 4) {
    set.add(completedStep);
  }
  return Array.from(set).sort((a, b) => a - b);
}

export const SANCTUARY_PACKS: Record<ArchitectureZone, SanctuaryCurriculumPack> = {
  lyceum: {
    zone: 'lyceum',
    lectureTitleVi: 'Cực trị & Bảng biến thiên hàm đa thức bậc ba',
    lectureTitleEn: 'Extrema & Monotonicity of Cubic Polynomials',
    lectureBulletsVi: [
      'Với hàm bậc ba $y = ax^3 + bx + c$ ($a \\neq 0$), đạo hàm là $y\\x27 = 3ax^2 + b$.',
      'Hàm số có hai điểm cực trị khi và chỉ khi phương trình $y\\x27 = 0$ có hai nghiệm phân biệt ($ab < 0$).',
      'Khi $a > 0$, điểm cực đại luôn nằm bên trái điểm cực tiểu; khi $a < 0$, chiều biến thiên đảo ngược.',
    ],
    lectureBulletsEn: [
      'For a depressed cubic $y = ax^3 + bx + c$ ($a \\neq 0$), the derivative is $y\\x27 = 3ax^2 + b$.',
      'Two distinct extrema exist if and only if $y\\x27 = 0$ has two distinct real roots ($ab < 0$).',
      'When $a > 0$, the local maximum lies to the left of the local minimum.',
    ],
    diagnostic: [
      {
        id: 'lyc-d1',
        promptVi: 'Đạo hàm của hàm số $y = x^3 - 3x + 2$ là:',
        promptEn: 'The derivative of $y = x^3 - 3x + 2$ is:',
        options: ['$y\\x27 = 3x^2 - 3$', '$y\\x27 = x^2 - 3$', '$y\\x27 = 3x^2 + 3$', '$y\\x27 = 3x - 3$'],
        correctIndex: 0,
        hintVi: 'Áp dụng $(x^n)\\x27 = n x^{n-1}$.',
        hintEn: 'Apply the power rule $(x^n)\\x27 = n x^{n-1}$.',
      },
      {
        id: 'lyc-d2',
        promptVi: 'Hàm số $y = x^3 - 3x + 1$ nghịch biến trên khoảng nào?',
        promptEn: 'On which interval is $y = x^3 - 3x + 1$ strictly decreasing?',
        options: ['$(-\\infty; -1)$', '$(-1; 1)$', '$(1; +\\infty)$', '$(0; +\\infty)$'],
        correctIndex: 1,
        hintVi: 'Giải bất phương trình $3x^2 - 3 < 0$.',
        hintEn: 'Solve $3x^2 - 3 < 0$.',
      },
    ],
    duel: [
      {
        id: 'lyc-g1',
        promptVi: 'Số điểm cực trị của $y = x^3 + 3x + 5$ là:',
        promptEn: 'How many local extrema does $y = x^3 + 3x + 5$ have?',
        options: ['$0$', '$1$', '$2$', '$3$'],
        correctIndex: 0,
        hintVi: '$y\\x27 = 3x^2 + 3 > 0$ với mọi $x \\in \\mathbb{R}$.',
        hintEn: '$y\\x27 = 3x^2 + 3 > 0$ for all real $x$.',
      },
      {
        id: 'lyc-g2',
        promptVi: 'Giá trị cực đại của $y = x^3 - 3x + 1$ bằng:',
        promptEn: 'The local maximum value of $y = x^3 - 3x + 1$ is:',
        options: ['$-1$', '$1$', '$3$', '$5$'],
        correctIndex: 2,
        hintVi: 'Thay $x = -1$ vào hàm số.',
        hintEn: 'Evaluate at $x = -1$.',
      },
      {
        id: 'lyc-g3',
        promptVi: 'Tích phân $I = \\int_0^1 3x^2\\,dx$ bằng:',
        promptEn: 'The definite integral $I = \\int_0^1 3x^2\\,dx$ equals:',
        options: ['$0$', '$1$', '$2$', '$3$'],
        correctIndex: 1,
        hintVi: 'Nguyên hàm của $3x^2$ là $x^3$.',
        hintEn: 'An antiderivative of $3x^2$ is $x^3$.',
      },
    ],
    masteryTest: [
      {
        id: 'lyc-t1',
        promptVi: 'Điểm cực tiểu của hàm số $y = x^3 - 3x^2 + 4$ là:',
        promptEn: 'The local minimum point of $y = x^3 - 3x^2 + 4$ occurs at:',
        options: ['$x = 0$', '$x = 2$', '$x = -2$', '$x = 1$'],
        correctIndex: 1,
        hintVi: '$y\\x27 = 3x(x-2)$ đổi dấu từ âm sang dương qua $x = 2$.',
        hintEn: '$y\\x27 = 3x(x-2)$ changes from negative to positive at $x = 2$.',
      },
      {
        id: 'lyc-t2',
        promptVi: 'Giá trị lớn nhất của $y = -x^2 + 4x + 5$ trên đoạn $[0; 3]$ là:',
        promptEn: 'The maximum value of $y = -x^2 + 4x + 5$ on $[0, 3]$ is:',
        options: ['$5$', '$8$', '$9$', '$10$'],
        correctIndex: 2,
        hintVi: 'Đỉnh parabol nằm tại $x = 2 \\in [0; 3]$.',
        hintEn: 'The parabola vertex lies at $x = 2 \\in [0, 3]$.',
      },
      {
        id: 'lyc-t3',
        promptVi: 'Điều kiện để hàm số $y = x^3 - 3mx + 1$ có hai điểm cực trị là:',
        promptEn: 'Condition for $y = x^3 - 3mx + 1$ to have two local extrema:',
        options: ['$m > 0$', '$m < 0$', '$m \\ge 0$', '$m \\neq 0$'],
        correctIndex: 0,
        hintVi: '$y\\x27 = 3(x^2 - m) = 0$ có 2 nghiệm phân biệt khi $m > 0$.',
        hintEn: '$y\\x27 = 3(x^2 - m) = 0$ has two distinct roots iff $m > 0$.',
      },
    ],
  },
  alexandria: {
    zone: 'alexandria',
    lectureTitleVi: 'Tổ hợp, Phân phối Nhị thức & Xác suất có điều kiện',
    lectureTitleEn: 'Combinatorics, Binomial Distribution & Conditional Probability',
    lectureBulletsVi: [
      'Với phép thử Bernoulli lặp độc lập $n$ lần, $P(X = k) = C_n^k p^k (1-p)^{n-k}$.',
      'Kỳ vọng toán học là $E(X) = np$ và phương sai là $V(X) = np(1-p)$.',
      'Xác suất có điều kiện thỏa mãn công thức $P(A|B) = \\dfrac{P(A \\cap B)}{P(B)}$ với $P(B) > 0$.',
    ],
    lectureBulletsEn: [
      'For $n$ independent Bernoulli trials, $P(X = k) = \\binom{n}{k} p^k (1-p)^{n-k}$.',
      'Expected value is $E(X) = np$ and variance is $V(X) = np(1-p)$.',
      'Conditional probability satisfies $P(A|B) = \\dfrac{P(A \\cap B)}{P(B)}$ for $P(B) > 0$.',
    ],
    diagnostic: [
      {
        id: 'alx-d1',
        promptVi: 'Giá trị của tổ hợp $C_5^2$ bằng:',
        promptEn: 'The value of $\\binom{5}{2}$ is:',
        options: ['$5$', '$10$', '$20$', '$25$'],
        correctIndex: 1,
        hintVi: '$C_5^2 = \\dfrac{5 \\cdot 4}{2} = 10$.',
        hintEn: '$\\binom{5}{2} = \\dfrac{5 \\cdot 4}{2} = 10$.',
      },
      {
        id: 'alx-d2',
        promptVi: 'Gieo một đồng xu cân đối 2 lần. Xác suất để cả 2 lần đều ra mặt sấp là:',
        promptEn: 'Flip a fair coin twice. What is the probability of two tails?',
        options: ['$0.25$', '$0.5$', '$0.75$', '$0.125$'],
        correctIndex: 0,
        hintVi: '$0.5 \\times 0.5 = 0.25$.',
        hintEn: '$0.5 \\times 0.5 = 0.25$.',
      },
    ],
    duel: [
      {
        id: 'alx-g1',
        promptVi: 'Nếu $X \\sim B(10; 0.4)$ thì kỳ vọng $E(X)$ bằng:',
        promptEn: 'If $X \\sim B(10, 0.4)$, then the expected value $E(X)$ equals:',
        options: ['$2$', '$4$', '$6$', '$0.4$'],
        correctIndex: 1,
        hintVi: '$E(X) = np = 10 \\times 0.4$.',
        hintEn: '$E(X) = np = 10 \\times 0.4$.',
      },
      {
        id: 'alx-g2',
        promptVi: 'Cho $P(A \\cap B) = 0.2$ và $P(B) = 0.5$. Khi đó $P(A|B)$ bằng:',
        promptEn: 'Given $P(A \\cap B) = 0.2$ and $P(B) = 0.5$, find $P(A|B)$:',
        options: ['$0.1$', '$0.3$', '$0.4$', '$0.7$'],
        correctIndex: 2,
        hintVi: '$P(A|B) = 0.2 / 0.5 = 0.4$.',
        hintEn: '$P(A|B) = 0.2 / 0.5 = 0.4$.',
      },
      {
        id: 'alx-g3',
        promptVi: 'Số cách xếp 4 cuốn sách khác nhau lên một kệ ngang là:',
        promptEn: 'Number of ways to arrange 4 distinct books on a shelf:',
        options: ['$12$', '$16$', '$24$', '$64$'],
        correctIndex: 2,
        hintVi: '$4! = 24$.',
        hintEn: '$4! = 24$.',
      },
    ],
    masteryTest: [
      {
        id: 'alx-t1',
        promptVi: 'Với $X \\sim B(8; 0.5)$, phương sai $V(X)$ bằng:',
        promptEn: 'For $X \\sim B(8, 0.5)$, the variance $V(X)$ equals:',
        options: ['$1$', '$2$', '$4$', '$8$'],
        correctIndex: 1,
        hintVi: '$V(X) = np(1-p) = 8 \\cdot 0.5 \\cdot 0.5 = 2$.',
        hintEn: '$V(X) = np(1-p) = 8 \\cdot 0.5 \\cdot 0.5 = 2$.',
      },
      {
        id: 'alx-t2',
        promptVi: 'Một hộp có 3 bi đỏ, 2 bi xanh. Lấy ngẫu nhiên 2 bi, xác suất lấy được 2 bi đỏ là:',
        promptEn: 'An urn has 3 red and 2 blue balls. Drawing 2 at random, probability both are red:',
        options: ['$0.2$', '$0.3$', '$0.4$', '$0.6$'],
        correctIndex: 1,
        hintVi: '$C_3^2 / C_5^2 = 3/10 = 0.3$.',
        hintEn: '$\\binom{3}{2} / \\binom{5}{2} = 3/10 = 0.3$.',
      },
      {
        id: 'alx-t3',
        promptVi: 'Hai biến cố $A, B$ độc lập có $P(A) = 0.5, P(B) = 0.4$. Tính $P(A \\cup B)$:',
        promptEn: 'Independent events $A, B$ have $P(A)=0.5, P(B)=0.4$. Find $P(A \\cup B)$:',
        options: ['$0.7$', '$0.8$', '$0.9$', '$0.2$'],
        correctIndex: 0,
        hintVi: '$P(A)+P(B)-P(A)P(B) = 0.5+0.4-0.2 = 0.7$.',
        hintEn: '$P(A)+P(B)-P(A)P(B) = 0.5+0.4-0.2 = 0.7$.',
      },
    ],
  },
  atlantis: {
    zone: 'atlantis',
    lectureTitleVi: 'Hình học Không gian Oxyz — Vector, Mặt phẳng & Mặt cầu',
    lectureTitleEn: '3D Analytic Geometry (Oxyz) — Vectors, Planes & Spheres',
    lectureBulletsVi: [
      'Độ dài vector $\\vec{u} = (x; y; z)$ là $|\\vec{u}| = \\sqrt{x^2 + y^2 + z^2}$.',
      'Hai vector $\\vec{u}, \\vec{v}$ vuông góc khi và chỉ khi tích vô hướng $\\vec{u} \\cdot \\vec{v} = 0$.',
      'Mặt cầu tâm $I(a;b;c)$ bán kính $R$ có phương trình $(x-a)^2 + (y-b)^2 + (z-c)^2 = R^2$.',
    ],
    lectureBulletsEn: [
      'The norm of $\\vec{u} = (x, y, z)$ is $|\\vec{u}| = \\sqrt{x^2 + y^2 + z^2}$.',
      'Two vectors are orthogonal if and only if their dot product is zero: $\\vec{u} \\cdot \\vec{v} = 0$.',
      'A sphere with center $I(a,b,c)$ and radius $R$ satisfies $(x-a)^2 + (y-b)^2 + (z-c)^2 = R^2$.',
    ],
    diagnostic: [
      {
        id: 'atl-d1',
        promptVi: 'Độ dài của vector $\\vec{u} = (1; 2; 2)$ trong $Oxyz$ bằng:',
        promptEn: 'The norm of $\\vec{u} = (1, 2, 2)$ in $Oxyz$ is:',
        options: ['$3$', '$5$', '$9$', '$\\sqrt{5}$'],
        correctIndex: 0,
        hintVi: '$\\sqrt{1^2 + 2^2 + 2^2} = \\sqrt{9} = 3$.',
        hintEn: '$\\sqrt{1^2 + 2^2 + 2^2} = \\sqrt{9} = 3$.',
      },
      {
        id: 'atl-d2',
        promptVi: 'Mặt phẳng $(P): 2x - y + 3z - 5 = 0$ có một vector pháp tuyến là:',
        promptEn: 'A normal vector of plane $(P): 2x - y + 3z - 5 = 0$ is:',
        options: ['$(2; 1; 3)$', '$(2; -1; 3)$', '$(2; -1; -5)$', '$(1; -1; 3)$'],
        correctIndex: 1,
        hintVi: 'Lấy hệ số trước $x, y, z$.',
        hintEn: 'Read the coefficients of $x, y, z$.',
      },
    ],
    duel: [
      {
        id: 'atl-g1',
        promptVi: 'Tích vô hướng của $\\vec{a}=(1; 2; -1)$ và $\\vec{b}=(3; -1; 1)$ là:',
        promptEn: 'Dot product of $\\vec{a}=(1, 2, -1)$ and $\\vec{b}=(3, -1, 1)$:',
        options: ['$0$', '$1$', '$2$', '$-2$'],
        correctIndex: 0,
        hintVi: '$1\\cdot 3 + 2\\cdot(-1) + (-1)\\cdot 1 = 0$.',
        hintEn: '$1\\cdot 3 + 2\\cdot(-1) + (-1)\\cdot 1 = 0$.',
      },
      {
        id: 'atl-g2',
        promptVi: 'Bán kính của mặt cầu $(x-1)^2 + (y+2)^2 + z^2 = 16$ là:',
        promptEn: 'Radius of sphere $(x-1)^2 + (y+2)^2 + z^2 = 16$:',
        options: ['$2$', '$4$', '$8$', '$16$'],
        correctIndex: 1,
        hintVi: '$R = \\sqrt{16} = 4$.',
        hintEn: '$R = \\sqrt{16} = 4$.',
      },
      {
        id: 'atl-g3',
        promptVi: 'Tọa độ trung điểm của $A(2; 0; 4)$ và $B(0; 6; 2)$ là:',
        promptEn: 'Midpoint of $A(2, 0, 4)$ and $B(0, 6, 2)$:',
        options: ['$(1; 3; 3)$', '$(2; 6; 6)$', '$(1; 3; 2)$', '$(2; 3; 3)$'],
        correctIndex: 0,
        hintVi: 'Lấy trung bình cộng từng tọa độ.',
        hintEn: 'Average each coordinate.',
      },
    ],
    masteryTest: [
      {
        id: 'atl-t1',
        promptVi: 'Khoảng cách từ gốc $O(0;0;0)$ đến mặt phẳng $x + 2y + 2z - 9 = 0$ bằng:',
        promptEn: 'Distance from origin $O(0,0,0)$ to plane $x + 2y + 2z - 9 = 0$:',
        options: ['$1$', '$3$', '$4.5$', '$9$'],
        correctIndex: 1,
        hintVi: '$d = |-9| / \\sqrt{1^2+2^2+2^2} = 9/3 = 3$.',
        hintEn: '$d = |-9| / \\sqrt{1^2+2^2+2^2} = 9/3 = 3$.',
      },
      {
        id: 'atl-t2',
        promptVi: 'Vector $\\vec{u}=(m; 2; 1)$ vuông góc với $\\vec{v}=(2; -3; 4)$ khi $m$ bằng:',
        promptEn: '$\\vec{u}=(m, 2, 1)$ is orthogonal to $\\vec{v}=(2, -3, 4)$ when $m$ equals:',
        options: ['$1$', '$-1$', '$2$', '$5$'],
        correctIndex: 0,
        hintVi: '$2m - 6 + 4 = 0 \\Rightarrow m = 1$.',
        hintEn: '$2m - 6 + 4 = 0 \\Rightarrow m = 1$.',
      },
      {
        id: 'atl-t3',
        promptVi: 'Thể tích khối hộp tạo bởi 3 cạnh đôi một vuông góc có độ dài $2, 3, 5$ bằng:',
        promptEn: 'Volume of a rectangular box with orthogonal edges $2, 3, 5$:',
        options: ['$10$', '$15$', '$30$', '$60$'],
        correctIndex: 2,
        hintVi: '$V = 2 \\cdot 3 \\cdot 5 = 30$.',
        hintEn: '$V = 2 \\cdot 3 \\cdot 5 = 30$.',
      },
    ],
  },
};

export function getSanctuaryPack(zone: ArchitectureZone): SanctuaryCurriculumPack {
  return SANCTUARY_PACKS[zone] ?? SANCTUARY_PACKS.lyceum;
}
`
);

writeUtf8(
    'src/modules/realm-engine/index.ts',
    `export * from './types';
export * from './weather-presets';
export * from './mastery-engine';
`
);

// ============================================================================
// 4. API ROUTE LUU TIEN DO THUC (/API/REALM/PROGRESS) — KHACH KHONG GHI CSDL
// ============================================================================
writeUtf8(
    'src/app/api/realm/progress/route.ts',
    `import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';

const progressSchema = z.object({
  realmId: z.string().uuid(),
  masteryScore: z.number().min(0).max(100),
  completedSteps: z.array(z.number().int().min(1).max(4)).max(4),
  isUnlocked: z.boolean().default(true),
  nextRealmId: z.string().uuid().optional().nullable(),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = progressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid progress payload' }, { status: 400 });
  }

  const session = await getServerSession();
  if (session.isGuest || !session.profile) {
    // Khach vang lai chi luu tam phia trinh duyet, TUYET DOI KHONG ghi CSDL
    return NextResponse.json({
      persisted: false,
      isGuest: true,
      progress: parsed.data,
    });
  }

  const supabase = await createClient();
  const studentId = session.profile.id;
  const nowIso = new Date().toISOString();

  const { error: upsertErr } = await supabase.from('student_realm_progress').upsert(
    {
      student_id: studentId,
      realm_id: parsed.data.realmId,
      mastery_score: parsed.data.masteryScore,
      completed_steps: parsed.data.completedSteps,
      is_unlocked: parsed.data.isUnlocked,
      updated_at: nowIso,
    },
    { onConflict: 'student_id,realm_id' }
  );

  if (upsertErr) {
    return NextResponse.json(
      { error: upsertErr.message || 'Failed to save realm progress (run 004_realm_progress_rls.sql).' },
      { status: 500 }
    );
  }

  // Neu dat nguong >= 70 va co Den dai ke tiep, ghi nhan mo khoa Den dai ke tiep
  if (parsed.data.nextRealmId && parsed.data.masteryScore >= 70 && parsed.data.completedSteps.includes(4)) {
    await supabase.from('student_realm_progress').upsert(
      {
        student_id: studentId,
        realm_id: parsed.data.nextRealmId,
        is_unlocked: true,
        updated_at: nowIso,
      },
      { onConflict: 'student_id,realm_id' }
    );
  }

  return NextResponse.json({
    persisted: true,
    isGuest: false,
    progress: parsed.data,
  });
}
`
);

// ============================================================================
// 5. THE GIOI 3D THREE.JS (AURELIAWORLD3D.TSX — LYCEUM, ALEXANDRIA, ATLANTIS)
// ============================================================================
writeUtf8(
    'src/components/realm/AureliaWorld3D.tsx',
    `'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { WeatherMode } from '@/i18n/AppProviders';
import { useAppContext } from '@/i18n/AppProviders';
import { getWeatherPreset, type ComputedRealmState } from '@/modules/realm-engine';

interface Props {
  realms: ComputedRealmState[];
  selectedSlug: string;
  weather: WeatherMode;
  onSelectRealm: (slug: string) => void;
}

interface SanctuaryNode3D {
  slug: string;
  group: THREE.Group;
  haloMesh: THREE.Mesh;
  haloMat: THREE.MeshStandardMaterial;
  rotator: THREE.Object3D;
  targetPos: THREE.Vector3;
}

function buildLyceumSanctuary(goldMat: THREE.Material, marbleMat: THREE.Material, aegeanMat: THREE.Material): {
  group: THREE.Group;
  rotator: THREE.Object3D;
} {
  const group = new THREE.Group();

  // Base marble plinth
  const base = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 5.1, 1.1, 24), marbleMat);
  base.position.y = 0.55;
  group.add(base);

  const step = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.1, 0.45, 24), marbleMat);
  step.position.y = 1.3;
  group.add(step);

  // 8 Doric columns in a circle
  const colGeo = new THREE.CylinderGeometry(0.24, 0.28, 3.6, 12);
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    const col = new THREE.Mesh(colGeo, marbleMat);
    col.position.set(Math.cos(angle) * 3.1, 3.3, Math.sin(angle) * 3.1);
    group.add(col);
  }

  // Entablature & classical dome ring
  const ringTop = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.28, 12, 32), marbleMat);
  ringTop.rotation.x = Math.PI / 2;
  ringTop.position.y = 5.2;
  group.add(ringTop);

  // Rotating golden astrolabe sphere in the courtyard
  const rotator = new THREE.Group();
  rotator.position.y = 3.5;
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.08, 12, 36), goldMat);
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.07, 12, 36), aegeanMat);
  r2.rotation.y = Math.PI / 2;
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), goldMat);
  rotator.add(r1, r2, core);
  group.add(rotator);

  return { group, rotator };
}

function buildAlexandriaSanctuary(goldMat: THREE.Material, marbleMat: THREE.Material, aegeanMat: THREE.Material): {
  group: THREE.Group;
  rotator: THREE.Object3D;
} {
  const group = new THREE.Group();

  // Island pedestal
  const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.2, 7.2), marbleMat);
  base.position.y = 0.6;
  group.add(base);

  // Stepped lighthouse body
  const tier1 = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.2, 3.4), marbleMat);
  tier1.position.y = 2.8;
  group.add(tier1);

  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.65, 2.8, 8), marbleMat);
  tier2.position.y = 5.8;
  group.add(tier2);

  const lanternRoof = new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.4, 8), goldMat);
  lanternRoof.position.y = 8.4;
  group.add(lanternRoof);

  // Rotating beacon flame crystal
  const rotator = new THREE.Group();
  rotator.position.y = 7.5;
  const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), goldMat);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.9, 2.4, 12), aegeanMat);
  beam.rotation.z = Math.PI / 2;
  beam.position.x = 1.3;
  rotator.add(flame, beam);
  group.add(rotator);

  return { group, rotator };
}

function buildAtlantisSanctuary(goldMat: THREE.Material, marbleMat: THREE.Material, aegeanMat: THREE.Material): {
  group: THREE.Group;
  rotator: THREE.Object3D;
} {
  const group = new THREE.Group();

  // Concentric rings of Atlantis
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.42, 12, 40), marbleMat);
  outerRing.rotation.x = Math.PI / 2;
  outerRing.position.y = 0.5;
  group.add(outerRing);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.35, 12, 32), aegeanMat);
  innerRing.rotation.x = Math.PI / 2;
  innerRing.position.y = 0.9;
  group.add(innerRing);

  const centerBase = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.9, 1.6, 6), marbleMat);
  centerBase.position.y = 0.8;
  group.add(centerBase);

  // Levitating geometric polyhedron
  const rotator = new THREE.Group();
  rotator.position.y = 4.2;
  const icosa = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 0), aegeanMat);
  const wire = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.07, 10, 36), goldMat);
  wire.rotation.x = Math.PI / 3;
  rotator.add(icosa, wire);
  group.add(rotator);

  return { group, rotator };
}

export function AureliaWorld3D({ realms, selectedSlug, weather, onSelectRealm }: Props) {
  const { t } = useAppContext();
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);

  const onSelectRef = useRef(onSelectRealm);
  onSelectRef.current = onSelectRealm;

  const sceneRefs = useRef<{
    scene: THREE.Scene;
    sunLight: THREE.DirectionalLight;
    ambientLight: THREE.AmbientLight;
    waterMat: THREE.MeshStandardMaterial;
    particleMat: THREE.PointsMaterial;
    particleDriftY: number;
    controls: OrbitControls;
    nodes: Map<string, SanctuaryNode3D>;
    desiredTarget: THREE.Vector3;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 460;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const preset = getWeatherPreset(weather);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(preset.skyHex);
    scene.fog = new THREE.FogExp2(preset.fogHex, preset.fogDensity);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.5, 220);
    camera.position.set(0, 19, 34);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2.15;
    controls.minDistance = 12;
    controls.maxDistance = 62;

    const ambientLight = new THREE.AmbientLight(preset.ambientHex, preset.ambientIntensity);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(preset.sunHex, preset.sunIntensity);
    sunLight.position.set(...preset.sunPosition);
    scene.add(sunLight);

    // Aegean sea plane
    const waterGeo = new THREE.PlaneGeometry(240, 240, 24, 24);
    const waterMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(preset.waterHex),
      roughness: 0.35,
      metalness: 0.45,
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.y = -0.25;
    scene.add(water);

    // Atmospheric particles (deterministic seed — no Math.random)
    const maxParticles = 280;
    const positions = new Float32Array(maxParticles * 3);
    let seed = 1337;
    const nextRand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < maxParticles; i += 1) {
      positions[i * 3] = (nextRand() - 0.5) * 90;
      positions[i * 3 + 1] = nextRand() * 28 + 1;
      positions[i * 3 + 2] = (nextRand() - 0.5) * 90;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: new THREE.Color(preset.particleHex),
      size: 0.34,
      transparent: true,
      opacity: 0.78,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Shared classical materials
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xe6c24a,
      roughness: 0.28,
      metalness: 0.78,
      emissive: 0x3b2c08,
    });
    const marbleMat = new THREE.MeshStandardMaterial({
      color: 0xd8d3c8,
      roughness: 0.62,
      metalness: 0.08,
    });
    const aegeanMat = new THREE.MeshStandardMaterial({
      color: 0x2685a6,
      roughness: 0.3,
      metalness: 0.55,
      emissive: 0x0b2a38,
    });

    const nodes = new Map<string, SanctuaryNode3D>();
    const clickableRoots: THREE.Object3D[] = [];

    for (const item of realms) {
      const built =
        item.zone === 'alexandria'
          ? buildAlexandriaSanctuary(goldMat, marbleMat, aegeanMat)
          : item.zone === 'atlantis'
            ? buildAtlantisSanctuary(goldMat, marbleMat, aegeanMat)
            : buildLyceumSanctuary(goldMat, marbleMat, aegeanMat);

      const haloMat = new THREE.MeshStandardMaterial({
        color: item.isUnlocked ? 0xe6c24a : 0x475569,
        emissive: item.isMastered ? 0x10b981 : item.isUnlocked ? 0x4d3a08 : 0x0f172a,
        roughness: 0.4,
        metalness: 0.5,
      });
      const haloMesh = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.14, 10, 48), haloMat);
      haloMesh.rotation.x = Math.PI / 2;
      haloMesh.position.y = 0.08;
      built.group.add(haloMesh);

      const pos = new THREE.Vector3(item.coords3d.x, item.coords3d.y, item.coords3d.z);
      built.group.position.copy(pos);
      built.group.traverse((child) => {
        child.userData.realmSlug = item.realm.slug;
      });
      scene.add(built.group);
      clickableRoots.push(built.group);

      nodes.set(item.realm.slug, {
        slug: item.realm.slug,
        group: built.group,
        haloMesh,
        haloMat,
        rotator: built.rotator,
        targetPos: pos.clone(),
      });
    }

    // Golden sea route lines connecting sanctuaries
    if (realms.length >= 2) {
      const routePts = realms.map(
        (r) => new THREE.Vector3(r.coords3d.x, 0.12, r.coords3d.z)
      );
      const lineGeo = new THREE.BufferGeometry().setFromPoints(routePts);
      const lineMat = new THREE.LineBasicMaterial({ color: 0xe6c24a, transparent: true, opacity: 0.5 });
      scene.add(new THREE.Line(lineGeo, lineMat));
    }

    const desiredTarget = new THREE.Vector3(0, 1.5, 0);
    const activeNode = nodes.get(selectedSlug);
    if (activeNode) {
      desiredTarget.set(activeNode.targetPos.x, 2, activeNode.targetPos.z);
      controls.target.copy(desiredTarget);
    }

    sceneRefs.current = {
      scene,
      sunLight,
      ambientLight,
      waterMat,
      particleMat,
      particleDriftY: preset.particleDriftY,
      controls,
      nodes,
      desiredTarget,
    };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const handleClick = (ev: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableRoots, true);
      if (hits.length > 0) {
        const slug = hits[0].object.userData.realmSlug as string | undefined;
        if (slug) onSelectRef.current(slug);
      }
    };

    renderer.domElement.addEventListener('click', handleClick);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let frameId = 0;
    let tick = 0;
    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      tick += 0.012;

      const refs = sceneRefs.current;
      if (refs) {
        refs.nodes.forEach((node) => {
          node.rotator.rotation.y += 0.012;
          node.rotator.position.y += Math.sin(tick * 2) * 0.0025;
        });

        const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < maxParticles; i += 1) {
          let py = posAttr.getY(i) + refs.particleDriftY;
          if (py > 29) py = 1;
          if (py < 0.8) py = 28;
          posAttr.setY(i, py);
        }
        posAttr.needsUpdate = true;

        refs.controls.target.lerp(refs.desiredTarget, 0.05);
        refs.controls.update();
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('click', handleClick);
      controls.dispose();
      renderer.dispose();
      sceneRefs.current = null;
    };
    // Rebuild scene only when realm topology changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [realms.map((r) => r.realm.slug).join('|')]);

  // Smooth weather & selection updates without recreating WebGL context
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;

    const preset = getWeatherPreset(weather);
    refs.scene.background = new THREE.Color(preset.skyHex);
    refs.scene.fog = new THREE.FogExp2(preset.fogHex, preset.fogDensity);
    refs.sunLight.color.set(preset.sunHex);
    refs.sunLight.intensity = preset.sunIntensity;
    refs.sunLight.position.set(...preset.sunPosition);
    refs.ambientLight.color.set(preset.ambientHex);
    refs.ambientLight.intensity = preset.ambientIntensity;
    refs.waterMat.color.set(preset.waterHex);
    refs.particleMat.color.set(preset.particleHex);
    refs.particleDriftY = preset.particleDriftY;

    for (const item of realms) {
      const node = refs.nodes.get(item.realm.slug);
      if (!node) continue;
      const isSelected = item.realm.slug === selectedSlug;
      node.haloMat.color.set(
        isSelected ? 0xf3d35e : item.isMastered ? 0x10b981 : item.isUnlocked ? 0xe6c24a : 0x475569
      );
      node.haloMat.emissive.set(
        isSelected ? 0x7c5e0c : item.isMastered ? 0x065f46 : item.isUnlocked ? 0x3b2c08 : 0x0f172a
      );
      node.haloMesh.scale.setScalar(isSelected ? 1.08 : 1.0);
    }

    const activeNode = refs.nodes.get(selectedSlug);
    if (activeNode) {
      refs.desiredTarget.set(activeNode.targetPos.x, 2, activeNode.targetPos.z);
    }
  }, [weather, selectedSlug, realms]);

  if (webglError) {
    return (
      <div className="flex h-[420px] items-center justify-center rounded-xl border border-[#2E4161] bg-[#0B1320] p-6 text-center">
        <p className="al-body text-[#E6C24A]">{t('realm3d.webglFallback')}</p>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-[#2E4161] bg-[#0B1320]">
      <div ref={mountRef} className="h-[440px] w-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute right-3 bottom-3 left-3 flex flex-wrap items-center justify-between gap-2">
        <span className="al-label rounded-md border border-[#2E4161] bg-[#0B1320]/85 px-3 py-1 text-[#F1ECE1]">
          {t('realm3d.canvasHint')}
        </span>
      </div>
    </div>
  );
}
`
);

// ============================================================================
// 6. BAN DO 2D SVG DONG BO (AURELIAMAP2D.TSX)
// ============================================================================
writeUtf8(
    'src/components/realm/AureliaMap2D.tsx',
    `'use client';

import React from 'react';
import { Compass, Lock, ShieldCheck } from 'lucide-react';
import { useAppContext, type WeatherMode } from '@/i18n/AppProviders';
import { getWeatherPreset, type ComputedRealmState } from '@/modules/realm-engine';

interface Props {
  realms: ComputedRealmState[];
  selectedSlug: string;
  weather: WeatherMode;
  onSelectRealm: (slug: string) => void;
}

export function AureliaMap2D({ realms, selectedSlug, weather, onSelectRealm }: Props) {
  const { locale, t } = useAppContext();
  const preset = getWeatherPreset(weather);

  return (
    <div
      className="relative overflow-hidden rounded-xl border border-[#2E4161] p-4"
      style={{
        background: \`radial-gradient(circle at 30% 25%, \${preset.horizonHex} 0%, \${preset.skyHex} 60%, #0B1320 100%)\`,
      }}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-[#E6C24A]" />
          <span className="al-label font-semibold text-[#E6C24A]">{t('realm3d.mapLegendTitle')}</span>
        </div>
        <span className="al-label text-[#C7D4E6]">{t('realm3d.mapLegendHint')}</span>
      </div>

      <div className="relative h-[380px] w-full rounded-lg border border-[#2E4161]/80 bg-[#0B1320]/45">
        <svg viewBox="0 0 1000 500" className="h-full w-full">
          {/* Subtle ancient latitude/longitude nautical grid */}
          <g stroke="#24324A" strokeWidth="1" strokeDasharray="4 6" opacity="0.7">
            <line x1="0" y1="125" x2="1000" y2="125" />
            <line x1="0" y1="250" x2="1000" y2="250" />
            <line x1="0" y1="375" x2="1000" y2="375" />
            <line x1="250" y1="0" x2="250" y2="500" />
            <line x1="500" y1="0" x2="500" y2="500" />
            <line x1="750" y1="0" x2="750" y2="500" />
          </g>

          {/* Sea route curves between realms */}
          {realms.slice(0, -1).map((item, idx) => {
            const next = realms[idx + 1];
            const x1 = item.coords2d.x * 10;
            const y1 = item.coords2d.y * 5;
            const x2 = next.coords2d.x * 10;
            const y2 = next.coords2d.y * 5;
            const cx = (x1 + x2) / 2;
            const cy = Math.min(y1, y2) - 55;
            return (
              <path
                key={item.realm.id}
                d={\`M \${x1} \${y1} Q \${cx} \${cy} \${x2} \${y2}\`}
                fill="none"
                stroke={next.isUnlocked ? '#E6C24A' : '#475569'}
                strokeWidth="3"
                strokeDasharray="10 8"
              />
            );
          })}

          {/* Island silhouettes */}
          {realms.map((item) => {
            const cx = item.coords2d.x * 10;
            const cy = item.coords2d.y * 5;
            const isSelected = item.realm.slug === selectedSlug;
            return (
              <g
                key={item.realm.id}
                onClick={() => onSelectRealm(item.realm.slug)}
                className="cursor-pointer"
              >
                <ellipse
                  cx={cx}
                  cy={cy + 8}
                  rx="76"
                  ry="34"
                  fill="#131D2E"
                  stroke={isSelected ? '#F3D35E' : item.isMastered ? '#10B981' : '#2E4161'}
                  strokeWidth={isSelected ? '3.5' : '2'}
                />
                {isSelected && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r="48"
                    fill="none"
                    stroke="#E6C24A"
                    strokeWidth="2"
                    strokeDasharray="6 6"
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r="24"
                  fill={item.isMastered ? '#065F46' : item.isUnlocked ? '#E6C24A' : '#1E293B'}
                  stroke="#F1ECE1"
                  strokeWidth="2"
                />
                <text
                  x={cx}
                  y={cy + 5}
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="700"
                  fill={item.isMastered ? '#F1ECE1' : item.isUnlocked ? '#0B1320' : '#94A3B8'}
                >
                  {item.masteryScore}%
                </text>
                <text
                  x={cx}
                  y={cy + 62}
                  textAnchor="middle"
                  fontSize="15"
                  fontWeight="600"
                  fill="#F1ECE1"
                >
                  {locale === 'vi' ? item.realm.mythos_title_vi : item.realm.mythos_title_en}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Bottom-left compact status legend */}
        <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap gap-3 rounded-md border border-[#2E4161] bg-[#0B1320]/90 px-3 py-1.5">
          <span className="al-label inline-flex items-center gap-1 text-[#E6C24A]">
            <Compass className="h-3.5 w-3.5" /> {t('realm3d.statusUnlocked')}
          </span>
          <span className="al-label inline-flex items-center gap-1 text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" /> {t('realm3d.statusMastered')}
          </span>
          <span className="al-label inline-flex items-center gap-1 text-slate-400">
            <Lock className="h-3.5 w-3.5" /> {t('realm3d.statusLocked')}
          </span>
        </div>
      </div>
    </div>
  );
}
`
);

// ============================================================================
// 7. PHONG THI NGHIEM DO THI TUONG TAC BUOC 2 (INTERACTIVEMATHLAB.TSX)
// ============================================================================
writeUtf8(
    'src/components/realm/InteractiveMathLab.tsx',
    `'use client';

import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import type { ArchitectureZone } from '@/modules/realm-engine';

function comb(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let res = 1;
  for (let i = 1; i <= k; i += 1) {
    res = (res * (n - i + 1)) / i;
  }
  return res;
}

export function InteractiveMathLab({ zone }: { zone: ArchitectureZone }) {
  const { locale, t } = useAppContext();

  // Lyceum: y = a x^3 + b x + c
  const [a, setA] = useState(1);
  const [b, setB] = useState(-3);
  const [c, setC] = useState(1);

  // Alexandria: X ~ B(n, p)
  const [nTrials, setNTrials] = useState(8);
  const [probP, setProbP] = useState(0.5);

  // Atlantis: vector u = (vx, vy, vz)
  const [vx, setVx] = useState(3);
  const [vy, setVy] = useState(2);
  const [vz, setVz] = useState(2);

  const cubicPath = useMemo(() => {
    const pts: string[] = [];
    for (let px = -3.2; px <= 3.2; px += 0.1) {
      const py = a * px * px * px + b * px + c;
      const sx = 240 + px * 62;
      const sy = 120 - py * 14;
      if (sy >= -20 && sy <= 260) {
        pts.push(\`\${pts.length === 0 ? 'M' : 'L'} \${sx.toFixed(1)} \${sy.toFixed(1)}\`);
      }
    }
    return pts.join(' ');
  }, [a, b, c]);

  const extremaPts = useMemo(() => {
    if (a === 0 || a * b >= 0) return [];
    const xCrit = Math.sqrt(-b / (3 * a));
    return [-xCrit, xCrit].map((xv) => ({
      x: xv,
      y: a * xv * xv * xv + b * xv + c,
    }));
  }, [a, b, c]);

  const binomialBars = useMemo(() => {
    const bars: Array<{ k: number; prob: number }> = [];
    for (let k = 0; k <= nTrials; k += 1) {
      const p = comb(nTrials, k) * Math.pow(probP, k) * Math.pow(1 - probP, nTrials - k);
      bars.push({ k, prob: p });
    }
    return bars;
  }, [nTrials, probP]);

  if (zone === 'lyceum') {
    return (
      <div className="rounded-lg border border-[#2E4161] bg-[#0B1320] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="al-body font-semibold text-[#E6C24A]">
            y = {a}x³ {b >= 0 ? '+' : ''} {b}x {c >= 0 ? '+' : ''} {c}
          </span>
          <button
            type="button"
            onClick={() => {
              setA(1);
              setB(-3);
              setC(1);
            }}
            className="al-label inline-flex items-center gap-1 rounded border border-[#2E4161] px-2.5 py-1 text-[#F1ECE1] hover:border-[#E6C24A]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#E6C24A]" />
            {t('realm3d.labResetBtn')}
          </button>
        </div>

        <svg viewBox="0 0 480 240" className="w-full max-w-[540px] rounded border border-[#24324A] bg-[#080F1A]">
          <line x1="20" y1="120" x2="460" y2="120" stroke="#33486B" strokeWidth="1.5" />
          <line x1="240" y1="12" x2="240" y2="228" stroke="#33486B" strokeWidth="1.5" />
          <path d={cubicPath} fill="none" stroke="#E6C24A" strokeWidth="2.6" />
          {extremaPts.map((pt, i) => (
            <circle
              key={i}
              cx={240 + pt.x * 62}
              cy={120 - pt.y * 14}
              r="5"
              fill="#38A3C7"
              stroke="#F1ECE1"
              strokeWidth="1.5"
            />
          ))}
        </svg>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="al-label block">
            a = {a}
            <input
              type="range"
              min={-2}
              max={2}
              step={0.5}
              value={a}
              onChange={(e) => setA(Number(e.target.value) || 0.5)}
              className="mt-1 w-full accent-[#E6C24A]"
            />
          </label>
          <label className="al-label block">
            b = {b}
            <input
              type="range"
              min={-5}
              max={4}
              step={0.5}
              value={b}
              onChange={(e) => setB(Number(e.target.value))}
              className="mt-1 w-full accent-[#E6C24A]"
            />
          </label>
          <label className="al-label block">
            c = {c}
            <input
              type="range"
              min={-4}
              max={4}
              step={0.5}
              value={c}
              onChange={(e) => setC(Number(e.target.value))}
              className="mt-1 w-full accent-[#E6C24A]"
            />
          </label>
        </div>
        <p className="al-label text-[#C7D4E6]">
          {extremaPts.length === 2
            ? locale === 'vi'
              ? \`Hàm số có 2 điểm cực trị tại x ≈ ±\${Math.abs(extremaPts[0].x).toFixed(2)}.\`
              : \`Two local extrema at x ≈ ±\${Math.abs(extremaPts[0].x).toFixed(2)}.\`
            : locale === 'vi'
              ? 'Phương trình y\\x27 = 0 không có 2 nghiệm phân biệt — hàm đơn điệu trên R.'
              : 'No distinct real roots for y\\x27 = 0 — monotonic across R.'}
        </p>
      </div>
    );
  }

  if (zone === 'alexandria') {
    const expected = nTrials * probP;
    const variance = nTrials * probP * (1 - probP);
    return (
      <div className="rounded-lg border border-[#2E4161] bg-[#0B1320] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="al-body font-semibold text-[#E6C24A]">
            X ~ B({nTrials}, {probP.toFixed(2)}) · E(X) = {expected.toFixed(2)} · V(X) = {variance.toFixed(2)}
          </span>
          <button
            type="button"
            onClick={() => {
              setNTrials(8);
              setProbP(0.5);
            }}
            className="al-label inline-flex items-center gap-1 rounded border border-[#2E4161] px-2.5 py-1 text-[#F1ECE1] hover:border-[#E6C24A]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#E6C24A]" />
            {t('realm3d.labResetBtn')}
          </button>
        </div>

        <svg viewBox="0 0 480 220" className="w-full max-w-[540px] rounded border border-[#24324A] bg-[#080F1A]">
          <line x1="24" y1="190" x2="456" y2="190" stroke="#33486B" strokeWidth="1.5" />
          {binomialBars.map((bar) => {
            const slotW = 420 / (nTrials + 1);
            const barW = Math.max(14, slotW - 10);
            const barH = Math.round(bar.prob * 320);
            const x = 30 + bar.k * slotW + (slotW - barW) / 2;
            const y = 190 - barH;
            return (
              <g key={bar.k}>
                <rect x={x} y={y} width={barW} height={barH} rx="3" fill="#E6C24A" />
                <text x={x + barW / 2} y="207" textAnchor="middle" fontSize="11" fill="#C7D4E6">
                  {bar.k}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="al-label block">
            n = {nTrials}
            <input
              type="range"
              min={4}
              max={10}
              step={1}
              value={nTrials}
              onChange={(e) => setNTrials(Number(e.target.value))}
              className="mt-1 w-full accent-[#E6C24A]"
            />
          </label>
          <label className="al-label block">
            p = {probP.toFixed(2)}
            <input
              type="range"
              min={0.1}
              max={0.9}
              step={0.05}
              value={probP}
              onChange={(e) => setProbP(Number(e.target.value))}
              className="mt-1 w-full accent-[#E6C24A]"
            />
          </label>
        </div>
      </div>
    );
  }

  // Atlantis: Isometric Oxyz vector projection
  const norm = Math.sqrt(vx * vx + vy * vy + vz * vz);
  const ox = 240;
  const oy = 145;
  const px = ox + (vy - vx * 0.7) * 24;
  const py = oy + (vx * 0.45 - vz) * 22;

  return (
    <div className="rounded-lg border border-[#2E4161] bg-[#0B1320] p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="al-body font-semibold text-[#E6C24A]">
          u = ({vx}, {vy}, {vz}) · |u| = {norm.toFixed(2)}
        </span>
        <button
          type="button"
          onClick={() => {
            setVx(3);
            setVy(2);
            setVz(2);
          }}
          className="al-label inline-flex items-center gap-1 rounded border border-[#2E4161] px-2.5 py-1 text-[#F1ECE1] hover:border-[#E6C24A]"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[#E6C24A]" />
          {t('realm3d.labResetBtn')}
        </button>
      </div>

      <svg viewBox="0 0 480 230" className="w-full max-w-[540px] rounded border border-[#24324A] bg-[#080F1A]">
        {/* Axes Ox, Oy, Oz */}
        <line x1={ox} y1={oy} x2={ox - 110} y2={oy + 70} stroke="#38A3C7" strokeWidth="1.5" />
        <line x1={ox} y1={oy} x2={ox + 140} y2={oy} stroke="#38A3C7" strokeWidth="1.5" />
        <line x1={ox} y1={oy} x2={ox} y2={oy - 115} stroke="#38A3C7" strokeWidth="1.5" />
        <text x={ox - 122} y={oy + 76} fontSize="12" fill="#C7D4E6">Ox</text>
        <text x={ox + 148} y={oy + 4} fontSize="12" fill="#C7D4E6">Oy</text>
        <text x={ox + 6} y={oy - 114} fontSize="12" fill="#C7D4E6">Oz</text>
        {/* Vector u */}
        <line x1={ox} y1={oy} x2={px} y2={py} stroke="#E6C24A" strokeWidth="3" />
        <circle cx={px} cy={py} r="5.5" fill="#E6C24A" stroke="#F1ECE1" strokeWidth="1.5" />
      </svg>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="al-label block">
          x = {vx}
          <input type="range" min={-4} max={4} step={1} value={vx} onChange={(e) => setVx(Number(e.target.value))} className="mt-1 w-full accent-[#E6C24A]" />
        </label>
        <label className="al-label block">
          y = {vy}
          <input type="range" min={-4} max={4} step={1} value={vy} onChange={(e) => setVy(Number(e.target.value))} className="mt-1 w-full accent-[#E6C24A]" />
        </label>
        <label className="al-label block">
          z = {vz}
          <input type="range" min={-4} max={4} step={1} value={vz} onChange={(e) => setVz(Number(e.target.value))} className="mt-1 w-full accent-[#E6C24A]" />
        </label>
      </div>
    </div>
  );
}
`
);

// ============================================================================
// 8. VONG LAP HOC TAP 4 BUOC (SANCTUARYLOOPPANEL.TSX)
// ============================================================================
writeUtf8(
    'src/components/realm/SanctuaryLoopPanel.tsx',
    `'use client';

import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Flame, Lock, Play, ShieldCheck, Timer } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import { MathLatexView } from '@/components/math/MathLatexView';
import {
  evaluateQuestionSet,
  getSanctuaryPack,
  mergeStepCompletion,
  type ComputedRealmState,
} from '@/modules/realm-engine';
import { InteractiveMathLab } from './InteractiveMathLab';

interface Props {
  realmState: ComputedRealmState;
  nextRealmId: string | null;
  isGuest: boolean;
  onProgressUpdated: (
    realmId: string,
    masteryScore: number,
    completedSteps: number[],
    unlockedNextId: string | null
  ) => void;
}

export function SanctuaryLoopPanel({
  realmState,
  nextRealmId,
  isGuest,
  onProgressUpdated,
}: Props) {
  const { locale, t } = useAppContext();
  const pack = getSanctuaryPack(realmState.zone);

  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4>(1);
  const [diagAnswers, setDiagAnswers] = useState<Record<string, number>>({});
  const [diagScore, setDiagScore] = useState<number | null>(null);

  // Step 3 Arena Duel state
  const [duelStarted, setDuelStarted] = useState(false);
  const [duelIndex, setDuelIndex] = useState(0);
  const [duelCombo, setDuelCombo] = useState(0);
  const [duelCorrect, setDuelCorrect] = useState(0);
  const [duelSeconds, setDuelSeconds] = useState(45);
  const [duelFinished, setDuelFinished] = useState(false);

  // Step 4 Unlock Test state
  const [testAnswers, setTestAnswers] = useState<Record<string, number>>({});
  const [testOutcome, setTestOutcome] = useState<{ scorePercent: number; passed: boolean } | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!duelStarted || duelFinished) return;
    const id = window.setInterval(() => {
      setDuelSeconds((prev) => {
        if (prev <= 1) {
          setDuelFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [duelStarted, duelFinished]);

  const persistProgress = async (
    nextScore: number,
    nextSteps: number[],
    unlockNext: boolean
  ) => {
    setSaving(true);
    setSyncMessage(t('realm3d.savingProgress'));
    try {
      const res = await fetch('/api/realm/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          realmId: realmState.realm.id,
          masteryScore: nextScore,
          completedSteps: nextSteps,
          isUnlocked: true,
          nextRealmId: unlockNext ? nextRealmId : null,
        }),
      });
      const json = (await res.json()) as { persisted?: boolean; error?: string };
      if (!res.ok) {
        setSyncMessage(json.error || 'Sync warning');
      } else {
        setSyncMessage(json.persisted ? t('realm3d.savedReal') : t('realm3d.savedGuest'));
      }
      onProgressUpdated(
        realmState.realm.id,
        nextScore,
        nextSteps,
        unlockNext ? nextRealmId : null
      );
    } finally {
      setSaving(false);
    }
  };

  if (!realmState.isUnlocked) {
    return (
      <section className="rounded-xl border border-[#2E4161] bg-[#131D2E] p-6 text-center space-y-2">
        <Lock className="mx-auto h-8 w-8 text-slate-400" />
        <h2 className="al-heading text-[#E6C24A]">
          {locale === 'vi' ? realmState.realm.mythos_title_vi : realmState.realm.mythos_title_en}
        </h2>
        <p className="al-body text-[#C7D4E6]">{t('realm3d.unlockHint')}</p>
      </section>
    );
  }

  const handleCompleteDiagnostic = async () => {
    const evalRes = evaluateQuestionSet(pack.diagnostic, diagAnswers);
    setDiagScore(evalRes.scorePercent);
    const nextSteps = mergeStepCompletion(realmState.completedSteps, 1);
    const nextScore = Math.max(realmState.masteryScore, Math.round(evalRes.scorePercent * 0.25));
    await persistProgress(nextScore, nextSteps, false);
    setActiveStep(2);
  };

  const handleCompleteLecture = async () => {
    const nextSteps = mergeStepCompletion(realmState.completedSteps, 2);
    const nextScore = Math.max(realmState.masteryScore, 45);
    await persistProgress(nextScore, nextSteps, false);
    setActiveStep(3);
  };

  const handleDuelAnswer = async (optIdx: number) => {
    const currentQ = pack.duel[duelIndex];
    if (!currentQ) return;
    const isRight = optIdx === currentQ.correctIndex;
    const nextCorrect = isRight ? duelCorrect + 1 : duelCorrect;
    setDuelCorrect(nextCorrect);
    setDuelCombo(isRight ? duelCombo + 1 : 0);

    if (duelIndex + 1 >= pack.duel.length) {
      setDuelFinished(true);
      const nextSteps = mergeStepCompletion(realmState.completedSteps, 3);
      const nextScore = Math.max(realmState.masteryScore, 60);
      await persistProgress(nextScore, nextSteps, false);
    } else {
      setDuelIndex((i) => i + 1);
    }
  };

  const handleSubmitMasteryTest = async () => {
    const evalRes = evaluateQuestionSet(pack.masteryTest, testAnswers);
    const passed = evalRes.scorePercent >= realmState.minMasteryScore;
    setTestOutcome({ scorePercent: evalRes.scorePercent, passed });
    const nextSteps = passed
      ? mergeStepCompletion(realmState.completedSteps, 4)
      : realmState.completedSteps;
    const nextScore = Math.max(realmState.masteryScore, evalRes.scorePercent);
    await persistProgress(nextScore, nextSteps, passed);
  };

  const stepTabs: Array<{ num: 1 | 2 | 3 | 4; label: string }> = [
    { num: 1, label: t('realm3d.step1') },
    { num: 2, label: t('realm3d.step2') },
    { num: 3, label: t('realm3d.step3') },
    { num: 4, label: t('realm3d.step4') },
  ];

  return (
    <section className="rounded-xl border border-[#2E4161] bg-[#131D2E] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#24324A] pb-4">
        <div>
          <span className="al-label uppercase tracking-wider text-[#38A3C7]">
            {t('realm3d.loopTitle')}
          </span>
          <h2 className="al-heading mt-0.5 text-[#E6C24A]">
            {locale === 'vi' ? realmState.realm.mythos_title_vi : realmState.realm.mythos_title_en}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="al-label rounded-full border border-[#2E4161] bg-[#0B1320] px-3 py-1 text-[#F1ECE1]">
            {t('realm3d.masteryLabel')}: <strong className="text-[#E6C24A]">{realmState.masteryScore}%</strong>
          </span>
          {realmState.isMastered && (
            <span className="al-label inline-flex items-center gap-1 rounded-full border border-emerald-500/50 bg-emerald-950/60 px-3 py-1 text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t('realm3d.statusMastered')}
            </span>
          )}
        </div>
      </div>

      {/* 4-step switcher */}
      <div className="grid gap-2 sm:grid-cols-4">
        {stepTabs.map((tab) => {
          const done = realmState.completedSteps.includes(tab.num);
          const isCurrent = activeStep === tab.num;
          return (
            <button
              key={tab.num}
              type="button"
              onClick={() => setActiveStep(tab.num)}
              className={
                isCurrent
                  ? 'al-label flex items-center justify-between rounded-lg border border-[#F3D35E] bg-[#E6C24A] px-3.5 py-2.5 font-bold text-[#0B1320]'
                  : 'al-label flex items-center justify-between rounded-lg border border-[#2E4161] bg-[#0B1320] px-3.5 py-2.5 font-medium text-[#F1ECE1] hover:border-[#E6C24A]'
              }
            >
              <span>{tab.label}</span>
              {done && (
                <CheckCircle2
                  className={isCurrent ? 'h-4 w-4 text-[#0B1320]' : 'h-4 w-4 text-emerald-400'}
                />
              )}
            </button>
          );
        })}
      </div>

      {syncMessage && (
        <div className="al-label rounded-lg border border-[#2E4161] bg-[#0B1320]/80 px-3.5 py-2 text-[#C7D4E6]">
          {syncMessage} {isGuest ? '' : ''}
        </div>
      )}

      {/* STEP 1: DIAGNOSTIC */}
      {activeStep === 1 && (
        <div className="space-y-4">
          <p className="al-body text-[#C7D4E6]">{t('realm3d.diagIntro')}</p>
          {pack.diagnostic.map((q, idx) => (
            <div key={q.id} className="rounded-lg border border-[#24324A] bg-[#0B1320] p-4 space-y-3">
              <div className="font-medium text-[#E6C24A]">
                {idx + 1}.{' '}
                <MathLatexView content={locale === 'vi' ? q.promptVi : q.promptEn} compact />
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const chosen = diagAnswers[q.id] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => setDiagAnswers((p) => ({ ...p, [q.id]: optIdx }))}
                      className={
                        chosen
                          ? 'rounded-lg border border-[#E6C24A] bg-[#E6C24A]/15 px-3 py-2 text-left'
                          : 'rounded-lg border border-[#2E4161] bg-[#131D2E] px-3 py-2 text-left hover:border-[#38A3C7]'
                      }
                    >
                      <MathLatexView content={opt} compact />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          {diagScore !== null && (
            <p className="al-body font-semibold text-emerald-300">
              {t('realm3d.diagResultPrefix')} {diagScore}%
            </p>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={handleCompleteDiagnostic}
            className="al-body rounded-lg bg-[#E6C24A] px-5 py-2.5 font-semibold text-[#0B1320] hover:bg-[#F3D35E] disabled:opacity-50"
          >
            {t('realm3d.diagCheckBtn')}
          </button>
        </div>
      )}

      {/* STEP 2: INTERACTIVE LECTURE & GRAPH LAB */}
      {activeStep === 2 && (
        <div className="space-y-4">
          <h3 className="al-heading text-[#F1ECE1]">
            {locale === 'vi' ? pack.lectureTitleVi : pack.lectureTitleEn}
          </h3>
          <p className="al-label text-[#C7D4E6]">{t('realm3d.lectureIntro')}</p>

          <ul className="space-y-2 rounded-lg border border-[#24324A] bg-[#0B1320] p-4">
            {(locale === 'vi' ? pack.lectureBulletsVi : pack.lectureBulletsEn).map((line, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#E6C24A]" />
                <MathLatexView content={line} compact />
              </li>
            ))}
          </ul>

          <InteractiveMathLab zone={realmState.zone} />

          <button
            type="button"
            disabled={saving}
            onClick={handleCompleteLecture}
            className="al-body rounded-lg bg-[#E6C24A] px-5 py-2.5 font-semibold text-[#0B1320] hover:bg-[#F3D35E] disabled:opacity-50"
          >
            {t('realm3d.lectureCompleteBtn')}
          </button>
        </div>
      )}

      {/* STEP 3: ARENA MINI-GAME */}
      {activeStep === 3 && (
        <div className="space-y-4">
          <p className="al-body text-[#C7D4E6]">{t('realm3d.duelIntro')}</p>

          {!duelStarted ? (
            <button
              type="button"
              onClick={() => {
                setDuelStarted(true);
                setDuelIndex(0);
                setDuelCombo(0);
                setDuelCorrect(0);
                setDuelSeconds(45);
                setDuelFinished(false);
              }}
              className="al-body inline-flex items-center gap-2 rounded-lg bg-[#E6C24A] px-5 py-2.5 font-semibold text-[#0B1320] hover:bg-[#F3D35E]"
            >
              <Play className="h-4 w-4" />
              {t('realm3d.duelStartBtn')}
            </button>
          ) : duelFinished ? (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 p-5 space-y-3">
              <div className="flex items-center gap-2 text-emerald-300">
                <Award className="h-5 w-5" />
                <span className="al-body font-semibold text-emerald-200">
                  {t('realm3d.duelDone')} ({duelCorrect}/{pack.duel.length})
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveStep(4)}
                  className="al-label rounded-lg bg-[#E6C24A] px-4 py-2 font-bold text-[#0B1320] hover:bg-[#F3D35E]"
                >
                  {t('realm3d.duelNextBtn')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDuelIndex(0);
                    setDuelCombo(0);
                    setDuelCorrect(0);
                    setDuelSeconds(45);
                    setDuelFinished(false);
                  }}
                  className="al-label rounded-lg border border-[#2E4161] bg-[#0B1320] px-4 py-2 text-[#F1ECE1] hover:border-[#E6C24A]"
                >
                  {t('realm3d.duelRetryBtn')}
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-[#2E4161] bg-[#0B1320] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="al-label inline-flex items-center gap-1.5 text-[#E6C24A]">
                  <Timer className="h-4 w-4" /> {t('realm3d.duelTimer')}: {duelSeconds}s
                </span>
                <span className="al-label inline-flex items-center gap-1.5 text-emerald-400">
                  <Flame className="h-4 w-4" /> {t('realm3d.duelCombo')}: x{duelCombo}
                </span>
                <span className="al-label">
                  {duelIndex + 1} / {pack.duel.length}
                </span>
              </div>

              <div className="rounded-lg border border-[#24324A] bg-[#131D2E] p-4">
                <MathLatexView
                  content={
                    locale === 'vi'
                      ? pack.duel[duelIndex].promptVi
                      : pack.duel[duelIndex].promptEn
                  }
                />
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {pack.duel[duelIndex].options.map((opt, optIdx) => (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleDuelAnswer(optIdx)}
                    className="rounded-lg border border-[#2E4161] bg-[#131D2E] px-4 py-3 text-left transition hover:border-[#E6C24A]"
                  >
                    <MathLatexView content={opt} compact />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* STEP 4: UNLOCK MASTERY TEST */}
      {activeStep === 4 && (
        <div className="space-y-4">
          <p className="al-body text-[#C7D4E6]">{t('realm3d.testIntro')}</p>

          {pack.masteryTest.map((q, idx) => (
            <div key={q.id} className="rounded-lg border border-[#24324A] bg-[#0B1320] p-4 space-y-3">
              <div className="font-medium text-[#E6C24A]">
                {idx + 1}.{' '}
                <MathLatexView content={locale === 'vi' ? q.promptVi : q.promptEn} compact />
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const chosen = testAnswers[q.id] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => setTestAnswers((p) => ({ ...p, [q.id]: optIdx }))}
                      className={
                        chosen
                          ? 'rounded-lg border border-[#E6C24A] bg-[#E6C24A]/15 px-3 py-2 text-left'
                          : 'rounded-lg border border-[#2E4161] bg-[#131D2E] px-3 py-2 text-left hover:border-[#38A3C7]'
                      }
                    >
                      <MathLatexView content={opt} compact />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {testOutcome && (
            <div
              className={
                testOutcome.passed
                  ? 'al-body rounded-lg border border-emerald-500/50 bg-emerald-950/40 px-4 py-3 text-emerald-200'
                  : 'al-body rounded-lg border border-amber-500/50 bg-amber-950/40 px-4 py-3 text-amber-200'
              }
            >
              <strong>{testOutcome.scorePercent}%</strong> —{' '}
              {testOutcome.passed ? t('realm3d.testPassed') : t('realm3d.testFailed')}
            </div>
          )}

          <button
            type="button"
            disabled={saving}
            onClick={handleSubmitMasteryTest}
            className="al-body rounded-lg bg-[#E6C24A] px-5 py-2.5 font-semibold text-[#0B1320] hover:bg-[#F3D35E] disabled:opacity-50"
          >
            {t('realm3d.testSubmitBtn')}
          </button>
        </div>
      )}
    </section>
  );
}
`
);

// ============================================================================
// 9. NANG CAP REALMSHELLCLIENT & PAGE /REALM (GIU NGUYEN <SUSPENSE>)
// ============================================================================
writeUtf8(
    'src/components/zones/RealmShellClient.tsx',
    `'use client';

import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { Box, CloudSun, Compass, Layers, Lock, ShieldCheck } from 'lucide-react';
import { useAppContext, WEATHER_MODES } from '@/i18n/AppProviders';
import {
  computeRealmUnlockChain,
  type RealmProgressRecord,
  type RealmRecord,
} from '@/modules/realm-engine';
import { AureliaMap2D } from '@/components/realm/AureliaMap2D';
import { SanctuaryLoopPanel } from '@/components/realm/SanctuaryLoopPanel';

const AureliaWorld3D = dynamic(
  () => import('@/components/realm/AureliaWorld3D').then((m) => m.AureliaWorld3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[440px] items-center justify-center rounded-xl border border-[#2E4161] bg-[#0B1320]">
        <span className="al-label text-[#E6C24A]">Loading Aurelia 3D Realm...</span>
      </div>
    ),
  }
);

export type RealmItem = RealmRecord;

export function RealmShellClient({
  realms,
  isGuest,
  initialProgress = {},
}: {
  realms: RealmItem[];
  isGuest: boolean;
  initialProgress?: Record<string, RealmProgressRecord>;
}) {
  const { locale, renderMode, setRenderMode, weather, setWeather, t } = useAppContext();
  const [progressMap, setProgressMap] = useState<Record<string, RealmProgressRecord>>(initialProgress);
  const [selectedSlug, setSelectedSlug] = useState<string>(() => realms[0]?.slug ?? 'lyceum-courtyard');

  const computedRealms = useMemo(
    () => computeRealmUnlockChain(realms, progressMap),
    [realms, progressMap]
  );

  const selectedIndex = Math.max(
    0,
    computedRealms.findIndex((r) => r.realm.slug === selectedSlug)
  );
  const activeRealmState = computedRealms[selectedIndex] ?? computedRealms[0] ?? null;
  const nextRealmId =
    selectedIndex + 1 < computedRealms.length
      ? computedRealms[selectedIndex + 1].realm.id
      : null;

  const handleProgressUpdated = (
    realmId: string,
    masteryScore: number,
    completedSteps: number[],
    unlockedNextId: string | null
  ) => {
    setProgressMap((prev) => {
      const next: Record<string, RealmProgressRecord> = {
        ...prev,
        [realmId]: {
          realmId,
          masteryScore,
          completedSteps,
          isUnlocked: true,
        },
      };
      if (unlockedNextId) {
        const existingNext = prev[unlockedNextId];
        next[unlockedNextId] = {
          realmId: unlockedNextId,
          masteryScore: existingNext?.masteryScore ?? 0,
          completedSteps: existingNext?.completedSteps ?? [],
          isUnlocked: true,
        };
      }
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#2E4161] bg-[#131D2E] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="al-heading text-[#E6C24A]">{t('zones.realmTitle')}</h1>
            <p className="al-label mt-1">{t('zones.realmSubtitle')}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setRenderMode('3d')}
              className={
                renderMode === '3d'
                  ? 'al-label inline-flex items-center gap-1.5 rounded-md border border-[#F3D35E] bg-[#E6C24A] px-3 py-1.5 font-bold text-[#0B1320]'
                  : 'al-label inline-flex items-center gap-1.5 rounded-md border border-[#2E4161] bg-[#0B1320] px-3 py-1.5 text-[#F1ECE1]'
              }
            >
              <Box className="h-3.5 w-3.5" />
              {t('realm3d.switch3d')}
            </button>
            <button
              type="button"
              onClick={() => setRenderMode('2d')}
              className={
                renderMode === '2d'
                  ? 'al-label inline-flex items-center gap-1.5 rounded-md border border-[#F3D35E] bg-[#E6C24A] px-3 py-1.5 font-bold text-[#0B1320]'
                  : 'al-label inline-flex items-center gap-1.5 rounded-md border border-[#2E4161] bg-[#0B1320] px-3 py-1.5 text-[#F1ECE1]'
              }
            >
              <Layers className="h-3.5 w-3.5" />
              {t('realm3d.switch2d')}
            </button>
          </div>
        </div>

        {/* 5-weather quick bar */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="al-label inline-flex items-center gap-1 text-[#E6C24A]">
            <CloudSun className="h-3.5 w-3.5" />
            {t('ui.weatherLabel')}:
          </span>
          {WEATHER_MODES.map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setWeather(mode)}
              className={
                weather === mode
                  ? 'al-label rounded-full border border-[#E6C24A] bg-[#E6C24A]/20 px-3 py-1 font-medium text-[#E6C24A]'
                  : 'al-label rounded-full border border-[#24324A] bg-[#0B1320] px-3 py-1 text-[#C7D4E6] hover:border-[#E6C24A]'
              }
            >
              {t('mythos.weather_' + mode)}
            </button>
          ))}
        </div>

        <p className="al-label text-[#E6C24A]/90">
          {isGuest ? t('zones.realmDemoNotice') : t('zones.realmRealNotice')}
        </p>
      </section>

      {computedRealms.length === 0 ? (
        <div className="rounded-xl border border-[#2E4161] bg-[#131D2E] p-6 text-center">
          <p className="al-body text-[#C7D4E6]">{t('zones.realmEmpty')}</p>
        </div>
      ) : (
        <>
          {renderMode === '3d' ? (
            <AureliaWorld3D
              realms={computedRealms}
              selectedSlug={activeRealmState?.realm.slug ?? ''}
              weather={weather}
              onSelectRealm={setSelectedSlug}
            />
          ) : (
            <AureliaMap2D
              realms={computedRealms}
              selectedSlug={activeRealmState?.realm.slug ?? ''}
              weather={weather}
              onSelectRealm={setSelectedSlug}
            />
          )}

          {/* 3 Sanctuary cards */}
          <div className="grid gap-4 md:grid-cols-3">
            {computedRealms.map((item) => {
              const isSelected = activeRealmState?.realm.slug === item.realm.slug;
              return (
                <article
                  key={item.realm.id}
                  onClick={() => setSelectedSlug(item.realm.slug)}
                  className={
                    isSelected
                      ? 'cursor-pointer rounded-xl border border-[#E6C24A] bg-[#131D2E] p-5 shadow-lg'
                      : 'cursor-pointer rounded-xl border border-[#2E4161] bg-[#131D2E] p-5 transition hover:border-[#E6C24A]/70'
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="al-label uppercase tracking-wider text-[#38A3C7]">
                      {item.zone}
                    </span>
                    {item.isMastered ? (
                      <span className="al-label inline-flex items-center gap-1 text-emerald-400">
                        <ShieldCheck className="h-4 w-4" />
                        {t('realm3d.statusMastered')}
                      </span>
                    ) : item.isUnlocked ? (
                      <span className="al-label inline-flex items-center gap-1 text-[#E6C24A]">
                        <Compass className="h-4 w-4" />
                        {t('realm3d.statusUnlocked')}
                      </span>
                    ) : (
                      <span className="al-label inline-flex items-center gap-1 text-slate-400">
                        <Lock className="h-4 w-4" />
                        {t('realm3d.statusLocked')}
                      </span>
                    )}
                  </div>

                  <h2 className="al-body mt-2 font-semibold text-[#F1ECE1]">
                    {locale === 'vi' ? item.realm.mythos_title_vi : item.realm.mythos_title_en}
                  </h2>

                  <div className="mt-3 space-y-1.5">
                    <div className="flex items-center justify-between al-label">
                      <span>{t('realm3d.masteryLabel')}</span>
                      <span className="font-semibold text-[#E6C24A]">{item.masteryScore}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#0B1320]">
                      <div
                        className="h-full rounded-full bg-[#E6C24A] transition-all"
                        style={{ width: \`\${item.masteryScore}%\` }}
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {activeRealmState && (
            <SanctuaryLoopPanel
              key={activeRealmState.realm.id}
              realmState={activeRealmState}
              nextRealmId={nextRealmId}
              isGuest={isGuest}
              onProgressUpdated={handleProgressUpdated}
            />
          )}
        </>
      )}
    </div>
  );
}
`
);

writeUtf8(
    'src/app/(realm)/realm/page.tsx',
    [
        "import { Suspense } from 'react';",
        "import { createClient } from '@/lib/supabase/server';",
        "import { getServerSession } from '@/lib/auth/session';",
        "import { RealmShellClient, type RealmItem } from '@/components/zones/RealmShellClient';",
        "import type { RealmProgressRecord } from '@/modules/realm-engine';",
        '',
        'async function RealmContent() {',
        '  const session = await getServerSession();',
        '  const supabase = await createClient();',
        '',
        '  let query = supabase',
        "    .from('learning_realms')",
        "    .select('id, slug, mythos_title_vi, mythos_title_en, architecture_zone, world_coords_3d, map_coords_2d, unlock_rule, sort_order, is_demo_public')",
        "    .order('sort_order', { ascending: true });",
        '',
        '  if (session.isGuest) {',
        "    query = query.eq('is_demo_public', true);",
        '  }',
        '',
        '  const { data } = await query;',
        '  const realms: RealmItem[] = (data ?? []) as RealmItem[];',
        '',
        '  const initialProgress: Record<string, RealmProgressRecord> = {};',
        '  if (!session.isGuest && session.profile) {',
        '    const { data: progRows } = await supabase',
        "      .from('student_realm_progress')",
        "      .select('realm_id, mastery_score, completed_steps, is_unlocked')",
        "      .eq('student_id', session.profile.id);",
        '',
        '    for (const row of progRows ?? []) {',
        '      initialProgress[row.realm_id] = {',
        '        realmId: row.realm_id,',
        '        masteryScore: Number(row.mastery_score ?? 0),',
        '        completedSteps: Array.isArray(row.completed_steps) ? row.completed_steps : [],',
        '        isUnlocked: Boolean(row.is_unlocked),',
        '      };',
        '    }',
        '  }',
        '',
        '  return (',
        '    <RealmShellClient',
        '      realms={realms}',
        '      isGuest={session.isGuest}',
        '      initialProgress={initialProgress}',
        '    />',
        '  );',
        '}',
        '',
        'export default function RealmPage() {',
        '  return (',
        '    <Suspense fallback={<RealmShellClient realms={[]} isGuest={true} />}>',
        '      <RealmContent />',
        '    </Suspense>',
        '  );',
        '}',
        '',
    ].join('\n')
);

// ============================================================================
// 10. BO KIEM THU VITEST CHO REALM ENGINE (7 CA KIEM THU)
// ============================================================================
writeUtf8(
    'tests/realm-engine/mastery.test.ts',
    `import { describe, expect, it } from 'vitest';
import { WEATHER_MODES } from '@/i18n/AppProviders';
import {
  computeRealmUnlockChain,
  evaluateQuestionSet,
  getSanctuaryPack,
  getWeatherPreset,
  mergeStepCompletion,
  type RealmRecord,
} from '@/modules/realm-engine';

const SAMPLE_REALMS: RealmRecord[] = [
  {
    id: 'r1',
    slug: 'lyceum-courtyard',
    mythos_title_vi: 'Lyceum',
    mythos_title_en: 'Lyceum',
    architecture_zone: 'lyceum',
    unlock_rule: { min_mastery_score: 70 },
    sort_order: 1,
    is_demo_public: true,
  },
  {
    id: 'r2',
    slug: 'alexandria-lighthouse',
    mythos_title_vi: 'Alexandria',
    mythos_title_en: 'Alexandria',
    architecture_zone: 'alexandria',
    unlock_rule: { min_mastery_score: 70 },
    sort_order: 2,
    is_demo_public: true,
  },
  {
    id: 'r3',
    slug: 'atlantis-rings',
    mythos_title_vi: 'Atlantis',
    mythos_title_en: 'Atlantis',
    architecture_zone: 'atlantis',
    unlock_rule: { min_mastery_score: 70 },
    sort_order: 3,
    is_demo_public: true,
  },
];

describe('Aurelia Lyceum — 3D Realm Engine, 5 Weather Presets & 4-Step Mastery Loop', () => {
  it('provides complete lighting and atmosphere presets for all 5 ancient weather modes', () => {
    expect(WEATHER_MODES).toHaveLength(5);
    for (const mode of WEATHER_MODES) {
      const p = getWeatherPreset(mode);
      expect(p.mode).toBe(mode);
      expect(p.skyHex).toMatch(/^#[0-9A-F]{6}$/i);
      expect(p.sunIntensity).toBeGreaterThan(0);
      expect(p.particleCount).toBeGreaterThan(50);
    }
  });

  it('unlocks only the first sanctuary by default when no progress exists', () => {
    const chain = computeRealmUnlockChain(SAMPLE_REALMS, {});
    expect(chain[0].isUnlocked).toBe(true);
    expect(chain[0].isMastered).toBe(false);
    expect(chain[1].isUnlocked).toBe(false);
    expect(chain[2].isUnlocked).toBe(false);
  });

  it('keeps sanctuary 2 locked if sanctuary 1 scores 69% (below 70% threshold)', () => {
    const chain = computeRealmUnlockChain(SAMPLE_REALMS, {
      r1: { realmId: 'r1', masteryScore: 69, completedSteps: [1, 2, 3, 4], isUnlocked: true },
    });
    expect(chain[0].isMastered).toBe(false);
    expect(chain[1].isUnlocked).toBe(false);
  });

  it('unlocks sanctuary 2 immediately when sanctuary 1 completes step 4 with >= 70%', () => {
    const chain = computeRealmUnlockChain(SAMPLE_REALMS, {
      r1: { realmId: 'r1', masteryScore: 70, completedSteps: [1, 2, 3, 4], isUnlocked: true },
    });
    expect(chain[0].isMastered).toBe(true);
    expect(chain[1].isUnlocked).toBe(true);
    expect(chain[2].isUnlocked).toBe(false);
  });

  it('requires step 4 completion to master a sanctuary even if score is high', () => {
    const chain = computeRealmUnlockChain(SAMPLE_REALMS, {
      r1: { realmId: 'r1', masteryScore: 80, completedSteps: [1, 2, 3], isUnlocked: true },
    });
    expect(chain[0].isMastered).toBe(false);
    expect(chain[1].isUnlocked).toBe(false);
  });

  it('scores diagnostic and mastery test sets accurately', () => {
    const pack = getSanctuaryPack('lyceum');
    const answers: Record<string, number> = {};
    pack.masteryTest.forEach((q, idx) => {
      answers[q.id] = idx < 2 ? q.correctIndex : (q.correctIndex + 1) % 4;
    });
    const res = evaluateQuestionSet(pack.masteryTest, answers);
    expect(res.total).toBe(3);
    expect(res.correctCount).toBe(2);
    expect(res.scorePercent).toBe(67);
  });

  it('merges completed steps deterministically without duplicates', () => {
    expect(mergeStepCompletion([1, 2], 2)).toEqual([1, 2]);
    expect(mergeStepCompletion([3, 1], 2)).toEqual([1, 2, 3]);
    expect(mergeStepCompletion([1, 2, 3], 4)).toEqual([1, 2, 3, 4]);
  });
});
`
);

console.log('\n=== HOAN TAT SINH BO TEP BUOC 7 (3D REALM + 5 THOI TIET + 2D MAP + VONG LAP 4 BUOC) ===');