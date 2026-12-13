import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Aurelia Lyceum — Học viện Tri thức Ánh kim',
    short_name: 'Aurelia Lyceum',
    description:
      'Nền tảng Giáo dục Toán học 3D Thần thoại Hy Lạp, Khảo thí Ma trận hai chiều & AI 8 Tầng.',
    start_url: '/realm',
    display: 'standalone',
    background_color: '#0B1320',
    theme_color: '#E6C24A',
    lang: 'vi',
  };
}
