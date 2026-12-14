# PhyChem LiveLab

**纸上得来，不再浅。**<br>
让初中物理、化学的课本活起来：在书页上，亲手探索实验。

本项目基于 [derekfuture/livebook](https://github.com/derekfuture/livebook) 裁剪而来，只保留 **人教版初中物理（八上 / 八下 / 九全）与初中化学（九上 / 九下）** 的实验活页；书桌、翻页、3D 实验、目录检索、PDF 导入、离线包等全部使用效果与交互与原项目保持一致。

物理，是亲手做的实验<br>
化学，是看得见的分子

人教版初中 5 册 · 130 张活页（其中 102 张已实现，28 张为占位计划）

---

### 开发

```bash
npm install
npm run dev        # http://127.0.0.1:5188
```

一张活页一个文件，在 `src/lessons/`，共享器材在 `src/lessons/kit/`。书目目录是 `src/content/books.json`（只列本项目 5 册），版本信息在 `src/content/editions.js`，学科配置在 `src/content/index.js`，学科开关在 `src/features.js`。做课先读 `docs/design/` 里的 `QUALITY.md` 和对应学科的 `DESIGN-物理.md` / `DESIGN-化学.md`。质检和发布用 `tools/qa.mjs`、`tools/deploy.sh`。

### 教材与封面

5 册人教版教材 PDF 已内置在 `public/books/<id>/textbook.pdf`，对应的课本封面在同级 `hi|lo|mid/000.jpg`。打开书时优先用这份内置教材渲染原书页；也可以在右上角“导入课本”换成自己手里的同版 PDF（只在本机使用）。

### 离线版

`PhyChem-LiveLab-离线版.html` 可直接双击打开；教材较大，按册放在同目录的 `books/<id>.js`，**转发或拷贝时 HTML 和 books 文件夹要在一起**。也可下载 `public/PhyChem-LiveLab-离线版.zip`（已打包好）。二者都无需联网、无需服务器。重新生成：`node tools/build_offline.mjs`。

从上游同步时，只取初中物理、化学相关的活页与书页资源，不要恢复其他学科的书目、入口和离线包配置。

### 许可

[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans)。教材版权归出版社，内置的教材 PDF 与封面仅供个人学习使用，不得商用或再分发。

本项目为 derekfuture/livebook 的改编作品，保留原作者署名并按相同协议共享，不得商用。页面不含外链、统计脚本与网络请求。

<details>
<summary>已支持的教材（初中 5 册）</summary>

人教版 2024 年版，依据 2022 年版义务教育课程标准。导入课本 PDF 时按页数核对版本。

| 教材 | 版本 | PDF 页数 | 编写依据 | 主编 |
|---|---|---|---|---|
| 人教版《物理 八年级上册》 | 2024 年版 | 170 | 《义务教育物理课程标准（2022年版）》 | 彭前程 |
| 人教版《物理 八年级下册》 | 2024 年版 | 131 | 《义务教育物理课程标准（2022年版）》 | 彭前程 |
| 人教版《物理 九年级全一册》 | 2024 年版 | 218 | 《义务教育物理课程标准（2022年版）》 | 彭前程 |
| 人教版《化学 九年级上册》 | 2024 年版 | 199 | 《义务教育化学课程标准（2022年版）》 | 王晶、郑长龙 |
| 人教版《化学 九年级下册》 | 2024 年版 | 127 | 《义务教育化学课程标准（2022年版）》 | 王晶、郑长龙 |

</details>
