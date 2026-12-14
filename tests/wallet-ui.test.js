import test from 'node:test';
import assert from 'node:assert/strict';
import { renderWalletPage, walletRecordForm } from '../src/wallet-ui.js';
import { renderWalletStatsPage } from '../src/wallet-stats.js';

test('钱包流水页面提供钱包年度分析入口', () => {
  const html = renderWalletPage({ records: [], settings: { manualRate: 3500, walletCategories: [] }, month: '2026-11' });
  assert.match(html, /钱包年度分析/);
  assert.match(html, /data-action="wallet-stats"/);
});

test('钱包流水表单支持存款记录', () => {
  const html = walletRecordForm({ type: '存款' }, [], '2026-11-30');
  assert.match(html, /存款/);
  assert.match(walletRecordForm({ type: '取款' }, [], '2026-11-30'), /取款/);
});

test('钱包流水在借还款旁边提供存款明细筛选', () => {
  const html = renderWalletPage({ records: [{ id: 'd1', date: '2026-11-01', type: '存款', mmk: 30000, usd: 0, note: '银行存款' }, { id: 'w1', date: '2026-11-02', type: '取款', mmk: 10000, usd: 0, note: '取出现金' }, { id: 'e1', date: '2026-11-03', type: '支出', mmk: 1000, usd: 0 }], settings: { manualRate: 3500, walletCategories: [] }, month: '2026-11', filter: 'deposit' });
  assert.match(html, /存款明细/);
  assert.match(html, /银行存款/);
  assert.match(html, /取出现金/);
  assert.match(html, /当前存款 20,000 K/);
  assert.doesNotMatch(html, /data-delete-wallet="e1"/);
});

test('钱包流水提供独立现金明细筛选', () => {
  const html = renderWalletPage({ records: [{ id: 'c1', date: '2026-11-01', type: '转移现金', mmk: 50000, usd: 0 }, { id: 'c2', date: '2026-11-02', type: '转出现金', mmk: 10000, usd: 0 }, { id: 'd1', date: '2026-11-02', type: '支出', mmk: 1000, usd: 0 }], settings: { manualRate: 3500, walletCategories: [] }, month: '2026-11', filter: 'cash' });
  assert.match(html, /现金明细/);
  assert.match(html, /2 条记录/);
  assert.match(html, /转移现金/);
  assert.match(html, /转出现金/);
  assert.doesNotMatch(html, /data-delete-wallet="d1"/);
});

test('钱包趋势和分类分析支持切换美元', () => {
  const html = renderWalletPage({ records: [{ id: 'i1', date: '2026-11-01', type: '收入', category: '工作', mmk: 3500, usd: 1 }, { id: 'e1', date: '2026-11-02', type: '支出', category: '生活', mmk: 1750, usd: 0.5 }], settings: { manualRate: 3500, walletCategories: [] }, month: '2026-11', filter: 'expense', currency: 'usd' });
  assert.match(html, /月度结余趋势/);
  assert.match(html, /美元/);
  assert.match(html, /data-wallet-currency="usd"/);
  assert.match(html, /data-wallet-currency="mmk"/);
  assert.match(html, /\$0\.5/);
});

test('钱包年度分析统一统计五类资金并单独分析兑换', () => {
  const html = renderWalletStatsPage({ year: 2026, settings: { manualRate: 3500 }, records: [
    { date: '2026-11-01', type: '收入', category: '工作', mmk: 1000, usd: 1 },
    { date: '2026-11-02', type: '支出', category: '生活', mmk: 200 },
    { date: '2026-11-03', type: '兑换', mmk: 3500, usd: -1, rate: 3500 },
    { date: '2026-11-04', type: '借出', mmk: 500, usd: 0 },
    { date: '2026-11-05', type: '还入', mmk: 300, usd: 0 },
    { date: '2026-11-06', type: '兑换', mmk: 3770, usd: -1, rate: 3770 }
  ] });
  assert.match(html, /全年资金流向/);
  assert.match(html, /收入/);
  assert.match(html, /支出/);
  assert.match(html, /兑换/);
  assert.match(html, /借出/);
  assert.match(html, /还入/);
  assert.match(html, /兑换汇率分析/);
  assert.match(html, /\+270/);
  assert.match(html, /annual-loan-out/);
  assert.match(html, /annual-exchange/);
  const usdHtml = renderWalletStatsPage({ year: 2026, currency: 'usd', settings: { manualRate: 3500 }, records: [{ date: '2026-11-01', type: '收入', mmk: 3500, usd: 1 }] });
  assert.match(usdHtml, /当前单位：\$/);
  assert.match(usdHtml, /data-wallet-flow-currency="usd"/);
});
