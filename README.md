# 火星内部热演化与磁环境

[打开火星三维交互站](https://sss-sks.github.io/mars-thermal-site/) · [科研网页源文件](source/mars-source.html) · [构建脚本](scripts/build-mars-page.mjs) · [回归测试](tests/conservation.test.mjs)

网站展示火星内部温度剖面及热演化研究。通过交互式三维剖切查看内部温度分布，结合研究章节、图表和参考文献理解计算依据。

[温度剖面速览](https://sss-sks.github.io/SSS-SKS/mars/)　·　[六级学习手册](https://sss-sks.github.io/mars-thermal-site/english-learning/)　·　[全部专题](https://sss-sks.github.io/SSS-SKS/#atlas)

## 页面与源码

| 页面 | 在线浏览 | 仓库文件 |
| --- | --- | --- |
| 火星专题 | [三维剖切与研究正文](https://sss-sks.github.io/mars-thermal-site/) | [生成页面](public/mars.html) |
| 英语学习 | [学习总览](https://sss-sks.github.io/mars-thermal-site/english-learning/) | [导航页](public/english-learning/index.html) |
| 六级词汇 | [词汇与辨析](https://sss-sks.github.io/mars-thermal-site/english-learning/vocabulary/) | [词汇页面](public/english-learning/vocabulary/index.html) |
| 作文与翻译 | [写作与翻译练习](https://sss-sks.github.io/mars-thermal-site/english-learning/writing-translation/) | [写作页面](public/english-learning/writing-translation/index.html) |

英语学习页位于独立子目录。更新词汇或作文时直接维护相应页面，火星专题的构建脚本只处理科研页面。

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
