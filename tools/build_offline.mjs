// 离线版：放 U 盘、拷到教室电脑上，双击 PhyChem LiveLab.html 就能用，不用联网，也不用开服务器。
// 双击打开的网页（file://）不能加载模块文件、不能 fetch 本地文件，所以：vite build --mode offline 把代码打成一个文件，
// 书的目录、封面、pdf.js 的字库和解码器打包进代码（tools/offline_data.mjs），最后连同样式一起塞进一个 HTML。
// 教材 PDF 太大（5 册约 81 MB），塞进 HTML 会超过 25 MiB 上限又加载很慢；改为同目录 books/<id>.js 按需加载：
// 每本 PDF 转成 base64 放进 <script>（file:// 下 script 能读同目录文件，fetch 不能），由 PageSource 的 bundledPdf 取用。
// 用法：node tools/build_offline.mjs
//   分科包 → dist-offline/<科目>/ + public/offline-<科目>.{html,zip}
//   全册多文件版 → 根目录 PhyChem-LiveLab-离线版.html + books/<id>.js + public/PhyChem-LiveLab-离线版.zip
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { visibleBooks } from './release-books.mjs';
import fs from 'fs';
import zlib from 'zlib';
import { OFFLINE_README } from '../src/home/offlineReadme.js';
import { OFFLINE_SUBJECTS, includesBook, offlineFolder, offlinePath, offlineZipName } from '../src/home/offlineSubjects.js';

const run = promisify(execFile);
const deflate = promisify(zlib.deflateRaw);
const MiB = 1024 * 1024;
const format = (bytes) => `${(bytes / MiB).toFixed(2)} MiB`;
const HTML_NAME = 'PhyChem LiveLab.html';

async function viteBuild(dir, books) {
  await run(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--configLoader', 'native', '--mode', 'offline', '--outDir', dir, '--logLevel', 'warn'], {
    env: { ...process.env, NODE_OPTIONS: '', ...(books ? { LB_OFFLINE_BOOKS: books } : {}) },
  });
}

