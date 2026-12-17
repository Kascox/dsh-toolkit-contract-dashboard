# 合约仪表盘 · Contracts dashboard

在 DeepSeek Harness 插件管理中添加此包，从左侧栏打开「合约仪表盘」。首次按 24 小时成交额列出前 15 个 USDT 币种永续合约；可切换美股合约、搜索并添加自选（初始为空，最多 40 个），点击列标题排序。打开页面时加载数据，之后可手动刷新。

## 行情和隐私

浏览器只向 `https://fapi.binance.com` 发送公开 GET 请求：`/fapi/v1/exchangeInfo`、`/fapi/v1/ticker/24hr`、`/fapi/v1/premiumIndex` 和 `/fapi/v1/openInterest?symbol=…`。不发凭据，不跟随重定向，不读账户或个人持仓，不能下单。持仓量是市场总量。自选、标签页与排序存于当前浏览器 localStorage；搜索在本地完成，查询持仓量会向币安发送对应合约代码，包括自选合约。

网络、地区限制、跨域策略和限流均可能影响刷新。持仓量按合约单独请求，部分失败时对应数值不可用。行情可能延迟，仅供参考，不构成投资建议。

## 开发

包已包含客户端产物，运行无需编译。源码仓库本目录下执行 `npm install --workspaces=false --ignore-scripts --include=dev` 后运行 `npm run build` 和 `npm test`。修改 JSX 后请同步更新客户端产物。测试使用模拟行情，不验证外部服务可用性。

## GitHub 安装 · DSH 0.3.0-rc.2

在插件页添加 `github:Kascox/dsh-toolkit-contract-dashboard`，启用后刷新。也可下载 [v0.1.0 安装包](https://github.com/Kascox/dsh-toolkit-contract-dashboard/releases/tag/v0.1.0)。请勿与同功能旧版同时启用。

命令行：`dsh plugin --profile <profile> add github:Kascox/dsh-toolkit-contract-dashboard`。

MIT License · 社区插件，非官方出品。
