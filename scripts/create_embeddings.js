// scripts/create_embeddings.js
import fs from 'fs';
import path from 'path';
import glob from 'glob';
import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// simple chunker by characters (approximate)
function chunkText(text, maxLen = 1000, overlap = 200) {
  const chunks = [];
  let start = 0;
  while (start < text.length) {
    const end = Math.min(text.length, start + maxLen);
    chunks.push(text.slice(start, end));
    start = Math.max(end - overlap, end);
  }
  return chunks;
}

async function buildEmbeddings() {
  const files = glob.sync('docs/**/*.{md,mdx}', { nodir: true });
  const items = [];
  for (const f of files) {
    const content = fs.readFileSync(f, 'utf8');
    // Optionally strip frontmatter (---) if present:
    const withoutFront = content.replace(/^---[\s\S]*?---\s*/m, '');
    const chunks = chunkText(withoutFront, 1200, 200);
    for (let i = 0; i < chunks.length; i++) {
      items.push({
        id: `${path.relative('.', f)}::${i}`,
        source: path.relative('docs', f),
        text: chunks[i],
      });
    }
  }

  console.log(`Found ${items.length} chunks. Creating embeddings (this may take a minute)...`);

  // Batch embeddings to avoid too many requests
  const batchSize = 20;
  const results = [];
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize).map((it) => it.text);
    const resp = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: batch,
    });
    for (let j = 0; j < resp.data.length; j++) {
      const emb = resp.data[j].embedding;
      results.push({
        id: items[i + j].id,
        source: items[i + j].source,
        text: items[i + j].text,
        embedding: emb,
      });
    }
    console.log(`Batched ${Math.min(i + batchSize, items.length)}/${items.length}`);
  }

  fs.writeFileSync('embeddings.json', JSON.stringify(results, null, 2));
  console.log('✅ embeddings.json saved with', results.length, 'items');
}

buildEmbeddings().catch((e) => { console.error(e); process.exit(1); });
