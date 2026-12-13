'use client';

import React, { useMemo, useState } from 'react';
import * as THREE from 'three';
import type { LuadrawPrimitiveType, LuadrawSceneDescriptor } from '@/modules/latex-engine/luadraw-bridge';
import { sanitizeAureliaSvg } from '@/modules/latex-engine/sanitizer';

interface Props {
  scene: LuadrawSceneDescriptor;
}

function buildPrimitiveWireframe(primitive: LuadrawPrimitiveType): {
  vertices: THREE.Vector3[];
  edges: Array<[number, number]>;
} {
  if (primitive === 'pyramid') {
    return {
      vertices: [
        new THREE.Vector3(-1, -0.8, -1),
        new THREE.Vector3(1, -0.8, -1),
        new THREE.Vector3(1, -0.8, 1),
        new THREE.Vector3(-1, -0.8, 1),
        new THREE.Vector3(0, 1.15, 0),
      ],
      edges: [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [0, 4], [1, 4], [2, 4], [3, 4],
      ],
    };
  }
  if (primitive === 'prism') {
    return {
      vertices: [
        new THREE.Vector3(-1, -0.9, -0.6),
        new THREE.Vector3(1, -0.9, -0.6),
        new THREE.Vector3(0, -0.9, 1.0),
        new THREE.Vector3(-1, 0.9, -0.6),
        new THREE.Vector3(1, 0.9, -0.6),
        new THREE.Vector3(0, 0.9, 1.0),
      ],
      edges: [
        [0, 1], [1, 2], [2, 0],
        [3, 4], [4, 5], [5, 3],
        [0, 3], [1, 4], [2, 5],
      ],
    };
  }
  if (primitive === 'cone' || primitive === 'cylinder' || primitive === 'sphere') {
    const segs = 12;
    const vertices: THREE.Vector3[] = [];
    const edges: Array<[number, number]> = [];
    if (primitive === 'cone') {
      for (let i = 0; i < segs; i += 1) {
        const a = (i / segs) * Math.PI * 2;
        vertices.push(new THREE.Vector3(Math.cos(a), -0.9, Math.sin(a)));
        edges.push([i, (i + 1) % segs]);
      }
      const apexIdx = vertices.length;
      vertices.push(new THREE.Vector3(0, 1.15, 0));
      for (let i = 0; i < segs; i += 3) edges.push([i, apexIdx]);
      return { vertices, edges };
    }
    if (primitive === 'cylinder') {
      for (let i = 0; i < segs; i += 1) {
        const a = (i / segs) * Math.PI * 2;
        vertices.push(new THREE.Vector3(Math.cos(a), -0.9, Math.sin(a)));
        vertices.push(new THREE.Vector3(Math.cos(a), 0.9, Math.sin(a)));
        edges.push([i * 2, ((i + 1) % segs) * 2]);
        edges.push([i * 2 + 1, ((i + 1) % segs) * 2 + 1]);
        if (i % 3 === 0) edges.push([i * 2, i * 2 + 1]);
      }
      return { vertices, edges };
    }
    // Sphere latitude/longitude rings
    for (let i = 0; i < segs; i += 1) {
      const a = (i / segs) * Math.PI * 2;
      vertices.push(new THREE.Vector3(Math.cos(a), 0, Math.sin(a)));
      edges.push([i, (i + 1) % segs]);
    }
    const base = vertices.length;
    for (let i = 0; i < segs; i += 1) {
      const a = (i / segs) * Math.PI * 2;
      vertices.push(new THREE.Vector3(Math.cos(a), Math.sin(a), 0));
      edges.push([base + i, base + ((i + 1) % segs)]);
    }
    return { vertices, edges };
  }
  // Default cube
  return {
    vertices: [
      new THREE.Vector3(-0.9, -0.9, -0.9),
      new THREE.Vector3(0.9, -0.9, -0.9),
      new THREE.Vector3(0.9, 0.9, -0.9),
      new THREE.Vector3(-0.9, 0.9, -0.9),
      new THREE.Vector3(-0.9, -0.9, 0.9),
      new THREE.Vector3(0.9, -0.9, 0.9),
      new THREE.Vector3(0.9, 0.9, 0.9),
      new THREE.Vector3(-0.9, 0.9, 0.9),
    ],
    edges: [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ],
  };
}

