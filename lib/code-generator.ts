/* eslint-disable @typescript-eslint/no-explicit-any */
export function generateReactCode(schema: any) {
  const data = (schema as any)?.schema ? (schema as any).schema : schema;
  if (!data || !data.fields) return '// 等待生成 React 代码...';
  const imports = `import React from 'react';
import { Form, Input, Select, Checkbox, Switch, DatePicker, Button, message } from 'antd';
`;

  const fieldsJSX = data.fields
    .map((field: any) => {
      if (!field) return '';
      const label = field.label || '未命名';
      const name = field.name || 'field';
      const rules = field.validation?.required
        ? ` rules={[{ required: true, message: '请输入${label}' }]}`
        : '';
      const colSpan = field.width === 'half' ? 'col-span-1' : 'col-span-2';

      let inputComponent = `<Input placeholder="${field.placeholder || ''}" />`;

      if (field.type === 'Textarea') {
        inputComponent = `<Input.TextArea rows={4} placeholder="${
          field.placeholder || ''
        }" />`;
      } else if (field.type === 'Select') {
        const options =
          field.options
            ?.map(
              (opt: any) =>
                `            <Select.Option value="${opt.value || ''}">${
                  opt.label || ''
                }</Select.Option>`
            )
            .join('\n') || '';

        inputComponent = `<Select placeholder="${
          field.placeholder || '请选择'
        }">
${options}
          </Select>`;
      } else if (field.type === 'Checkbox') {
        inputComponent = `<Checkbox>${label}</Checkbox>`;
      } else if (field.type === 'Switch') {
        inputComponent = `<Switch />`;
      } else if (field.type === 'DatePicker') {
        inputComponent = `<DatePicker style={{ width: '100%' }} />`;
      } else if (field.type === 'NumberInput') {
        inputComponent = `<InputNumber style={{ width: '100%' }} />`;
      }

      return `
          {/* ${label} */}
          <div className="${colSpan}">
            <Form.Item label="${label}" name="${name}"${rules}>
              ${inputComponent}
            </Form.Item>
          </div>`;
    })
    .join('\n');

  return `${imports}
export default function GeneratedForm() {
  const [form] = Form.useForm();

  const onFinish = (values: any) => {
    console.log('Success:', values);
    message.success('提交成功');
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-sm border">
      <h1 className="text-2xl font-bold mb-6">${data.title || 'My Form'}</h1>
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <div className="grid grid-cols-2 gap-4">
${fieldsJSX}
        </div>

        <Form.Item className="mt-6">
          <Button type="primary" htmlType="submit" block>
            提交
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}`;
}
