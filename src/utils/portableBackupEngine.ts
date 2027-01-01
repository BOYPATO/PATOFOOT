import { GameSave } from '../types/game';
import {
  CareerSaveKey,
  compactGameSaveForStorage,
  loadCareerSave,
  validateAndParseImportedSaveJson,
} from './saveStorageEngine';

export interface PortableBackupResult {
  ok: boolean;
  compressed: boolean;
  originalBytes: number;
  exportedBytes: number;
  filename: string;
}

export function formatBackupByteSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1800);
}

/**
 * Exports a GameSave as a compact gzip-compressed .json.gz archive (typically 80–85% smaller)
 * using the browser's native CompressionStream API, falling back transparently to .json.
 */
export async function downloadSaveAsCompactBackup(
  save: GameSave,
  fileTag?: string
): Promise<PortableBackupResult> {
  try {
    const exported: GameSave = {
      ...compactGameSaveForStorage(save),
      savedAt: new Date().toLocaleString('pt-BR'),
    };
    const jsonString = JSON.stringify(exported);
    const rawBytes = new TextEncoder().encode(jsonString);
    const suffix = fileTag ? `_${fileTag}` : '';
    const baseName = `patofoot_${save.userClubId}_ano${save.currentSeasonYear}${suffix}`;

    if (typeof CompressionStream === 'function') {
      const stream = new Blob([rawBytes]).stream().pipeThrough(new CompressionStream('gzip'));
      const gzBlob = await new Response(stream).blob();
      const filename = `${baseName}.json.gz`;
      triggerBlobDownload(gzBlob, filename);
      return {
        ok: true,
        compressed: true,
        originalBytes: rawBytes.byteLength,
        exportedBytes: gzBlob.size,
        filename,
      };
    }

    const jsonBlob = new Blob([rawBytes], { type: 'application/json;charset=utf-8' });
    const filename = `${baseName}.json`;
    triggerBlobDownload(jsonBlob, filename);
    return {
      ok: true,
      compressed: false,
      originalBytes: rawBytes.byteLength,
      exportedBytes: jsonBlob.size,
      filename,
    };
  } catch {
    return {
      ok: false,
      compressed: false,
      originalBytes: 0,
      exportedBytes: 0,
      filename: '',
    };
  }
}

export async function exportSlotAsCompactBackup(
  key: CareerSaveKey
): Promise<PortableBackupResult> {
  const save = await loadCareerSave(key);
  if (!save) {
    return {
      ok: false,
      compressed: false,
      originalBytes: 0,
      exportedBytes: 0,
      filename: '',
    };
  }
  const tag = key.replace('brasfoot_', '');
  return downloadSaveAsCompactBackup(save, tag);
}

/**
 * Reads either a gzip-compressed (.json.gz) or plain (.json) backup file,
 * automatically detecting gzip magic bytes (0x1f 0x8b), and validates the GameSave payload.
 */
export async function readAndParsePortableBackupFile(file: File): Promise<{
  ok: boolean;
  save?: GameSave;
  error?: string;
  wasCompressed?: boolean;
}> {
  const MAX_RAW_BACKUP_BYTES = 24 * 1024 * 1024;
  if (!file || file.size === 0) {
    return { ok: false, error: 'O arquivo selecionado está vazio.' };
  }
  if (file.size > MAX_RAW_BACKUP_BYTES) {
    return { ok: false, error: 'Backup acima do limite de 24 MB.' };
  }

  try {
    const buffer = await file.arrayBuffer();
    const view = new Uint8Array(buffer);
    const isGzip = view.length >= 2 && view[0] === 0x1f && view[1] === 0x8b;

    let rawText: string;
    if (isGzip) {
      if (typeof DecompressionStream !== 'function') {
        return {
          ok: false,
          error: 'Seu navegador não suporta descompactação .json.gz. Use um backup .json.',
        };
      }
      const decompressedStream = new Blob([buffer])
        .stream()
        .pipeThrough(new DecompressionStream('gzip'));
      rawText = await new Response(decompressedStream).text();
    } else {
      rawText = new TextDecoder('utf-8').decode(view);
    }

    const parsed = validateAndParseImportedSaveJson(rawText);
    return { ...parsed, wasCompressed: isGzip };
  } catch {
    return {
      ok: false,
      error: 'Não foi possível ler o arquivo de backup. Verifique se o arquivo não está corrompido.',
    };
  }
}
