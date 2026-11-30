/** Returns the topic label for the current UI language (labelHe in learnChinese mode, falling back to labelZh/label). */
export function topicLabel(
  meta: { labelZh?: string; labelHe?: string; label?: string } | undefined,
  isChineseMode: boolean,
  fallback = '',
): string {
  if (!meta) return fallback
  if (isChineseMode) return meta.labelHe ?? meta.label ?? meta.labelZh ?? fallback
  return meta.labelZh ?? meta.label ?? fallback
}
