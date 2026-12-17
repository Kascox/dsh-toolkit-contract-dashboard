# 合约仪表盘

在 DSH 左侧栏打开币安 U 本位永续合约公共行情面板，无需切换到其他应用即可查看主要合约和自选合约行情。

## 功能与行为

- 首次按 24 小时成交额展示前 15 个 USDT 币种永续合约，支持切换 TradFi 美股合约。
- 查看最新价、24 小时涨跌幅、成交额、资金费率和持仓量，点击列标题排序，并支持手动刷新。
- 支持搜索全部 USDT 永续合约加入自选；自选初始为空，最多 40 个。
- 只读公共行情，不接入账户、交易或个人持仓，无需 API Key，也不能下单；持仓量为市场总持仓量。

## 使用

1. 安装并启用插件后，从 DSH 左侧栏打开「合约仪表盘」。
2. 在币种永续和美股合约之间切换；搜索并添加自选，点击列标题排序，需要时手动刷新。
3. 自选、标签页和排序偏好保存在当前浏览器中，不会同步到其他设备。

## 注意事项

- 浏览器只向 `https://fapi.binance.com` 发送公开 GET 请求，不发送凭据、不跟随重定向。
- 自选、当前标签页和表头排序保存在当前浏览器 localStorage。查询持仓量时，会向币安发送对应合约代码（包括自选合约）。
- 网络、地区限制、跨域策略和限流都可能影响刷新；行情可能延迟，仅供参考，不构成投资建议。

## 安装

在 DSH 的「插件 → 添加插件」中填入 `github:Kascox/dsh-toolkit-contract-dashboard`，或下载 [v0.1.0 安装包](https://github.com/Kascox/dsh-toolkit-contract-dashboard/releases/tag/v0.1.0) 后本地安装。DSH 桌面版和 CLI 均使用对应的插件添加入口；命令行示例：

```sh
dsh plugin --profile <profile> add github:Kascox/dsh-toolkit-contract-dashboard
```

启用后刷新界面。如存在同功能旧版，请勿同时启用。

## 兼容性与许可

- 适用版本：DSH 0.3.0-rc.2。
- 开源协议：MIT。
- 验证说明：已通过本地自动化测试；尚未在全新的 DSH 桌面配置中实际安装验收。
- 项目主页：https://github.com/Kascox/dsh-toolkit-contract-dashboard

## 数据接口与开发

浏览器只向 `https://fapi.binance.com` 发送公开 GET 请求：`/fapi/v1/exchangeInfo`、`/fapi/v1/ticker/24hr`、`/fapi/v1/premiumIndex` 和 `/fapi/v1/openInterest?symbol=…`。浏览器端源码在 `src/client.jsx`，构建产物 `client.js` 已随包提供，运行不需要编译；修改 JSX 后运行 `npm run build` 更新产物。

## 从源码验证

包内已包含运行所需文件。需要从源码检查时，在包目录运行（Node.js 22+）：

```sh
npm install --workspaces=false --ignore-scripts
npm test
```
