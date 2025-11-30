/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { FormEngineProps, UIAdapter, BaseComponentProps } from './types';

export function FormEngine({ schema, adapter, onSubmit, isLoading }: FormEngineProps) {
  if (!schema) {
    return (
      <div className="w-full h-[400px] bg-white border border-slate-200 rounded-lg shadow-sm flex flex-col items-center justify-center p-8 text-center">
        <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-6 animate-pulse">
          <svg className="w-8 h-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
          </svg>
        </div>
        <h3 className="text-slate-900 font-bold text-lg">准备就绪</h3>
        <p className="text-slate-500 text-sm mt-2 max-w-xs leading-relaxed">
          在顶部输入框描述您的需求（例如：“供应商注册表”），AI 引擎将为您实时生成 React 组件。
        </p>
      </div>
    );
  }

  const data = (schema as any).schema ? (schema as any).schema : schema;
  const Components = adapter;
  const fields = data.fields || [];

  return (
    // 🔥 卡片改为 "A4纸" 风格：更白的背景，更锐利的阴影
    <div className="bg-white min-h-[500px] p-10 rounded-lg shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] border border-slate-100/60">

      {/* 标题区：更像文档标题 */}
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
          {data.title || (isLoading ? '正在构思标题...' : '新表单')}
        </h2>
        {data.description && (
          <p className="text-slate-500 mt-3 text-sm">{data.description}</p>
        )}
        <div className="w-10 h-1 bg-slate-100 mx-auto mt-6 rounded-full"></div>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); if (onSubmit) onSubmit({}); }} className="grid grid-cols-2 gap-x-8 gap-y-8">
        {fields.map((field: any, index: number) => {
          if (!field) return null;

          const rawType = field.type;
          let Component = rawType ? Components[rawType as keyof UIAdapter] : undefined;

          if (!Component && rawType && typeof rawType === 'string') {
            const capitalized = rawType.charAt(0).toUpperCase() + rawType.slice(1);
            // @ts-expect-error: 允许动态设置组件类型
            Component = Components[capitalized];
          }

          if (!Component) {
            if (isLoading) {
              return <div key={index} className="col-span-2 h-14 bg-slate-50 animate-pulse rounded border border-slate-100" />
            }
            return null;
          }

          const SafeComponent = Component as React.ComponentType<BaseComponentProps>;
          const colSpan = field.width === 'half' ? 'col-span-1' : 'col-span-2';

          return (
            <div key={field.id || index} className={colSpan}>
              <Components.FormItem
                label={field.label || "Loading..."}
                required={field.validation?.required}
              >
                <SafeComponent
                  name={field.name || `field_${index}`}
                  label={field.label || ""}
                  placeholder={field.placeholder}
                  options={field.options}
                  disabled={isLoading}
                />
              </Components.FormItem>
            </div>
          );
        })}

        {fields.length > 0 && (
          <div className="col-span-2 mt-8 pt-6 flex justify-end">
            <div className="w-full sm:w-auto">
              <Components.Button type="submit" disabled={isLoading}>
                提交表单
              </Components.Button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}