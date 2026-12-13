'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="vi">
      <body className="flex min-h-screen items-center justify-center bg-[#0B1320] p-6 text-[#F1ECE1]">
        <div className="w-full max-w-md rounded-xl border border-[#2E4161] bg-[#131D2E] p-6 text-center space-y-4">
          <h1 className="text-xl font-bold text-[#E6C24A]">Aurelia Lyceum — Recovery Mode</h1>
          <p className="text-sm text-[#C7D4E6]">
            Hệ thống vừa gặp lỗi ngoài dự kiến. Vui lòng thử tải lại ứng dụng.
          </p>
          {error.digest && (
            <p className="font-mono text-xs text-[#B8C7DC]">Digest: {error.digest}</p>
          )}
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-lg bg-[#E6C24A] px-5 py-2 text-sm font-bold text-[#0B1320] hover:bg-[#F3D35E]"
          >
            Tải lại / Reload
          </button>
        </div>
      </body>
    </html>
  );
}
