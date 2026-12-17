window.__ModuleLoader__.load({
    id: 'dsh-toolkit-contract-dashboard',
    factory(require) {
        const React = require('react');
        const { useState, useEffect, useMemo, useRef } = React;
        const NS = 'dsh-toolkit-contract-dashboard';
        const PANEL_ID = 'dsh-toolkit-contract-dashboard:contracts';
        const API_BASE = 'https://fapi.binance.com';
        const STORAGE_WATCHLIST = 'dsh-toolkit-contract-dashboard.watchlist.v1';
        const STORAGE_UI = 'dsh-toolkit-contract-dashboard.ui.v1';
        const TOP_CONTRACTS = 15;
        const MAX_WATCHLIST = 40;
        const SEARCH_LIMIT = 8;
        const SUPPORTED_CONTRACT_TYPES = new Set(['PERPETUAL', 'TRADIFI_PERPETUAL']);
        const UI_TABS = ['mainstream', 'stocks', 'watchlist'];
        const SORT_KEYS = ['contract', 'price', 'change', 'volume', 'funding', 'oi'];
        const DEFAULT_SORT = { key: 'volume', dir: 'desc' };
        const CATEGORY_KEYS = {
            EQUITY: 'cat.equity',
            HK_EQUITY: 'cat.hkEquity',
            KR_EQUITY: 'cat.krEquity',
            TW_EQUITY: 'cat.twEquity',
            CN_EQUITY: 'cat.cnEquity',
            COMMODITY: 'cat.commodity',
            INDEX: 'cat.index',
            FX: 'cat.fx',
            PREMARKET: 'cat.premarket',
        };
        // ---------------------------------------------------------------------
        // Copy (registered through ctx.locale; zh is the primary, en the fallback)
        // ---------------------------------------------------------------------
        const UI_ZH = {
            'num.locale': 'zh-CN',
            'page.title': '合约仪表盘',
            'page.badge': '币安 U 本位永续 · 只读',
            'page.subtitle': '查看主流币、美股合约及自选 USDT 永续合约的最新价、24h 涨跌幅、成交额、资金费率与持仓量。',
            'actions.back': '返回对话',
            'actions.refresh': '刷新行情',
            'actions.refreshing': '刷新中…',
            'actions.retry': '重试',
            'actions.add': '＋ 自选',
            'actions.added': '已自选',
            'actions.remove': '移除',
            'actions.addAria': '将 {symbol} 加入自选',
            'actions.removeAria': '将 {symbol} 从自选中移除',
            'actions.clearSearch': '清空搜索',
            'banner.readonly': '只读公共行情，无需登录或 API Key；自选和偏好保存在浏览器；获取持仓量时会向币安发送合约代码。',
            'tabs.label': '合约列表切换',
            'tabs.mainstream': '主流合约',
            'tabs.stocks': '美股合约',
            'tabs.watchlist': '自选合约',
            'search.placeholder': '搜索全部合约',
            'search.label': '搜索并添加自选合约',
            'search.resultsLabel': '搜索结果',
            'search.empty': '未找到匹配的 USDT 永续合约',
            'search.fuzzyHint': '没有直接匹配，以下为相近的合约：',
            'search.resultsCount': '找到 {count} 个匹配合约',
            'search.resultsFuzzyCount': '没有直接匹配，找到 {count} 个相近合约',
            'search.addedTag': '已自选',
            'cat.equity': '美股',
            'cat.hkEquity': '港股',
            'cat.krEquity': '韩股',
            'cat.twEquity': '台股',
            'cat.cnEquity': 'A股',
            'cat.commodity': '商品',
            'cat.index': '指数',
            'cat.fx': '外汇',
            'cat.premarket': 'Pre-IPO',
            'cat.tradfi': 'TradFi',
            'table.label': '合约行情表',
            'table.mainstreamNote': '按 24h 成交额排名前 {count} 的币种永续合约',
            'table.stocksNote': '美股合约：{count} 个美股/ETF 的 USDT 永续合约',
            'table.watchlistNote': '共 {count} 个自选合约',
            'table.sortSummary': '按「{column}」{direction}排列',
            'table.unavailable': '另有 {count} 个自选合约当前不可交易，未在列表中展示',
            'table.colContract': '合约',
            'table.colPrice': '最新价',
            'table.colChange': '24h 涨跌幅',
            'table.colVolume': '24h 成交额 (USDT)',
            'table.colFunding': '资金费率',
            'table.colOi': '持仓量',
            'table.colAction': '操作',
            'table.mark': '标记 {price}',
            'table.nextFunding': '下次 {time}',
            'table.oiNotional': '≈ {value} USDT',
            'table.perp': '永续',
            'table.updated': '更新于 {time}',
            'table.oiTitle': '持仓量 {value} {asset}',
            'table.oiNotionalTitle': '按标记价格估算的持仓价值约 {value} USDT',
            'table.volumeTitle': '24h 成交额 {value} USDT',
            'sort.asc': '升序',
            'sort.desc': '降序',
            'sort.toggle': '切换「{column}」排序',
            'sort.oiHint': '按 USDT 名义价值（持仓量 × 标记价格）排序',
            'sort.buttonIdle': '按「{column}」排序（首次点击{direction}）',
            'sort.buttonActive': '「{column}」当前{direction}排列；点击切换为{next}',
            'sort.oiSummaryLabel': '持仓量（USDT 名义价值）',
            'stats.label': '当前列表概览',
            'stats.contracts': '合约数',
            'stats.mainstreamScope': '主流合约',
            'stats.stockScope': '美股合约',
            'stats.watchlistScope': '自选合约',
            'stats.turnover': '24h 成交额',
            'stats.turnoverSub': '当前列表合计 · USDT',
            'stats.breadth': '上涨 / 下跌',
            'stats.breadthSub': '按 24h 涨跌幅统计',
            'empty.watchlistTitle': '自选列表还是空的',
            'empty.watchlistBody': '在上方搜索框输入币种代码或合约名称，点击搜索结果即可加入自选。',
            'empty.watchlistAction': '浏览美股合约',
            'empty.mainstreamTitle': '暂无可用合约行情',
            'empty.mainstreamBody': '当前没有满足条件的 USDT 永续合约，请稍后手动刷新重试。',
            'loading.title': '正在获取币安公共行情…',
            'loading.body': '正在读取 24h 行情、资金费率与持仓量，请稍候。',
            'error.title': '行情暂时无法获取',
            'error.body': '请检查网络连接或确认本机可以访问 fapi.binance.com 后重试。',
            'error.detail': '错误信息：{message}',
            'error.stale': '刷新失败：{message}。当前展示的是 {time} 的行情。',
            'error.unknown': '未知错误',
            'notice.added': '已添加 {symbol} 至自选',
            'notice.removed': '已移除 {symbol}',
            'notice.already': '{symbol} 已在自选列表中',
            'notice.limit': '自选最多保留 {max} 个合约，请先移除部分合约',
            'footer.source': '数据来源：Binance USDT-M 永续公共行情接口（fapi.binance.com，含 TradFi 合约）',
            'footer.disclaimer': '仅作只读行情展示，不构成投资建议',
        };
        const UI_EN = {
            'num.locale': 'en-US',
            'page.title': 'Contracts dashboard',
            'page.badge': 'Binance USDT-M perpetuals · Read-only',
            'page.subtitle': 'Track last price, 24h change, turnover, funding rate and open interest for mainstream, US stock and watchlisted USDT perpetual contracts.',
            'actions.back': 'Back to chat',
            'actions.refresh': 'Refresh',
            'actions.refreshing': 'Refreshing…',
            'actions.retry': 'Try again',
            'actions.add': '＋ Add',
            'actions.added': 'Added',
            'actions.remove': 'Remove',
            'actions.addAria': 'Add {symbol} to your watchlist',
            'actions.removeAria': 'Remove {symbol} from your watchlist',
            'actions.clearSearch': 'Clear search',
            'banner.readonly': 'Read-only public market data. No sign-in or API key; lists and preferences are stored locally. Open interest requests send symbols to Binance.',
            'tabs.label': 'Contract lists',
            'tabs.mainstream': 'Mainstream',
            'tabs.stocks': 'US stocks',
            'tabs.watchlist': 'Watchlist',
            'search.placeholder': 'Search all contracts',
            'search.label': 'Search and add contracts to your watchlist',
            'search.resultsLabel': 'Search results',
            'search.empty': 'No matching USDT perpetual contracts',
            'search.fuzzyHint': 'No direct match — showing close matches:',
            'search.resultsCount': 'Found {count} matching contracts',
            'search.resultsFuzzyCount': 'No direct match — {count} close contracts found',
            'search.addedTag': 'In watchlist',
            'cat.equity': 'US equity',
            'cat.hkEquity': 'HK equity',
            'cat.krEquity': 'KR equity',
            'cat.twEquity': 'TW equity',
            'cat.cnEquity': 'CN equity',
            'cat.commodity': 'Commodity',
            'cat.index': 'Index',
            'cat.fx': 'FX',
            'cat.premarket': 'Pre-IPO',
            'cat.tradfi': 'TradFi',
            'table.label': 'Contract market table',
            'table.mainstreamNote': 'Top {count} crypto perpetuals by 24h turnover',
            'table.stocksNote': 'US stocks: {count} US equity/ETF USDT perpetuals',
            'table.watchlistNote': 'Watchlisted contracts: {count}',
            'table.sortSummary': 'Sorted by {column}, {direction}',
            'table.unavailable': 'Hidden (not trading right now): {count}',
            'table.colContract': 'Contract',
            'table.colPrice': 'Last price',
            'table.colChange': '24h change',
            'table.colVolume': '24h turnover (USDT)',
            'table.colFunding': 'Funding rate',
            'table.colOi': 'Open interest',
            'table.colAction': 'Action',
            'table.mark': 'Mark {price}',
            'table.nextFunding': 'Next {time}',
            'table.oiNotional': '≈ {value} USDT',
            'table.perp': 'Perp',
            'table.updated': 'Updated {time}',
            'table.oiTitle': 'Open interest: {value} {asset}',
            'table.oiNotionalTitle': 'Open interest value at mark price ≈ {value} USDT',
            'table.volumeTitle': '24h turnover: {value} USDT',
            'sort.asc': 'ascending',
            'sort.desc': 'descending',
            'sort.toggle': 'Toggle sort by {column}',
            'sort.oiHint': 'Sort by USDT notional value (open interest × mark price)',
            'sort.buttonIdle': 'Sort by {column} (first click: {direction})',
            'sort.buttonActive': '{column}: sorted {direction}; activate to switch to {next}',
            'sort.oiSummaryLabel': 'open interest (USDT notional)',
            'stats.label': 'Current list overview',
            'stats.contracts': 'Contracts',
            'stats.mainstreamScope': 'Mainstream contracts',
            'stats.stockScope': 'US stock contracts',
            'stats.watchlistScope': 'Watchlisted contracts',
            'stats.turnover': '24h turnover',
            'stats.turnoverSub': 'Total for this list · USDT',
            'stats.breadth': 'Advancers / decliners',
            'stats.breadthSub': 'By 24h price change',
            'empty.watchlistTitle': 'Your watchlist is empty',
            'empty.watchlistBody': 'Type a coin or contract in the search box above, then click a result to add it to your watchlist.',
            'empty.watchlistAction': 'Browse US stock contracts',
            'empty.mainstreamTitle': 'No contract market data yet',
            'empty.mainstreamBody': 'No USDT perpetual contracts match the current market data. Refresh manually in a moment.',
            'loading.title': 'Fetching Binance public market data…',
            'loading.body': 'Loading 24h tickers, funding rates and open interest.',
            'error.title': 'Market data is unavailable right now',
            'error.body': 'Check your network connection and make sure fapi.binance.com is reachable, then try again.',
            'error.detail': 'Error: {message}',
            'error.stale': 'Refresh failed: {message}. Showing data from {time}.',
            'error.unknown': 'Unknown error',
            'notice.added': 'Added {symbol} to your watchlist',
            'notice.removed': 'Removed {symbol} from your watchlist',
            'notice.already': '{symbol} is already in your watchlist',
            'notice.limit': 'Your watchlist can hold up to {max} contracts. Remove one before adding another.',
            'footer.source': 'Source: Binance USDT-M perpetual public market API (fapi.binance.com, including TradFi contracts)',
            'footer.disclaimer': 'Read-only market display. Not investment advice.',
        };
        // ---------------------------------------------------------------------
        // Local persistence (browser only; never leaves this machine)
        // ---------------------------------------------------------------------
        function readWatchlist() {
            try {
                const raw = window.localStorage.getItem(STORAGE_WATCHLIST);
                if (!raw)
                    return [];
                const parsed = JSON.parse(raw);
                if (!Array.isArray(parsed))
                    return [];
                const seen = new Set();
                const list = [];
                for (const item of parsed) {
                    if (typeof item !== 'string' || !/^[A-Z0-9]{2,24}$/.test(item) || seen.has(item))
                        continue;
                    seen.add(item);
                    list.push(item);
                    if (list.length >= MAX_WATCHLIST)
                        break;
                }
                return list;
            }
            catch (err) {
                return [];
            }
        }
        function saveWatchlist(list) {
            try {
                window.localStorage.setItem(STORAGE_WATCHLIST, JSON.stringify(list));
            }
            catch (err) {
                // Storage can be unavailable (private mode or quota); the in-memory list still works.
            }
        }
        function normalizeTab(tab) {
            return UI_TABS.indexOf(tab) >= 0 ? tab : 'mainstream';
        }
        function normalizeSort(sort) {
            const key = sort && SORT_KEYS.indexOf(sort.key) >= 0 ? sort.key : DEFAULT_SORT.key;
            const dir = sort && (sort.dir === 'asc' || sort.dir === 'desc') ? sort.dir : DEFAULT_SORT.dir;
            return { key, dir };
        }
        function readUiPrefs() {
            try {
                const raw = window.localStorage.getItem(STORAGE_UI);
                const parsed = raw ? JSON.parse(raw) : null;
                return { tab: normalizeTab(parsed && parsed.tab), sort: normalizeSort(parsed && parsed.sort) };
            }
            catch (err) {
                return { tab: 'mainstream', sort: { ...DEFAULT_SORT } };
            }
        }
        function saveUiPrefs(prefs) {
            try {
                window.localStorage.setItem(STORAGE_UI, JSON.stringify({ tab: normalizeTab(prefs.tab), sort: normalizeSort(prefs.sort) }));
            }
            catch (err) {
                // Preference persistence is best-effort.
            }
        }
        // ---------------------------------------------------------------------
        // Binance USDT-M public market data (read-only GET requests)
        // ---------------------------------------------------------------------
        async function getJson(path, signal) {
            const response = await fetch(API_BASE + path, {
                method: 'GET',
                credentials: 'omit',
                redirect: 'error',
                referrerPolicy: 'no-referrer',
                headers: { accept: 'application/json' },
                cache: 'no-store',
                signal,
            });
            if (!response.ok)
                throw new Error('HTTP ' + response.status);
            return response.json();
        }
        function toNumber(value) {
            const n = Number(value);
            return Number.isFinite(n) ? n : NaN;
        }
        function categoryKeyOf(item) {
            if (!item)
                return null;
            const known = CATEGORY_KEYS[item.underlyingType];
            if (known)
                return known;
            return item.contractType === 'TRADIFI_PERPETUAL' ? 'cat.tradfi' : null;
        }
        function normalizeSearchQuery(value) {
            return String(value == null ? '' : value).toLowerCase().replace(/[^a-z0-9]/g, '');
        }
        function editDistance(a, b) {
            const m = a.length;
            const n = b.length;
            if (m === 0)
                return n;
            if (n === 0)
                return m;
            let previous = new Array(n + 1);
            for (let j = 0; j <= n; j += 1)
                previous[j] = j;
            for (let i = 1; i <= m; i += 1) {
                const current = new Array(n + 1);
                current[0] = i;
                for (let j = 1; j <= n; j += 1) {
                    const cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
                    current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
                }
                previous = current;
            }
            return previous[n];
        }
        function commonPrefixLength(a, b) {
            let i = 0;
            const max = Math.min(a.length, b.length);
            while (i < max && a.charAt(i) === b.charAt(i))
                i += 1;
            return i;
        }
        // Search every supported USDT perpetual, not just the visible tab. When no
        // name is contained verbatim,
        // fall back to a small edit-distance match and flag it as approximate.
        function searchContracts(rows, rawQuery, limit) {
            const q = normalizeSearchQuery(rawQuery);
            const max = Number.isFinite(limit) ? Math.max(1, Math.floor(limit)) : SEARCH_LIMIT;
            if (!q || !Array.isArray(rows))
                return { rows: [], fuzzy: false };
            const volumeOf = (row) => (Number.isFinite(row.quoteVolume) ? row.quoteVolume : 0);
            const direct = [];
            for (const row of rows) {
                const base = String(row.baseAsset || '').toLowerCase();
                const symbol = String(row.symbol || '').toLowerCase();
                if (!base.includes(q) && !symbol.includes(q))
                    continue;
                let score = 2;
                if (base === q || symbol === q)
                    score = 0;
                else if (base.startsWith(q) || symbol.startsWith(q))
                    score = 1;
                direct.push({ row, score });
            }
            if (direct.length > 0) {
                direct.sort((a, b) => a.score - b.score || volumeOf(b.row) - volumeOf(a.row));
                return { rows: direct.slice(0, max).map((item) => item.row), fuzzy: false };
            }
            if (q.length < 3)
                return { rows: [], fuzzy: false };
            const threshold = q.length <= 4 ? 1 : 2;
            const fuzzy = [];
            for (const row of rows) {
                const base = String(row.baseAsset || '').toLowerCase();
                const symbol = String(row.symbol || '').toLowerCase();
                const distance = Math.min(editDistance(q, base), editDistance(q, symbol));
                if (distance > 0 && distance <= threshold) {
                    fuzzy.push({ row, distance, prefix: Math.max(commonPrefixLength(q, base), commonPrefixLength(q, symbol)) });
                }
            }
            fuzzy.sort((a, b) => a.distance - b.distance || b.prefix - a.prefix || volumeOf(b.row) - volumeOf(a.row));
            return { rows: fuzzy.slice(0, max).map((item) => item.row), fuzzy: fuzzy.length > 0 };
        }
        function numericSortValue(row, key, openInterest) {
            if (key === 'price')
                return Number.isFinite(row.lastPrice) ? row.lastPrice : null;
            if (key === 'change')
                return Number.isFinite(row.priceChangePercent) ? row.priceChangePercent : null;
            if (key === 'volume')
                return Number.isFinite(row.quoteVolume) ? row.quoteVolume : null;
            if (key === 'funding')
                return Number.isFinite(row.fundingRate) ? row.fundingRate : null;
            if (key === 'oi') {
                const oi = openInterest ? openInterest[row.symbol] : undefined;
                if (typeof oi !== 'number' || !Number.isFinite(oi) || !Number.isFinite(row.markPrice))
                    return null;
                return oi * row.markPrice;
            }
            return null;
        }
        // Keep missing values at the end in both directions. Open interest sorts by
        // its USDT notional value (OI × mark price) so that assets are comparable.
        function sortContractRows(rows, sort, openInterest) {
            const normalized = normalizeSort(sort);
            const factor = normalized.dir === 'asc' ? 1 : -1;
            const list = Array.isArray(rows) ? rows.slice() : [];
            const compareSymbol = (a, b) => {
                const left = String(a.baseAsset || a.symbol || '');
                const right = String(b.baseAsset || b.symbol || '');
                if (left < right)
                    return -1;
                if (left > right)
                    return 1;
                const leftSymbol = String(a.symbol || '');
                const rightSymbol = String(b.symbol || '');
                if (leftSymbol < rightSymbol)
                    return -1;
                if (leftSymbol > rightSymbol)
                    return 1;
                return 0;
            };
            const volumeOf = (row) => (Number.isFinite(row.quoteVolume) ? row.quoteVolume : -Infinity);
            list.sort((a, b) => {
                if (normalized.key === 'contract') {
                    const byName = compareSymbol(a, b);
                    if (byName !== 0)
                        return byName * factor;
                    return volumeOf(b) - volumeOf(a);
                }
                const left = numericSortValue(a, normalized.key, openInterest);
                const right = numericSortValue(b, normalized.key, openInterest);
                if (left === null && right === null)
                    return compareSymbol(a, b);
                if (left === null)
                    return 1;
                if (right === null)
                    return -1;
                if (left !== right)
                    return (left - right) * factor;
                return compareSymbol(a, b);
            });
            return list;
        }
        async function fetchOpenInterest(symbol, signal) {
            try {
                const data = await getJson('/fapi/v1/openInterest?symbol=' + encodeURIComponent(symbol), signal);
                const value = Number(data && data.openInterest);
                return Number.isFinite(value) ? value : null;
            }
            catch (err) {
                if (err && err.name === 'AbortError')
                    throw err;
                return null;
            }
        }
        async function loadOpenInterestMap(symbols, signal) {
            const unique = Array.from(new Set(symbols));
            const settled = await Promise.allSettled(unique.map((symbol) => fetchOpenInterest(symbol, signal)));
            if (signal && signal.aborted) {
                const aborted = new Error('Aborted');
                aborted.name = 'AbortError';
                throw aborted;
            }
            const map = {};
            unique.forEach((symbol, index) => {
                const outcome = settled[index];
                map[symbol] = outcome.status === 'fulfilled' ? outcome.value : null;
            });
            return map;
        }
        async function loadMarket(watchlist, signal) {
            const [exchangeInfo, tickers, premiums] = await Promise.all([
                getJson('/fapi/v1/exchangeInfo', signal),
                getJson('/fapi/v1/ticker/24hr', signal),
                getJson('/fapi/v1/premiumIndex', signal),
            ]);
            const meta = new Map();
            const exchangeSymbols = exchangeInfo && Array.isArray(exchangeInfo.symbols) ? exchangeInfo.symbols : [];
            for (const item of exchangeSymbols) {
                if (!item || typeof item.symbol !== 'string')
                    continue;
                if (!SUPPORTED_CONTRACT_TYPES.has(item.contractType) || item.quoteAsset !== 'USDT' || item.status !== 'TRADING')
                    continue;
                meta.set(item.symbol, item);
            }
            const tickerBySymbol = new Map();
            for (const item of Array.isArray(tickers) ? tickers : []) {
                if (item && typeof item.symbol === 'string' && meta.has(item.symbol))
                    tickerBySymbol.set(item.symbol, item);
            }
            const premiumBySymbol = new Map();
            for (const item of Array.isArray(premiums) ? premiums : []) {
                if (item && typeof item.symbol === 'string')
                    premiumBySymbol.set(item.symbol, item);
            }
            const rows = [];
            for (const [symbol, info] of meta) {
                const ticker = tickerBySymbol.get(symbol);
                if (!ticker)
                    continue;
                const premium = premiumBySymbol.get(symbol) || {};
                const lastPrice = toNumber(ticker.lastPrice);
                if (!Number.isFinite(lastPrice))
                    continue;
                const rawPrecision = Number(info.pricePrecision);
                rows.push({
                    symbol,
                    baseAsset: typeof info.baseAsset === 'string' ? info.baseAsset : symbol.replace(/USDT$/, ''),
                    contractType: info.contractType,
                    underlyingType: typeof info.underlyingType === 'string' ? info.underlyingType : '',
                    categoryKey: categoryKeyOf(info),
                    pricePrecision: Number.isFinite(rawPrecision) ? Math.max(0, Math.min(12, Math.floor(rawPrecision))) : 2,
                    lastPrice,
                    priceChangePercent: toNumber(ticker.priceChangePercent),
                    quoteVolume: toNumber(ticker.quoteVolume),
                    highPrice: toNumber(ticker.highPrice),
                    lowPrice: toNumber(ticker.lowPrice),
                    markPrice: toNumber(premium.markPrice),
                    fundingRate: toNumber(premium.lastFundingRate),
                    nextFundingTime: Number(premium.nextFundingTime),
                });
            }
            rows.sort((a, b) => (Number.isFinite(b.quoteVolume) ? b.quoteVolume : 0) - (Number.isFinite(a.quoteVolume) ? a.quoteVolume : 0));
            const bySymbol = {};
            for (const row of rows)
                bySymbol[row.symbol] = row;
            const mainstream = rows
                .filter((row) => row.contractType === 'PERPETUAL' && row.underlyingType === 'COIN' && Number.isFinite(row.quoteVolume))
                .slice(0, TOP_CONTRACTS)
                .map((row) => row.symbol);
            const stocks = rows.filter((row) => row.underlyingType === 'EQUITY').map((row) => row.symbol);
            const oiSymbols = mainstream.concat(stocks, watchlist.filter((symbol) => Object.prototype.hasOwnProperty.call(bySymbol, symbol)));
            const openInterest = await loadOpenInterestMap(oiSymbols, signal);
            return { fetchedAt: Date.now(), all: rows, bySymbol, mainstream, stocks, openInterest };
        }
        function describeError(err) {
            if (!err)
                return '';
            if (typeof err === 'string')
                return err;
            if (typeof err.message === 'string' && err.message)
                return err.message;
            return String(err);
        }
        // ---------------------------------------------------------------------
        // Formatting helpers
        // ---------------------------------------------------------------------
        function formatPrice(value, precision) {
            if (!Number.isFinite(value))
                return '—';
            const digits = Number.isFinite(precision) ? Math.max(0, Math.min(12, precision)) : 2;
            try {
                return value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
            }
            catch (err) {
                return String(value);
            }
        }
        function formatPct(value) {
            if (!Number.isFinite(value))
                return '—';
            const rounded = Math.abs(value) < 0.005 ? 0 : value;
            return (rounded > 0 ? '+' : '') + rounded.toFixed(2) + '%';
        }
        function changeDir(value) {
            if (!Number.isFinite(value) || Math.abs(value) < 0.005)
                return 'flat';
            return value > 0 ? 'up' : 'down';
        }
        function formatFunding(value) {
            if (!Number.isFinite(value))
                return '—';
            const percent = value * 100;
            const rounded = Math.abs(percent) < 0.00005 ? 0 : percent;
            return (rounded > 0 ? '+' : '') + rounded.toFixed(4) + '%';
        }
        // ---------------------------------------------------------------------
        // Component-local styles (theme tokens only; removed with the page)
        // ---------------------------------------------------------------------
        const PAGE_CSS = `
.dsh-tk-ct-page { height: 100%; box-sizing: border-box; overflow-y: auto; overflow-x: hidden; padding-top: var(--dsh-frame-top-clearance, 0px); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-size: 14px; line-height: 20px; }
.dsh-tk-ct-srOnly { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
.dsh-tk-ct-shell { width: 100%; max-width: 1180px; margin: 0 auto; padding: 26px clamp(18px, 3vw, 36px) 40px; box-sizing: border-box; display: flex; flex-direction: column; gap: 16px; }
.dsh-tk-ct-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 14px 24px; }
.dsh-tk-ct-headMain { min-width: 0; flex: 1 1 320px; }
.dsh-tk-ct-titleRow { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; }
.dsh-tk-ct-title { margin: 0; font-size: 20px; line-height: 28px; font-weight: 500; color: var(--dsw-alias-label-primary); }
.dsh-tk-ct-badge { display: inline-flex; align-items: center; height: 22px; padding: 0 8px; border-radius: 999px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; white-space: nowrap; }
.dsh-tk-ct-subtitle { margin: 4px 0 0; max-width: 760px; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary); }
.dsh-tk-ct-headActions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.dsh-tk-ct-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 32px; padding: 0 12px; box-sizing: border-box; border-radius: 8px; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; line-height: 20px; white-space: nowrap; cursor: pointer; transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease; }
.dsh-tk-ct-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.dsh-tk-ct-btn:disabled { opacity: 0.55; cursor: default; }
.dsh-tk-ct-btn--accent { color: var(--dsw-alias-brand-primary); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 42%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, var(--dsw-alias-bg-layer-1)); }
.dsh-tk-ct-btn--sm { height: 28px; padding: 0 10px; border-radius: 7px; font-size: 12px; }
.dsh-tk-ct-btn--add { color: var(--dsw-alias-brand-primary); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 36%, var(--dsw-alias-border-l1)); background: transparent; }
.dsh-tk-ct-btn--ghost { color: var(--dsw-alias-label-secondary); border-color: transparent; background: transparent; }
.dsh-tk-ct-spin { animation: dsh-tk-ct-spin 0.9s linear infinite; }
@keyframes dsh-tk-ct-spin { to { transform: rotate(360deg); } }
.dsh-tk-ct-banner { display: flex; align-items: flex-start; gap: 8px; padding: 9px 13px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 12.5px; line-height: 19px; }
.dsh-tk-ct-bannerIcon { flex: none; margin-top: 2px; color: var(--dsw-alias-brand-primary); display: inline-flex; }
.dsh-tk-ct-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 10px; }
.dsh-tk-ct-stat { display: flex; flex-direction: column; gap: 3px; min-width: 0; padding: 13px 16px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); }
.dsh-tk-ct-statLabel { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.dsh-tk-ct-statValue { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px; font-size: 20px; line-height: 28px; font-weight: 600; font-variant-numeric: tabular-nums; color: var(--dsw-alias-label-primary); }
.dsh-tk-ct-statUnit { font-size: 11px; line-height: 16px; font-weight: 400; color: var(--dsw-alias-label-secondary); }
.dsh-tk-ct-statSplit { margin: 0 3px; font-weight: 400; color: var(--dsw-alias-label-secondary); }
.dsh-tk-ct-statSub { font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-secondary); }
.dsh-tk-ct-panel { border: 1px solid var(--dsw-alias-border-l1); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); }
.dsh-tk-ct-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; padding: 13px 16px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.dsh-tk-ct-tabs { display: inline-flex; align-items: center; gap: 2px; padding: 3px; border-radius: 10px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base); }
.dsh-tk-ct-tab { display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 12px; border: 1px solid transparent; border-radius: 7px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 13px; line-height: 20px; white-space: nowrap; cursor: pointer; transition: color 120ms ease, background-color 120ms ease, border-color 120ms ease; }
.dsh-tk-ct-tab:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.dsh-tk-ct-tabActive { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-1); border-color: var(--dsw-alias-border-l2); font-weight: 500; }
.dsh-tk-ct-tabCount { display: inline-flex; align-items: center; justify-content: center; min-width: 18px; height: 18px; padding: 0 5px; box-sizing: border-box; border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent); color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; font-weight: 500; font-variant-numeric: tabular-nums; }
.dsh-tk-ct-tabActive .dsh-tk-ct-tabCount { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent); }
.dsh-tk-ct-search { position: relative; flex: 0 1 330px; min-width: 220px; }
.dsh-tk-ct-searchIcon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); display: inline-flex; color: var(--dsw-alias-label-secondary); pointer-events: none; }
.dsh-tk-ct-searchInput { width: 100%; height: 34px; box-sizing: border-box; padding: 0 32px 0 31px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 9px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; line-height: 20px; outline: none; transition: border-color 120ms ease, box-shadow 120ms ease; }
.dsh-tk-ct-searchInput::placeholder { color: var(--dsw-alias-label-secondary); opacity: 0.82; }
.dsh-tk-ct-searchInput::-webkit-search-cancel-button { display: none; }
.dsh-tk-ct-searchInput:focus { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent); }
.dsh-tk-ct-searchInput:disabled { opacity: 0.6; cursor: not-allowed; }
.dsh-tk-ct-searchClear { position: absolute; right: 6px; top: 50%; transform: translateY(-50%); display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; padding: 0; border: 0; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 16px; line-height: 1; cursor: pointer; }
.dsh-tk-ct-searchClear:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.dsh-tk-ct-results { position: absolute; right: 0; top: calc(100% + 6px); z-index: 20; width: 380px; max-width: calc(100vw - 48px); max-height: 340px; overflow-y: auto; box-sizing: border-box; padding: 4px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 12px; background: var(--dsw-alias-bg-overlay); box-shadow: 0 12px 32px color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent); }
.dsh-tk-ct-result { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; box-sizing: border-box; padding: 8px 10px; border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; text-align: left; cursor: pointer; }
.dsh-tk-ct-result:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }
.dsh-tk-ct-resultMain { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.dsh-tk-ct-resultName { font-size: 13px; line-height: 19px; font-weight: 600; white-space: nowrap; }
.dsh-tk-ct-contractQuote { margin-left: 1px; font-size: 12px; font-weight: 400; color: var(--dsw-alias-label-secondary); }
.dsh-tk-ct-resultSub { display: flex; align-items: center; gap: 6px; font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-secondary); white-space: nowrap; }
.dsh-tk-ct-resultTag { display: inline-flex; align-items: center; height: 16px; padding: 0 5px; border-radius: 4px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); color: var(--dsw-alias-brand-primary); font-size: 10px; line-height: 14px; }
.dsh-tk-ct-resultTag--cat { background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent); color: var(--dsw-alias-label-secondary); }
.dsh-tk-ct-resultSide { display: flex; flex-direction: column; align-items: flex-end; gap: 1px; flex: none; font-variant-numeric: tabular-nums; white-space: nowrap; }
.dsh-tk-ct-resultPrice { font-size: 12.5px; line-height: 18px; color: var(--dsw-alias-label-primary); }
.dsh-tk-ct-resultChange { font-size: 11px; line-height: 16px; }
.dsh-tk-ct-resultEmpty { padding: 14px 10px; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary); text-align: center; }
.dsh-tk-ct-resultHint { padding: 6px 10px 4px; font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-secondary); }
.dsh-tk-ct-feedback { display: flex; align-items: center; gap: 7px; padding: 8px 16px; border-bottom: 1px solid var(--dsw-alias-border-l1); font-size: 12.5px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.dsh-tk-ct-feedbackDot { flex: none; width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-success-primary); }
.dsh-tk-ct-feedback--info .dsh-tk-ct-feedbackDot { background: var(--dsw-alias-brand-primary); }
.dsh-tk-ct-feedback--warn .dsh-tk-ct-feedbackDot { background: var(--dsw-alias-state-warn-primary); }
.dsh-tk-ct-alert { display: flex; align-items: flex-start; gap: 8px; margin: 12px 16px 0; padding: 10px 12px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 32%, transparent); border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 7%, transparent); color: var(--dsw-alias-label-primary); font-size: 12.5px; line-height: 19px; }
.dsh-tk-ct-alertIcon { flex: none; margin-top: 1px; color: var(--dsw-alias-state-error-primary); display: inline-flex; }
.dsh-tk-ct-tableMeta { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 16px; padding: 9px 18px; border-bottom: 1px solid var(--dsw-alias-border-l1); font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); background: color-mix(in srgb, var(--dsw-alias-bg-base) 60%, transparent); }
.dsh-tk-ct-tableMetaLeft { display: flex; flex-wrap: wrap; gap: 4px 12px; min-width: 0; }
.dsh-tk-ct-metaHint { color: var(--dsw-alias-label-secondary); }
.dsh-tk-ct-tableWrap { width: 100%; overflow-x: auto; border-radius: 0 0 14px 14px; }
.dsh-tk-ct-table { width: 100%; min-width: 860px; border-collapse: collapse; font-size: 13px; line-height: 20px; }
.dsh-tk-ct-table th { padding: 9px 14px; text-align: left; font-size: 12px; line-height: 18px; font-weight: 500; color: var(--dsw-alias-label-secondary); white-space: nowrap; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.dsh-tk-ct-table td { padding: 11px 14px; vertical-align: middle; border-bottom: 1px solid var(--dsw-alias-border-l1); white-space: nowrap; }
.dsh-tk-ct-table tbody tr:last-child td { border-bottom: 0; }
.dsh-tk-ct-table th:first-child, .dsh-tk-ct-table td:first-child { padding-left: 18px; }
.dsh-tk-ct-table th:last-child, .dsh-tk-ct-table td:last-child { padding-right: 18px; }
.dsh-tk-ct-table .dsh-tk-ct-num { text-align: right; }
.dsh-tk-ct-sortBtn { display: inline-flex; align-items: center; gap: 4px; padding: 0; border: 0; border-radius: 4px; background: transparent; color: inherit; font: inherit; line-height: inherit; white-space: nowrap; cursor: pointer; }
.dsh-tk-ct-sortBtn:hover { color: var(--dsw-alias-label-primary); }
.dsh-tk-ct-sortBtn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.dsh-tk-ct-sortBtnActive { color: var(--dsw-alias-label-primary); }
.dsh-tk-ct-sortIcon { display: inline-block; min-width: 10px; font-size: 11px; line-height: 1; color: var(--dsw-alias-label-secondary); opacity: 0.72; }
.dsh-tk-ct-sortBtnActive .dsh-tk-ct-sortIcon { color: var(--dsw-alias-brand-primary); opacity: 1; }
.dsh-tk-ct-contract { display: flex; flex-direction: column; gap: 2px; }
.dsh-tk-ct-contractBase { font-size: 14px; line-height: 20px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.dsh-tk-ct-contractSub { display: flex; align-items: center; gap: 6px; font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
.dsh-tk-ct-perpTag { display: inline-flex; align-items: center; height: 16px; padding: 0 5px; box-sizing: border-box; border: 1px solid var(--dsw-alias-border-l1); border-radius: 4px; font-size: 10px; line-height: 14px; color: var(--dsw-alias-label-secondary); }
.dsh-tk-ct-priceMain { font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-primary); font-variant-numeric: tabular-nums; }
.dsh-tk-ct-subLine { margin-top: 1px; font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
.dsh-tk-ct-change { display: inline-flex; align-items: center; gap: 3px; font-size: 13px; line-height: 20px; font-weight: 500; font-variant-numeric: tabular-nums; }
.dsh-tk-ct-arrow { font-size: 9px; line-height: 1; }
.dsh-tk-ct-up { color: var(--dsw-alias-state-success-primary); }
.dsh-tk-ct-down { color: var(--dsw-alias-state-error-primary); }
.dsh-tk-ct-flat { color: var(--dsw-alias-label-secondary); }
.dsh-tk-ct-colAction { min-width: 92px; }
.dsh-tk-ct-addedTag { display: inline-flex; align-items: center; justify-content: center; gap: 4px; height: 28px; padding: 0 8px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 20px; white-space: nowrap; }
.dsh-tk-ct-empty { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 52px 24px 56px; text-align: center; }
.dsh-tk-ct-emptyIcon { display: inline-flex; align-items: center; justify-content: center; width: 52px; height: 52px; margin-bottom: 4px; border-radius: 50%; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-secondary); }
.dsh-tk-ct-emptyTitle { margin: 0; font-size: 15px; line-height: 22px; font-weight: 500; color: var(--dsw-alias-label-primary); }
.dsh-tk-ct-emptyBody { margin: 0; max-width: 420px; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary); }
.dsh-tk-ct-empty .dsh-tk-ct-btn { margin-top: 8px; }
.dsh-tk-ct-state { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 60px 24px 64px; text-align: center; }
.dsh-tk-ct-spinner { width: 24px; height: 24px; margin-bottom: 6px; box-sizing: border-box; border-radius: 50%; border: 2px solid var(--dsw-alias-border-l2); border-top-color: var(--dsw-alias-brand-primary); animation: dsh-tk-ct-spin 0.9s linear infinite; }
.dsh-tk-ct-stateIcon { display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; margin-bottom: 2px; border-radius: 50%; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); color: var(--dsw-alias-state-error-primary); }
.dsh-tk-ct-stateTitle { margin: 0; font-size: 15px; line-height: 22px; font-weight: 500; color: var(--dsw-alias-label-primary); }
.dsh-tk-ct-stateBody { margin: 0; max-width: 460px; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary); }
.dsh-tk-ct-errorDetail { margin: 0; max-width: 560px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
.dsh-tk-ct-state .dsh-tk-ct-btn { margin-top: 8px; }
.dsh-tk-ct-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 16px; padding: 0 2px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
@media (hover: hover) {
  .dsh-tk-ct-btn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
  .dsh-tk-ct-btn--accent:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, var(--dsw-alias-bg-layer-1)); }
  .dsh-tk-ct-btn--add:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent); }
  .dsh-tk-ct-btn--ghost:hover:not(:disabled) { color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent); }
  .dsh-tk-ct-tab:hover:not(.dsh-tk-ct-tabActive) { color: var(--dsw-alias-label-primary); }
  .dsh-tk-ct-result:hover { background: var(--dsw-alias-bg-layer-2); }
  .dsh-tk-ct-searchClear:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); }
  .dsh-tk-ct-table tbody tr:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary) 3.5%, transparent); }
}
@media (max-width: 640px) {
  .dsh-tk-ct-shell { padding-top: 20px; }
  .dsh-tk-ct-search { flex: 1 1 100%; }
  .dsh-tk-ct-headActions { width: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-tk-ct-btn, .dsh-tk-ct-tab, .dsh-tk-ct-searchInput { transition: none; }
  .dsh-tk-ct-spin, .dsh-tk-ct-spinner { animation: none; }
}
`;
        // ---------------------------------------------------------------------
        // Small inline icons
        // ---------------------------------------------------------------------
        function ContractsGlyph({ size }) {
            return (React.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", focusable: "false", style: { display: 'block' } },
                React.createElement("path", { d: "M7.2 4.8v14.4M16.8 4.2v14.6", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round" }),
                React.createElement("rect", { x: "4.8", y: "8.1", width: "4.8", height: "7.6", rx: "1.3", fill: "currentColor" }),
                React.createElement("rect", { x: "14.4", y: "6.6", width: "4.8", height: "8.2", rx: "1.3", fill: "currentColor" })));
        }
        function BackIcon() {
            return (React.createElement("svg", { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", focusable: "false" },
                React.createElement("path", { d: "M14.5 5.5 8 12l6.5 6.5", stroke: "currentColor", strokeWidth: "1.9", strokeLinecap: "round", strokeLinejoin: "round" })));
        }
        function RefreshIcon({ spinning }) {
            return (React.createElement("svg", { className: spinning ? 'dsh-tk-ct-spin' : undefined, width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", focusable: "false" },
                React.createElement("path", { d: "M20.4 12a8.4 8.4 0 1 1-2.46-5.94", stroke: "currentColor", strokeWidth: "1.9", strokeLinecap: "round" }),
                React.createElement("path", { d: "M20.4 3.9v5.4h-5.4", stroke: "currentColor", strokeWidth: "1.9", strokeLinecap: "round", strokeLinejoin: "round" })));
        }
        function ShieldIcon() {
            return (React.createElement("svg", { width: "15", height: "15", viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", focusable: "false" },
                React.createElement("path", { d: "M12 3.2 19 6v5.1c0 4.3-2.9 7.7-7 9.7-4.1-2-7-5.4-7-9.7V6l7-2.8Z", stroke: "currentColor", strokeWidth: "1.7", strokeLinejoin: "round" }),
                React.createElement("path", { d: "m8.8 12.1 2.2 2.2 4.2-4.4", stroke: "currentColor", strokeWidth: "1.7", strokeLinecap: "round", strokeLinejoin: "round" })));
        }
        function SearchIcon() {
            return (React.createElement("svg", { width: "15", height: "15", viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", focusable: "false" },
                React.createElement("circle", { cx: "11", cy: "11", r: "6.5", stroke: "currentColor", strokeWidth: "1.8" }),
                React.createElement("path", { d: "m16 16 4.2 4.2", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round" })));
        }
        function CheckIcon() {
            return (React.createElement("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", focusable: "false" },
                React.createElement("path", { d: "m5 12.5 4.2 4.2L19 6.8", stroke: "currentColor", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round" })));
        }
        function ErrorIcon({ size }) {
            return (React.createElement("svg", { width: size || 16, height: size || 16, viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", focusable: "false" },
                React.createElement("circle", { cx: "12", cy: "12", r: "8.5", stroke: "currentColor", strokeWidth: "1.7" }),
                React.createElement("path", { d: "M12 7.5v5.4", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round" }),
                React.createElement("circle", { cx: "12", cy: "16.2", r: "1", fill: "currentColor" })));
        }
        function StarOutlineIcon() {
            return (React.createElement("svg", { width: "26", height: "26", viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", focusable: "false" },
                React.createElement("path", { d: "m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.7l5.8-.8L12 3.6Z", stroke: "currentColor", strokeWidth: "1.5", strokeLinejoin: "round" })));
        }
        // ---------------------------------------------------------------------
        // Main page
        // ---------------------------------------------------------------------
        function DashboardPage({ t, onBack }) {
            const [watchlist, setWatchlist] = useState(readWatchlist);
            const [tab, setTab] = useState(() => readUiPrefs().tab);
            const [sort, setSort] = useState(() => readUiPrefs().sort);
            const [snapshot, setSnapshot] = useState(null);
            const [initialLoading, setInitialLoading] = useState(true);
            const [refreshing, setRefreshing] = useState(false);
            const [error, setError] = useState(null);
            const [query, setQuery] = useState('');
            const [searchOpen, setSearchOpen] = useState(false);
            const [feedback, setFeedback] = useState(null);
            const watchlistRef = useRef(watchlist);
            watchlistRef.current = watchlist;
            const requestRef = useRef(null);
            const addOiControllersRef = useRef(new Map());
            const inputRef = useRef(null);
            const watchlistTabRef = useRef(null);
            const mountedRef = useRef(false);
            const feedbackTimerRef = useRef(null);
            const localeCode = t('num.locale');
            const compactFmt = useMemo(() => new Intl.NumberFormat(localeCode, { notation: 'compact', maximumFractionDigits: 2 }), [localeCode]);
            const fullFmt = useMemo(() => new Intl.NumberFormat(localeCode, { maximumFractionDigits: 4 }), [localeCode]);
            const smallFmt = useMemo(() => new Intl.NumberFormat(localeCode, { maximumSignificantDigits: 4 }), [localeCode]);
            const clockFmt = useMemo(() => new Intl.DateTimeFormat(localeCode, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }), [localeCode]);
            const clockSecondsFmt = useMemo(() => new Intl.DateTimeFormat(localeCode, { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }), [localeCode]);
            const fmtCompact = (value) => {
                if (!Number.isFinite(value))
                    return '—';
                if (value !== 0 && Math.abs(value) < 0.01)
                    return smallFmt.format(value);
                return compactFmt.format(value);
            };
            const fmtFull = (value) => (Number.isFinite(value) ? fullFmt.format(value) : '—');
            const fmtClock = (timestamp, withSeconds) => {
                const n = Number(timestamp);
                if (!Number.isFinite(n) || n <= 0)
                    return '—';
                try {
                    return (withSeconds ? clockSecondsFmt : clockFmt).format(new Date(n));
                }
                catch (err) {
                    return '—';
                }
            };
            function startLoad(initial) {
                if (requestRef.current)
                    requestRef.current.abort();
                const controller = new AbortController();
                requestRef.current = controller;
                if (initial)
                    setInitialLoading(true);
                else
                    setRefreshing(true);
                setError(null);
                loadMarket(watchlistRef.current, controller.signal).then((next) => {
                    if (controller.signal.aborted)
                        return;
                    setSnapshot(next);
                    setError(null);
                    setInitialLoading(false);
                    setRefreshing(false);
                }, (err) => {
                    if (controller.signal.aborted || (err && err.name === 'AbortError'))
                        return;
                    setError(describeError(err) || 'Unknown error');
                    setInitialLoading(false);
                    setRefreshing(false);
                });
            }
            useEffect(() => {
                mountedRef.current = true;
                startLoad(true);
                return () => {
                    mountedRef.current = false;
                    if (requestRef.current)
                        requestRef.current.abort();
                    for (const controller of addOiControllersRef.current.values())
                        controller.abort();
                    addOiControllersRef.current.clear();
                    if (feedbackTimerRef.current) {
                        clearTimeout(feedbackTimerRef.current);
                        feedbackTimerRef.current = null;
                    }
                };
            }, []);
            const clearFeedbackTimer = () => {
                if (feedbackTimerRef.current) {
                    clearTimeout(feedbackTimerRef.current);
                    feedbackTimerRef.current = null;
                }
            };
            const showFeedback = (kind, text) => {
                clearFeedbackTimer();
                setFeedback({ kind, text });
                feedbackTimerRef.current = setTimeout(() => {
                    feedbackTimerRef.current = null;
                    if (mountedRef.current)
                        setFeedback(null);
                }, 4500);
            };
            const ensureOpenInterest = (symbol) => {
                if (!snapshot || !snapshot.bySymbol[symbol])
                    return;
                if (snapshot.openInterest[symbol] !== undefined)
                    return;
                if (addOiControllersRef.current.has(symbol))
                    return;
                const controller = new AbortController();
                addOiControllersRef.current.set(symbol, controller);
                fetchOpenInterest(symbol, controller.signal).then((value) => {
                    addOiControllersRef.current.delete(symbol);
                    if (controller.signal.aborted || value === undefined)
                        return;
                    setSnapshot((previous) => {
                        if (!previous)
                            return previous;
                        return { ...previous, openInterest: { ...previous.openInterest, [symbol]: value } };
                    });
                }, () => {
                    addOiControllersRef.current.delete(symbol);
                });
            };
            const addSymbol = (symbol) => {
                const current = watchlistRef.current;
                if (current.includes(symbol)) {
                    showFeedback('info', t('notice.already', { symbol }));
                    return false;
                }
                if (current.length >= MAX_WATCHLIST) {
                    showFeedback('warn', t('notice.limit', { max: MAX_WATCHLIST }));
                    return false;
                }
                const next = current.concat(symbol);
                watchlistRef.current = next;
                setWatchlist(next);
                saveWatchlist(next);
                showFeedback('ok', t('notice.added', { symbol }));
                ensureOpenInterest(symbol);
                if (inputRef.current)
                    inputRef.current.focus();
                return true;
            };
            const removeSymbol = (symbol) => {
                const current = watchlistRef.current;
                if (!current.includes(symbol))
                    return;
                const next = current.filter((item) => item !== symbol);
                watchlistRef.current = next;
                setWatchlist(next);
                saveWatchlist(next);
                showFeedback('info', t('notice.removed', { symbol }));
                if (watchlistTabRef.current)
                    watchlistTabRef.current.focus();
            };
            const chooseResult = (symbol) => {
                addSymbol(symbol);
                setQuery('');
                setSearchOpen(false);
            };
            const selectTab = (nextTab) => {
                setTab(nextTab);
                saveUiPrefs({ tab: nextTab, sort });
                setSearchOpen(false);
            };
            const toggleSort = (key) => {
                const next = sort.key === key
                    ? { key, dir: sort.dir === 'asc' ? 'desc' : 'asc' }
                    : { key, dir: key === 'contract' ? 'asc' : 'desc' };
                setSort(next);
                saveUiPrefs({ tab, sort: next });
            };
            const searchState = useMemo(() => searchContracts(snapshot ? snapshot.all : [], query, SEARCH_LIMIT), [query, snapshot]);
            const results = searchState.rows;
            const inWatchlist = useMemo(() => new Set(watchlist), [watchlist]);
            const mainstreamRows = snapshot ? snapshot.mainstream.map((symbol) => snapshot.bySymbol[symbol]).filter(Boolean) : [];
            const stockRows = snapshot ? snapshot.stocks.map((symbol) => snapshot.bySymbol[symbol]).filter(Boolean) : [];
            const watchlistRows = snapshot ? watchlist.map((symbol) => snapshot.bySymbol[symbol]).filter(Boolean) : [];
            const tabRows = tab === 'watchlist' ? watchlistRows : tab === 'stocks' ? stockRows : mainstreamRows;
            const rows = sortContractRows(tabRows, sort, snapshot ? snapshot.openInterest : {});
            const hiddenWatchlistCount = snapshot && tab === 'watchlist' ? watchlist.length - watchlistRows.length : 0;
            const sortColumns = [
                { key: 'contract', label: t('table.colContract'), numeric: false },
                { key: 'price', label: t('table.colPrice'), numeric: true },
                { key: 'change', label: t('table.colChange'), numeric: true },
                { key: 'volume', label: t('table.colVolume'), numeric: true },
                { key: 'funding', label: t('table.colFunding'), numeric: true },
                { key: 'oi', label: t('table.colOi'), numeric: true, summaryLabel: t('sort.oiSummaryLabel') },
            ];
            const activeSortColumn = sortColumns.find((col) => col.key === sort.key);
            const activeSortLabel = activeSortColumn ? (activeSortColumn.summaryLabel || activeSortColumn.label) : '';
            let turnoverTotal = 0;
            let upCount = 0;
            let downCount = 0;
            for (const row of rows) {
                if (Number.isFinite(row.quoteVolume))
                    turnoverTotal += row.quoteVolume;
                if (Number.isFinite(row.priceChangePercent)) {
                    if (row.priceChangePercent > 0)
                        upCount += 1;
                    else if (row.priceChangePercent < 0)
                        downCount += 1;
                }
            }
            const showResults = searchOpen && query.trim().length > 0 && snapshot !== null;
            const refreshBusy = initialLoading || refreshing;
            const lastUpdated = snapshot ? fmtClock(snapshot.fetchedAt, true) : '—';
            return (React.createElement("div", { className: "dsh-tk-ct-page" },
                React.createElement("style", null, PAGE_CSS),
                React.createElement("div", { className: "dsh-tk-ct-shell" },
                    React.createElement("header", { className: "dsh-tk-ct-head" },
                        React.createElement("div", { className: "dsh-tk-ct-headMain" },
                            React.createElement("div", { className: "dsh-tk-ct-titleRow" },
                                React.createElement("h1", { className: "dsh-tk-ct-title" }, t('page.title')),
                                React.createElement("span", { className: "dsh-tk-ct-badge" }, t('page.badge'))),
                            React.createElement("p", { className: "dsh-tk-ct-subtitle" }, t('page.subtitle'))),
                        React.createElement("div", { className: "dsh-tk-ct-headActions" },
                            React.createElement("button", { type: "button", className: "dsh-tk-ct-btn", onClick: () => { if (typeof onBack === 'function')
                                    onBack(); } },
                                React.createElement(BackIcon, null),
                                t('actions.back')),
                            React.createElement("button", { type: "button", className: "dsh-tk-ct-btn dsh-tk-ct-btn--accent", onClick: () => startLoad(snapshot === null), disabled: refreshBusy, "aria-busy": refreshing },
                                React.createElement(RefreshIcon, { spinning: refreshing }),
                                refreshing ? t('actions.refreshing') : t('actions.refresh')))),
                    React.createElement("div", { className: "dsh-tk-ct-banner", role: "note" },
                        React.createElement("span", { className: "dsh-tk-ct-bannerIcon" },
                            React.createElement(ShieldIcon, null)),
                        React.createElement("span", null, t('banner.readonly'))),
                    snapshot !== null && (React.createElement("section", { className: "dsh-tk-ct-stats", "aria-label": t('stats.label') },
                        React.createElement("div", { className: "dsh-tk-ct-stat" },
                            React.createElement("span", { className: "dsh-tk-ct-statLabel" }, t('stats.contracts')),
                            React.createElement("span", { className: "dsh-tk-ct-statValue" }, rows.length),
                            React.createElement("span", { className: "dsh-tk-ct-statSub" }, tab === 'watchlist' ? t('stats.watchlistScope') : tab === 'stocks' ? t('stats.stockScope') : t('stats.mainstreamScope'))),
                        React.createElement("div", { className: "dsh-tk-ct-stat" },
                            React.createElement("span", { className: "dsh-tk-ct-statLabel" }, t('stats.turnover')),
                            React.createElement("span", { className: "dsh-tk-ct-statValue" },
                                rows.length > 0 ? fmtCompact(turnoverTotal) : '—',
                                rows.length > 0 && React.createElement("span", { className: "dsh-tk-ct-statUnit" }, "USDT")),
                            React.createElement("span", { className: "dsh-tk-ct-statSub" }, t('stats.turnoverSub'))),
                        React.createElement("div", { className: "dsh-tk-ct-stat" },
                            React.createElement("span", { className: "dsh-tk-ct-statLabel" }, t('stats.breadth')),
                            React.createElement("span", { className: "dsh-tk-ct-statValue" }, rows.length > 0 ? (React.createElement(React.Fragment, null,
                                React.createElement("span", { className: "dsh-tk-ct-up" },
                                    React.createElement("span", { "aria-hidden": "true" }, "\u25B2 "),
                                    upCount),
                                React.createElement("span", { className: "dsh-tk-ct-statSplit" }, "/"),
                                React.createElement("span", { className: "dsh-tk-ct-down" },
                                    React.createElement("span", { "aria-hidden": "true" }, "\u25BC "),
                                    downCount))) : '—'),
                            React.createElement("span", { className: "dsh-tk-ct-statSub" }, t('stats.breadthSub'))))),
                    snapshot === null && initialLoading && (React.createElement("section", { className: "dsh-tk-ct-panel" },
                        React.createElement("div", { className: "dsh-tk-ct-state", role: "status", "aria-live": "polite" },
                            React.createElement("span", { className: "dsh-tk-ct-spinner", "aria-hidden": "true" }),
                            React.createElement("h2", { className: "dsh-tk-ct-stateTitle" }, t('loading.title')),
                            React.createElement("p", { className: "dsh-tk-ct-stateBody" }, t('loading.body'))))),
                    snapshot === null && !initialLoading && error && (React.createElement("section", { className: "dsh-tk-ct-panel" },
                        React.createElement("div", { className: "dsh-tk-ct-state dsh-tk-ct-state--error", role: "alert" },
                            React.createElement("span", { className: "dsh-tk-ct-stateIcon" },
                                React.createElement(ErrorIcon, { size: 20 })),
                            React.createElement("h2", { className: "dsh-tk-ct-stateTitle" }, t('error.title')),
                            React.createElement("p", { className: "dsh-tk-ct-stateBody" }, t('error.body')),
                            React.createElement("p", { className: "dsh-tk-ct-errorDetail" }, t('error.detail', { message: error || t('error.unknown') })),
                            React.createElement("button", { type: "button", className: "dsh-tk-ct-btn dsh-tk-ct-btn--accent", onClick: () => startLoad(true), disabled: refreshBusy },
                                React.createElement(RefreshIcon, { spinning: refreshing }),
                                t('actions.retry'))))),
                    snapshot !== null && (React.createElement("section", { className: "dsh-tk-ct-panel" },
                        React.createElement("div", { className: "dsh-tk-ct-toolbar" },
                            React.createElement("div", { className: "dsh-tk-ct-tabs", role: "tablist", "aria-label": t('tabs.label') },
                                React.createElement("button", { type: "button", role: "tab", "aria-selected": tab === 'mainstream', className: 'dsh-tk-ct-tab' + (tab === 'mainstream' ? ' dsh-tk-ct-tabActive' : ''), onClick: () => selectTab('mainstream') },
                                    t('tabs.mainstream'),
                                    React.createElement("span", { className: "dsh-tk-ct-tabCount" }, mainstreamRows.length)),
                                React.createElement("button", { type: "button", role: "tab", "aria-selected": tab === 'stocks', className: 'dsh-tk-ct-tab' + (tab === 'stocks' ? ' dsh-tk-ct-tabActive' : ''), onClick: () => selectTab('stocks') },
                                    t('tabs.stocks'),
                                    React.createElement("span", { className: "dsh-tk-ct-tabCount" }, stockRows.length)),
                                React.createElement("button", { ref: watchlistTabRef, type: "button", role: "tab", "aria-selected": tab === 'watchlist', className: 'dsh-tk-ct-tab' + (tab === 'watchlist' ? ' dsh-tk-ct-tabActive' : ''), onClick: () => selectTab('watchlist') },
                                    t('tabs.watchlist'),
                                    React.createElement("span", { className: "dsh-tk-ct-tabCount" }, watchlist.length))),
                            React.createElement("div", { className: "dsh-tk-ct-search", onBlur: (event) => {
                                    if (!event.currentTarget.contains(event.relatedTarget))
                                        setSearchOpen(false);
                                } },
                                React.createElement("span", { className: "dsh-tk-ct-searchIcon" },
                                    React.createElement(SearchIcon, null)),
                                React.createElement("input", { ref: inputRef, type: "search", role: "combobox", "aria-autocomplete": "list", "aria-haspopup": "listbox", "aria-expanded": showResults, "aria-controls": "dsh-tk-ct-search-results", className: "dsh-tk-ct-searchInput", value: query, placeholder: t('search.placeholder'), "aria-label": t('search.label'), autoComplete: "off", spellCheck: false, onChange: (event) => {
                                        setQuery(event.target.value);
                                        setSearchOpen(true);
                                    }, onFocus: () => {
                                        if (query.trim().length > 0)
                                            setSearchOpen(true);
                                    }, onKeyDown: (event) => {
                                        if (event.key === 'Escape') {
                                            setSearchOpen(false);
                                            event.currentTarget.blur();
                                        }
                                        else if (event.key === 'Enter' && showResults && results.length > 0) {
                                            event.preventDefault();
                                            chooseResult(results[0].symbol);
                                        }
                                    } }),
                                query.length > 0 && (React.createElement("button", { type: "button", className: "dsh-tk-ct-searchClear", "aria-label": t('actions.clearSearch'), onClick: () => {
                                        setQuery('');
                                        setSearchOpen(false);
                                        if (inputRef.current)
                                            inputRef.current.focus();
                                    } }, "\u00D7")),
                                showResults && (React.createElement("div", { id: "dsh-tk-ct-search-results", className: "dsh-tk-ct-results", role: "listbox", "aria-label": t('search.resultsLabel') }, results.length === 0 ? (React.createElement("div", { className: "dsh-tk-ct-resultEmpty" }, t('search.empty'))) : (React.createElement(React.Fragment, null,
                                    searchState.fuzzy && React.createElement("div", { className: "dsh-tk-ct-resultHint" }, t('search.fuzzyHint')),
                                    results.map((row) => {
                                        const dir = changeDir(row.priceChangePercent);
                                        return (React.createElement("button", { type: "button", key: row.symbol, role: "option", "aria-selected": inWatchlist.has(row.symbol), className: "dsh-tk-ct-result", onClick: () => chooseResult(row.symbol) },
                                            React.createElement("span", { className: "dsh-tk-ct-resultMain" },
                                                React.createElement("span", { className: "dsh-tk-ct-resultName" },
                                                    row.baseAsset,
                                                    React.createElement("span", { className: "dsh-tk-ct-contractQuote" }, "/USDT")),
                                                React.createElement("span", { className: "dsh-tk-ct-resultSub" },
                                                    row.symbol,
                                                    row.categoryKey && React.createElement("span", { className: "dsh-tk-ct-resultTag dsh-tk-ct-resultTag--cat" }, t(row.categoryKey)),
                                                    React.createElement("span", { className: "dsh-tk-ct-resultTag" }, inWatchlist.has(row.symbol) ? t('search.addedTag') : t('actions.add')))),
                                            React.createElement("span", { className: "dsh-tk-ct-resultSide" },
                                                React.createElement("span", { className: "dsh-tk-ct-resultPrice" }, formatPrice(row.lastPrice, row.pricePrecision)),
                                                React.createElement("span", { className: 'dsh-tk-ct-resultChange dsh-tk-ct-' + dir }, formatPct(row.priceChangePercent)))));
                                    }))))),
                                React.createElement("div", { className: "dsh-tk-ct-srOnly", role: "status", "aria-live": "polite" }, showResults
                                    ? results.length === 0
                                        ? t('search.empty')
                                        : searchState.fuzzy
                                            ? t('search.resultsFuzzyCount', { count: results.length })
                                            : t('search.resultsCount', { count: results.length })
                                    : ''))),
                        feedback && (React.createElement("div", { className: 'dsh-tk-ct-feedback dsh-tk-ct-feedback--' + feedback.kind, role: "status", "aria-live": "polite" },
                            React.createElement("span", { className: "dsh-tk-ct-feedbackDot", "aria-hidden": "true" }),
                            React.createElement("span", null, feedback.text))),
                        error && (React.createElement("div", { className: "dsh-tk-ct-alert", role: "alert" },
                            React.createElement("span", { className: "dsh-tk-ct-alertIcon" },
                                React.createElement(ErrorIcon, null)),
                            React.createElement("span", null, t('error.stale', { message: error || t('error.unknown'), time: lastUpdated })))),
                        React.createElement("div", { className: "dsh-tk-ct-tableMeta" },
                            React.createElement("div", { className: "dsh-tk-ct-tableMetaLeft" },
                                React.createElement("span", null, tab === 'watchlist'
                                    ? t('table.watchlistNote', { count: watchlistRows.length })
                                    : tab === 'stocks'
                                        ? t('table.stocksNote', { count: stockRows.length })
                                        : t('table.mainstreamNote', { count: mainstreamRows.length })),
                                React.createElement("span", { role: "status", "aria-live": "polite" }, t('table.sortSummary', {
                                    column: activeSortLabel,
                                    direction: sort.dir === 'asc' ? t('sort.asc') : t('sort.desc'),
                                })),
                                hiddenWatchlistCount > 0 && (React.createElement("span", { className: "dsh-tk-ct-metaHint" }, t('table.unavailable', { count: hiddenWatchlistCount })))),
                            React.createElement("span", null, t('table.updated', { time: lastUpdated }))),
                        rows.length === 0 ? (tab === 'watchlist' ? (React.createElement("div", { className: "dsh-tk-ct-empty" },
                            React.createElement("span", { className: "dsh-tk-ct-emptyIcon" },
                                React.createElement(StarOutlineIcon, null)),
                            React.createElement("h2", { className: "dsh-tk-ct-emptyTitle" }, t('empty.watchlistTitle')),
                            React.createElement("p", { className: "dsh-tk-ct-emptyBody" }, t('empty.watchlistBody')),
                            React.createElement("button", { type: "button", className: "dsh-tk-ct-btn", onClick: () => selectTab('stocks') }, t('empty.watchlistAction')))) : (React.createElement("div", { className: "dsh-tk-ct-empty" },
                            React.createElement("span", { className: "dsh-tk-ct-emptyIcon" },
                                React.createElement(StarOutlineIcon, null)),
                            React.createElement("h2", { className: "dsh-tk-ct-emptyTitle" }, t('empty.mainstreamTitle')),
                            React.createElement("p", { className: "dsh-tk-ct-emptyBody" }, t('empty.mainstreamBody'))))) : (React.createElement("div", { className: "dsh-tk-ct-tableWrap" },
                            React.createElement("table", { className: "dsh-tk-ct-table", "aria-label": t('table.label') },
                                React.createElement("thead", null,
                                    React.createElement("tr", null,
                                        sortColumns.map((col) => {
                                            const active = sort.key === col.key;
                                            const ariaSort = active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none';
                                            const direction = t(sort.dir === 'asc' ? 'sort.asc' : 'sort.desc');
                                            const nextDirection = t(sort.dir === 'asc' ? 'sort.desc' : 'sort.asc');
                                            const columnLabel = col.summaryLabel || col.label;
                                            const buttonAria = active
                                                ? t('sort.buttonActive', { column: columnLabel, direction, next: nextDirection })
                                                : t('sort.buttonIdle', { column: columnLabel, direction: t(col.key === 'contract' ? 'sort.asc' : 'sort.desc') });
                                            return (React.createElement("th", { key: col.key, scope: "col", className: col.numeric ? 'dsh-tk-ct-num' : undefined, "aria-sort": ariaSort },
                                                React.createElement("button", { type: "button", className: 'dsh-tk-ct-sortBtn' + (active ? ' dsh-tk-ct-sortBtnActive' : ''), onClick: () => toggleSort(col.key), "aria-label": buttonAria, title: col.key === 'oi' ? t('sort.oiHint') : t('sort.toggle', { column: col.label }) },
                                                    col.label,
                                                    React.createElement("span", { className: "dsh-tk-ct-sortIcon", "aria-hidden": "true" }, active ? (sort.dir === 'asc' ? '↑' : '↓') : '↕'))));
                                        }),
                                        React.createElement("th", { scope: "col", className: "dsh-tk-ct-num" }, t('table.colAction')))),
                                React.createElement("tbody", null, rows.map((row) => {
                                    const dir = changeDir(row.priceChangePercent);
                                    const oi = snapshot.openInterest[row.symbol];
                                    const oiValue = typeof oi === 'number' && Number.isFinite(oi) ? oi : null;
                                    const notional = oiValue !== null && Number.isFinite(row.markPrice) ? oiValue * row.markPrice : null;
                                    const nextFundingLabel = Number.isFinite(row.nextFundingTime) && row.nextFundingTime > 0
                                        ? t('table.nextFunding', { time: fmtClock(row.nextFundingTime, false) })
                                        : '';
                                    const inList = inWatchlist.has(row.symbol);
                                    return (React.createElement("tr", { key: row.symbol },
                                        React.createElement("td", null,
                                            React.createElement("div", { className: "dsh-tk-ct-contract" },
                                                React.createElement("div", { className: "dsh-tk-ct-contractBase" },
                                                    row.baseAsset,
                                                    React.createElement("span", { className: "dsh-tk-ct-contractQuote" }, "/USDT")),
                                                React.createElement("div", { className: "dsh-tk-ct-contractSub" },
                                                    React.createElement("span", null, row.symbol),
                                                    row.categoryKey && React.createElement("span", { className: "dsh-tk-ct-perpTag" }, t(row.categoryKey)),
                                                    React.createElement("span", { className: "dsh-tk-ct-perpTag" }, t('table.perp'))))),
                                        React.createElement("td", { className: "dsh-tk-ct-num" },
                                            React.createElement("div", { className: "dsh-tk-ct-priceMain" }, formatPrice(row.lastPrice, row.pricePrecision)),
                                            React.createElement("div", { className: "dsh-tk-ct-subLine" }, t('table.mark', { price: formatPrice(row.markPrice, row.pricePrecision) }))),
                                        React.createElement("td", { className: "dsh-tk-ct-num" },
                                            React.createElement("span", { className: 'dsh-tk-ct-change dsh-tk-ct-' + dir },
                                                dir === 'up' && React.createElement("span", { className: "dsh-tk-ct-arrow", "aria-hidden": "true" }, "\u25B2"),
                                                dir === 'down' && React.createElement("span", { className: "dsh-tk-ct-arrow", "aria-hidden": "true" }, "\u25BC"),
                                                formatPct(row.priceChangePercent))),
                                        React.createElement("td", { className: "dsh-tk-ct-num", title: Number.isFinite(row.quoteVolume) ? t('table.volumeTitle', { value: fmtFull(row.quoteVolume) }) : undefined },
                                            React.createElement("span", { className: "dsh-tk-ct-priceMain" }, fmtCompact(row.quoteVolume))),
                                        React.createElement("td", { className: "dsh-tk-ct-num" },
                                            React.createElement("div", { className: "dsh-tk-ct-priceMain" }, formatFunding(row.fundingRate)),
                                            nextFundingLabel !== '' && React.createElement("div", { className: "dsh-tk-ct-subLine" }, nextFundingLabel)),
                                        React.createElement("td", { className: "dsh-tk-ct-num", title: oiValue !== null ? t('table.oiTitle', { value: fmtFull(oiValue), asset: row.baseAsset }) : undefined },
                                            React.createElement("div", { className: "dsh-tk-ct-priceMain" }, oiValue !== null ? fmtCompact(oiValue) + ' ' + row.baseAsset : oi === undefined ? '…' : '—'),
                                            notional !== null && (React.createElement("div", { className: "dsh-tk-ct-subLine", title: t('table.oiNotionalTitle', { value: fmtFull(notional) }) }, t('table.oiNotional', { value: fmtCompact(notional) })))),
                                        React.createElement("td", { className: "dsh-tk-ct-num dsh-tk-ct-colAction" }, tab === 'watchlist' ? (React.createElement("button", { type: "button", className: "dsh-tk-ct-btn dsh-tk-ct-btn--sm dsh-tk-ct-btn--ghost", "aria-label": t('actions.removeAria', { symbol: row.symbol }), onClick: () => removeSymbol(row.symbol) }, t('actions.remove'))) : inList ? (React.createElement("span", { className: "dsh-tk-ct-addedTag" },
                                            React.createElement(CheckIcon, null),
                                            t('actions.added'))) : (React.createElement("button", { type: "button", className: "dsh-tk-ct-btn dsh-tk-ct-btn--sm dsh-tk-ct-btn--add", "aria-label": t('actions.addAria', { symbol: row.symbol }), onClick: () => addSymbol(row.symbol) }, t('actions.add'))))));
                                }))))))),
                    React.createElement("footer", { className: "dsh-tk-ct-foot" },
                        React.createElement("span", null, t('footer.source')),
                        React.createElement("span", null, t('footer.disclaimer'))))));
        }
        // Sidebar icon seat: the sidebar owns the button, label and selected state.
        function ContractsPanelIcon({ size }) {
            return React.createElement(ContractsGlyph, { size: size });
        }
        return {
            inject: ['slots', 'layout', 'locale'],
            apply(ctx) {
                const t = ctx.locale.bind(NS);
                ctx.effect(() => ctx.locale.register(NS, { zh: UI_ZH, en: UI_EN }), 'contract-dashboard: dictionaries');
                ctx.slots.inject('main', () => ctx.slots.register({
                    name: 'main',
                    key: PANEL_ID,
                    locale: NS,
                    inject: () => ({
                        onBack: () => {
                            const layout = ctx.get('layout');
                            if (layout)
                                layout.selectPanel(null);
                        },
                    }),
                }, DashboardPage));
                ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
                    name: 'sidebar.panellist',
                    id: PANEL_ID,
                    order: 8,
                    label: () => t('page.title'),
                    locale: NS,
                }, ContractsPanelIcon));
                // Leave our own panel on unload; never disturb another selected panel.
                ctx.effect(() => () => {
                    try {
                        const layout = ctx.get('layout');
                        if (!layout)
                            return;
                        const info = layout.panelInfo && layout.panelInfo.getSnapshot();
                        if (info && info.activePanelId === PANEL_ID)
                            layout.selectPanel(null);
                    }
                    catch (err) {
                        // Layout may already be tearing down; nothing else to clean up here.
                    }
                }, 'contract-dashboard: leave owned panel');
            },
        };
    },
});
