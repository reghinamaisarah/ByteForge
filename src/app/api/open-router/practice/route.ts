import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const materi = body.materi as string;
  const questionCount = body.questionCount as number || 5;
  
  if (!materi) {
    return NextResponse.json(
      { message: 'Materi tidak boleh kosong' },
      { status: 400 }
    );
  }

  try {
    const prompt = `Buatkan ${questionCount} soal tes pemahaman berbentuk pilihan ganda (A, B, C, D) berdasarkan materi berikut. 
    Sertakan jawaban yang benar untuk setiap soal di akhir. Format jawaban:
    
    Soal 1: [pertanyaan]
    A. [opsi A]
    B. [opsi B]
    C. [opsi C]
    D. [opsi D]
    
    Soal 2: [pertanyaan]
    ...
    
    JAWABAN:
    1. [jawaban benar]
    2. [jawaban benar]
    ...
    
    Materi:
    ${materi}`;
    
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
      questions: completion.choices[0]?.message?.content || '',
    });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { message: 'Terjadi kesalahan saat memproses soal tes pemahaman.' },
      { status: 500 }
    );
  }
}