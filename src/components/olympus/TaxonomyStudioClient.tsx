'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  FileImage,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  buildDefaultGrade11TocTree,
  buildDefaultGrade12TocTree,
  buildEmptyGradeTree,
  buildInitialMultiGradeMap,
  inferProblemTypesForLesson,
  parseTocTextToGradeTree,
  type DifficultyCode,
  type GradeTaxonomyTree,
  type MultiGradeTaxonomyMap,
} from '@/modules/taxonomy-engine/grade12-toc-seed';
import { SIX_REALM_ZONES } from '@/modules/realm-engine/six-realms-plan';

const STORAGE_KEY = 'aurelia_taxonomy_by_grade_v2';
const LEVELS: DifficultyCode[] = ['NB', 'TH', 'VD', 'VDC'];

export function TaxonomyStudioClient() {
  const [gradeMap, setGradeMap] = useState<MultiGradeTaxonomyMap>(() => buildInitialMultiGradeMap());
  const [selectedGrade, setSelectedGrade] = useState<number>(11);
  const [volume, setVolume] = useState<'Tập 1' | 'Tập 2'>('Tập 1');
  const [mergeMode, setMergeMode] = useState<'append' | 'replace'>('append');
  const [tocInput, setTocInput] = useState<string>('');
  const [newTypeTitle, setNewTypeTitle] = useState<Record<string, string>>({});
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [ocrLoading, setOcrLoading] = useState<boolean>(false);

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);

  const activeTree: GradeTaxonomyTree =
    gradeMap[selectedGrade] ?? buildEmptyGradeTree(selectedGrade);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as MultiGradeTaxonomyMap;
          if (parsed && typeof parsed === 'object') {
            setGradeMap((prev) => ({ ...prev, ...parsed }));
          }
        }
      } catch {
        // Ignore storage read errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const persistGradeTree = (grade: number, nextTree: GradeTaxonomyTree, note?: string) => {
    setGradeMap((prev) => {
      const updated: MultiGradeTaxonomyMap = { ...prev, [grade]: nextTree };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage quota errors
      }
      return updated;
    });
    if (note) setStatusMsg(note);
  };

  const applyParsedTocText = (text: string, sourceLabel: string) => {
    const parsed = parseTocTextToGradeTree(text, selectedGrade, volume);
    if (parsed.chapters.length === 0) {
      setStatusMsg('Chưa nhận diện được dòng "CHƯƠNG ..." / "Bài ...". Kiểm tra lại định dạng văn bản Mục lục.');
      return;
    }

    const current = gradeMap[selectedGrade] ?? buildEmptyGradeTree(selectedGrade);
    const mergedTree: GradeTaxonomyTree =
      mergeMode === 'append' && current.chapters.length > 0
        ? {
            ...current,
            treeName: 'Chương trình Toán ' + selectedGrade + ' (Tập 1 & Tập 2)',
            chapters: [...current.chapters, ...parsed.chapters],
          }
        : parsed;

    persistGradeTree(
      selectedGrade,
      mergedTree,
      sourceLabel +
        ': Đã nạp ' +
        parsed.chapters.length +
        ' chương vào Khối ' +
        selectedGrade +
        ' (' +
        (mergeMode === 'append' ? 'gộp thêm' : 'thay mới') +
        ') và tự sinh Dạng toán.'
    );
  };

  const runImageOcr = async (file: File) => {
    setOcrLoading(true);
    setStatusMsg('Đang đọc ảnh Mục lục (' + file.name + ') cho Khối ' + selectedGrade + '...');
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Không đọc được tệp ảnh.'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/olympus/parse-toc-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: dataUrl,
          mimeType: file.type || 'image/jpeg',
          grade: selectedGrade,
        }),
      });
      const json = (await res.json()) as { ok: boolean; text?: string; error?: string };

      if (!json.ok || !json.text) {
        setStatusMsg(json.error || 'Chưa OCR được ảnh. Hãy dán văn bản Mục lục hoặc nhập JSON.');
        return;
      }

      setTocInput(json.text);
      applyParsedTocText(json.text, 'OCR ảnh Mục lục');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Lỗi đọc ảnh Mục lục.');
    } finally {
      setOcrLoading(false);
    }
  };

  const handlePasteImage = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          void runImageOcr(file);
        }
        break;
      }
    }
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void runImageOcr(file);
    }
    e.target.value = '';
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as GradeTaxonomyTree | MultiGradeTaxonomyMap;
      if ('chapters' in parsed && Array.isArray(parsed.chapters)) {
        const g = Number(parsed.grade) || selectedGrade;
        setSelectedGrade(g);
        persistGradeTree(g, parsed, 'Đã nhập tệp JSON cho Khối ' + g + '.');
      } else {
        setGradeMap((prev) => {
          const next = { ...prev, ...(parsed as MultiGradeTaxonomyMap) };
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          return next;
        });
        setStatusMsg('Đã nhập tệp JSON đa khối vào Cây tri thức.');
      }
    } catch {
      setStatusMsg('Tệp JSON không hợp lệ.');
    } finally {
      e.target.value = '';
    }
  };

  const handleExportAllJson = () => {
    const blob = new Blob([JSON.stringify(gradeMap, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aurelia-taxonomy-all-grades.json';
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Đã xuất toàn bộ các khối đã nạp ra tệp JSON.');
  };

  const handleLoadPreset = (grade: 11 | 12) => {
    setSelectedGrade(grade);
    const tree = grade === 11 ? buildDefaultGrade11TocTree() : buildDefaultGrade12TocTree();
    persistGradeTree(
      grade,
      tree,
      'Đã nạp chuẩn Mục lục Toán ' + grade + ' (Tập 1 & Tập 2 — ' + tree.chapters.length + ' chương).'
    );
  };

  const handleAddProblemType = (chapterId: string, lessonId: string) => {
    const key = chapterId + ':' + lessonId;
    const title = (newTypeTitle[key] || '').trim();
    if (!title) return;

    const next: GradeTaxonomyTree = {
      ...activeTree,
      chapters: activeTree.chapters.map((ch) =>
        ch.id !== chapterId
          ? ch
          : {
              ...ch,
              lessons: ch.lessons.map((ls) =>
                ls.id !== lessonId
                  ? ls
                  : {
                      ...ls,
                      problemTypes: [
                        ...ls.problemTypes,
                        {
                          id: 'custom-' + Date.now().toString(36),
                          title,
                          aiSuggested: false,
                          levels: [...LEVELS],
                        },
                      ],
                    }
              ),
            }
      ),
    };
    setNewTypeTitle((prev) => ({ ...prev, [key]: '' }));
    persistGradeTree(selectedGrade, next, 'Đã thêm dạng toán mới: ' + title);
  };

  const handleRemoveProblemType = (chapterId: string, lessonId: string, ptId: string) => {
    const next: GradeTaxonomyTree = {
      ...activeTree,
      chapters: activeTree.chapters.map((ch) =>
        ch.id !== chapterId
          ? ch
          : {
              ...ch,
              lessons: ch.lessons.map((ls) =>
                ls.id !== lessonId
                  ? ls
                  : {
                      ...ls,
                      problemTypes: ls.problemTypes.filter((pt) => pt.id !== ptId),
                    }
              ),
            }
      ),
    };
    persistGradeTree(selectedGrade, next, 'Đã xóa dạng toán khỏi bài học.');
  };

  const handleReSuggestLessonTypes = (
    chapterId: string,
    lessonId: string,
    lessonTitle: string,
    branch: GradeTaxonomyTree['chapters'][number]['branch']
  ) => {
    const next: GradeTaxonomyTree = {
      ...activeTree,
      chapters: activeTree.chapters.map((ch) =>
        ch.id !== chapterId
          ? ch
          : {
              ...ch,
              lessons: ch.lessons.map((ls) =>
                ls.id !== lessonId
                  ? ls
                  : {
                      ...ls,
                      problemTypes: inferProblemTypesForLesson(lessonTitle, branch),
                    }
              ),
            }
      ),
    };
    persistGradeTree(selectedGrade, next, 'AI đã gợi ý lại bộ dạng toán cho ' + lessonTitle);
  };

  const totalLessons = activeTree.chapters.reduce((acc, ch) => acc + ch.lessons.length, 0);

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 text-[#F1ECE1]">
      {/* Header & Multi-Grade Pills */}
      <div className="space-y-4 rounded-2xl border border-[#E6C24A]/35 bg-[#131D2E] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E6C24A]">
              Đa Cây Tri thức Lớp 1–12 · Chạy Local & Đồng bộ Supabase
            </p>
            <h1 className="mt-1 text-xl font-bold text-white">{activeTree.treeName}</h1>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Khối {selectedGrade}: {activeTree.chapters.length} chương · {totalLessons} bài · Cấu trúc: Lớp → Chương → Bài → Dạng toán → NB / TH / VD / VDC.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleLoadPreset(11)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-3 py-1.5 text-xs font-bold text-[#0B1320]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Nạp chuẩn Lớp 11</span>
            </button>
            <button
              type="button"
              onClick={() => handleLoadPreset(12)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6C24A]/60 bg-[#0B1320] px-3 py-1.5 text-xs font-semibold text-[#E6C24A]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Nạp chuẩn Lớp 12</span>
            </button>
            <button
              type="button"
              onClick={() => jsonInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E4161] bg-[#0B1320] px-3 py-1.5 text-xs text-[#F1ECE1] hover:border-sky-400"
            >
              <Upload className="h-3.5 w-3.5 text-sky-400" />
              <span>Nhập JSON</span>
            </button>
            <button
              type="button"
              onClick={handleExportAllJson}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E4161] bg-[#0B1320] px-3 py-1.5 text-xs text-[#F1ECE1] hover:border-[#E6C24A]"
            >
              <Download className="h-3.5 w-3.5 text-[#E6C24A]" />
              <span>Xuất tất cả</span>
            </button>
            <input
              ref={jsonInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportJson}
              className="hidden"
            />
          </div>
        </div>

        {/* Grade 1..12 Switcher */}
        <div className="flex flex-wrap gap-1.5">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => {
            const count = gradeMap[g]?.chapters.length ?? 0;
            const active = selectedGrade === g;
            return (
              <button
                key={g}
                type="button"
                onClick={() => setSelectedGrade(g)}
                className={
                  'rounded-lg border px-2.5 py-1 text-xs font-semibold transition ' +
                  (active
                    ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                    : count > 0
                      ? 'border-emerald-500/40 bg-[#0B1320] text-emerald-300 hover:border-[#E6C24A]'
                      : 'border-[#24324A] bg-[#0B1320]/70 text-[#94A3B8] hover:text-white')
                }
              >
                Lớp {g}
                {count > 0 && <span className="ml-1 font-mono text-[10px]">({count}C)</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Image / Text TOC Ingestion Box */}
      <div className="space-y-3 rounded-2xl border border-[#24324A] bg-[#0B1320]/90 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#E6C24A]">
            <FileImage className="h-4 w-4" />
            <span>Nạp Khối {selectedGrade}: Tải ảnh / Dán ảnh (Ctrl+V) hoặc dán chữ Mục lục</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={volume}
              onChange={(e) => setVolume(e.target.value as 'Tập 1' | 'Tập 2')}
              className="rounded-lg border border-[#24324A] bg-[#131D2E] px-2 py-1 text-xs text-[#F1ECE1]"
            >
              <option value="Tập 1">Tập 1</option>
              <option value="Tập 2">Tập 2</option>
            </select>
            <select
              value={mergeMode}
              onChange={(e) => setMergeMode(e.target.value as 'append' | 'replace')}
              className="rounded-lg border border-[#24324A] bg-[#131D2E] px-2 py-1 text-xs text-[#F1ECE1]"
            >
              <option value="append">Gộp thêm (Tập 1 + Tập 2)</option>
              <option value="replace">Thay mới cả Khối</option>
            </select>
            <button
              type="button"
              disabled={ocrLoading}
              onClick={() => imageInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/50 bg-[#131D2E] px-3 py-1 text-xs font-semibold text-sky-300 hover:bg-sky-950/50 disabled:opacity-50"
            >
              {ocrLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileImage className="h-3.5 w-3.5" />}
              <span>Chọn ảnh Mục lục</span>
            </button>
            <button
              type="button"
              disabled={ocrLoading || !tocInput.trim()}
              onClick={() => applyParsedTocText(tocInput, 'Bóc tách văn bản')}
              className="rounded-lg bg-sky-500 px-3 py-1 text-xs font-bold text-[#0B1320] hover:bg-sky-400 disabled:opacity-50"
            >
              Bóc tách vào Khối {selectedGrade}
            </button>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageFileChange}
              className="hidden"
            />
          </div>
        </div>

        <textarea
          rows={4}
          value={tocInput}
          onChange={(e) => setTocInput(e.target.value)}
          onPaste={handlePasteImage}
          placeholder="Bấm vào đây rồi nhấn Ctrl+V để dán ảnh Mục lục (Tập 1 hoặc Tập 2), hoặc gõ/dán văn bản dạng:&#10;CHƯƠNG I. HÀM SỐ LƯỢNG GIÁC&#10;Bài 1. Giá trị lượng giác của góc lượng giác 5"
          className="w-full rounded-xl border border-[#24324A] bg-[#131D2E] p-3 text-xs text-[#F1ECE1] placeholder:text-[#64748B] focus:border-[#E6C24A] focus:outline-none"
        />

        {statusMsg && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-950/30 px-3 py-2 text-xs text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{statusMsg}</span>
          </div>
        )}
      </div>

      {/* 6 Realm Zones Overview */}
      <div className="rounded-2xl border border-[#24324A] bg-[#131D2E]/70 p-4">
        <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold text-[#E6C24A]">
          <Database className="h-4 w-4" />
          <span>6 Vùng đất 3D liên kết 5 phân môn & Quảng trường Ánh sao buổi tối</span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {SIX_REALM_ZONES.map((z) => (
            <div key={z.id} className="rounded-xl border border-[#24324A] bg-[#0B1320]/80 p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">{z.branchVi}</span>
                <span className="rounded bg-[#131D2E] px-1.5 py-0.5 font-mono text-[10px] text-[#E6C24A]">
                  Vùng {z.order}/6
                </span>
              </div>
              <div className="mt-1 text-[11px] text-[#E6C24A]">{z.nameVi}</div>
              <div className="mt-0.5 text-[11px] text-[#94A3B8]">{z.landmarkVi}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Chapters & Lessons Tree */}
      {activeTree.chapters.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#2E4161] bg-[#131D2E]/50 p-8 text-center text-xs text-[#94A3B8]">
          Khối {selectedGrade} chưa có dữ liệu. Hãy chọn ảnh Mục lục ở khung trên (hoặc dán ảnh <strong className="text-[#E6C24A]">Ctrl+V</strong>) để bóc tách ngay vào Khối {selectedGrade}.
        </div>
      ) : (
        <div className="space-y-4">
          {activeTree.chapters.map((ch) => (
            <div key={ch.id} className="space-y-3 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] pb-2">
                <div>
                  <span className="mr-2 rounded bg-[#E6C24A]/15 px-2 py-0.5 text-[11px] font-bold text-[#E6C24A]">
                    {ch.code} · {ch.volume}
                  </span>
                  <span className="text-sm font-bold text-white">{ch.title}</span>
                </div>
                <span className="text-[11px] text-[#94A3B8]">{ch.lessons.length} bài</span>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {ch.lessons.map((ls) => {
                  const key = ch.id + ':' + ls.id;
                  return (
                    <div
                      key={ls.id}
                      className="space-y-2.5 rounded-xl border border-[#24324A] bg-[#0B1320]/85 p-3 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-semibold text-[#E6C24A]">{ls.code}: </span>
                          <span className="font-semibold text-white">{ls.title}</span>
                          {ls.pageRef && (
                            <span className="ml-1.5 text-[10px] text-[#94A3B8]">({ls.pageRef})</span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleReSuggestLessonTypes(ch.id, ls.id, ls.title, ls.branch)}
                          className="shrink-0 rounded border border-[#24324A] bg-[#131D2E] px-2 py-0.5 text-[10px] text-sky-300 hover:border-sky-400"
                        >
                          AI gợi ý lại
                        </button>
                      </div>

                      <ul className="space-y-1.5">
                        {ls.problemTypes.map((pt) => (
                          <li
                            key={pt.id}
                            className="flex items-center justify-between gap-2 rounded-lg border border-[#1E293B] bg-[#131D2E]/80 px-2.5 py-1.5"
                          >
                            <div className="min-w-0">
                              <div className="truncate text-[11px] text-[#F1ECE1]">{pt.title}</div>
                              <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-[#94A3B8]">
                                <span>{pt.aiSuggested ? 'AI điền sẵn' : 'Tự thêm'}</span>
                                <span>·</span>
                                <span className="font-mono text-[#E6C24A]">{pt.levels.join(' / ')}</span>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveProblemType(ch.id, ls.id, pt.id)}
                              aria-label="Xóa dạng toán"
                              className="rounded p-1 text-[#94A3B8] hover:bg-rose-950/50 hover:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>

                      <div className="flex items-center gap-1.5 pt-1">
                        <input
                          type="text"
                          value={newTypeTitle[key] || ''}
                          onChange={(e) => setNewTypeTitle((prev) => ({ ...prev, [key]: e.target.value }))}
                          placeholder="Thêm dạng toán mới cho bài này..."
                          className="flex-1 rounded-lg border border-[#24324A] bg-[#131D2E] px-2.5 py-1 text-[11px] text-[#F1ECE1] placeholder:text-[#64748B] focus:border-[#E6C24A] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddProblemType(ch.id, ls.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#E6C24A] px-2.5 py-1 text-[11px] font-bold text-[#0B1320]"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Thêm</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
