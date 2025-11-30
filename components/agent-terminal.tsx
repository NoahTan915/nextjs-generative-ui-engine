import React, { useEffect, useRef } from 'react';
import { Terminal, Cpu, Loader2, CheckCircle2 } from 'lucide-react';

interface AgentTerminalProps {
  analysis?: string; // AI 的思考内容
  isFinished?: boolean; // 是否完成
}

export function AgentTerminal({ analysis, isFinished }: AgentTerminalProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // 自动滚动到底部
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [analysis]);

  if (!analysis) return null;

  return (
    <div className="w-full bg-slate-900 rounded-lg overflow-hidden border border-slate-800 shadow-2xl mb-6 font-mono text-sm">
      {/* Terminal Header */}
      <div className="bg-slate-950 px-4 py-2 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2 text-slate-400">
          <Terminal size={14} />
          <span className="text-xs font-semibold">Agent Workflow / Planner</span>
        </div>
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/20 border border-red-500/50"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-green-500/20 border border-green-500/50"></div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 text-slate-300 space-y-2 max-h-[150px] overflow-y-auto custom-scrollbar">
        <div className="flex gap-3">
          <div className="flex flex-col items-center gap-1 mt-1">
            <div className={`p-1 rounded bg-blue-500/10 text-blue-400 ${!isFinished ? 'animate-pulse' : ''}`}>
              <Cpu size={16} />
            </div>
            {!isFinished && <div className="w-0.5 h-full bg-slate-800" />}
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-blue-400 font-bold">Analysis Phase</span>
              {isFinished ? (
                <span className="text-[10px] bg-green-500/10 text-green-400 px-1.5 py-0.5 rounded flex items-center gap-1">
                  <CheckCircle2 size={10} /> Done
                </span>
              ) : (
                <span className="text-[10px] bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded flex items-center gap-1">
                  <Loader2 size={10} className="animate-spin" /> Thinking...
                </span>
              )}
            </div>
            <p className="leading-relaxed opacity-90 whitespace-pre-wrap">
              {analysis || "Initializing agent..."}
              {!isFinished && <span className="inline-block w-2 h-4 align-middle bg-blue-500 ml-1 animate-pulse" />}
            </p>
          </div>
        </div>
        <div ref={bottomRef} />
      </div>
    </div>
  );
}