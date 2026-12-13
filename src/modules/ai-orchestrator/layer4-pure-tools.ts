import type { AiIntent, PureToolResult } from './types';

function factorial(n: number): number {
  let res = 1;
  for (let i = 2; i <= n; i += 1) res *= i;
  return res;
}

function nCk(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let res = 1;
  for (let i = 1; i <= k; i += 1) {
    res = (res * (n - i + 1)) / i;
  }
  return Math.round(res);
}

function nAk(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let res = 1;
  for (let i = 0; i < k; i += 1) res *= n - i;
  return res;
}

/**
 * Cong cu thuan code (0d): Tinh to hop C(n,k), chinh hop A(n,k), giai thua n!
 */
function tryCombinatoricsTool(prompt: string, locale: 'vi' | 'en'): PureToolResult | null {
  const combMatch = prompt.match(/\bC\s*\(\s*(\d{1,2})\s*,\s*(\d{1,2})\s*\)/i);
  if (combMatch) {
    const n = Number(combMatch[1]);
    const k = Number(combMatch[2]);
    if (n <= 30 && k <= n) {
      const val = nCk(n, k);
      return {
        toolName: 'combinatorics_calc',
        answer:
          locale === 'vi'
            ? 'Công cụ Tổ hợp (0đ): $C_{' +
              n +
              '}^{' +
              k +
              '} = \dfrac{' +
              n +
              '!}{' +
              k +
              '!(' +
              (n - k) +
              ')!} = ' +
              val +
              '$.'
            : 'Combinatorics Tool (0 VND): $\binom{' + n + '}{' + k + '} = ' + val + '$.',
      };
    }
  }

  const permMatch = prompt.match(/\bA\s*\(\s*(\d{1,2})\s*,\s*(\d{1,2})\s*\)/i);
  if (permMatch) {
    const n = Number(permMatch[1]);
    const k = Number(permMatch[2]);
    if (n <= 15 && k <= n) {
      const val = nAk(n, k);
      return {
        toolName: 'combinatorics_calc',
        answer:
          locale === 'vi'
            ? 'Công cụ Chỉnh hợp (0đ): $A_{' + n + '}^{' + k + '} = ' + val + '$.'
            : 'Permutation Tool (0 VND): $P(' + n + ',' + k + ') = ' + val + '$.',
      };
    }
  }

  const factMatch = prompt.match(/\b(\d{1,2})!/);
  if (factMatch) {
    const n = Number(factMatch[1]);
    if (n >= 0 && n <= 12) {
      return {
        toolName: 'combinatorics_calc',
        answer:
          locale === 'vi'
            ? 'Công cụ Giai thừa (0đ): $' + n + '! = ' + factorial(n) + '$.'
            : 'Factorial Tool (0 VND): $' + n + '! = ' + factorial(n) + '$.',
      };
    }
  }

  return null;
}

/**
 * Cong cu thuan code (0d): Tinh dao ham da thuc don gian dang a*x^3 + b*x^2 + c*x + d
 */
function tryPolynomialDerivativeTool(prompt: string, locale: 'vi' | 'en'): PureToolResult | null {
  const lower = prompt.toLowerCase();
  if (!lower.includes('đạo hàm') && !lower.includes('derivative')) return null;

  const exprMatch = prompt.match(/([+-]?\s*\d*\s*x\^3[^,.?\n]*)/i);
  if (!exprMatch) return null;

  const compact = exprMatch[1].replace(/\s+/g, '');
  const terms = compact.match(/[+-]?[^+-]+/g) ?? [];
  let a = 0;
  let b = 0;
  let c = 0;

  for (const term of terms) {
    if (term.includes('x^3')) {
      const raw = term.replace('x^3', '');
      a += raw === '' || raw === '+' ? 1 : raw === '-' ? -1 : Number(raw);
    } else if (term.includes('x^2')) {
      const raw = term.replace('x^2', '');
      b += raw === '' || raw === '+' ? 1 : raw === '-' ? -1 : Number(raw);
    } else if (term.includes('x')) {
      const raw = term.replace('x', '');
      c += raw === '' || raw === '+' ? 1 : raw === '-' ? -1 : Number(raw);
    }
  }

  if (Number.isNaN(a) || Number.isNaN(b) || Number.isNaN(c) || a === 0) return null;

  const dA = 3 * a;
  const dB = 2 * b;
  const parts: string[] = [dA + 'x^2'];
  if (dB !== 0) parts.push((dB > 0 ? '+' : '') + dB + 'x');
  if (c !== 0) parts.push((c > 0 ? '+' : '') + c);
  const derivStr = parts.join(' ');
  const delta = dB * dB - 4 * dA * c;

  return {
    toolName: 'symbolic_poly_derivative',
    answer:
      locale === 'vi'
        ? "Công cụ Giải tích (0đ): Với đa thức $" +
          compact +
          "$, ta có đạo hàm $y' = " +
          derivStr +
          "$. Biệt thức $\Delta = " +
          delta +
          "$ nên hàm số " +
          (delta > 0 ? 'có 2 điểm cực trị phân biệt.' : 'không có cực trị (đơn điệu trên $\mathbb{R}$).')
        : "Calculus Tool (0 VND): For $" +
          compact +
          "$, the derivative is $y' = " +
          derivStr +
          "$ with $\Delta = " +
          delta +
          "$ (" +
          (delta > 0 ? 'two distinct local extrema' : 'monotonic on $\mathbb{R}$') +
          ').',
  };
}

