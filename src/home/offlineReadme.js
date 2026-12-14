import { offlineHtmlName } from './offlineSubjects.js';

// 打开说明用 UTF-8 BOM，方便 Windows 记事本识别中文。
function readme(open) {
  return [
    '\uFEFFPhyChem LiveLab 离线版', '',
    '1. 将整个压缩包解压到电脑或 U 盘，不要直接在压缩包内打开。',
    `2. ${open}`,
    '3. 微信、QQ、网盘里的文件预览不能运行实验，请先下载到电脑。',
    '4. books 文件夹里是内置的人教版教材，必须与 HTML 放在同一目录；转发时发送整个压缩包。',
    '5. 打开书就会显示内置教材的原书页；实验不依赖网络，可以离线操作。',
    '6. 这是下载时的内容快照，更新后请回网站重新下载：',
    '',
  ].join('\r\n');
}

export const OFFLINE_README = readme('右键 PhyChem LiveLab 离线版 HTML，选择“打开方式”→新版 Microsoft Edge 或 Google Chrome。');
export const offlinePackReadme = (subjects) => readme([
  '每个科目或英语分册一个 HTML 文件，双击对应的文件就能打开，不用联网。',
  ...subjects.map((subject) => `   双击“${offlineHtmlName(subject)}”打开${subject.label}。`),
  '   可以右键文件，选择“打开方式”→新版 Microsoft Edge 或 Google Chrome。',
].join('\r\n'));
