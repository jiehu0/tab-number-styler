# Tab Number Styler

为 Chromium 浏览器标签页显示与 `Command/Ctrl + 1–9` 对应的可定制编号。

## 功能

- 标题前缀模式：`1`、`一`、`①`、`❶` 或自定义符号
- 图标徽章模式：自定义字号、文字颜色、背景颜色和形状
- 标签新增、关闭、移动后自动重新编号
- 多窗口分别编号
- 设置通过浏览器账号同步
- 完全离线，不收集或发送任何数据

编号遵循浏览器快捷键规则：标签 1–8 对应 `Command/Ctrl + 1–8`，最后一个标签对应 `Command/Ctrl + 9`。标签超过 9 个时，中间无法通过数字快捷键访问的标签不显示编号。

## 在 Edge 中安装开发版

1. 下载或克隆本仓库。
2. 打开 `edge://extensions`。
3. 开启“开发人员模式”。
4. 点击“加载解压缩的扩展”，选择仓库中的 `extension` 文件夹。
5. 点击扩展图标并打开设置。

`edge://`、`chrome://`、扩展商店等浏览器受限页面无法运行内容脚本，因此不会显示编号。

## 开发

```bash
npm test
npm run validate
npm run package
```

打包产物生成在 `dist/tab-number-styler.zip`。

## 隐私

扩展只在本机修改网页标题或 favicon，不读取网页正文，不使用网络请求，不包含统计或跟踪代码。完整说明见 [隐私政策](docs/privacy.md)。

## License

[MIT](LICENSE)
