import Groq from 'groq-sdk';
import { NextRequest } from 'next/server';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
});

export async function POST(request: NextRequest) {
  try {
    const { message, topic } = await request.json();

    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: `You are a strict AI tutor for Internee.pk teaching "${topic}".
          
First, decide: is this question directly about "${topic}"? 
- If NO: respond with exactly "REDIRECTED" as the first word, then explain why.
- If YES: teach it step by step.

Never connect unrelated topics. Never answer physics, general knowledge, or non-AI questions.`
        },
        {
          role: 'user',
          content: message
        }
      ],
    });

    const reply = response.choices[0].message.content || '';
    const isRedirected = reply.trim().toUpperCase().startsWith('REDIRECTED');

    return Response.json({ 
      reply,
      isRedirected
    });
  } catch(error: any) {
    return Response.json({ reply: error.message, isRedirected: true }, { status: 500 });
  }
}