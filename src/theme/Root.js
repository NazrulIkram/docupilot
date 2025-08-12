import React, { useState } from "react";

export default function Root({ children }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, { role: 'user', text: input }]);
    setLoading(true);
    try {
      const res = await fetch('http://localhost:3001/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: input }),
      });
      const data = await res.json();
      if (data.answer) setMessages(prev => [...prev, { role: 'bot', text: data.answer }]);
      else setMessages(prev => [...prev, { role: 'bot', text: '⚠️ No answer from server' }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'bot', text: '⚠️ Could not connect to server' }]);
    } finally {
      setInput('');
      setLoading(false);
    }
  };

  return (
    <>
      {children}
      <button onClick={() => setOpen(!open)} style={{
        position:'fixed', right:20, bottom:20, width:56, height:56, borderRadius:28, background:'#0070f3', color:'#fff', border:'none', cursor:'pointer', fontSize:20
      }}>💬</button>

      {open && (
        <div style={{
          position:'fixed', right:20, bottom:90, width:360, height:480, background:'#fff', boxShadow:'0 6px 24px rgba(0,0,0,0.15)', display:'flex', flexDirection:'column', borderRadius:8, overflow:'hidden'
        }}>
          <div style={{ padding:10, borderBottom:'1px solid #eee', fontWeight:600 }}>Docs Chat</div>
          <div style={{ flex:1, padding:10, overflowY:'auto' }}>
            {messages.map((m,i)=>(
              <div key={i} style={{ textAlign: m.role==='user' ? 'right' : 'left', marginBottom:8 }}>
                <div style={{ display:'inline-block', padding:'6px 10px', borderRadius:6, background: m.role==='user' ? '#daf1ff' : '#f1f1f1' }}>
                  <strong>{m.role==='user' ? 'You' : 'AI'}</strong>: {m.text}
                </div>
              </div>
            ))}
            {loading && <div>AI is thinking...</div>}
          </div>
          <div style={{ padding:10, borderTop:'1px solid #eee', display:'flex' }}>
            <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter' && sendMessage()} placeholder="Ask about docs..." style={{ flex:1, padding:8, marginRight:8 }} />
            <button onClick={sendMessage} style={{ padding:'8px 12px' }}>Send</button>
          </div>
        </div>
      )}
    </>
  );
}
