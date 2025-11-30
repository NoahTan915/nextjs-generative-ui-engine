// @ts-expect-error: 忽略 pdf-parse 类型错误
import pdf from 'pdf-parse';
import mammoth from 'mammoth';

/**
 * 支持 PDF, Word, Markdown, Text
 */
export async function parseDocument(file: File): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const type = file.type;
  const name = file.name.toLowerCase();

  try {
    // 1. 处理 PDF
    if (type === 'application/pdf') {
      const data = await pdf(buffer);
      // 简单清洗：去除过多换行，优化 Token 占用 (Prompt Engineering 细节)
      return data.text.replace(/\n\n+/g, '\n').trim();
    }

    // 2. 处理 Word (.docx)
    else if (
      type ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      name.endsWith('.docx')
    ) {
      const result = await mammoth.extractRawText({ buffer });
      return result.value.trim();
    }

    // 3. 处理 Markdown / 纯文本
    else if (
      type === 'text/plain' ||
      type === 'text/markdown' ||
      name.endsWith('.md') ||
      name.endsWith('.txt')
    ) {
      return buffer.toString('utf-8');
    }

    throw new Error(`不支持的文件类型: ${type}`);
  } catch (error) {
    console.error('Document parse error:', error);
    throw new Error('文档解析失败，请确保文件未损坏');
  }
}
