import api from './client'

export async function askAssistant(question) {
  const { data } = await api.post('/chat', { question })
  return data
}
