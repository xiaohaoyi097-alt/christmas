# 星河圣诞树

[打开网页](https://xiaohaoyi097-alt.github.io/christmas/)

基于 [zwxll/galaxy-christmas-tree](https://github.com/zwxll/galaxy-christmas-tree) 的个人非商业改编版。原作代码、视觉与交互设计归原作者 zwxll 所有，抖音号 Vvxxx1223。原作版本为 [5c7f140](https://github.com/zwxll/galaxy-christmas-tree/tree/5c7f1405d1f61f5da0c907ac6b72b1dfd3c87df9)。请保留原作者署名和来源，遵守[原作者的使用说明](https://github.com/zwxll/galaxy-christmas-tree#开源说明与版权声明)，未经授权不得抹除署名、倒卖或违规商用。

## 使用

拖动旋转，滚轮或双指缩放。点「设置」切换主题、打开烟花秀、选择本机照片或开启手势。按 H 展开或收起设置，X 切换星云，M 切换烟花音效。

本版只在当前浏览器中存储照片和自定义祝福。转发网页地址只分享默认场景。没有接入原作者的云端服务，也没有打包原版配乐。烟花音效默认关闭。

## 开发与发布

使用 Node.js 24 和 pnpm 11.25.0。

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm dev
pnpm test
pnpm build
```

推送到 main 后，GitHub Actions 运行测试并将 dist 发布到独立的项目站点。学术主页使用不同的仓库。

默认祝福在 src/ui/Controls.js，主题在 src/config/themes.js，粒子在 src/scene/TreeParticles.js。
