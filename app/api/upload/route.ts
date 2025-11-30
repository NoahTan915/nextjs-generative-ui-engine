/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server';
import { parseDocument } from '@/lib/file-parser';

export const config = {
  api: {
    bodyParser: false, // Next.js 需要手动处理 FormData
  },
};

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // 调用解析逻辑
    const text = await parseDocument(file);

    // 返回解析后的文本 (Context Stuffing 模式)
    return NextResponse.json({
      success: true,
      text: text,
      stats: {
        charCount: text.length,
        // 估算 Token 数 (粗略计算：1个汉字~=1.5 token)，体现对 LLM 原理的理解
        estimatedTokens: Math.ceil(text.length * 1.5),
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
