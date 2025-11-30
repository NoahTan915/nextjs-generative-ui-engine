import React from 'react';
import { Input, Select, Checkbox, Switch, Button, Form, DatePicker, InputNumber } from 'antd';
import { UIAdapter, BaseComponentProps } from '../form-engine/types';

const AntdFormItem: UIAdapter['FormItem'] = ({ label, required, children }) => {
  return (
    <Form.Item label={label} required={required} style={{ marginBottom: '16px' }}>
      {children}
    </Form.Item>
  );
};

export const AntdAdapter: UIAdapter = {
  FormItem: AntdFormItem,

  Input: (props: BaseComponentProps) => <Input {...props} />,

  Textarea: (props: BaseComponentProps) => <Input.TextArea rows={4} {...props} />,

  Select: ({ options, ...props }: BaseComponentProps) => (
    <Select {...props} style={{ width: '100%' }}>
      {options?.map((opt, index) => {
        const safeValue = opt.value || `loading_${index}`;
        const safeLabel = opt.label || "Loading...";
        return (
          <Select.Option key={safeValue} value={safeValue}>
            {safeLabel}
          </Select.Option>
        );
      })}
    </Select>
  ),

  Checkbox: ({ label, ...props }: BaseComponentProps) => (
    <Checkbox {...props}>{label}</Checkbox>
  ),

  Switch: ({ label, ...props }: BaseComponentProps) => (
    <div className="flex items-center gap-2">
      <Switch {...props} />
      <span>{label}</span>
    </div>
  ),

  Button: ({ type, children, ...rest }) => (
    <Button
      type="primary"
      htmlType={type as "submit" | "button"}
      block
      {...rest}
    >
      {children}
    </Button>
  ),
};