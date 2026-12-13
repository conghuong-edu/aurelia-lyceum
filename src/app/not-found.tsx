import Link from 'next/link';
import { Compass, Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="mx-auto my-14 max-w-lg rounded-xl border border-[#2E4161] bg-[#131D2E] p-8 text-center shadow-2xl space-y-4">
      <div className="font-mono text-4xl font-bold text-[#E6C24A]">404</div>
      <h1 className="al-heading text-[#F1ECE1]">Không tìm thấy Đền đài hoặc Trang yêu cầu</h1>
      <p className="al-body text-[#C7D4E6]">
        Đường dẫn này không tồn tại hoặc đã được di chuyển trong Học viện Aurelia Lyceum.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/realm"
          className="al-label inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-4 py-2 font-bold text-[#0B1320] hover:bg-[#F3D35E]"
        >
          <Compass className="h-4 w-4" />
          Vào Vương quốc 3D
        </Link>
        <Link
          href="/"
          className="al-label inline-flex items-center gap-1.5 rounded-lg border border-[#33486B] bg-[#0B1320] px-4 py-2 text-[#F1ECE1] hover:border-[#E6C24A]"
        >
          <Home className="h-4 w-4 text-[#E6C24A]" />
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}
