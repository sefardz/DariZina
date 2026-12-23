import { Download, FileCode2, Folder } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Locale } from '../types/darizina';

interface PkgFile {
  path: string;
  size: number;
  category: string;
}

interface PhpPackageExplorerProps {
  locale: Locale;
  onOpenInstaller: () => void;
}

export function PhpPackageExplorer({ locale, onOpenInstaller }: PhpPackageExplorerProps) {
  const [files, setFiles] = useState<PkgFile[]>([]);
  const [totalBytes, setTotalBytes] = useState(0);
  const [selectedPath, setSelectedPath] = useState<string>('');
  const [fileContent, setFileContent] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/php-files')
      .then((r) => r.json())
      .then((data) => {
        setFiles(data.files ?? []);
        setTotalBytes(data.totalBytes ?? 0);
        const first = data.files?.find((f: PkgFile) => f.path.endsWith('001_initial_schema.sql'))?.path ?? data.files?.[0]?.path ?? '';
        if (first) setSelectedPath(first);
        setLoading(false);
      })
      .catch(() => {
        setError('Unable to read PHP package directory.');
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!selectedPath) return;
    fetch(`/api/php-file?path=${encodeURIComponent(selectedPath)}`)
      .then((r) => r.json())
      .then((data) => setFileContent(data.content ?? ''))
      .catch(() => setFileContent('// Error loading file content.'));
  }, [selectedPath]);

  const formatSize = (bytes: number) =>
    bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;

  return (
    <section className="mx-auto max-w-7xl px-6 py-14 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#0D2F26]/10 pb-8 dark:border-[#C9A86C]/15">
        <div>
          <p className="text-xs font-medium text-[#A5824B] dark:text-[#C9A86C]">
            PHP 8.2+ · PDO MySQL InnoDB · Vanilla HTML5 / CSS3 / JS · Zero Composer / Node.js
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-[#0D2F26] dark:text-[#F1EDE5]">
            {locale === 'ar' ? 'حزمة PHP 8.2+ / MySQL الجاهزة للتحميل' : 'Package commercial PHP 8.2+ / MySQL'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#52615B] dark:text-[#A6B4AD]">
            {locale === 'ar'
              ? 'ملفات المصدر الفعلية الجاهزة للرفع على استضافة cPanel أو DirectAdmin مع معالج التثبيت وقاعدة بيانات مستقلة لكل متجر.'
              : 'Archive source native prête à être déployée sur hébergement partagé Apache / cPanel / DirectAdmin avec 33 tables InnoDB et 58 wilayas.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onOpenInstaller}
            className="rounded-lg border border-[#0D2F26]/20 px-4 py-2.5 text-sm font-medium hover:bg-[#F2EDE3] dark:border-[#C9A86C]/30 dark:hover:bg-[#162C25] whitespace-nowrap cursor-pointer"
          >
            {locale === 'ar' ? 'معاينة معالج التثبيت' : 'Aperçu installateur'}
          </button>
          <a
            href="/api/download-php-zip"
            className="inline-flex items-center gap-2 rounded-lg bg-[#0D2F26] px-5 py-2.5 text-sm font-medium text-[#FAF8F4] hover:bg-[#134235] dark:bg-[#C9A86C] dark:text-[#0B1714] whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            darizina-php-v1.0.0.zip ({files.length} fichiers · {formatSize(totalBytes)})
          </a>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800">{error}</div>
      )}

      {loading ? (
        <p className="text-sm text-[#52615B]">Chargement de l’arborescence...</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="max-h-[560px] overflow-y-auto rounded-xl border border-[#0D2F26]/10 bg-white p-3 lg:col-span-4 dark:border-[#C9A86C]/15 dark:bg-[#11221D]">
            <div className="mb-2 flex items-center gap-2 px-2 py-1 text-xs font-semibold text-[#52615B] dark:text-[#A6B4AD]">
              <Folder className="h-3.5 w-3.5" />
              darizina/ ({files.length})
            </div>
            <div className="space-y-0.5">
              {files.map((f) => (
                <button
                  key={f.path}
                  type="button"
                  onClick={() => setSelectedPath(f.path)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-start text-xs font-mono cursor-pointer ${
                    selectedPath === f.path
                      ? 'bg-[#0D2F26] text-[#FAF8F4] dark:bg-[#C9A86C] dark:text-[#0B1714]'
                      : 'text-[#17211D] hover:bg-[#F2EDE3] dark:text-[#F1EDE5] dark:hover:bg-[#162C25]'
                  }`}
                >
                  <span className="truncate flex items-center gap-1.5">
                    <FileCode2 className="h-3.5 w-3.5 shrink-0 opacity-75" />
                    {f.path}
                  </span>
                  <span className="shrink-0 opacity-70">{formatSize(f.size)}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col overflow-hidden rounded-xl border border-[#0D2F26]/10 bg-[#0F1E1A] text-[#E6ECE9] lg:col-span-8 dark:border-[#C9A86C]/20">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 font-mono text-xs text-[#C9A86C]">
              <span>{selectedPath}</span>
              <span className="opacity-70">Read-only preview</span>
            </div>
            <pre className="max-h-[520px] flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed">
              <code>{fileContent}</code>
            </pre>
          </div>
        </div>
      )}
    </section>
  );
}
