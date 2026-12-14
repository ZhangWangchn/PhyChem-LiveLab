export const OFFLINE_SUBJECTS = [
  { slug: 'physics', label: '物理', htmlMB: 15, zipMB: 8 },
  { slug: 'chemistry', label: '化学', htmlMB: 15, zipMB: 8 },
];

export function includesBook(pack, book) {
  return pack.bookId ? pack.bookId === book.id : pack.label === book.title.split(' ')[0];
}

export const offlinePath = (subject, extension) => `/offline-${subject.slug}.${extension}`;
export const offlineFolder = (subject) => `PhyChem LiveLab-${subject.label}`;
export const offlineHtmlName = () => 'PhyChem LiveLab.html';
export const offlineZipName = (...subjects) => `PhyChem LiveLab（${subjects.map(({ label }) => label).join('、')}离线版）.zip`;