export function runPureCodeTools(
  prompt: string,
  intent: AiIntent,
  locale: 'vi' | 'en'
): PureToolResult | null {
  const combRes = tryCombinatoricsTool(prompt, locale);
  if (combRes) return combRes;

  const derivRes = tryPolynomialDerivativeTool(prompt, locale);
  if (derivRes) return derivRes;

  const lower = prompt.toLowerCase();

  if (intent === 'mythos_lore') {
    if (lower.includes('archimedes') || lower.includes('pi')) {
      return {
        toolName: 'ancient_chronicle_lookup',
        answer:
          locale === 'vi'
            ? 'Theo biên niên sử Syracuse (khoảng 250 TCN), Archimedes dùng đa giác đều nội tiếp và ngoại tiếp $96$ cạnh để kẹp số $\pi$ trong khoảng $\dfrac{223}{71} < \pi < \dfrac{22}{7}$. Phương pháp vét cạn của ông chính là viên gạch đầu tiên dẫn tới khái niệm tích phân xác định $\int_a^b f(x)\,dx$.'
            : 'In 3rd-century BCE Syracuse, Archimedes bounded $\pi$ using inscribed and circumscribed 96-gons: $\dfrac{223}{71} < \pi < \dfrac{22}{7}$. His method of exhaustion laid the conceptual bridge to the definite integral $\int_a^b f(x)\,dx$.',
      };
    }
    if (lower.includes('eratosthenes') || lower.includes('alexandria')) {
      return {
        toolName: 'ancient_chronicle_lookup',
        answer:
          locale === 'vi'
            ? 'Tại Thư viện Alexandria (khoảng 240 TCN), Eratosthenes đo góc bóng nắng trưa Hạ chí là $\theta = 7.2^\circ = \dfrac{1}{50}$ vòng tròn so với giếng nước ở Syene, từ đó nhân khoảng cách $5000$ stadia với $50$ để tìm chu vi Trái Đất với sai số dưới 2%.'
            : "At the Library of Alexandria (~240 BCE), Eratosthenes measured a solstice shadow angle of $\theta = 7.2^\circ = \dfrac{1}{50}$ of a full circle relative to Syene, multiplying $5000$ stadia by $50$ to estimate Earth's circumference.",
      };
    }
    return {
      toolName: 'ancient_chronicle_lookup',
      answer:
        locale === 'vi'
          ? 'Tri thức khoa học trước Công nguyên hội tụ qua ba trụ cột của Aurelia Lyceum: Giải tích & Logic từ Học viện Lyceum (Aristotle, Archimedes), Tổ hợp & Thiên văn tại Thư viện Alexandria (Euclid, Eratosthenes), và Hình học Không gian tại Quần đảo Atlantis (Plato, Pythagoras).'
          : "Pre-BCE scientific knowledge converges across Aurelia Lyceum's three pillars: Analysis & Logic at the Lyceum, Combinatorics & Astronomy at Alexandria, and Spatial Geometry at Atlantis.",
    };
  }

  if (intent === 'latex_check') {
    const hasEx = prompt.includes('\\begin{ex}') || prompt.includes('\begin{ex}');
    const hasChoice =
      prompt.includes('choice') || prompt.includes('shortans') || prompt.includes('loigiai');
    return {
      toolName: 'ex_test_validator',
      answer:
        locale === 'vi'
          ? 'Kiểm định cú pháp ex_test.sty (0đ): Môi trường ex: ' +
            (hasEx ? 'Hợp lệ' : 'Chưa đầy đủ') +
            '. Khối đáp án (choice / choiceTF / shortans): ' +
            (hasChoice ? 'Đã phát hiện' : 'Chưa thấy') +
            '. Bạn có thể dán tệp .tex vào Xưởng Nạp /lyceum/ingest để tách hình TikZ/SVG và băm SHA-256.'
          : 'Zero-cost ex_test.sty check: ex block: ' +
            (hasEx ? 'Valid' : 'Incomplete') +
            '. Answer macro: ' +
            (hasChoice ? 'Detected' : 'Missing') +
            '. Paste directly into /lyceum/ingest for deterministic parsing.',
    };
  }

  if (intent === 'math_hint') {
    if (lower.includes('cực trị') || lower.includes('đạo hàm') || lower.includes('derivative')) {
      return {
        toolName: 'socratic_calculus_guide',
        answer:
          locale === 'vi'
            ? "Gợi ý Socratic (Học viện Lyceum): Để tìm cực trị của $y = f(x)$, hãy thực hiện 3 bước: (1) Tính đạo hàm $f'(x)$; (2) Giải $f'(x) = 0$ tìm điểm tới hạn; (3) Lập bảng biến thiên kiểm tra dấu $f'(x)$ đổi chiều qua từng nghiệm."
            : "Socratic Hint (Lyceum): To locate local extrema of $y = f(x)$, compute $f'(x)$, solve $f'(x) = 0$ for critical points, and verify sign changes across each root.",
      };
    }
    if (lower.includes('xác suất') || lower.includes('nhị thức')) {
      return {
        toolName: 'socratic_probability_guide',
        answer:
          locale === 'vi'
            ? 'Gợi ý Socratic (Thư viện Alexandria): Với biến ngẫu nhiên $X \sim B(n, p)$, ta có $P(X=k) = C_n^k p^k (1-p)^{n-k}$, kỳ vọng $E(X) = np$ và phương sai $V(X) = np(1-p)$.'
            : 'Socratic Hint (Alexandria): For $X \sim B(n, p)$, use $P(X=k) = \binom{n}{k} p^k (1-p)^{n-k}$ with $E(X) = np$ and $V(X) = np(1-p)$.',
      };
    }
  }

  return null;
}
