import type {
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
      'Với hàm bậc ba $y = ax^3 + bx + c$ ($a \\neq 0$), đạo hàm là $y\x27 = 3ax^2 + b$.',
      'Hàm số có hai điểm cực trị khi và chỉ khi phương trình $y\x27 = 0$ có hai nghiệm phân biệt ($ab < 0$).',
      'Khi $a > 0$, điểm cực đại luôn nằm bên trái điểm cực tiểu; khi $a < 0$, chiều biến thiên đảo ngược.',
    ],
    lectureBulletsEn: [
      'For a depressed cubic $y = ax^3 + bx + c$ ($a \\neq 0$), the derivative is $y\x27 = 3ax^2 + b$.',
      'Two distinct extrema exist if and only if $y\x27 = 0$ has two distinct real roots ($ab < 0$).',
      'When $a > 0$, the local maximum lies to the left of the local minimum.',
    ],
    diagnostic: [
      {
        id: 'lyc-d1',
        promptVi: 'Đạo hàm của hàm số $y = x^3 - 3x + 2$ là:',
        promptEn: 'The derivative of $y = x^3 - 3x + 2$ is:',
        options: ['$y\x27 = 3x^2 - 3$', '$y\x27 = x^2 - 3$', '$y\x27 = 3x^2 + 3$', '$y\x27 = 3x - 3$'],
        correctIndex: 0,
        hintVi: 'Áp dụng $(x^n)\x27 = n x^{n-1}$.',
        hintEn: 'Apply the power rule $(x^n)\x27 = n x^{n-1}$.',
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
        hintVi: '$y\x27 = 3x^2 + 3 > 0$ với mọi $x \\in \\mathbb{R}$.',
        hintEn: '$y\x27 = 3x^2 + 3 > 0$ for all real $x$.',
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
        promptVi: 'Tích phân $I = \\int_0^1 3x^2\,dx$ bằng:',
        promptEn: 'The definite integral $I = \\int_0^1 3x^2\,dx$ equals:',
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
        hintVi: '$y\x27 = 3x(x-2)$ đổi dấu từ âm sang dương qua $x = 2$.',
        hintEn: '$y\x27 = 3x(x-2)$ changes from negative to positive at $x = 2$.',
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
        hintVi: '$y\x27 = 3(x^2 - m) = 0$ có 2 nghiệm phân biệt khi $m > 0$.',
        hintEn: '$y\x27 = 3(x^2 - m) = 0$ has two distinct roots iff $m > 0$.',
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
      'For $n$ independent Bernoulli trials, $P(X = k) = \binom{n}{k} p^k (1-p)^{n-k}$.',
      'Expected value is $E(X) = np$ and variance is $V(X) = np(1-p)$.',
      'Conditional probability satisfies $P(A|B) = \\dfrac{P(A \\cap B)}{P(B)}$ for $P(B) > 0$.',
    ],
    diagnostic: [
      {
        id: 'alx-d1',
        promptVi: 'Giá trị của tổ hợp $C_5^2$ bằng:',
        promptEn: 'The value of $\binom{5}{2}$ is:',
        options: ['$5$', '$10$', '$20$', '$25$'],
        correctIndex: 1,
        hintVi: '$C_5^2 = \\dfrac{5 \\cdot 4}{2} = 10$.',
        hintEn: '$\binom{5}{2} = \\dfrac{5 \\cdot 4}{2} = 10$.',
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
        promptVi: 'Nếu $X \sim B(10; 0.4)$ thì kỳ vọng $E(X)$ bằng:',
        promptEn: 'If $X \sim B(10, 0.4)$, then the expected value $E(X)$ equals:',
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
        promptVi: 'Với $X \sim B(8; 0.5)$, phương sai $V(X)$ bằng:',
        promptEn: 'For $X \sim B(8, 0.5)$, the variance $V(X)$ equals:',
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
        hintEn: '$\binom{3}{2} / \binom{5}{2} = 3/10 = 0.3$.',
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
