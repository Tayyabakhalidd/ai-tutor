'use client';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, doc, setDoc, increment, getDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { useState, useRef, useEffect } from 'react';

const topics = [
  { icon: '🤖', name: 'Generative AI', key: 'generative_ai' },
  { icon: '💬', name: 'Prompt Engineering', key: 'prompt_engineering' },
  { icon: '🔗', name: 'LangChain', key: 'langchain' },
  { icon: '🧠', name: 'Machine Learning', key: 'machine_learning' },
  { icon: '🐍', name: 'Python Basics', key: 'python_basics' },
  { icon: '🔥', name: 'Fine Tuning', key: 'fine_tuning' },
];

export default function Home() {
  const [messages, setMessages] = useState([
    { role: 'ai', text: '👋 Welcome! I am your personalized AI tutor for Internee.pk. Select a topic and ask me anything!' }
  ]);
  const [input, setInput] = useState('');
  const [activeTopic, setActiveTopic] = useState('Generative AI');
  const [activeKey, setActiveKey] = useState('generative_ai');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<{[key: string]: number}>({});
  const [user, setUser] = useState<any>(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      if (!u) {
        window.location.href = '/login';
      } else {
        setUser(u);
        const loadProgress = async () => {
          const progressRef = doc(db, 'progress', u.uid);
          const snap = await getDoc(progressRef);
          if (snap.exists()) {
            setProgress(snap.data() as {[key: string]: number});
          }
        };
        loadProgress();
      }
    });
    return () => unsubscribe();
  }, []);

  const sendMessage = async () => {
    if (!input.trim() || !user) return;
    const userMsg = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    await addDoc(collection(db, 'messages'), {
      role: 'user',
      text: input,
      topic: activeTopic,
      userId: user.uid,
      timestamp: serverTimestamp()
    });

    setLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input, topic: activeTopic }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'ai', text: data.reply }]);

      await addDoc(collection(db, 'messages'), {
        role: 'ai',
        text: data.reply,
        topic: activeTopic,
        userId: user.uid,
        timestamp: serverTimestamp()
      });

 const wasRedirected = data.isRedirected;

      if (!wasRedirected) {
        const progressRef = doc(db, 'progress', user.uid);
        await setDoc(progressRef, {
          [activeKey]: increment(5)
        }, { merge: true });
        setProgress(prev => ({
          ...prev,
          [activeKey]: Math.min((prev[activeKey] || 0) + 5, 100)
        }));
      }
    } catch(e) {
      setMessages(prev => [...prev, { role: 'ai', text: 'Sorry, something went wrong.' }]);
    }
    setLoading(false);
  };

  return (
    <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", background: '#f0faf4', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      {/* Navbar */}
      <div style={{ background: 'white', padding: '14px 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 38, height: 38, background: 'linear-gradient(135deg, #2ecc71, #27ae60)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: 18 }}>A</div>
          <span style={{ fontSize: 18, fontWeight: 800, color: '#222' }}>AI Tutor · Internee.pk</span>
        </div>
<div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
    <div style={{ width: 36, height: 36, background: '#e8f8f0', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>👤</div>
    <span style={{ fontSize: 14, fontWeight: 700, color: '#333' }}>{user?.displayName || 'User'}</span>
  </div>
  <button onClick={() => { import('firebase/auth').then(({ signOut }) => signOut(auth).then(() => window.location.href = '/login')); }}
    style={{ padding: '8px 18px', background: 'transparent', border: '1.5px solid #e0e0e0', borderRadius: 20, fontSize: 13, fontWeight: 600, color: '#888', cursor: 'pointer' }}>
    Logout
  </button>
</div>      </div>

      <div style={{ display: 'flex', flex: 1, height: 'calc(100vh - 66px)' }}>

        {/* Sidebar */}
        <div style={{ width: 270, background: 'white', borderRight: '1px solid #e8f5ed', padding: '28px 16px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontSize: 10, fontWeight: 800, color: '#bbb', letterSpacing: 1.5, textTransform: 'uppercase', padding: '0 10px', marginBottom: 8 }}>Learning Topics</div>
          {topics.map(t => (
            <div key={t.name} onClick={() => { setActiveTopic(t.name); setActiveKey(t.key); }}
              style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 14, cursor: 'pointer', fontSize: 14, fontWeight: 600, background: activeTopic === t.name ? 'linear-gradient(135deg, #2ecc71, #27ae60)' : 'transparent', color: activeTopic === t.name ? 'white' : '#666', boxShadow: activeTopic === t.name ? '0 4px 14px rgba(46,204,113,0.35)' : 'none', transition: 'all 0.2s' }}>
              <span style={{ fontSize: 18 }}>{t.icon}</span>{t.name}
            </div>
          ))}

          {/* Progress */}
          <div style={{ marginTop: 'auto', background: '#f0faf4', borderRadius: 18, padding: 18, border: '1.5px solid #d4f5e4' }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: '#333', marginBottom: 14 }}>📊 Your Progress</div>
            {topics.map(t => (
              <div key={t.key} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: 12, color: '#777', fontWeight: 500 }}>{t.name}</span>
                  <strong style={{ fontSize: 12, color: '#2ecc71' }}>{Math.min(progress[t.key] || 0, 100)}%</strong>
                </div>
                <div style={{ height: 6, background: '#ddd', borderRadius: 3 }}>
                  <div style={{ height: '100%', width: `${Math.min(progress[t.key] || 0, 100)}%`, background: 'linear-gradient(90deg, #2ecc71, #f1c40f)', borderRadius: 3, transition: 'width 0.5s ease' }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ background: 'white', padding: '20px 36px', borderBottom: '1px solid #e8f5ed', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#1a1a1a' }}>{activeTopic}</div>
              <div style={{ fontSize: 13, color: '#999', marginTop: 3, fontWeight: 500 }}>Personalized learning session</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, color: '#2ecc71', fontWeight: 700 }}>
              <div style={{ width: 8, height: 8, background: '#2ecc71', borderRadius: '50%' }}></div> Tutor Online
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '30px 36px', display: 'flex', flexDirection: 'column', gap: 22 }}>
            {messages.map((m, i) => (
              <div key={i} style={{ display: 'flex', gap: 13, alignItems: 'flex-start', maxWidth: '68%', alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', flexDirection: m.role === 'user' ? 'row-reverse' : 'row' }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: m.role === 'ai' ? 'linear-gradient(135deg, #2ecc71, #27ae60)' : '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: m.role === 'ai' ? 'white' : '#333', fontWeight: 800, flexShrink: 0, fontSize: m.role === 'user' ? 18 : 16 }}>
                  {m.role === 'ai' ? 'A' : '👤'}
                </div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: m.role === 'ai' ? '#aaa' : '#2ecc71', marginBottom: 5, letterSpacing: 0.5, textTransform: 'uppercase', textAlign: m.role === 'user' ? 'right' : 'left' }}>
                    {m.role === 'ai' ? 'AI Tutor' : user?.displayName || 'You'}
                  </div>
                  <div style={{ padding: '14px 18px', fontSize: 14, lineHeight: 1.75, background: m.role === 'ai' ? 'white' : 'linear-gradient(135deg, #2ecc71, #27ae60)', color: m.role === 'ai' ? '#333' : 'white', borderRadius: m.role === 'ai' ? '4px 20px 20px 20px' : '20px 4px 20px 20px', boxShadow: m.role === 'ai' ? '0 2px 12px rgba(0,0,0,0.07)' : '0 4px 16px rgba(46,204,113,0.35)', fontWeight: 500 }}>
                    {m.text}
                  </div>
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg, #2ecc71, #27ae60)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800 }}>A</div>
                <div style={{ padding: '14px 18px', background: 'white', borderRadius: '4px 20px 20px 20px', fontSize: 14, color: '#999', boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }}>Thinking... ✨</div>
              </div>
            )}
          </div>

          {/* Input */}
          <div style={{ background: 'white', padding: '18px 36px', borderTop: '1px solid #e8f5ed', display: 'flex', gap: 12, alignItems: 'center' }}>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') sendMessage(); }}
              placeholder={`Ask anything about ${activeTopic}...`}
              style={{ flex: 1, background: '#f7f7f7', border: '1.5px solid #e8e8e8', borderRadius: 30, padding: '14px 24px', fontSize: 14, outline: 'none', fontFamily: 'inherit', color: '#333' }}
            />
            <button onClick={sendMessage}
              style={{ padding: '14px 28px', background: 'linear-gradient(135deg, #2ecc71, #27ae60)', color: 'white', border: 'none', borderRadius: 30, fontSize: 14, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 16px rgba(46,204,113,0.4)', fontFamily: 'inherit' }}>
              Send ➤
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}