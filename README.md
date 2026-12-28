# lanweike.github.io

黑绿色科技风的 GitHub 个人项目主页。

页面通过 GitHub 公共 API 动态读取 `lanweike` 的公开仓库，并读取每个仓库的 README 首段作为项目介绍。项目卡片会显示仓库语言、Star 数量、更新时间和跳转链接。

## 本地预览

```bash
python3 -m http.server 8000
```

然后打开 <http://127.0.0.1:8000/>。

## GitHub Pages

仓库的 Pages 设置选择 `main` 分支和根目录即可。
