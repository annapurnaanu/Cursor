import React, { useMemo, useState } from 'react';

type Message = { role: 'user' | 'assistant' | 'system'; content: string };
type ConfidenceCheck = {
  intentClarity: number;
  dataCompleteness: number;
  knowledgeMatch: number;
  responseCertainty: number;
};
type ChatInteraction = {
  id: string;
  timestamp: number;
  userMessage: string;
  gptReply: string;
  confidence: number;
  confidenceDetails: ConfidenceCheck;
  escalated: boolean;
  intent?: string;
  entities?: Record<string, string>;
  humanResponse?: string;
  feedback?: 'helpful' | 'not_helpful' | null;
};

export default function Demo() {
  const [siteName, setSiteName] = useState('ShopAll');
  const [brandColor, setBrandColor] = useState('#2563eb');
  const [faqUrl, setFaqUrl] = useState('/sample-faq.md');
  const [logoUrl, setLogoUrl] = useState('');
  const [tickets, setTickets] = useState<Array<{ id: string; subject: string; createdAt: number; status: string }>>([]);
  const [filter, setFilter] = useState<'all' | 'open' | 'closed'>('all');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hi! I'm here to help with orders, shipping, returns, and more. What can I assist you with today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showConfidenceDetails, setShowConfidenceDetails] = useState(false);
  const [currentInteraction, setCurrentInteraction] = useState<ChatInteraction | null>(null);
  const [escalatedInteractions, setEscalatedInteractions] = useState<ChatInteraction[]>([]);
  const [humanAgentMode, setHumanAgentMode] = useState(false);
  const [humanResponse, setHumanResponse] = useState('');
  const [messageConfidences, setMessageConfidences] = useState<Map<number, number>>(new Map());

  const script = useMemo(() => {
    const params = [
      `data-site-name="${siteName}"`,
      `data-brand-color="${brandColor}"`,
      faqUrl ? `data-faq-url="${faqUrl}"` : '',
      logoUrl ? `data-logo-url="${logoUrl}"` : ''
    ].filter(Boolean).join('\n  ');

    return `<script\n  src="${process.env.NEXT_PUBLIC_BASE_URL ?? ''}/widget.js"\n  ${params}\n  defer\n></script>`;
  }, [siteName, brandColor, faqUrl, logoUrl]);

  React.useEffect(() => {
    let active = true;
    async function fetchTickets() {
      try {
        const res = await fetch('/api/tickets');
        const data = await res.json();
        if (active && data && Array.isArray(data.tickets)) {
          setTickets(data.tickets);
        }
      } catch {}
    }
    fetchTickets();
    const id = setInterval(fetchTickets, 5000);
    return () => { active = false; clearInterval(id); };
  }, []);

  async function sendMessage() {
    const text = input.trim();
    if (!text) return;
    const newUser: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, newUser]);
    setInput('');
    setIsLoading(true);
    
    try {
      // Step 1: Send message to enhanced GPT processing
      const res = await fetch('/api/chat-enhanced', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, newUser], siteName, faqUrl })
      });
      
      const data = await res.json();
      
      if (data.error) {
        setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, there was an error processing your request.' }]);
        return;
      }
      
      const safeReply = (typeof data.reply === 'string' ? data.reply.trim() : '') ||
        (data.intent === 'track_order' ? 'I can help you track your order. Please provide your order number and email address. For additional assistance, contact us at support@shopall.com or call 1-800-SHOPALL (1-800-746-7255).' :
         data.intent === 'return_request' ? 'I can assist with your return. Please provide your order number and reason for return. For return questions, email returns@shopall.com or call 1-800-SHOPALL (1-800-746-7255).' :
         data.intent === 'payment_issue' ? 'I can help with payment issues. Please provide your order number and email address. For billing support, contact billing@shopall.com or call 1-800-SHOPALL (1-800-746-7255).' :
         data.intent === 'shipping_inquiry' ? 'For shipping information, please provide your order number. For shipping questions, contact shipping@shopall.com or call 1-800-SHOPALL (1-800-746-7255).' :
         data.intent === 'size_inquiry' ? 'I can help with sizing. Please let me know which product and your measurements. For sizing questions, contact support@shopall.com or call 1-800-SHOPALL (1-800-746-7255).' :
         data.intent === 'discount_request' ? 'Here are our current offers: 10% off with code SAVE10, 20% off orders over $100. For promo questions, contact promotions@shopall.com or call 1-800-SHOPALL (1-800-746-7255).' :
         data.intent === 'account_help' ? 'For account assistance, please provide your email address. Contact support@shopall.com or call 1-800-SHOPALL (1-800-746-7255) for account issues.' :
         'I\'m here to help! Could you please provide more details? For additional support, contact support@shopall.com or call 1-800-SHOPALL (1-800-746-7255).');
      
      // Create interaction record
      const interaction: ChatInteraction = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        userMessage: text,
        gptReply: safeReply,
        confidence: data.confidence,
        confidenceDetails: data.confidenceDetails,
        escalated: data.escalate,
        intent: data.intent,
        entities: data.entities
      };

      // Log whether real GPT was used
      console.log('GPT Response Source:', data.isRealGPT ? 'REAL GPT API' : 'MOCK MODE');
      
      setCurrentInteraction(interaction);
      
      // Step 2: Decision Point - Confidence Evaluation
      if (data.confidence >= 0.7) { // Changed back to 0.7 threshold
        // High Confidence: Send GPT response directly
        const newMessageIndex = messages.length + 1; // +1 because we're adding a new message
        setMessages(prev => [...prev, { role: 'assistant', content: safeReply }]);
        setMessageConfidences(prev => new Map(prev).set(newMessageIndex, data.confidence));
        setShowConfidenceDetails(true);
        
        // Log interaction (simulated)
        console.log('Logged interaction:', interaction);
        
      } else {
        // Low Confidence: Escalate to Human Agent
        setEscalatedInteractions(prev => [...prev, interaction]);
        setHumanAgentMode(true);
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: 'I need to connect you with a human agent for better assistance. Please wait while I review your request...' 
        }]);
        
        // Simulate human agent review
        setTimeout(() => {
          const humanMessageIndex = messages.length + 2; // +2 because we added escalation message
          setMessages(prev => [...prev, { 
            role: 'assistant', 
            content: `🤖 Suggested GPT Response: "${safeReply}"

👤 Human Agent Response: [Reviewing your request - this would be a verified human response]` 
          }]);
          setMessageConfidences(prev => new Map(prev).set(humanMessageIndex, data.confidence));
        }, 2000);
      }
      
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Network error. Please try again.' }]);
    } finally {
      setIsLoading(false);
    }
  }

  function provideFeedback(type: 'helpful' | 'not_helpful') {
    if (currentInteraction) {
      const updatedInteraction = { ...currentInteraction, feedback: type };
      setCurrentInteraction(updatedInteraction);
      
      // Log feedback (simulated)
      console.log('Logged feedback:', updatedInteraction);
      
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `Thank you for your feedback! This helps us improve our service.` 
      }]);
    }
  }

  return (
    <div style={{ 
      fontFamily: 'ui-sans-serif, system-ui, Arial', 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 25%, #f093fb 50%, #f5576c 75%, #4facfe 100%)',
      backgroundSize: '400% 400%',
      animation: 'gradientShift 20s ease infinite'
    }}>
      <style jsx>{`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes slideIn {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-10px); }
          60% { transform: translateY(-5px); }
        }
      `}</style>
      {/* Header */}
      <header style={{ 
        background: 'rgba(255, 255, 255, 0.95)', 
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.2)', 
        padding: '16px 0',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img src="/logo.svg" alt="ShopAll" style={{ width: 32, height: 32 }} />
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: '#111827' }}>ShopAll</h1>
          </div>
          <nav style={{ display: 'flex', gap: 24 }}>
            <a href="#" style={{ color: '#6b7280', textDecoration: 'none' }}>Help Center</a>
            <a href="#" style={{ color: '#6b7280', textDecoration: 'none' }}>Contact Us</a>
            <a href="#" style={{ color: '#6b7280', textDecoration: 'none' }}>Track Order</a>
          </nav>
        </div>
      </header>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
        {/* Live Chat Section - Moved to Top */}
        <section style={{ 
          background: 'rgba(255, 255, 255, 0.95)', 
          backdropFilter: 'blur(10px)',
          borderRadius: 20, 
          padding: 40, 
          marginBottom: 40, 
          marginTop: 40,
          border: '1px solid rgba(255, 255, 255, 0.2)',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
          animation: 'slideIn 0.6s ease-out'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
            <div style={{ 
              width: 48, 
              height: 48, 
              background: humanAgentMode 
                ? 'linear-gradient(135deg, #ff6b6b, #ee5a24)' 
                : 'linear-gradient(135deg, #667eea, #764ba2)', 
              borderRadius: '50%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              color: '#fff', 
              fontSize: 20,
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
              animation: 'bounce 2s infinite'
            }}>
              {humanAgentMode ? '👤' : '🤖'}
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 24, fontWeight: 600, color: '#111827' }}>
                {humanAgentMode ? 'Human Agent Review' : 'AI Assistant with Confidence Scoring'}
              </h3>
              <p style={{ margin: 0, color: '#6b7280' }}>
                {humanAgentMode ? 'Reviewing escalated requests' : 'Advanced GPT processing with confidence evaluation'}
              </p>
            </div>
          </div>
          
          <div style={{ background: '#f8fafc', borderRadius: 12, padding: 20, marginBottom: 12, maxHeight: 500, overflowY: 'auto' }}>
            {messages.map((m, i) => {
              // Check if this is an AI message and we have confidence data for this specific message
              const isAIMessage = m.role === 'assistant';
              const isInitialGreeting = i === 0 && m.content.includes("Hi! I'm here to help");
              const hasConfidenceData = isAIMessage && !isInitialGreeting && messageConfidences.has(i);
              const confidence = hasConfidenceData ? messageConfidences.get(i) : null;
              
              return (
                <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 12, alignItems: 'flex-end', flexDirection: m.role === 'user' ? 'row-reverse' : 'row' }}>
                  <div style={{ width: 32, height: 32, background: m.role === 'user' ? brandColor : '#e5e7eb', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: m.role === 'user' ? '#fff' : '#111827' }}>
                    {m.role === 'user' ? 'You' : 'AI'}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxWidth: '70%' }}>
                    <div style={{ background: m.role === 'user' ? brandColor : '#fff', color: m.role === 'user' ? '#fff' : '#111827', padding: '12px 16px', borderRadius: 12, boxShadow: m.role === 'assistant' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none' }}>
                      {m.content}
                    </div>
                    {hasConfidenceData && confidence !== null && confidence !== undefined && (
                      <div style={{ 
                        fontSize: 11, 
                        color: confidence >= 0.7 ? '#059669' : '#dc2626',
                        fontWeight: 600,
                        padding: '2px 8px',
                        background: confidence >= 0.7 ? '#f0fdf4' : '#fef2f2',
                        borderRadius: 6,
                        border: `1px solid ${confidence >= 0.7 ? '#bbf7d0' : '#fecaca'}`,
                        alignSelf: 'flex-start'
                      }}>
                        Confidence: {(confidence * 100).toFixed(1)}%
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            {isLoading && (
              <div style={{ display: 'flex', gap: 12, marginBottom: 12, alignItems: 'center' }}>
                <div style={{ width: 32, height: 32, background: '#e5e7eb', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#111827' }}>AI</div>
                <div style={{ background: '#fff', color: '#111827', padding: '12px 16px', borderRadius: 12, maxWidth: '70%', boxShadow: '0 1px 2px rgba(0,0,0,0.06)' }}>
                  Typing...
                </div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <input
              placeholder="Ask a question..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') sendMessage(); }}
              style={{ flex: 1, padding: 12, border: '1px solid #e5e7eb', borderRadius: 8 }}
            />
            <button
              onClick={sendMessage}
              disabled={isLoading}
              style={{ background: brandColor, color: '#fff', border: 'none', padding: '12px 20px', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}
            >
              {isLoading ? 'Sending…' : 'Send'}
            </button>
          </div>

          {/* Feedback System */}
          {currentInteraction && currentInteraction.confidence >= 0.7 && (
            <div style={{ marginTop: 16, padding: 16, background: '#f0f9ff', borderRadius: 8, border: '1px solid #bae6fd' }}>
              <p style={{ margin: '0 0 8px 0', fontSize: 14, fontWeight: 600, color: '#0369a1' }}>
                Was this response helpful?
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={() => provideFeedback('helpful')}
                  style={{ 
                    background: '#10b981', 
                    color: '#fff', 
                    border: 'none', 
                    padding: '6px 12px', 
                    borderRadius: 6, 
                    cursor: 'pointer',
                    fontSize: 12
                  }}
                >
                  👍 Helpful
                </button>
                <button
                  onClick={() => provideFeedback('not_helpful')}
                  style={{ 
                    background: '#ef4444', 
                    color: '#fff', 
                    border: 'none', 
                    padding: '6px 12px', 
                    borderRadius: 6, 
                    cursor: 'pointer',
                    fontSize: 12
                  }}
                >
                  👎 Not Helpful
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Hero Section */}
        <section style={{ padding: '60px 0', textAlign: 'center' }}>
          <h2 style={{ fontSize: 48, fontWeight: 700, color: '#111827', marginBottom: 16 }}>
            How can we help you today?
          </h2>
          <p style={{ fontSize: 20, color: '#6b7280', marginBottom: 40, maxWidth: 600, margin: '0 auto 40px' }}>
            Get instant answers to your questions with our AI-powered support assistant
          </p>
          
          {/* Quick Actions */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, maxWidth: 800, margin: '0 auto' }}>
            <a href="/support/track" style={{ padding: '16px 24px', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', color: 'inherit' }}>
              <span style={{ fontSize: 24 }}>📦</span>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: 600 }}>Track Order</div>
                <div style={{ fontSize: 14, color: '#6b7280' }}>Check shipping status</div>
              </div>
            </a>
            <a href="/support/returns" style={{ padding: '16px 24px', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', color: 'inherit' }}>
              <span style={{ fontSize: 24 }}>↩️</span>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: 600 }}>Returns</div>
                <div style={{ fontSize: 14, color: '#6b7280' }}>Start a return</div>
              </div>
            </a>
            <a href="/support/billing" style={{ padding: '16px 24px', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', color: 'inherit' }}>
              <span style={{ fontSize: 24 }}>💳</span>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: 600 }}>Billing</div>
                <div style={{ fontSize: 14, color: '#6b7280' }}>Payment issues</div>
              </div>
            </a>
            <a href="/support/general" style={{ padding: '16px 24px', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', color: 'inherit' }}>
              <span style={{ fontSize: 24 }}>❓</span>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: 600 }}>General</div>
                <div style={{ fontSize: 14, color: '#6b7280' }}>Other questions</div>
              </div>
            </a>
          </div>
        </section>

        {/* Confidence Details Sidebar */}
        {showConfidenceDetails && currentInteraction && (
          <section style={{ background: '#fff', borderRadius: 16, padding: 24, marginBottom: 40, border: '1px solid #e5e7eb' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: '#111827' }}>
                Confidence Analysis
              </h3>
              <button
                onClick={() => setShowConfidenceDetails(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18 }}
              >
                ×
              </button>
            </div>
            
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontWeight: 600 }}>Overall Confidence Score:</span>
                <span style={{ 
                  fontSize: 18, 
                  fontWeight: 700, 
                  color: currentInteraction.confidence >= 0.7 ? '#10b981' : '#ef4444' 
                }}>
                  {(currentInteraction.confidence * 100).toFixed(1)}%
                </span>
              </div>
              <div style={{ 
                width: '100%', 
                height: 8, 
                background: '#e5e7eb', 
                borderRadius: 4, 
                overflow: 'hidden' 
              }}>
                <div style={{ 
                  width: `${currentInteraction.confidence * 100}%`, 
                  height: '100%', 
                  background: currentInteraction.confidence >= 0.7 ? '#10b981' : '#ef4444',
                  transition: 'width 0.3s ease'
                }} />
              </div>
            </div>

            <div style={{ display: 'grid', gap: 12 }}>
              <div style={{ padding: 12, background: '#f8fafc', borderRadius: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>Intent Clarity</span>
                  <span style={{ fontSize: 14 }}>{(currentInteraction.confidenceDetails.intentClarity * 100).toFixed(0)}%</span>
                </div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>How sure GPT is about what the user wants</div>
              </div>

              <div style={{ padding: 12, background: '#f8fafc', borderRadius: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>Data Completeness</span>
                  <span style={{ fontSize: 14 }}>{(currentInteraction.confidenceDetails.dataCompleteness * 100).toFixed(0)}%</span>
                </div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>Whether all required info is available</div>
              </div>

              <div style={{ padding: 12, background: '#f8fafc', borderRadius: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>Knowledge Match</span>
                  <span style={{ fontSize: 14 }}>{(currentInteraction.confidenceDetails.knowledgeMatch * 100).toFixed(0)}%</span>
                </div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>How closely FAQ matches the question</div>
              </div>

              <div style={{ padding: 12, background: '#f8fafc', borderRadius: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>Response Certainty</span>
                  <span style={{ fontSize: 14 }}>{(currentInteraction.confidenceDetails.responseCertainty * 100).toFixed(0)}%</span>
                </div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>How consistent GPT's answer is</div>
              </div>
            </div>

            {currentInteraction.intent && (
              <div style={{ marginTop: 16, padding: 12, background: '#eff6ff', borderRadius: 8 }}>
                <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Detected Intent:</div>
                <div style={{ fontSize: 12, color: '#1e40af' }}>{currentInteraction.intent.replace('_', ' ').toUpperCase()}</div>
              </div>
            )}

            {currentInteraction.entities && Object.keys(currentInteraction.entities).length > 0 && (
              <div style={{ marginTop: 12, padding: 12, background: '#f0fdf4', borderRadius: 8 }}>
                <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Extracted Entities:</div>
                {Object.entries(currentInteraction.entities).map(([key, value]) => (
                  <div key={key} style={{ fontSize: 12, color: '#166534', marginBottom: 2 }}>
                    {key}: {value}
                  </div>
                ))}
              </div>
            )}

            <div style={{ marginTop: 16, padding: 12, background: currentInteraction.confidence >= 0.7 ? '#f0fdf4' : '#fef2f2', borderRadius: 8 }}>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4, color: currentInteraction.confidence >= 0.7 ? '#166534' : '#dc2626' }}>
                Decision: {currentInteraction.confidence >= 0.7 ? '✓ High Confidence - Automated Response' : '⚠ Low Confidence - Escalated to Human'}
              </div>
              <div style={{ fontSize: 12, color: currentInteraction.confidence >= 0.7 ? '#166534' : '#dc2626' }}>
                {currentInteraction.confidence >= 0.7 
                  ? 'AI response sent directly to user' 
                  : 'Human agent will review and provide verified response'
                }
              </div>
            </div>
          </section>
        )}

        {/* Human Agent Escalation Panel */}
        {humanAgentMode && escalatedInteractions.length > 0 && (
          <section style={{ background: '#fff', borderRadius: 16, padding: 24, marginBottom: 40, border: '2px solid #f59e0b' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <div style={{ fontSize: 24 }}>👤</div>
              <h3 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: '#111827' }}>
                Human Agent Review Panel
              </h3>
            </div>
            
            <div style={{ background: '#fffbeb', border: '1px solid #fbbf24', borderRadius: 8, padding: 16, marginBottom: 16 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#92400e', marginBottom: 8 }}>
                Escalated Requests ({escalatedInteractions.length})
              </div>
              <div style={{ fontSize: 12, color: '#92400e' }}>
                These requests require human review due to low confidence scores.
              </div>
            </div>

            {escalatedInteractions.map((interaction, index) => (
              <div key={interaction.id} style={{ 
                border: '1px solid #e5e7eb', 
                borderRadius: 8, 
                padding: 16, 
                marginBottom: 12,
                background: '#fafafa'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 8 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>Request #{index + 1}</div>
                  <div style={{ fontSize: 12, color: '#6b7280' }}>
                    Confidence: {(interaction.confidence * 100).toFixed(1)}%
                  </div>
                </div>
                
                <div style={{ marginBottom: 8 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>User Message:</div>
                  <div style={{ fontSize: 14, padding: 8, background: '#f3f4f6', borderRadius: 4 }}>
                    {interaction.userMessage}
                  </div>
                </div>

                <div style={{ marginBottom: 8 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>GPT Suggested Response:</div>
                  <div style={{ fontSize: 14, padding: 8, background: '#fef3c7', borderRadius: 4 }}>
                    {interaction.gptReply}
                  </div>
                </div>

                <div style={{ fontSize: 12, color: '#6b7280' }}>
                  Intent: {interaction.intent?.replace('_', ' ').toUpperCase()} | 
                  Entities: {interaction.entities ? Object.keys(interaction.entities).join(', ') : 'None'}
                </div>
              </div>
            ))}

            <div style={{ marginTop: 16, padding: 12, background: '#eff6ff', borderRadius: 8 }}>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, color: '#1e40af' }}>
                Human Agent Actions:
              </div>
              <div style={{ fontSize: 12, color: '#1e40af' }}>
                • Review chat history and suggested GPT response<br/>
                • Verify information accuracy<br/>
                • Provide verified response to customer<br/>
                • Log interaction for analysis and improvement
              </div>
            </div>
          </section>
        )}

        {/* Live Tickets */}
        <section style={{ marginBottom: 40 }}>
          <h3 style={{ fontSize: 28, fontWeight: 600, color: '#111827', marginBottom: 16, textAlign: 'center' }}>Live Tickets</h3>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 12 }}>
            {(['all','open','closed'] as const).map(k => (
              <button key={k} onClick={() => setFilter(k)} style={{
                padding: '6px 10px', borderRadius: 9999, border: '1px solid #e5e7eb', cursor: 'pointer',
                background: filter === k ? '#2563eb' : '#fff', color: filter === k ? '#fff' : '#111827', fontSize: 12, fontWeight: 600
              }}>{k.toUpperCase()}</button>
            ))}
          </div>
          {tickets.length === 0 ? (
            <div style={{ textAlign: 'center', color: '#6b7280' }}>No tickets yet.</div>
          ) : (
            <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
              {tickets.filter(t => filter === 'all' ? true : t.status === filter).map(t => {
                const isOpen = t.status === 'open';
                const borderColor = isOpen ? '#93C5FD' : '#D1D5DB';
                const pillBg = isOpen ? '#D1FAE5' : '#E5E7EB';
                const pillColor = isOpen ? '#065F46' : '#374151';
                const icon = isOpen ? '🟢' : '⚪';
                return (
                  <div key={t.id} style={{ background: '#fff', border: `2px solid ${borderColor}`, borderRadius: 12, padding: 14, display: 'grid', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ fontSize: 18 }}>{icon}</div>
                      <div style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.subject}</div>
                    </div>
                    <div style={{ color: '#6b7280', fontSize: 12 }}>{new Date(t.createdAt).toLocaleString()}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ background: pillBg, color: pillColor, padding: '4px 8px', borderRadius: 9999, fontSize: 12, fontWeight: 700 }}>{t.status.toUpperCase()}</span>
                      <button onClick={() => { navigator.clipboard.writeText(t.id); }} title="Copy ticket ID" style={{ border: '1px solid #e5e7eb', background: '#fff', borderRadius: 8, padding: '6px 8px', cursor: 'pointer' }}>📋 {t.id}</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* FAQ Section */}
        <section style={{ marginBottom: 40 }}>
          <h3 style={{ fontSize: 28, fontWeight: 600, color: '#111827', marginBottom: 24, textAlign: 'center' }}>
            Frequently Asked Questions
          </h3>
          <div style={{ display: 'grid', gap: 16 }}>
            {[
              { q: "How long does shipping take?", a: "Standard shipping takes 3-5 business days. Express options are available." },
              { q: "What's your return policy?", a: "We accept returns within 30 days in original condition." },
              { q: "How do I track my order?", a: "Use your order number to track shipping status in real-time." },
              { q: "Do you offer international shipping?", a: "Yes, we ship to over 50 countries worldwide." }
            ].map((faq, i) => (
              <div key={i} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 20 }}>
                <h4 style={{ margin: '0 0 8px 0', fontSize: 16, fontWeight: 600, color: '#111827' }}>{faq.q}</h4>
                <p style={{ margin: 0, color: '#6b7280' }}>{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Contact Options */}
        <section style={{ background: '#fff', borderRadius: 16, padding: 40, border: '1px solid #e5e7eb' }}>
          <h3 style={{ fontSize: 24, fontWeight: 600, color: '#111827', marginBottom: 24, textAlign: 'center' }}>
            Still need help?
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 24 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>📧</div>
              <h4 style={{ margin: '0 0 8px 0', fontWeight: 600 }}>Email Support</h4>
              <p style={{ margin: '0 0 16px 0', color: '#6b7280' }}>Get help via email</p>
              <a href="mailto:support@techstore.com" style={{ color: brandColor, textDecoration: 'none', fontWeight: 600 }}>
                support@techstore.com
              </a>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>📞</div>
              <h4 style={{ margin: '0 0 8px 0', fontWeight: 600 }}>Phone Support</h4>
              <p style={{ margin: '0 0 16px 0', color: '#6b7280' }}>Mon-Fri, 9am-6pm EST</p>
              <a href="tel:+1-800-TECHSTORE" style={{ color: brandColor, textDecoration: 'none', fontWeight: 600 }}>
                1-800-TECHSTORE
              </a>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>💬</div>
              <h4 style={{ margin: '0 0 8px 0', fontWeight: 600 }}>Live Chat</h4>
              <p style={{ margin: '0 0 16px 0', color: '#6b7280' }}>Available 24/7</p>
              <button 
                onClick={() => {
                  const chatButton = document.querySelector('button[aria-controls="gpt-support-iframe"]') as HTMLButtonElement;
                  if (chatButton) chatButton.click();
                }}
                style={{ color: brandColor, textDecoration: 'none', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}
              >
                Start Chat
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer style={{ background: '#111827', color: '#9ca3af', padding: '40px 0', marginTop: 60 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', textAlign: 'center' }}>
          <p style={{ margin: 0 }}>&copy; 2024 ShopAll. All rights reserved.</p>
        </div>
      </footer>

    </div>
  );
}

