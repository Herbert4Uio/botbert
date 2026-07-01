import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class AiService {
  constructor(private configService: ConfigService) {}

  async generateResponse(systemPrompt: string, history: any[], userMessage: string, tools?: any[]): Promise<any> {
    const apiKey = this.configService.get<string>('GROQ_API_KEY');
    
    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content: userMessage }
    ];

    const payload: any = {
      messages,
      model: 'llama-3.3-70b-versatile',
      temperature: 0.2 // Reducido para mayor precisión en la extracción de datos (tool calling)
    };

    if (tools && tools.length > 0) {
      payload.tools = tools;
      payload.tool_choice = 'auto';
    }

    try {
      // Groq API OpenAI compatible endpoint
      const response = await axios.post('https://api.groq.com/openai/v1/chat/completions', payload, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      return response.data.choices[0].message; // Retornamos el objeto message completo (content + tool_calls)
    } catch (error: any) {
      console.error('Error with Groq API:', error.response?.data || error.message);
      return { role: 'assistant', content: 'Lo siento, en este momento estoy teniendo problemas para pensar. Por favor intenta en unos minutos.' };
    }
  }
}
