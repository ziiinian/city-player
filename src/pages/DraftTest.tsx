import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { toast } from 'sonner';
import { formatTimestamp } from '../utils/dateUtils';
import { useTheme } from '../hooks/useTheme';

interface DraftData {
  version: number;
  updatedAt: number;
  form: Record<string, unknown>;
  hash: string;
  formId: string;
}

export default function DraftTest() {
  const { tokens } = useTheme();
  const [testForm, setTestForm] = useState({
    title: '',
    description: '',
    location: ''
  });
  const [drafts, setDrafts] = useState<Record<string, DraftData>>({});

  // 加载所有草稿
  const loadAllDrafts = () => {
    const allDrafts: Record<string, DraftData> = {};
    
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('draft_')) {
        try {
          const data = localStorage.getItem(key);
          if (data) {
            allDrafts[key] = JSON.parse(data);
          }
        } catch (error) {
          // 忽略解析失败的草稿
        }
      }
    }
    
    setDrafts(allDrafts);
    toast.success(`加载了 ${Object.keys(allDrafts).length} 个草稿`);
  };

  // 保存测试草稿
  const saveTestDraft = () => {
    const draftKey = 'draft_test_default';
    const draft: DraftData = {
      version: 1,
      updatedAt: Date.now(),
      form: testForm,
      hash: Math.random().toString(36),
      formId: 'default'
    };
    
    try {
      localStorage.setItem(draftKey, JSON.stringify(draft));
      toast.success('测试草稿已保存');
      loadAllDrafts();
    } catch (error) {
      toast.error('保存草稿失败');
    }
  };

  // 清除所有草稿
  const clearAllDrafts = () => {
    const keysToRemove: string[] = [];
    
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('draft_')) {
        keysToRemove.push(key);
      }
    }
    
    keysToRemove.forEach(key => localStorage.removeItem(key));
    setDrafts({});
    toast.success(`清除了 ${keysToRemove.length} 个草稿`);
  };

  // 格式化时间


  // 计算草稿年龄
  const getDraftAge = (timestamp: number) => {
    const ageMs = Date.now() - timestamp;
    const ageMinutes = Math.floor(ageMs / (60 * 1000));
    if (ageMinutes < 1) return '刚刚';
    if (ageMinutes < 60) return `${ageMinutes}分钟前`;
    const ageHours = Math.floor(ageMinutes / 60);
    if (ageHours < 24) return `${ageHours}小时前`;
    const ageDays = Math.floor(ageHours / 24);
    return `${ageDays}天前`;
  };

  React.useEffect(() => {
    loadAllDrafts();
  }, []);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">草稿存储测试</h1>
        <div className="space-x-2">
          <Button onClick={loadAllDrafts} variant="outline">
            刷新草稿列表
          </Button>
          <Button onClick={clearAllDrafts} variant="destructive">
            清除所有草稿
          </Button>
        </div>
      </div>

      {/* 测试表单 */}
      <Card>
        <CardHeader>
          <CardTitle>测试表单</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">活动标题</label>
            <Input
              value={testForm.title}
              onChange={(e) => setTestForm(prev => ({ ...prev, title: e.target.value }))}
              placeholder="输入活动标题"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">活动描述</label>
            <textarea
              value={testForm.description}
              onChange={(e) => setTestForm(prev => ({ ...prev, description: e.target.value }))}
              placeholder="输入活动描述"
              rows={3}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:border-transparent"
              style={{
                borderColor: `${tokens.muted}66`,
                '--tw-ring-color': `${tokens.accentB}33`
              } as React.CSSProperties}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">活动地点</label>
            <Input
              value={testForm.location}
              onChange={(e) => setTestForm(prev => ({ ...prev, location: e.target.value }))}
              placeholder="输入活动地点"
            />
          </div>
          <Button onClick={saveTestDraft} className="w-full">
            保存测试草稿
          </Button>
        </CardContent>
      </Card>

      {/* 草稿列表 */}
      <Card>
        <CardHeader>
          <CardTitle>当前草稿列表 ({Object.keys(drafts).length})</CardTitle>
        </CardHeader>
        <CardContent>
          {Object.keys(drafts).length === 0 ? (
            <p className="text-center py-8" style={{ color: tokens.muted }}>暂无草稿数据</p>
          ) : (
            <div className="space-y-4">
              {Object.entries(drafts).map(([key, draft]) => (
                <div key={key} className="border rounded-lg p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">{key}</h3>
                    <span className="text-sm" style={{ color: tokens.muted }}>
                      {getDraftAge(draft.updatedAt)}
                    </span>
                  </div>
                  <div className="text-sm" style={{ color: tokens.muted }}>
                    <p>版本: {draft.version}</p>
                    <p>表单ID: {draft.formId}</p>
                    <p>更新时间: {formatTimestamp(new Date(draft.updatedAt))}</p>
                    <p>哈希: {draft.hash}</p>
                  </div>
                  <div className="rounded p-3" style={{ backgroundColor: `${tokens.muted}10` }}>
                    <p className="text-sm font-medium mb-2">表单数据:</p>
                    <pre className="text-xs overflow-auto">
                      {JSON.stringify(draft.form, null, 2)}
                    </pre>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      localStorage.removeItem(key);
                      loadAllDrafts();
                      toast.success('草稿已删除');
                    }}
                  >
                    删除此草稿
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}