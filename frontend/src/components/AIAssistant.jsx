import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Loader2 } from 'lucide-react';

export default function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I am your AI Maintenance & Compliance Assistant. I can summarize ISO maintenance regulations, suggest controls, or help with platform queries. How can I assist you today?' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setInput('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(async () => {
      let aiResponse = "I'm analyzing your request against our maintenance database and ISO standards...";
      const lowerMsg = userMessage.toLowerCase();
      let searchContext = lowerMsg;
      if (/\b(them|it|those|list|all)\b/.test(lowerMsg)) {
        const lastUserMsg = messages.filter(m => m.role === 'user').pop();
        if (lastUserMsg) {
          searchContext = lastUserMsg.content.toLowerCase() + " " + lowerMsg;
        }
      }
      
      if (searchContext.includes('gdpr') || searchContext.includes('iso')) {
        aiResponse = "Based on ISO 9001 standards for maintenance (Clause 7.1.3), organizations must determine, provide, and maintain the infrastructure necessary for the operation of its processes. I recommend scheduling an immediate audit for your overdue assets.";
      } else if (searchContext.includes('compliance')) {
        aiResponse = "Your current maintenance compliance score is 82%. To improve this, you have 3 overdue work orders and 1 pending audit that need attention.";
      } else if (searchContext.includes('risk')) {
        aiResponse = "I've generated a risk assessment for your assets. 'CNC Milling Machine #1' is currently marked as HIGH RISK due to consecutive failures. Consider replacing the spindle bearing.";
      } else if (searchContext.includes('theme') || searchContext.includes('dark mode') || searchContext.includes('light mode') || searchContext.includes('appearance')) {
        const isLight = lowerMsg.includes('light');
        const isDark = lowerMsg.includes('dark');
        if (isLight || isDark) {
          try {
            const sRes = await fetch('http://localhost:5000/api/settings');
            const settings = await sRes.json();
            settings.appearance = settings.appearance || {};
            settings.appearance.darkMode = isDark;
            await fetch('http://localhost:5000/api/settings', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(settings)
            });
            document.body.className = isDark ? 'dark-theme' : 'light-theme';
            aiResponse = `I have updated your system appearance to ${isDark ? 'Dark' : 'Light'} Mode!`;
          } catch (e) {
            aiResponse = "I couldn't update the theme due to a network error.";
          }
        } else {
           aiResponse = "Would you like me to change the theme to Light Mode or Dark Mode?";
        }
      } else if (searchContext.includes('hello') || searchContext.includes('hi ')) {
        aiResponse = "Hello! I am your AI Maintenance Assistant. How can I help you today?";
      } else if (searchContext.includes('dashboard') || searchContext.includes('overview') || searchContext.includes('status') || searchContext.includes('summary')) {
        try {
          const res = await fetch('http://localhost:5000/api/dashboard');
          const data = await res.json();
          aiResponse = `System Status: We have ${data.totalAssets} total assets (${data.operational} operational, ${data.offline} offline). There are ${data.pendingWO} pending work orders and ${data.overdueSchedules} overdue schedules.`;
        } catch (e) {
          aiResponse = "I couldn't load the dashboard summary.";
        }
      } else if (searchContext.includes('user') || searchContext.includes('technician') || searchContext.includes('team') || searchContext.includes('employee')) {
        try {
          const res = await fetch('http://localhost:5000/api/users');
          const users = await res.json();
          if (lowerMsg.includes('list') || lowerMsg.includes('all')) {
            aiResponse = `Here is our team: ${users.map(u => u.name).join(', ')}.`;
          } else {
            const techs = users.filter(u => u.role && u.role.toLowerCase().includes('technician'));
            aiResponse = `There are ${users.length} registered users in the system, including ${techs.length} technicians available for assignment.`;
          }
        } catch (e) {
          aiResponse = "I couldn't fetch the user directory.";
        }
      } else if (searchContext.includes('schedule') || searchContext.includes('upcoming') || searchContext.includes('due') || searchContext.includes('maintenance')) {
        try {
          const res = await fetch('http://localhost:5000/api/schedules');
          const schedules = await res.json();
          const overdue = schedules.filter(s => s.status === 'overdue');
          if (lowerMsg.includes('list') || lowerMsg.includes('all')) {
            aiResponse = `Here are the maintenance tasks: ${schedules.map(s => s.type).join(', ')}.`;
          } else {
            aiResponse = `There are ${schedules.length} scheduled maintenance tasks. ` + 
              (overdue.length > 0 ? `URGENT: You have ${overdue.length} overdue tasks that need immediate attention!` : "All maintenance schedules are on track.");
          }
        } catch (e) {
          aiResponse = "I couldn't retrieve the maintenance schedules.";
        }
      } else if (searchContext.includes('history') || searchContext.includes('past') || searchContext.includes('completed')) {
        try {
          const res = await fetch('http://localhost:5000/api/history');
          const history = await res.json();
          aiResponse = `I found ${history.length} historical maintenance records in the database. The most recent task was completed on ${history[0]?.date || 'an unknown date'}.`;
        } catch (e) {
          aiResponse = "I couldn't retrieve the maintenance history.";
        }
      } else if (searchContext.includes('fail') || searchContext.includes('broken') || searchContext.includes('issue') || searchContext.includes('problem')) {
        try {
          const res = await fetch('http://localhost:5000/api/failures');
          const failures = await res.json();
          const unresolved = failures.filter(f => !f.resolved);
          aiResponse = `The system has logged ${failures.length} equipment failures. ` + 
            (unresolved.length > 0 ? `Attention: ${unresolved.length} of these failures are still unresolved!` : "All logged failures have been resolved.");
        } catch (e) {
          aiResponse = "I couldn't fetch the failure logs.";
        }
      } else if (searchContext.includes('spare part') || searchContext.includes('inventory') || searchContext.includes('stock')) {
        try {
          const res = await fetch('http://localhost:5000/api/spare-parts');
          const parts = await res.json();
          if (lowerMsg.includes('list') || lowerMsg.includes('all')) {
            aiResponse = `Here are the spare parts we have: ${parts.map(p => p.name).join(', ')}.`;
          } else {
            const lowStock = parts.filter(p => p.quantity <= p.minStock);
            aiResponse = `We currently have ${parts.length} types of spare parts in our inventory. ` +
              (lowStock.length > 0 
                ? `Attention: ${lowStock.length} items are running low on stock, including ${lowStock[0].name}.` 
                : "All parts are adequately stocked.");
          }
        } catch (e) {
          aiResponse = "I couldn't retrieve the spare parts data right now. Please check your connection to the database.";
        }
      } else if (searchContext.includes('asset') || searchContext.includes('equipment') || searchContext.includes('machine')) {
        try {
          const res = await fetch('http://localhost:5000/api/assets');
          const assets = await res.json();
          if (lowerMsg.includes('list') || lowerMsg.includes('all')) {
            aiResponse = `Here are the assets we track: ${assets.map(a => a.name).join(', ')}.`;
          } else {
            const offline = assets.filter(a => a.status === 'offline' || a.status === 'needs_maintenance');
            aiResponse = `There are ${assets.length} registered assets in the system. ` +
              (offline.length > 0 
                ? `Currently, ${offline.length} assets require attention (e.g., ${offline[0].name}).` 
                : "All assets are operational.");
          }
        } catch (e) {
          aiResponse = "I couldn't retrieve the asset data right now.";
        }
      } else if (searchContext.includes('work order') || searchContext.includes('task')) {
        try {
          const res = await fetch('http://localhost:5000/api/work-orders');
          const orders = await res.json();
          const pending = orders.filter(w => w.status === 'pending');
          if (lowerMsg.includes('list') || lowerMsg.includes('all')) {
            aiResponse = `Here are the active work orders: ${orders.map(o => o.type || o.id).join(', ')}.`;
          } else {
            aiResponse = `You have ${orders.length} total work orders. ${pending.length} of them are currently pending and need to be assigned or completed.`;
          }
        } catch (e) {
          aiResponse = "I couldn't retrieve the work orders right now.";
        }
      } else {
        // Fetch dynamic answer for general queries using a free LLM API
        try {
          const prompt = `You are a helpful AI assistant for a Maintenance Management System (PMMS). Be concise, helpful, and professional. The user says: "${userMessage}". Give a short answer.`;
          const response = await fetch(`https://text.pollinations.ai/prompt/${encodeURIComponent(prompt)}`);
          if (response.ok) {
            aiResponse = await response.text();
          } else {
             aiResponse = "I couldn't connect to my knowledge base right now. Let's stick to checking assets, spare parts, and work orders!";
          }
        } catch (error) {
          aiResponse = "I am currently unable to search the knowledge base. Please try asking about our maintenance data.";
        }
      }

      setMessages(prev => [...prev, { role: 'assistant', content: aiResponse }]);
      setIsTyping(false);
    }, 1000);
  };

  return (
    <>
      <button 
        className={`ai-fab ${isOpen ? 'hidden' : ''}`}
        onClick={() => setIsOpen(true)}
        title="AI Compliance Assistant"
      >
        <Bot size={24} />
      </button>

      <div className={`ai-chat-window ${isOpen ? 'open' : ''}`}>
        <div className="ai-chat-header">
          <div className="ai-chat-title">
            <Bot size={20} className="ai-icon" />
            <div>
              <h3>AI Assistant</h3>
              <span className="ai-status">Online</span>
            </div>
          </div>
          <button className="btn-icon" onClick={() => setIsOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="ai-chat-messages">
          {messages.map((msg, idx) => (
            <div key={idx} className={`ai-message ${msg.role}`}>
              <div className="ai-avatar">
                {msg.role === 'assistant' ? <Bot size={16} /> : <User size={16} />}
              </div>
              <div className="ai-bubble">
                {msg.content}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="ai-message assistant">
              <div className="ai-avatar"><Bot size={16} /></div>
              <div className="ai-bubble typing">
                <Loader2 size={16} className="spin" /> Thinking...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form className="ai-chat-input" onSubmit={handleSend}>
          <input 
            type="text" 
            placeholder="Ask about regulations, risks, or compliance..." 
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" disabled={!input.trim() || isTyping}>
            <Send size={18} />
          </button>
        </form>
      </div>
    </>
  );
}
