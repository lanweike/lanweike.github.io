# lanweike.github.io

黑绿色科技风的 GitHub 个人项目主页。

页面通过 GitHub 公共 API 动态读取 `lanweike` 的公开仓库，并读取每个仓库的 README 首段作为项目介绍。项目卡片会显示仓库语言、Star 数量、更新时间和跳转链接。

在仓库描述中加入 `主页游戏`、`[game]` 或 `profile-game`，该仓库会进入 GAMES 栏目，并从仓库的 `homepage` 字段打开网页。没有设置 `homepage` 时，页面会打开对应的 `https://lanweike.github.io/<仓库名>/` 地址。被标记为游戏的仓库不会重复出现在 PROJECTS 栏目。

## 本地预览

```bash
python3 -m http.server 8000
```

然后打开 <http://127.0.0.1:8000/>。

## GitHub Pages

仓库的 Pages 设置选择 `main` 分支和根目录即可。
