// Small helpers used in the views

// 2048 -> "2 KB", 3_500_000 -> "3.3 MB"
function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let size = bytes / 1024;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${size < 10 ? size.toFixed(1).replace(/\.0$/, '') : Math.round(size)} ${units[unit]}`;
}

// "Dec 13, 2026"
function formatDate(date) {
  return date.toLocaleDateString('en-US', { dateStyle: 'medium' });
}

// "Dec 13, 2026, 10:18 AM"
function formatDateTime(date) {
  return date.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
}

// What kind of file this is, for its icon: "image/png" -> { key: 'image', label: 'IMG' }
function fileKind(mimeType) {
  if (mimeType.startsWith('image/')) return { key: 'image', label: 'IMG' };
  if (mimeType === 'application/pdf') return { key: 'pdf', label: 'PDF' };
  if (mimeType.startsWith('text/') || mimeType === 'application/json') return { key: 'text', label: 'TXT' };
  return { key: 'other', label: 'FILE' };
}

module.exports = { formatSize, formatDate, formatDateTime, fileKind };
