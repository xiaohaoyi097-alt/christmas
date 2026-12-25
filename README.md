# 星河圣诞树

[打开网页](https://xiaohaoyi097-alt.github.io/christmas/)

基于 [zwxll/galaxy-christmas-tree](https://github.com/zwxll/galaxy-christmas-tree) 的个人非商业改编版。原作代码、视觉与交互设计归原作者 zwxll 所有，抖音号 Vvxxx1223。原作版本为 [5c7f140](https://github.com/zwxll/galaxy-christmas-tree/tree/5c7f1405d1f61f5da0c907ac6b72b1dfd3c87df9)。请保留原作者署名和来源，遵守[原作者的使用说明](https://github.com/zwxll/galaxy-christmas-tree#开源说明与版权声明)，未经授权不得抹除署名、倒卖或违规商用。

## 使用

拖动旋转，滚轮或双指缩放。点「设置」切换主题、打开烟花秀、选择本机照片或开启手势。按 H 展开或收起设置，X 切换星云，M 切换烟花音效。

普通网址只读取当前浏览器保存的照片和祝福。分享相册请使用专属链接。没有接入原作者的云端服务，也没有打包原版配乐。烟花音效默认关闭。

## 分享照片

1. 打开网页，点击「设置」→「照片」→「添加照片」。在树上点照片可放大，再点画布返回。可添加 1 至 25 张。
2. 点击「生成加密包」。浏览器会下载以 .bin 结尾的文件，同时生成一条专属链接。请单独保存完整链接，浏览器只记住最近一次生成的链接。
3. 点击「去 GitHub 上传」，以仓库所有者身份将刚下载的 .bin 文件原名上传到 public/albums，点击 Commit changes，提交到 main。仓库公开，切勿上传原图、链接或含链接的截图。
4. 等 GitHub Pages 更新，再回到照片面板点击「检查发布」。验证成功后把完整链接发给收件人。若重新生成，会产生另一条链接和另一个文件。

相册包含生成时的全部照片和主题，不含祝福文字。每次使用 Web Crypto 生成新的 AES-256-GCM 密钥和 12 字节随机 IV。密钥在网址的 # 后面，不写入仓库。持有完整链接的人都能查看、复制和转发照片。请只发给可信的人。不要把完整链接粘贴到第三方短链接服务。

删除浏览器照片不会改变已发布的相册。删除仓库中的 .bin 文件并重新部署可停止当前网页加载该文件，Git 历史、缓存及已保存的副本仍可能保留。不要依赖删除来撤回照片。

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
