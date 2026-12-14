// 反馈、社区与 GitHub 入口已移除：本项目是离线教学工具，不含外链、统计脚本与联网反馈。
// 保留 lessonCommunity 的空实现，兼容 src/live/LiveLayer.js 的调用和关闭时的清理逻辑。
import { h } from './Panel.js';

export function lessonCommunity() {
  return h('div', { class: 'lesson-community' });
}
