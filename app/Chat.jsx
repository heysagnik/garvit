'use client';

import { useEffect, useRef, useState } from 'react';

const GREETING = { role: 'assistant', content: "Hey! I'm your ATV Support Assistant. What would you like to know today?" };
const SUGGESTIONS = ['What is the price?', 'Top speed?', 'Ground clearance?', 'Do you pick up for servicing?', 'Book a test drive', 'Warranty help'];
const CONTACT = 'teamgarvit@vitbhopal.ac.in';
const LINKS = /(https:\/\/[^\s]*[^\s.,)]|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/;

// Replies are rendered as text nodes and links only, never as HTML.
function Linked({ text }) {
  return text.split(LINKS).map((part, i) =>
    i % 2 ? (
      <a key={i} href={part.startsWith('https:') ? part : `mailto:${part}`} target="_blank" rel="noopener">{part}</a>
    ) : part
  );
}

const Icon = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

export default function Chat({ embed = false, popover }) {
  const [messages, setMessages] = useState([GREETING]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const logRef = useRef(null);
  const request = useRef(null); // in-flight fetch, so reset can cancel it

  const closeChat = () => window.parent.postMessage('tgr-chat-close', '*');

  useEffect(() => {
    logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages, busy]);

  useEffect(() => {
    if (!embed) return;
    const onKey = e => e.key === 'Escape' && closeChat();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [embed]);

  async function ask(question) {
    const content = question.trim();
    if (!content || request.current) return;
    const controller = (request.current = new AbortController());
    const history = [...messages.filter(m => !m.failed), { role: 'user', content }];
    setMessages([...messages, { role: 'user', content }]);
    setBusy(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(20000)]),
      });
      if (!res.ok) throw new Error(res.status);
      const { reply } = await res.json();
      if (controller.signal.aborted) return;
      setMessages(m => [...m, { role: 'assistant', content: reply }]);
    } catch {
      if (controller.signal.aborted) return;
      setMessages(m => [...m, { role: 'assistant', failed: true, content: `That didn't go through. Please send it again, or write to ${CONTACT}` }]);
    }
    request.current = null;
    setBusy(false);
  }

  function reset() {
    request.current?.abort();
    request.current = null;
    setBusy(false);
    setText('');
    setMessages([GREETING]);
  }

  function submit(e) {
    e.preventDefault();
    if (busy || !text.trim()) return;
    ask(text);
    setText('');
  }

  return (
    <section className="chat" aria-label="ATV Support chat">
      <header className="bar">
        <img src="/assets/shield.png" alt="" width="40" height="44" />
        <div>
          <h2>ATV Support</h2>
          <p>Team GarVIT Racing</p>
        </div>
        <button className="icon-btn" type="button" onClick={reset} aria-label="Start a new chat" title="New chat">
          <Icon d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5" />
        </button>
        {popover && (
          <button className="icon-btn" type="button" popoverTarget={popover} popoverTargetAction="hide" aria-label="Close chat">
            <Icon d="M6 6l12 12M18 6L6 18" />
          </button>
        )}
        {embed && (
          <button className="icon-btn" type="button" onClick={closeChat} aria-label="Close chat">
            <Icon d="M6 6l12 12M18 6L6 18" />
          </button>
        )}
      </header>

      <ol className="log" ref={logRef} role="log" aria-live="polite" tabIndex={0}>
        {messages.map((m, i) => (
          <li key={i} className={`msg ${m.role === 'user' ? 'user' : 'bot'}${i ? ' new' : ''}`}>
            <Linked text={m.content} />
          </li>
        ))}
        {busy && (
          <li className="msg bot typing new" aria-label="Assistant is typing">
            <i /><i /><i />
          </li>
        )}
      </ol>

      <div className="dock">
        <div className="chips" aria-label="Suggested questions">
          {SUGGESTIONS.map(s => (
            <button key={s} className="chip" type="button" disabled={busy} onClick={() => ask(s)}>{s}</button>
          ))}
        </div>
        <form className="composer" onSubmit={submit}>
          <label className="sr" htmlFor="input">Your question</label>
          <textarea
            id="input" rows={1} maxLength={500} placeholder="Ask about your ATV" enterKeyHint="send"
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) submit(e);
            }}
          />
          <button className="send" type="submit" aria-label="Send" disabled={busy || !text.trim()}>
            <Icon d="M12 19V5M6 11l6-6 6 6" />
          </button>
        </form>
        <p className="note">AI answers can be wrong. Check with the team.</p>
      </div>
    </section>
  );
}
