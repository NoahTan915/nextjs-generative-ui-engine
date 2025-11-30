import { z } from 'zod';
export const ComponentTypeSchema = z.enum([
  'Input',
  'Textarea',
  'Select',
  'Checkbox',
  'Switch',
  'DatePicker',
  'NumberInput',
]);

const OptionSchema = z.object({
  label: z.string(),
  value: z.string(),
});

export const FormFieldSchema = z.object({
  id: z.string(),
  name: z.string(),
  label: z.string(),
  type: ComponentTypeSchema,
  placeholder: z.string().optional(),
  description: z.string().optional(),
  width: z.enum(['full', 'half']).default('full'),
  options: z.array(OptionSchema).optional(),
  defaultValue: z.any().optional(),
  validation: z
    .object({
      required: z.boolean().default(false),
      minLength: z.number().optional(),
      maxLength: z.number().optional(),
      pattern: z.string().optional(),
      errorMessage: z.string().optional(),
    })
    .optional(),
});

// 真正的表单结构
const RealFormConfigSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  fields: z.array(FormFieldSchema),
});

// Agent 响应结构
// 我们要求 AI 先输出 analysis (思考过程)，再输出 formConfig (结果)
export const FormSchema = z.object({
  analysis: z
    .string()
    .describe(
      'Thinking Process: Analyze user requirements, list key fields, and determine layout strategy.'
    ),
  schema: RealFormConfigSchema.describe('The final form configuration JSON.'),
});

// 导出类型
export type FormConfig = z.infer<typeof RealFormConfigSchema>;
