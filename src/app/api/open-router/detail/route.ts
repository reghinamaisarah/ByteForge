import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const materi = body.materi as string;
  const specificTopic = body.specificTopic as string || '';
  
  if (!materi) {
    return NextResponse.json(
      { message: 'Materi tidak boleh kosong' },
      { status: 400 }
    );
  }

  try {
    const prompt = specificTopic 
      ? `Berikan penjelasan detail mendalam tentang "${specificTopic}" dari materi berikut:\n\n${materi}`
      : `Berikan penjelasan detail dan mendalam tentang konsep-konsep utama dalam materi berikut:\n\n${materi}`;
    
    const completion = await openai.chat.completions.create({
      model: 'deepseek/deepseek-chat-v3-0324:free',
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    return NextResponse.json({
      explanation: completion.choices[0]?.message?.content || '',
    });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { message: 'Terjadi kesalahan saat memproses penjelasan detail.' },
      { status: 500 }
    );
  }
}