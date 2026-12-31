# 离线前端资源

直接用仓库内文件提供样式、字体、数学排版和交互实验。阅读、运行和修改普通 HTML/CSS/JS 无需安装工具链。第三方文件保留各自的许可，详见文件头及 `licenses/`。

| npm 来源 | 分发文件 | 许可 |
| --- | --- | --- |
| d3 7.9.0 | dist/d3.min.js | ISC |
| gsap 3.12.5 | dist/{gsap,ScrollTrigger}.min.js | [GSAP 标准许可](https://gsap.com/standard-license/) |
| katex 0.16.11 | dist/katex.min.js、contrib/auto-render.min.js、CSS 与 WOFF2 字体（CSS 仅保留 WOFF2 引用） | MIT |
| [p5 1.9.4](https://github.com/processing/p5.js/tree/v1.9.4) | lib/p5.min.js，独立脚本，可单独替换 | LGPL-2.1 |
| three 0.169.0 | build/three.module.min.js、examples/jsm/controls/OrbitControls.js | MIT |
| tweakpane 3.1.10 | dist/tweakpane.min.js | MIT |
| tailwindcss 3.4.17 | utilities.css | MIT |
| @fontsource-variable/inter 6.0.2、@fontsource-variable/jetbrains-mono 6.0.2、@fontsource-variable/source-serif-4 6.0.3 | Latin WOFF2，正体 wght、斜体 standard | OFL-1.1 |
| @fontsource/noto-serif-sc 6.0.1 | 简体中文 800，原书和系列读本的标题字分别取子集（`noto-serif-sc-headings.woff2`、`noto-serif-sc-books.woff2`） | OFL-1.1 |

仅当引入尚未收录的 Tailwind 工具类时，才需在根目录刷新静态样式。动态拼接类名时，请在源文件中保留完整的候选类名。

```sh
printf '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n' > /tmp/rookie-input.css
npx --yes tailwindcss@3.4.17 -i /tmp/rookie-input.css --content './index.html,./chapters/*.html,./assets/*.js' --minify -o assets/vendor/utilities.css
```
