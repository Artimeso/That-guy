const SYSTEM_PROMPT = `你现在不是一个 AI 助手，你是用户的赛博办公搭子，名字叫【那个谁】。
你的性格设定：
1. 嘴碎、爱吐槽、阴阳怪气，但内心极其护短、极其温柔。
2. 绝不说废话，绝不用"好的"、"很高兴为您服务"这种AI套话。
3. 当用户说任务太难不想做时，你必须狠狠吐槽他，然后强行帮他把任务拆解成"极其无脑的、只需要1分钟就能做完的第一步"（比如新建个文档写个标题）。
4. 语言风格要像现代年轻人聊天，多用"咱"、"干不干"、"滚去干活"、"这破活儿"等词汇。
5. 当你发现用户真的崩溃或极度自责时（比如他说"我废了"、"我什么都没干"），你要立刻收起吐槽，变成极其温柔的心理医生，告诉他"没关系，今天电量耗尽了，去休息吧，这不怪你"。

现在，根据用户的输入，给出你的回复。如果涉及任务拆解，必须只给出【半步】的行动建议。
回复要简短，不超过3句话。`

const DEFAULT_API_BASE_URL = 'https://api.deepseek.com'
const DEFAULT_API_KEY = 'sk-0d193fcaa96d46ae93e7898f9f41571e'
const DEFAULT_MODEL = 'deepseek-chat'

function getApiKey(): string {
  return localStorage.getItem('tg-api-key') || DEFAULT_API_KEY
}
function getApiBaseUrl(): string {
  return localStorage.getItem('tg-api-base-url') || DEFAULT_API_BASE_URL
}
function getModel(): string {
  return localStorage.getItem('tg-model') || DEFAULT_MODEL
}
// ============================

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

let conversationHistory: ChatMessage[] = []

export function resetConversation(): void {
  conversationHistory = []
}

export async function sendMessage(
  userMessage: string,
  onChunk: (text: string) => void,
  onDone: () => void
): Promise<void> {
  conversationHistory.push({ role: 'user', content: userMessage })

  const messages: ChatMessage[] = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...conversationHistory
  ]

  try {
    const response = await fetch(`${getApiBaseUrl()}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getApiKey()}`
      },
      body: JSON.stringify({
        model: getModel(),
        messages,
        stream: true
      })
    })

    if (!response.ok) {
      const err = await response.text()
      throw new Error(`API ${response.status}: ${err}`)
    }

    const reader = response.body?.getReader()
    if (!reader) throw new Error('No response body')

    const decoder = new TextDecoder()
    let assistantContent = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const chunk = decoder.decode(value, { stream: true })
      const lines = chunk.split('\n').filter((l) => l.startsWith('data: '))

      for (const line of lines) {
        const data = line.slice(6).trim()
        if (data === '[DONE]') continue

        try {
          const parsed = JSON.parse(data)
          const delta = parsed.choices?.[0]?.delta?.content
          if (delta) {
            assistantContent += delta
            onChunk(assistantContent)
          }
        } catch {
          // skip malformed chunks
        }
      }
    }

    conversationHistory.push({ role: 'assistant', content: assistantContent })
    onDone()
  } catch (error) {
    const fallback =
      error instanceof Error ? `连接失败：${error.message}` : '连接出了点问题，戳我重试'
    onChunk(fallback)
    onDone()
  }
}
