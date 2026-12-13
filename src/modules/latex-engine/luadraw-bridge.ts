export type LuadrawPrimitiveType = 'cube' | 'pyramid' | 'cylinder' | 'cone' | 'sphere' | 'prism';

export interface LuadrawSceneDescriptor {
  mode: 'three_preview' | 'complex_placeholder';
  title: string;
  primitive: LuadrawPrimitiveType;
  complexReasons: string[];
  rawCode: string;
}

const COMPLEX_PATTERNS: Array<{ re: RegExp; label: string }> = [
  { re: /\bcutfacet\b/i, label: 'cutfacet (cắt đa diện)' },
  { re: /\bclip3d\b/i, label: 'clip3d (cắt không gian 3D)' },
  { re: /dandelin/i, label: 'Mặt cầu Dandelin' },
  { re: /\bintersection3d\b|\bintersec\b/i, label: 'Giao tuyến mặt cong phức tạp' },
  { re: /\bsurface\b|\bparametric3d\b/i, label: 'Mặt tham số 3D bậc cao' },
];

export function analyzeLuadrawBlock(rawCode: string): LuadrawSceneDescriptor {
  const complexReasons: string[] = [];
  for (const p of COMPLEX_PATTERNS) {
    if (p.re.test(rawCode)) complexReasons.push(p.label);
  }

  let primitive: LuadrawPrimitiveType = 'cube';
  if (/sphere|ball|mặt cầu/i.test(rawCode)) primitive = 'sphere';
  else if (/cone|nón/i.test(rawCode)) primitive = 'cone';
  else if (/cylinder|trụ/i.test(rawCode)) primitive = 'cylinder';
  else if (/pyramid|chóp|tetra/i.test(rawCode)) primitive = 'pyramid';
  else if (/prism|lăng trụ/i.test(rawCode)) primitive = 'prism';

  if (complexReasons.length > 0) {
    return {
      mode: 'complex_placeholder',
      title: 'Khối 3D phức tạp (luadraw)',
      primitive,
      complexReasons,
      rawCode,
    };
  }

  return {
    mode: 'three_preview',
    title: 'Xem trước hình học 3D (Three.js)',
    primitive,
    complexReasons: [],
    rawCode,
  };
}