async function buildSubject(subject) {
  const ids = visibleBooks.filter(book => includesBook(subject, book)).map(book => book.id);
  const dir = `dist-offline/${subject.slug}`;
  if (!ids.length) {
    for (const ext of ['html', 'zip']) fs.rmSync(`public${offlinePath(subject, ext)}`, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
    return;
  }
  await viteBuild(dir, ids.join(','));
  const html = Buffer.from(inlineHtml(dir), 'utf8');
  if (!subject.bookId) checkSize(subject, 'HTML', html.length);
  const folder = offlineFolder(subject);
  const zip = await zipFiles([
    { name: `${folder}/${HTML_NAME}`, data: html },
    { name: `${folder}/打开说明.txt`, data: Buffer.from(OFFLINE_README, 'utf8') },
  ]);
  checkSize(subject, 'ZIP', zip.length);
  fs.rmSync(`${dir}/assets`, { recursive: true, force: true });
  fs.rmSync(`${dir}/index.html`, { force: true });
  fs.writeFileSync(`${dir}/${HTML_NAME}`, html);
  fs.writeFileSync(`${dir}/${offlineZipName(subject)}`, zip);
  console.log(`${subject.label}离线版（${ids.length} 册）：HTML ${format(html.length)}，ZIP ${format(zip.length)}`);
  // 英语含朗读，未压缩的 HTML 可能超过 Pages 限额；网站只分发该册 ZIP。
  const publicHtml = `public${offlinePath(subject, 'html')}`;
  if (subject.bookId) fs.rmSync(publicHtml, { force: true });
  else fs.copyFileSync(`${dir}/${HTML_NAME}`, publicHtml);
  fs.copyFileSync(`${dir}/${offlineZipName(subject)}`, `public${offlinePath(subject, 'zip')}`);
}

// 全册多文件版：所有 5 册的物理/化学都在一个目录里，教材按册放 books/<id>.js。
async function buildFull() {
  const dir = 'dist-offline/full';
  await viteBuild(dir);                          // 不传 LB_OFFLINE_BOOKS：打进全部书目
  const html = Buffer.from(inlineHtml(dir), 'utf8');
  fs.rmSync(`${dir}/assets`, { recursive: true, force: true });
  fs.rmSync(`${dir}/index.html`, { force: true });
  fs.writeFileSync(`${dir}/${HTML_NAME}`, html);

  const files = [
    { name: `PhyChem-LiveLab-离线版/${HTML_NAME}`, data: html },
    { name: 'PhyChem-LiveLab-离线版/打开说明.txt', data: Buffer.from(OFFLINE_README, 'utf8') },
  ];
  fs.mkdirSync('books', { recursive: true });         // 项目根目录：双击根目录 HTML 就能读到教材
  fs.mkdirSync(`${dir}/books`, { recursive: true });  // dist-offline/full 里留一份可直接打开的多文件网页
  let pdfBytes = 0;
  for (const book of visibleBooks) {
    const pdf = `public${book.base}textbook.pdf`;
    if (!fs.existsSync(pdf)) continue;
    const data = fs.readFileSync(pdf).toString('base64');
    pdfBytes += data.length;
    const js = Buffer.from(`window.__LB_PDF__=window.__LB_PDF__||{};window.__LB_PDF__[${JSON.stringify(book.id)}]={data:${JSON.stringify(data)}};`, 'utf8');
    fs.writeFileSync(`books/${book.id}.js`, js);
    fs.writeFileSync(`${dir}/books/${book.id}.js`, js);
    files.push({ name: `PhyChem-LiveLab-离线版/books/${book.id}.js`, data: js });
  }
  const zip = await zipFiles(files);
  fs.writeFileSync(`${dir}/PhyChem-LiveLab-离线版.zip`, zip);
  fs.copyFileSync(`${dir}/PhyChem-LiveLab-离线版.zip`, 'public/PhyChem-LiveLab-离线版.zip');
  fs.writeFileSync('PhyChem-LiveLab-离线版.html', html);
  console.log(`全册离线版（${visibleBooks.length} 册）：主 HTML ${format(html.length)}，教材 ${format(pdfBytes)}，ZIP ${format(zip.length)}`);
}

// 等所有包都收尾再退出，失败后重试时不会撞上上一轮的写入。
const results = await Promise.allSettled(OFFLINE_SUBJECTS.map(buildSubject));
const errors = results.filter(r => r.status === 'rejected').map(r => r.reason);
if (errors.length) throw new AggregateError(errors, '分科离线版构建失败');
await buildFull();
for (const extension of ['html', 'zip']) fs.rmSync(`public/offline.${extension}`, { force: true });

function inlineHtml(dir) {
  let html = fs.readFileSync(`${dir}/index.html`, 'utf8');
  const js = [], css = [];
  html = html.replace(/<script type="module" crossorigin src="\.\/(assets\/[^"]+\.js)"><\/script>/g, (_, f) => { js.push(f); return ''; });
  html = html.replace(/<link rel="stylesheet" crossorigin href="\.\/(assets\/[^"]+\.css)">/g, (_, f) => { css.push(f); return ''; });
  if (js.length !== 1) throw new Error(`应该正好一个 JS 文件，实际 ${js.length} 个`);
  const code = fs.readFileSync(`${dir}/${js[0]}`, 'utf8').replace(/<\/(script)/gi, '<\\/$1');          // 代码里的 </script> 不能提前结束标签
  html = html.replace('</head>', () => `${css.map((f) => `<style>${fs.readFileSync(`${dir}/${f}`, 'utf8')}</style>`).join('')}\n</head>`);
  return html.replace('</body>', () => `<script type="module">${code}</script>\n</body>`);
}

function checkSize(subject, type, bytes) {
  if (bytes > 25 * MiB) throw new Error(`${subject.label}离线版 ${type}（${format(bytes)}）超过网站单个文件 25 MiB 的上限`);
}

async function zipFiles(files) {
  const d = new Date(), time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  const parts = [], dirs = [];
  let offset = 0;
  for (const f of files) {
    const name = Buffer.from(f.name, 'utf8'), crc = zlib.crc32(f.data), body = await deflate(f.data, { level: 9 });
    const h = Buffer.alloc(30);          // 本地文件头：版本 2.0、UTF-8 文件名、deflate
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(8, 8); h.writeUInt16LE(time, 10); h.writeUInt16LE(date, 12);
    h.writeUInt32LE(crc, 14); h.writeUInt32LE(body.length, 18); h.writeUInt32LE(f.data.length, 22); h.writeUInt16LE(name.length, 26);
    parts.push(h, name, body);
    const c = Buffer.alloc(46);          // 目录项
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(8, 10); c.writeUInt16LE(time, 12); c.writeUInt16LE(date, 14);
    c.writeUInt32LE(crc, 16); c.writeUInt32LE(body.length, 20); c.writeUInt32LE(f.data.length, 24); c.writeUInt16LE(name.length, 28); c.writeUInt32LE(offset, 42);
    dirs.push(c, name);
    offset += 30 + name.length + body.length;
  }
  const dirSize = dirs.reduce((s, x) => s + x.length, 0), e = Buffer.alloc(22);          // 目录结尾
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(dirSize, 12); e.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, ...dirs, e]);
}
