/**
 * 記事・地域ガイド共通インライン強調記法
 *   ==テキスト== → 黄色マーカー（<mark class="hl-mark">）
 *   !!テキスト!! → 赤字の注意（<span class="hl-red">）
 *   **テキスト** → 太字ラベル（<span class="hl-bold">）
 */
const MARK = /==([\s\S]*?)==/g;
const RED = /!!([\s\S]*?)!!/g;
const BOLD = /\*\*([\s\S]*?)\*\*/g;

/** 強調記法を取り除き中身だけを返す（JSON-LD・meta 等のプレーンテキスト用） */
export function stripInlineMarkup(text: string): string {
  return text.replace(MARK, '$1').replace(RED, '$1').replace(BOLD, '$1');
}

const escapeHtml = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/** HTML エスケープ後に強調記法だけをタグへ変換する（set:html 用・XSS 安全） */
export function renderInlineMarkup(text: string): string {
  return escapeHtml(text)
    .replace(MARK, '<mark class="hl-mark">$1</mark>')
    .replace(RED, '<span class="hl-red">$1</span>')
    .replace(BOLD, '<span class="hl-bold">$1</span>');
}
