import { ReactNode, ComponentType } from 'react';
import { FormConfig } from '@/lib/schema';

// 1. ✅ 修复：更兼容的深度可选类型定义
// 这种写法能同时处理对象、数组和基本类型，解决了和 SDK 类型不兼容的问题
export type DeepPartial<T> = T extends object
  ? {
      [P in keyof T]?: DeepPartial<T[P]>;
    }
  : T;

// 2. 基础组件 Props (保持不变)
export interface BaseComponentProps {
  name: string;
  label: string;
  placeholder?: string;
  description?: string;
  required?: boolean;
  options?: { label: string; value: string }[];
  disabled?: boolean;
}

// 3. 适配器接口 (保持不变)
export interface UIAdapter {
  FormItem: ComponentType<{
    label: string;
    required?: boolean;
    children: ReactNode;
  }>;
  Input: ComponentType<BaseComponentProps>;
  Textarea: ComponentType<BaseComponentProps>;
  Select: ComponentType<BaseComponentProps>;
  Checkbox: ComponentType<BaseComponentProps>;
  Switch: ComponentType<BaseComponentProps>;
  Button: ComponentType<{
    type?: 'submit' | 'button';
    children: ReactNode;
    disabled?: boolean;
  }>;
}

// 4. 引擎 Props (保持不变，但现在 DeepPartial 已经兼容了)
export interface FormEngineProps {
  schema?: DeepPartial<FormConfig>;
  adapter: UIAdapter;
  onSubmit?: (values: Record<string, unknown>) => void;
  isLoading?: boolean;
}
