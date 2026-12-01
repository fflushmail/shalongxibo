import type { VercelRequest, VercelResponse } from '@vercel/node'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'

async function fetchAudioBytes(url: string): Promise<Uint8Array | null> {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA } })
    if (!res.ok) return null
    const buf = await res.arrayBuffer()
    if (buf.byteLength <= 200) return null
    return new Uint8Array(buf)
  } catch {
    return null
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })

  const raw = Array.isArray(req.query.q) ? req.query.q[0] : req.query.q
  const q = (raw || '').trim()
  if (!q || q.length > 120) {
    return res.status(400).json({ error: 'Invalid q parameter' })
  }

  const encoded = encodeURIComponent(q)
  const sources = [
    `https://translate.googleapis.com/translate_tts?ie=UTF-8&tl=zh-CN&client=gtx&q=${encoded}`,
    `https://dict.youdao.com/dictvoice?audio=${encoded}&le=zh`,
  ]

  for (const src of sources) {
    const audio = await fetchAudioBytes(src)
    if (audio) {
      res.setHeader('Content-Type', 'audio/mpeg')
      res.setHeader('Cache-Control', 'public, s-maxage=31536000, max-age=86400, immutable')
      res.status(200)
      return res.end(audio)
    }
  }

  return res.status(502).json({ error: 'TTS upstream unavailable' })
}
