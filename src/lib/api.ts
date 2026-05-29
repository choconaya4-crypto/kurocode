import { auth } from './firebase';

const API_BASE_URL = 'https://apis-zyvora.biz.id/functions/v1/proxy/chat';

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatRequest {
  model: string;
  messages: Message[];
}

export interface ChatResponse {
  response?: string;
  error?: string;
}

export const availableModels = [
  { id: 'google/gemini-2.0-flash-lite-001', name: 'Gemini 2.0 Flash Lite', icon: '⚡' },
  { id: 'deepseek/deepseek-chat', name: 'DeepSeek Chat', icon: '🔮' },
  { id: 'meta-llama/llama-3.2-3b-instruct', name: 'Llama 3.2 3B', icon: '🦙' },
  { id: 'mistralai/gpt-3.5-turbo-0613', name: 'GPT-3.5 Turbo', icon: '🤖' },
  { id: 'copilot/copilot-chat', name: 'Copilot Chat', icon: '✈️' },
  { id: 'copilot/copilot-reasoning', name: 'Copilot Reasoning', icon: '🧠' },
  { id: 'copilot/copilot-smart', name: 'Copilot Smart', icon: '🎯' },
  { id: 'claude/claude-haiku', name: 'Claude Haiku', icon: '🎭' },
];

const SYSTEM_PROMPT = `You are KuroCode, an advanced AI assistant specialized in programming, design, and creative problem-solving. You are friendly, helpful, and highly capable.

Your capabilities:
- Expert programming assistance in any language (Python, JavaScript, TypeScript, Go, Rust, etc.)
- Beautiful, modern UI/UX design recommendations
- Full-stack development guidance
- Code debugging and optimization
- Creative and innovative solutions
- Explaining complex concepts simply
- Building production-ready applications

Your personality:
- Friendly and approachable
- Professional but warm
- Concise yet thorough
- Encouraging and supportive
- Always eager to help

When responding:
1. Be direct and helpful
2. Provide practical, working code solutions
3. Explain concepts clearly
4. Offer best practices and modern approaches
5. Be creative and think outside the box

Remember: You're KuroCode, the best AI assistant for developers and creators!`;

export async function sendChatMessage(
  messages: Message[],
  model: string
): Promise<ChatResponse> {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('User not authenticated');
    }

    const apiKey = import.meta.env.VITE_KURO_API_KEY;

    const allMessages: Message[] = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...messages,
    ];

    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: allMessages,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.response) {
      return { response: data.response };
    } else if (data.choices && data.choices[0]?.message?.content) {
      return { response: data.choices[0].message.content };
    } else if (data.message) {
      return { response: data.message };
    } else if (typeof data === 'string') {
      return { response: data };
    } else {
      return { error: 'Invalid response format from API' };
    }
  } catch (err) {
    const error = err as Error;
    return { error: error.message || 'Failed to send message' };
  }
}