export function LuadrawHybridCard({ scene }: Props) {
  const [rotY, setRotY] = useState(0.55);
  const [rotX, setRotX] = useState(0.35);
  const [droppedSvg, setDroppedSvg] = useState<string | null>(null);
  const [droppedImageUrl, setDroppedImageUrl] = useState<string | null>(null);
  const [showCode, setShowCode] = useState(false);

  const projected = useMemo(() => {
    const { vertices, edges } = buildPrimitiveWireframe(scene.primitive);
    const euler = new THREE.Euler(rotX, rotY, 0, 'YXZ');
    const pts = vertices.map((v) => {
      const p = v.clone().applyEuler(euler);
      const scale = 125 / (4.2 - p.z);
      return { x: 140 + p.x * scale, y: 110 - p.y * scale, z: p.z };
    });
    return { pts, edges };
  }, [scene.primitive, rotX, rotY]);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (file.type === 'image/svg+xml' || file.name.endsWith('.svg')) {
      const reader = new FileReader();
      reader.onload = () => {
        setDroppedImageUrl(null);
        setDroppedSvg(sanitizeAureliaSvg(String(reader.result ?? '')));
      };
      reader.readAsText(file);
    } else if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        setDroppedSvg(null);
        setDroppedImageUrl(String(reader.result ?? ''));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    handleFile(e.dataTransfer.files?.[0]);
  };

  return (
    <div className="my-2 rounded-xl border border-[#24324A] bg-[#0B1320]/90 p-3.5 text-[#F1ECE1]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] pb-2">
        <div className="flex items-center gap-2">
          <span className="rounded bg-[#E6C24A]/15 px-2 py-0.5 text-xs font-semibold text-[#E6C24A]">
            luadraw 3D
          </span>
          <span className="text-sm font-medium">{scene.title}</span>
        </div>
        <button
          type="button"
          onClick={() => setShowCode((v) => !v)}
          className="text-xs text-[#E6C24A] hover:underline"
        >
          {showCode ? 'Ẩn mã luadraw' : 'Xem mã luadraw'}
        </button>
      </div>

      {droppedSvg ? (
        <div className="mt-3 overflow-x-auto" dangerouslySetInnerHTML={{ __html: droppedSvg }} />
      ) : droppedImageUrl ? (
        <div
          className="mt-3 h-56 w-full rounded-lg border border-[#24324A] bg-[#131D2E] bg-contain bg-center bg-no-repeat"
          style={{ backgroundImage: 'url("' + droppedImageUrl + '")' }}
          role="img"
          aria-label="Ảnh luadraw đã tải lên"
        />
      ) : scene.mode === 'three_preview' ? (
        <div className="mt-3 flex flex-col items-center gap-2 sm:flex-row">
          <svg
            viewBox="0 0 280 220"
            className="w-full max-w-[280px] rounded-lg border border-[#24324A] bg-[#131D2E]"
            role="img"
            aria-label={'Hình 3D ' + scene.primitive}
          >
            {projected.edges.map(([a, b], idx) => {
              const pa = projected.pts[a];
              const pb = projected.pts[b];
              const avgZ = (pa.z + pb.z) / 2;
              return (
                <line
                  key={idx}
                  x1={pa.x.toFixed(1)}
                  y1={pa.y.toFixed(1)}
                  x2={pb.x.toFixed(1)}
                  y2={pb.y.toFixed(1)}
                  stroke={avgZ < 0 ? '#38BDF8' : '#E6C24A'}
                  strokeWidth={avgZ < 0 ? 1.2 : 2}
                  strokeDasharray={avgZ < 0 ? '4 3' : undefined}
                />
              );
            })}
          </svg>
          <div className="flex flex-col gap-2 text-xs text-[#F1ECE1]/80">
            <label className="flex flex-col gap-1">
              Xoay ngang (Y)
              <input
                type="range"
                min={-3.14}
                max={3.14}
                step={0.05}
                value={rotY}
                onChange={(e) => setRotY(Number(e.target.value))}
                className="accent-[#E6C24A]"
              />
            </label>
            <label className="flex flex-col gap-1">
              Góc nghiêng (X)
              <input
                type="range"
                min={-1.4}
                max={1.4}
                step={0.05}
                value={rotX}
                onChange={(e) => setRotX(Number(e.target.value))}
                className="accent-[#E6C24A]"
              />
            </label>
            <p className="text-[11px] text-[#94A3B8]">
              Khối cơ bản ({scene.primitive}) render tức thì 0đ qua Three.js.
            </p>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="mt-3 rounded-lg border border-dashed border-[#E6C24A]/60 bg-[#131D2E]/80 p-4 text-center"
        >
          <p className="text-sm font-medium text-[#E6C24A]">
            Phát hiện phép dựng 3D chuyên sâu: {scene.complexReasons.join(', ')}
          </p>
          <p className="mt-1 text-xs text-[#F1ECE1]/75">
            Kéo-thả tệp ảnh <strong>.SVG</strong> hoặc <strong>.PNG</strong> đã biên dịch từ LuaLaTeX vào khung này để thay thế ngay.
          </p>
          <label className="mt-3 inline-block cursor-pointer rounded-md border border-[#E6C24A]/60 bg-[#0B1320] px-3 py-1.5 text-xs font-medium text-[#E6C24A] hover:bg-[#E6C24A]/10">
            Chọn tệp SVG / PNG
            <input
              type="file"
              accept=".svg,image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </label>
        </div>
      )}

      {showCode && (
        <pre className="al-scrollbar mt-2 max-h-40 overflow-auto rounded bg-[#131D2E] p-2.5 text-[12px] text-[#F1ECE1]/90">
          {scene.rawCode}
        </pre>
      )}
    </div>
  );
}
