// src/app/api/generate/route.ts
import { createDeepSeek } from '@ai-sdk/deepseek'; // 👈 使用官方专用包
import { streamObject } from 'ai';
import { FormSchema } from '@/lib/schema';
import { SYSTEM_PROMPT } from '@/lib/prompt';

const deepseek = createDeepSeek({
  apiKey: process.env.DEEPSEEK_API_KEY,
});

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    // 2. 使用 streamObject 生成结构化数据
    const result = await streamObject({
      model: deepseek('deepseek-chat'), // 指定模型
      schema: FormSchema, // 你的 Zod Schema
      system: SYSTEM_PROMPT, // 你的系统提示词
      prompt: prompt, // 用户的输入
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error('API Error:', error);
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      status: 500,
    });
  }
}
