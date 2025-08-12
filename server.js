// server.js
import express from 'express';
import cors from 'cors';
import fs from 'fs';
import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();
const PORT = process.env.PORT || 3001;
const app = express();
app.use(cors());
app.use(express.json());

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// load embeddings file (synchronous at startup)
let EMBEDS = [];
try {
  EMBEDS = JSON.parse(fs.readFileSync('embeddings.json', 'utf8'));
  console.log('Loaded', EMBEDS.length, 'embeddings');
} catch (err) {
  console.warn('No embeddings.json found. Please run scripts/create_embeddings.js');
  EMBEDS = [];
}

// cosine similarity helpers
function dot(a,b){ let s=0; for (let i=0;i<a.length;i++) s+=a[i]*b[i]; return s; }
function norm(a){ return Math.sqrt(dot(a,a)); }
function cosine(a,b){ return dot(a,b)/(norm(a)*norm(b) + 1e-10); }

async function findRelevant(question, k=5) {
  const qEmbResp = await client.embeddings.create({
    model: 'text-embedding-3-small',
    input: question,
  });
  const qVec = qEmbResp.data[0].embedding;
  const scored = EMBEDS.map(e => ({ score: cosine(qVec, e.embedding), item: e }));
  scored.sort((a,b)=>b.score - a.score);
  return scored.slice(0,k).map(s => ({score: s.score, ...s.item}));
}

app.get('/health', (req, res) => res.json({ ok: true }));

app.post('/chat', async (req, res) => {
  try {
    const { question } = req.body;
    if (!question) return res.status(400).json({ error: 'Missing question' });
    if (!EMBEDS.length) return res.status(500).json({ error: 'No embeddings indexed' });

    const top = await findRelevant(question, 6);
    // build context (trim total chars to avoid huge prompt)
    let context = '';
    const sources = [];
    for (const t of top) {
      if (!sources.includes(t.source)) sources.push(t.source);
      if ((context.length + t.text.length) > 3000) break;
      context += `\n\nSource: ${t.source}\n${t.text}`;
    }

    const system = `You are an assistant that answers ONLY from the provided context. If the answer is not present, say "I couldn't find that in the docs." Keep answers concise and cite filenames from the docs.`;
    const userPrompt = `Context:\n${context}\n\nQuestion: ${question}`;

    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: userPrompt }
      ],
      max_tokens: 800,
    });

    const answer = completion.choices?.[0]?.message?.content ?? 'No answer';
    res.json({ answer, sources });
  } catch (err) {
    console.error('Chat error', err);
    res.status(500).json({ error: String(err) });
  }
});

app.listen(PORT, () => console.log(`✅ Backend running at http://localhost:${PORT}`));
