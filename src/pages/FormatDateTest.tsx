import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';

// 从 EventsManagement.tsx 复制的 formatDate 函数
const formatDate = (date: any): string => {
  if (date === null || date === undefined) {
    return '—';
  }
  
  let d: Date;
  if (date instanceof Date) {
    d = date;
  } else {
    d = new Date(date);
  }
  
  if (isNaN(d.getTime())) {
    return 'Invalid Date';
  }
  
  return d.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).replace(/\//g, '/');
};

interface TestCase {
  name: string;
  input: any;
  expected: string;
  category: string;
}

const FormatDateTest: React.FC = () => {
  const navigate = useNavigate();
  const { tokens } = useTheme();

  // A. 基础输入类型测试
  const basicTests: TestCase[] = [
    {
      name: 'ISO字符串（UTC）',
      input: '2025-08-21T10:30:00Z',
      expected: '2025/08/21',
      category: '基础输入类型'
    },
    {
      name: 'ISO字符串（含偏移）',
      input: '2025-08-21T10:30:00+02:00',
      expected: '2025/08/21',
      category: '基础输入类型'
    },
    {
      name: '仅日期字符串',
      input: '2025-08-21',
      expected: '2025/08/21',
      category: '基础输入类型'
    },
    {
      name: '时间戳（毫秒）',
      input: 1692613800000,
      expected: '2023/08/21',
      category: '基础输入类型'
    },
    {
      name: '时间戳（秒）',
      input: 1692613800,
      expected: 'Invalid Date',
      category: '基础输入类型'
    },
    {
      name: 'Date对象',
      input: new Date('2025-08-21T10:30:00Z'),
      expected: '2025/08/21',
      category: '基础输入类型'
    }
  ];

  // B. 空值与异常测试
  const nullTests: TestCase[] = [
    {
      name: 'null',
      input: null,
      expected: '—',
      category: '空值与异常'
    },
    {
      name: 'undefined',
      input: undefined,
      expected: '—',
      category: '空值与异常'
    },
    {
      name: '空字符串',
      input: '',
      expected: 'Invalid Date',
      category: '空值与异常'
    },
    {
      name: '非法字符串',
      input: 'not-a-date',
      expected: 'Invalid Date',
      category: '空值与异常'
    },
    {
      name: 'NaN',
      input: NaN,
      expected: 'Invalid Date',
      category: '空值与异常'
    },
    {
      name: '对象误传',
      input: {},
      expected: 'Invalid Date',
      category: '空值与异常'
    }
  ];

  // C. 混合数据列表测试
  const mixedData = [
    '2025-08-21T10:30:00Z',
    1692613800000,
    new Date('2025-08-21'),
    null,
    undefined,
    'not-a-date',
    '2025-12-25',
    {},
    NaN,
    ''
  ];

  const allTests = [...basicTests, ...nullTests];

  const runTest = (testCase: TestCase) => {
    const result = formatDate(testCase.input);
    const passed = result === testCase.expected;
    return { result, passed };
  };

  const getInputType = (input: any): string => {
    if (input === null) return 'null';
    if (input === undefined) return 'undefined';
    if (input instanceof Date) return 'Date';
    if (typeof input === 'number') return 'number';
    if (typeof input === 'string') return 'string';
    if (typeof input === 'object') return 'object';
    return typeof input;
  };

  const getInputDisplay = (input: any): string => {
    if (input === null) return 'null';
    if (input === undefined) return 'undefined';
    if (input instanceof Date) return `Date(${input.toISOString()})`;
    if (typeof input === 'object') return JSON.stringify(input);
    if (typeof input === 'string') return `"${input}"`;
    return String(input);
  };

  return (
    <div className="min-h-screen p-6" style={{ background: `linear-gradient(to bottom, ${tokens.gradTop}, ${tokens.gradMid}, ${tokens.gradBottom})` }}>
      <div className="max-w-7xl mx-auto">
        {/* 头部 */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 mb-4 transition-colors"
            style={{ color: tokens.muted }}
            onMouseEnter={(e) => e.currentTarget.style.color = tokens.ink}
            onMouseLeave={(e) => e.currentTarget.style.color = tokens.muted}
          >
            <ArrowLeft className="w-4 h-4" />
            返回
          </button>
          <h1 className="text-3xl font-bold" style={{ color: tokens.ink }}>formatDate 函数验收测试</h1>
          <p className="mt-2" style={{ color: tokens.muted }}>验证 formatDate 函数对各种输入类型的处理能力</p>
        </div>

        {/* 测试结果表格 */}
        <div className="rounded-lg shadow-sm overflow-hidden mb-8" style={{ backgroundColor: tokens.panel, border: `1px solid ${tokens.muted}20` }}>
          <div className="px-6 py-4" style={{ borderBottom: `1px solid ${tokens.muted}20` }}>
            <h2 className="text-xl font-semibold" style={{ color: tokens.ink }}>详细测试结果</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead style={{ backgroundColor: `${tokens.muted}10` }}>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: tokens.muted }}>分类</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: tokens.muted }}>测试名称</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: tokens.muted }}>输入值</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: tokens.muted }}>输入类型</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: tokens.muted }}>实际输出</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: tokens.muted }}>期望输出</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: tokens.muted }}>结果</th>
                </tr>
              </thead>
              <tbody style={{ backgroundColor: tokens.panel, borderTop: `1px solid ${tokens.muted}20` }}>
                {allTests.map((testCase, index) => {
                  const { result, passed } = runTest(testCase);
                  return (
                    <tr key={index} style={{ backgroundColor: passed ? `${tokens.accentB}10` : `${tokens.accentA}10`, borderBottom: `1px solid ${tokens.muted}20` }}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: tokens.ink }}>
                        {testCase.category}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: tokens.ink }}>
                        {testCase.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-mono" style={{ color: tokens.muted }}>
                        {getInputDisplay(testCase.input)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: tokens.muted }}>
                        {getInputType(testCase.input)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-mono" style={{ color: tokens.ink }}>
                        {result}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-mono" style={{ color: tokens.muted }}>
                        {testCase.expected}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full" style={{
                          backgroundColor: passed ? `${tokens.accentB}20` : `${tokens.accentA}20`,
                          color: passed ? tokens.accentB : tokens.accentA
                        }}>
                          {passed ? '✅ 通过' : '❌ 失败'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* 混合数据列表测试 */}
        <div className="rounded-lg shadow-sm overflow-hidden" style={{ backgroundColor: tokens.panel, border: `1px solid ${tokens.muted}20` }}>
          <div className="px-6 py-4" style={{ borderBottom: `1px solid ${tokens.muted}20` }}>
            <h2 className="text-xl font-semibold" style={{ color: tokens.ink }}>混合数据列表渲染测试</h2>
            <p className="mt-1" style={{ color: tokens.muted }}>模拟实际使用场景，测试包含各种数据类型的列表渲染</p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mixedData.map((item, index) => {
                const formattedDate = formatDate(item);
                const inputType = getInputType(item);
                const isValid = formattedDate !== 'Invalid Date' && formattedDate !== '—';
                
                return (
                  <div 
                    key={index} 
                    className="p-4 rounded-lg border"
                    style={{
                      borderColor: isValid 
                        ? `${tokens.accentB}40` 
                        : formattedDate === '—' 
                          ? `${tokens.muted}40`
                          : `${tokens.accentA}40`,
                      backgroundColor: isValid 
                        ? `${tokens.accentB}10` 
                        : formattedDate === '—' 
                          ? `${tokens.muted}10`
                          : `${tokens.accentA}10`
                    }}
                  >
                    <div className="text-sm mb-1" style={{ color: tokens.muted }}>输入 #{index + 1}</div>
                    <div className="text-xs font-mono mb-2" style={{ color: tokens.muted }}>
                      {getInputDisplay(item)} ({inputType})
                    </div>
                    <div className="text-lg font-semibold" style={{ color: tokens.ink }}>
                      {formattedDate}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 测试统计 */}
        <div className="mt-8 rounded-lg shadow-sm p-6" style={{ backgroundColor: tokens.panel, border: `1px solid ${tokens.muted}20` }}>
          <h2 className="text-xl font-semibold mb-4" style={{ color: tokens.ink }}>测试统计</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold" style={{ color: tokens.accentB }}>
                {allTests.length}
              </div>
              <div style={{ color: tokens.muted }}>总测试数</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold" style={{ color: tokens.accentB }}>
                {allTests.filter(test => runTest(test).passed).length}
              </div>
              <div style={{ color: tokens.muted }}>通过数</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold" style={{ color: tokens.accentA }}>
                {allTests.filter(test => !runTest(test).passed).length}
              </div>
              <div style={{ color: tokens.muted }}>失败数</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FormatDateTest;