# 火星内部热演化与磁环境热状态分析

面向答辩评审的行星科学专题网站。网站保留原始 HTML 的科研数据、计算结果、图表逻辑、章节结构与参考文献，仅对交互式三维温度剖切的表面纹理、观察范围和渲染稳定性作工程化改进。

## 站点导航

| 页面 | 维护位置 |
| --- | --- |
| [火星三维展示](https://sss-sks.github.io/mars-thermal-site/) | 修改 [科研输入](source/mars-source.html) 后重建 |
| [英语学习总览](https://sss-sks.github.io/mars-thermal-site/english-learning/) | [入口页](public/english-learning/index.html) |
| [六级词汇](https://sss-sks.github.io/mars-thermal-site/english-learning/vocabulary/) | [词汇页](public/english-learning/vocabulary/index.html) |
| [写作与翻译](https://sss-sks.github.io/mars-thermal-site/english-learning/writing-translation/) | [练习页](public/english-learning/writing-translation/index.html) |

GitHub Pages 发布整个 `public/` 目录。英语页面独立维护，使用相对链接以保留项目路径。只发布可公开的学习材料。修改英语页面后运行 `node --test tests/*.test.mjs`，无需重建火星页面。

## 仓库结构

| 路径 | 内容 |
| --- | --- |
| `source/mars-source.html` | 仓库保存的科研网页输入 |
| `source/source-manifest.json` | 构建输入的 SHA-256 和历史来源记录 |
| `scripts/build-mars-page.mjs` | 三维剖切与资源路径的构建脚本 |
| `public/mars.html` | 跟踪的生成页面 |
| `public/assets/` 与 `public/vendor/` | 火星纹理和本地 Three.js 组件 |
| `tests/conservation.test.mjs` | 科研章节、业务脚本、剖切数据和三维显示的回归检查 |

## 构建与核验

使用 Node.js 22.13 或更高版本。从仓库根目录运行：

```sh
node scripts/build-mars-page.mjs
git diff --exit-code -- public/mars.html
node --test tests/*.test.mjs
```

从干净的检出运行时，重建页面应与已跟踪的生成文件一致。清单的 `sourceSha256` 校验此次构建所用的仓库文件，`originalRecordedSha256` 保留历史输入的登记值。科学内容的变更应在源 HTML 中完成，再重新生成并核对页面。GitHub Pages 发布时会将三处资源路径改为相对路径。带 Vinext 的开发入口见 [package.json](package.json)。

## 三维火星纹理来源

- 数据产品：Mars Viking Colorized Global Mosaic 232m（MDIM 2.1）
- 编制机构：NASA Ames Research Center / U.S. Geological Survey
- 官方目录：[USGS Astrogeology Science Center](https://astrogeology.usgs.gov/search/map/mars_viking_colorized_global_mosaic_232m)
- 本站使用的 1 km JPEG 镜像：[Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Mars_Viking_MDIM21_ClrMosaic_1km.jpg)
- 使用条件：Public Domain

站内使用 4096 × 2048 像素派生纹理，以兼顾网页加载效率与三维球面显示清晰度。

本地 Three.js 和 OrbitControls 使用 r169，随仓库提供 [MIT 许可](public/vendor/THREE-LICENSE.txt)。

## English learning · CET-6

The two standalone study pages are published under the same GitHub Pages project site, with separate entry points:

- [English Learning Hub](https://sss-sks.github.io/mars-thermal-site/english-learning/)
- [CET-6 Vocabulary Study](https://sss-sks.github.io/mars-thermal-site/english-learning/vocabulary/)
- [CET-6 Writing & Translation](https://sss-sks.github.io/mars-thermal-site/english-learning/writing-translation/)

The original HTML files and the structured corpus are archived in the private `english-learning-corpus` branch of [research-modeling-skills](https://github.com/SSS-SKS/research-modeling-skills/tree/english-learning-corpus/english-learning-corpus).

