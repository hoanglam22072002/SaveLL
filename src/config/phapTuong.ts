import {balance} from './balance';

/** D-27 — Pháp tướng: ảnh vẽ bằng Gemini trên nền đen, hiển thị bằng mix-blend-mode: screen (nền đen thành trong suốt). */
export type PhapTuongDef = (typeof balance.phapTuong)[number];

export const PHAP_TUONG = balance.phapTuong as readonly PhapTuongDef[];

export function phapTuongDef(id: string | null | undefined): PhapTuongDef | undefined {
  return id ? PHAP_TUONG.find((p) => p.id === id) : undefined;
}

export function phapTuongImage(id: string): string {
  return `/assets/ngoai-hinh/phap-tuong/${id}.webp`;
}
