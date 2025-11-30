/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { experimental_useObject as useObject } from '@ai-sdk/react';
import { FormSchema } from '@/lib/schema';
import { FormEngine } from '@/components/form-engine';
import { AntdAdapter } from '@/components/adapters/antd-adapter';
import { AgentTerminal } from '@/components/agent-terminal';
import { generateReactCode } from '@/lib/code-generator';
import { Sparkles, Code2, Play, Copy, Check, Paperclip, Loader2, FileText, X } from 'lucide-react';

const MIN_WIDTH_PERCENT = 20;
const MAX_WIDTH_PERCENT = 60;
const DEFAULT_WIDTH_PERCENT = 40;

export default function Page() {
  const [input, setInput] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  // --- 新增：文件上传相关状态 ---
  const [docContext, setDocContext] = useState<{ name: string; content: string } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- 新增：处理文件上传 ---
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();

      if (res.ok) {
        setDocContext({ name: file.name, content: data.text });
      } else {
        alert('解析失败: ' + data.error);
      }
    } catch (err: any) {
      alert('上传出错，请检查网络');
    } finally {
      setIsUploading(false);
      // 清空 input 允许重复上传同名文件
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const copyToClipboard = () => {
    const code = generateReactCode(object?.schema);
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const [sidebarWidth, setSidebarWidth] = useState(DEFAULT_WIDTH_PERCENT);
  const [isDragging, setIsDragging] = useState(false);

  const startResizing = useCallback(() => { setIsDragging(true); }, []);
  const stopResizing = useCallback(() => { setIsDragging(false); }, []);

  const resize = useCallback((e: MouseEvent) => {
    if (isDragging) {
      const windowWidth = window.innerWidth;
      const newWidthPx = windowWidth - e.clientX;
      const newWidthPercent = (newWidthPx / windowWidth) * 100;
      if (newWidthPercent >= MIN_WIDTH_PERCENT && newWidthPercent <= MAX_WIDTH_PERCENT) {
        setSidebarWidth(newWidthPercent);
      }
    }
  }, [isDragging]);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener("mousemove", resize);
      window.addEventListener("mouseup", stopResizing);
      document.body.style.userSelect = "none";
      document.body.style.cursor = "col-resize";
    } else {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
    }
    return () => {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
    };
  }, [isDragging, resize, stopResizing]);

  const { object, submit, isLoading } = useObject({
    api: '/api/generate',
    schema: FormSchema,
  });

  // --- 修改：提交逻辑，注入 RAG 上下文 ---
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input && !docContext) return;

    let finalPrompt = input;

    // 🔥 RAG (Context Stuffing) 策略：
    // 我们构建一个结构化的 Prompt，明确区分 "Context" (背景知识) 和 "Instruction" (指令)
    if (docContext) {
      finalPrompt = `
<Context>
你现在拥有以下业务需求文档内容 (来源于文件: ${docContext.name})：
---
${docContext.content}
---
</Context>

<Instruction>
根据上述文档内容，以及用户的补充指令："${input}"，
请执行以下工作流：
1. [抽取]: 识别文档中提及的所有表单字段。
2. [推理]: 分析文档中的隐含约束（例如：文档提到“差旅费需上传发票”，则需生成一个 Upload 组件）。
3. [生成]: 生成最终的表单结构。
</Instruction>
`;
    }

    submit({ prompt: finalPrompt });
  };

  const analysisContent = object?.analysis;
  const schemaContent = object?.schema;
  const generatedCode = generateReactCode(schemaContent);

  return (
    <div className="h-screen flex flex-col bg-slate-50 font-sans text-slate-900 overflow-hidden">

      {/* Toast 提示 */}
      <div
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] transition-all duration-300 transform ${isCopied ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0 pointer-events-none'
          }`}
      >
        <div className="bg-[#1e1e1e] text-white px-4 py-2 rounded-lg shadow-2xl flex items-center gap-2 text-xs font-medium border border-white/10">
          <Check size={14} className="text-green-400" />
          代码已复制
        </div>
      </div>

      {/* Header */}
      <header className="h-20 bg-white border-b border-slate-200 shadow-sm flex items-center justify-between px-6 flex-shrink-0 z-20">
        <div className="flex items-center gap-3 w-48">
          <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center text-white shadow-md">
            <Sparkles size={20} fill="currentColor" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900 leading-tight">Form Agent</h1>
            <p className="text-[10px] text-slate-500 font-medium">AI 驱动的智能工作流</p>
          </div>
        </div>

        {/* 输入框区域 */}
        <div className="flex-1 max-w-2xl mx-8 relative">
          <form
            onSubmit={handleSubmit}
            className="relative group"
          >
            {/* --- 新增：上传按钮 --- */}
            <div className="absolute inset-y-0 left-0 pl-2 flex items-center z-10">
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept=".pdf,.docx,.md,.txt,.json"
                onChange={handleFileUpload}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-1.5 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors flex items-center justify-center"
                title="上传需求文档 (支持 PDF/Word/MD)"
              >
                {isUploading ? <Loader2 size={16} className="animate-spin text-blue-500" /> : <Paperclip size={16} />}
              </button>
            </div>

            <input
              className={`block w-full pl-10 pr-24 h-10 bg-slate-100/50 border rounded-lg text-sm transition-all focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 shadow-sm
                  ${docContext ? 'border-blue-500/50 bg-blue-50/10 text-blue-900' : 'border-slate-200 placeholder-slate-400 text-slate-800'}
                `}
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder={docContext ? `已加载文档，按回车生成表单...` : "描述需求或上传文档..."}
              disabled={isLoading}
            />

            <div className="absolute inset-y-0 right-1.5 flex items-center">
              <button
                type="submit"
                disabled={isLoading || (!input && !docContext)}
                className="h-7 px-3 text-xs font-medium rounded-md bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-black hover:border-slate-300 disabled:opacity-50 transition-all shadow-sm flex items-center gap-1"
              >
                {isLoading ? '生成中' : '生成表单'}
              </button>
            </div>
          </form>

          {/* --- 新增：文档状态标签 --- */}
          {docContext && (
            <div className="absolute top-full mt-2 left-0 flex items-center animate-in fade-in slide-in-from-top-2">
              <div className="flex items-center gap-1.5 bg-blue-50 text-blue-700 px-2.5 py-1 rounded-md text-xs border border-blue-100 shadow-sm">
                <FileText size={12} />
                <span className="max-w-[200px] truncate font-medium">{docContext.name}</span>
                <button
                  type="button"
                  onClick={() => { setDocContext(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                  className="hover:bg-blue-200/50 rounded p-0.5 ml-1 transition-colors"
                >
                  <X size={12} />
                </button>
              </div>
              <span className="text-[10px] text-slate-400 ml-2">文档感知模式已启用</span>
            </div>
          )}
        </div>

        <div className="w-48 flex justify-end items-center gap-4">
          <a href="#" className="text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors">
            文档
          </a>
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-100 to-blue-50 border border-blue-100 flex items-center justify-center text-xs font-bold text-blue-600">
            U
          </div>
        </div>
      </header>

      {/* 主体内容 */}
      <div className="flex-1 flex overflow-hidden relative">

        {/* 左侧：预览区 */}
        <div
          className="flex-1 overflow-y-auto bg-slate-50/50 relative flex flex-col items-center"
          style={{
            backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
            backgroundSize: '24px 24px'
          }}
        >
          {/* 顶部状态栏 */}
          <div className="w-full h-10 flex items-center justify-between px-6 border-b border-slate-200/60 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
              <Play size={12} className="text-blue-500" />
              PREVIEW AREA
            </div>
            <div className="flex gap-1.5">
              <div className="w-2 h-2 rounded-full bg-slate-300"></div>
              <div className="w-2 h-2 rounded-full bg-slate-300"></div>
            </div>
          </div>

          <div className="w-full max-w-3xl py-12 px-6">
            {/* Agent 思维终端 */}
            {(isLoading || analysisContent) && (
              <AgentTerminal analysis={analysisContent} isFinished={!isLoading} />
            )}
            {/* 表单引擎 */}
            <FormEngine schema={schemaContent} adapter={AntdAdapter} isLoading={isLoading} />
          </div>
        </div>

        {/* 拖拽手柄 */}
        <div
          className={`hidden lg:flex w-0 hover:w-1 group cursor-col-resize z-20 items-center justify-center relative -ml-0.5`}
          onMouseDown={startResizing}
        >
          <div className={`w-[1px] h-full bg-slate-200 group-hover:bg-blue-500 transition-colors ${isDragging ? 'bg-blue-600 w-[2px]' : ''}`} />
        </div>

        {/* 右侧：代码区 */}
        <div
          style={{
            // @ts-expect-error: 允许动态设置宽度
            '--sidebar-width': `${sidebarWidth}%`
          }}
          className="
            bg-[#0F0F0F] flex flex-col border-l border-black shadow-2xl z-10 flex-shrink-0
            w-full h-[40vh] 
            lg:h-full lg:w-[var(--sidebar-width)]
          "
        >
          <div className="h-10 px-4 bg-[#181818] border-b border-[#2A2A2A] flex justify-between items-center flex-shrink-0">
            <span className="text-xs font-bold text-slate-400 flex items-center gap-2">
              <Code2 size={14} /> REACT SOURCE
            </span>

            <button
              onClick={copyToClipboard}
              className="text-[10px] bg-[#2A2A2A] hover:bg-[#333] text-slate-300 px-2 py-1 rounded transition-colors border border-[#333] flex items-center gap-1.5"
            >
              {isCopied ? <Check size={10} /> : <Copy size={10} />}
              {isCopied ? 'COPIED' : 'COPY'}
            </button>
          </div>

          <div className="flex-1 overflow-auto p-4 custom-scrollbar">
            <pre className="font-mono text-[12px] leading-5 text-[#A6ACCD]">
              <code>{generatedCode}</code>
            </pre>
          </div>
        </div>

      </div>
    </div>
  );
}