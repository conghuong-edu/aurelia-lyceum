import fs from 'node:fs';
import path from 'node:path';

const targetPath = path.resolve('src/components/realm/AureliaWorld3D.tsx');
let src = fs.readFileSync(targetPath, 'utf8');

src = src.replace(
    '  const onSelectRef = useRef(onSelectRealm);\n  onSelectRef.current = onSelectRealm;',
    [
        '  const onSelectRef = useRef(onSelectRealm);',
        '  useEffect(() => {',
        '    onSelectRef.current = onSelectRealm;',
        '  }, [onSelectRealm]);',
    ].join('\n')
);

src = src.replace(
    '    } catch {\n      setWebglError(true);\n      return;\n    }',
    [
        '    } catch {',
        '      window.requestAnimationFrame(() => setWebglError(true));',
        '      return;',
        '    }',
    ].join('\n')
);

fs.writeFileSync(targetPath, src, 'utf8');
console.log('[FIX STEP 7 LINT] Da sua sach 2 loi react-hooks/refs va set-state-in-effect!');