import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const materi = body.materi as string;

  if (!materi) {
    return NextResponse.json(
      { message: 'Materi tidak boleh kosong' },
      { status: 400 }
    );
  }

  try {
    const completion = await openai.chat.completions.create({
      model: 'deepseek/deepseek-chat-v3-0324:free',
      messages: [
        {
          role: 'user',
          content: `${materi}`,
        },
      ],
    });
    // Ringkaslah materi berikut selengkap mungkin:\n
    return NextResponse.json({
      summary: completion.choices[0]?.message?.content || '',
    });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { message: 'Terjadi kesalahan saat memproses ringkasan.' },
      { status: 500 }
    );
  }
}
