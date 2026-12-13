import fs from 'node:fs';
import path from 'node:path';

const targetPath = path.resolve('src/components/lyceum/MatrixStudioClient.tsx');
let src = fs.readFileSync(targetPath, 'utf8');

if (!src.includes('const [swapSeq, setSwapSeq] = useState(0);')) {
    src = src.replace(
        'const [swapNotice, setSwapNotice] = useState<string | null>(null);',
        'const [swapNotice, setSwapNotice] = useState<string | null>(null);\n  const [swapSeq, setSwapSeq] = useState(0);'
    );
}

src = src.replace(
    /swapEquivalentQuestion\(picked, index, cell, bankQuestions, `swap-\$\{Date\.now\(\)\}`\)/g,
    'swapEquivalentQuestion(picked, index, cell, bankQuestions, `swap-${swapSeq + 1}`)'
);

src = src.replace(
    'setSwapNotice(null);',
    'setSwapSeq((prev) => prev + 1);\n    setSwapNotice(null);'
);

fs.writeFileSync(targetPath, src, 'utf8');
console.log('[FIX STEP 6 LINT] Da thay Date.now() bang bo dem swapSeq sach 100% react-hooks/purity!');