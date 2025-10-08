import type { NextApiRequest, NextApiResponse } from 'next';

type Message = { role: 'user' | 'assistant' | 'system'; content: string };
type ConfidenceCheck = {
  intentClarity: number;
  dataCompleteness: number;
  knowledgeMatch: number;
  responseCertainty: number;
};

interface ChatResponse {
  reply: string;
  confidence: number;
  confidenceDetails: ConfidenceCheck;
  escalate: boolean;
  suggestedAction?: string;
  entities?: Record<string, string>;
  intent?: string;
  isRealGPT?: boolean;
}

async function fetchFaqText(url: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const res = await fetch(url, { headers: { 'Accept': 'text/plain, text/markdown, text/html;q=0.9' } });
    const text = await res.text();
    return text.replace(/<[^>]*>/g, ' ').slice(0, 12000);
  } catch {
    return null;
  }
}

function calculateConfidenceScore(checks: ConfidenceCheck): number {
  const weights = {
    intentClarity: 0.3,
    dataCompleteness: 0.25,
    knowledgeMatch: 0.25,
    responseCertainty: 0.2
  };
  
  return (
    checks.intentClarity * weights.intentClarity +
    checks.dataCompleteness * weights.dataCompleteness +
    checks.knowledgeMatch * weights.knowledgeMatch +
    checks.responseCertainty * weights.responseCertainty
  );
}

function extractEntities(text: string): Record<string, string> {
  const entities: Record<string, string> = {};
  
  // Email extraction
  const emailMatch = text.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/);
  if (emailMatch) entities.email = emailMatch[0];
  
  // Order ID extraction (various formats)
  const orderIdMatch = text.match(/\b(?:order|orderid|order_id)[\s#:]*([A-Z0-9-]+)\b/i);
  if (orderIdMatch) entities.orderId = orderIdMatch[1];
  
  // Phone number extraction
  const phoneMatch = text.match(/\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/);
  if (phoneMatch) entities.phone = phoneMatch[0];
  
  // Price extraction
  const priceMatch = text.match(/\$\d+(?:\.\d{2})?/);
  if (priceMatch) entities.price = priceMatch[0];
  
  return entities;
}

function detectIntent(text: string): string {
  const lowerText = text.toLowerCase();
  
  if (/\b(track|tracking|where|status)\b.*\b(order|package|shipment)\b/.test(lowerText)) {
    return 'track_order';
  }
  if (/\b(return|refund|exchange|cancel)\b/.test(lowerText)) {
    return 'return_request';
  }
  if (/\b(payment|billing|charge|refund|money)\b/.test(lowerText)) {
    return 'payment_issue';
  }
  if (/\b(shipping|delivery|when|arrive)\b/.test(lowerText)) {
    return 'shipping_inquiry';
  }
  if (/\b(size|fit|measurement)\b/.test(lowerText)) {
    return 'size_inquiry';
  }
  if (/\b(discount|coupon|promo|deal|sale)\b/.test(lowerText)) {
    return 'discount_request';
  }
  if (/\b(account|login|password|sign)\b/.test(lowerText)) {
    return 'account_help';
  }
  
  return 'general_inquiry';
}

function calculateIntentClarity(text: string, intent: string): number {
  const lowerText = text.toLowerCase();
  
  // High clarity indicators
  if (/\b(order|track|return|refund|payment|shipping)\b/.test(lowerText)) {
    return 0.9;
  }
  
  // Medium clarity indicators
  if (/\b(help|question|problem|issue)\b/.test(lowerText)) {
    return 0.6;
  }
  
  // Low clarity indicators
  if (text.length < 10 || /\b(hi|hello|hey)\b/.test(lowerText)) {
    return 0.3;
  }
  
  return 0.5;
}

function calculateDataCompleteness(intent: string, entities: Record<string, string>): number {
  const requiredData: Record<string, string[]> = {
    track_order: ['orderId', 'email'],
    return_request: ['orderId'],
    payment_issue: ['orderId', 'email'],
    shipping_inquiry: ['orderId'],
    account_help: ['email'],
    general_inquiry: [],
    size_inquiry: [],
    discount_request: []
  };
  
  const required = requiredData[intent] || [];
  if (required.length === 0) return 1.0;
  
  const provided = required.filter(field => entities[field]);
  return provided.length / required.length;
}

function calculateKnowledgeMatch(intent: string, faqText: string | null): number {
  if (!faqText) return 0.5;
  
  const lowerFaq = faqText.toLowerCase();
  const intentKeywords: Record<string, string[]> = {
    track_order: ['track', 'shipping', 'delivery', 'status'],
    return_request: ['return', 'refund', 'exchange'],
    payment_issue: ['payment', 'billing', 'refund'],
    shipping_inquiry: ['shipping', 'delivery', 'time'],
    size_inquiry: ['size', 'fit', 'measurement'],
    discount_request: ['discount', 'coupon', 'deal'],
    account_help: ['account', 'login', 'password']
  };
  
  const keywords = intentKeywords[intent] || [];
  const matches = keywords.filter(keyword => lowerFaq.includes(keyword));
  
  return matches.length / Math.max(keywords.length, 1);
}

function calculateResponseCertainty(reply: string): number {
  // High certainty indicators
  if (/\b(can|cannot|will|will not|definitely|certainly)\b/.test(reply.toLowerCase())) {
    return 0.9;
  }
  
  // Medium certainty indicators
  if (/\b(usually|typically|generally|most likely)\b/.test(reply.toLowerCase())) {
    return 0.7;
  }
  
  // Low certainty indicators
  if (/\b(maybe|possibly|might|could|not sure|unclear)\b/.test(reply.toLowerCase())) {
    return 0.4;
  }
  
  // Very low certainty
  if (/\b(i don't know|unable to|cannot help)\b/.test(reply.toLowerCase())) {
    return 0.2;
  }
  
  return 0.6;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse<ChatResponse | { error: string; detail?: string }>) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const { messages, siteName, faqUrl } = req.body as { messages: Message[]; siteName?: string; faqUrl?: string };
  if (!Array.isArray(messages)) {
    res.status(400).json({ error: 'Invalid messages' });
    return;
  }

  const apiKey = process.env.API_KEY;
  const model = process.env.MODEL || 'gpt-4o-mini';
  const base = process.env.BASE_URL || 'https://api.openai.com/v1';
  const isMock = process.env.IS_MOCK === 'true';

  console.log('=== GPT SUPPORT FLOW START ===');
  console.log('API Key exists:', !!apiKey);
  console.log('Model:', model);
  console.log('Base URL:', base);
  console.log('IS_MOCK enabled:', isMock);

  const faqText = await fetchFaqText(faqUrl ?? null);
  const lastUserMessage = [...messages].reverse().find(m => m.role === 'user');
  const userText = lastUserMessage?.content || '';

  console.log('1. USER MESSAGE:', userText);

  // Step 1: Clean and normalize text
  const cleanedText = userText.trim().toLowerCase();
  console.log('1.1 Cleaned text:', cleanedText);
  
  // Step 2: Detect intent and extract entities
  const intent = detectIntent(userText);
  const entities = extractEntities(userText);
  
  console.log('2. INTENT DETECTED:', intent);
  console.log('2.1 ENTITIES EXTRACTED:', entities);
  
  // Step 3: Generate response draft
  const system: Message = {
    role: 'system',
    content: [
      'You are a helpful ecommerce support assistant. Be concise and friendly.',
      siteName ? `Store: ${siteName}` : null,
      faqText ? `Useful context from the store:\n${faqText}` : null,
      `Detected intent: ${intent}`,
      entities && Object.keys(entities).length > 0 ? `Extracted entities: ${JSON.stringify(entities)}` : null,
      'Provide specific, actionable responses. If you need more information, ask for it clearly.',
      'If unsure, politely ask for clarification or suggest contacting human support.'
    ].filter(Boolean).join('\n\n')
  };

  console.log('3. SYSTEM PROMPT PREPARED');
  console.log('3.1 FAQ Text available:', !!faqText);
  console.log('3.2 FAQ Text length:', faqText?.length || 0);

  let reply = '';
  let confidence = 0.5;
  let isRealGPT = false;

  try {
    if (!apiKey || apiKey === 'PLACEHOLDER' || isMock) {
      console.log('3.3 USING MOCK MODE (No API Key, Placeholder, or IS_MOCK=true)');
      // Mock mode with confidence simulation
      const mockResponses: Record<string, string> = {
        track_order: 'I can help you track your order. Please provide your order number and email address. For additional assistance, contact us at support@shopall.com or call 1-800-SHOPALL (1-800-746-7255).',
        return_request: 'I can assist with your return. Please provide your order number and reason for return. For return questions, email returns@shopall.com or call 1-800-SHOPALL (1-800-746-7255).',
        payment_issue: 'I can help with payment issues. Please provide your order number and email address. For billing support, contact billing@shopall.com or call 1-800-SHOPALL (1-800-746-7255).',
        shipping_inquiry: 'For shipping information, please provide your order number. For shipping questions, contact shipping@shopall.com or call 1-800-SHOPALL (1-800-746-7255).',
        size_inquiry: 'I can help with sizing. Please let me know which product and your measurements. For sizing questions, contact support@shopall.com or call 1-800-SHOPALL (1-800-746-7255).',
        discount_request: 'Here are our current offers: 10% off with code SAVE10, 20% off orders over $100. For promo questions, contact promotions@shopall.com or call 1-800-SHOPALL (1-800-746-7255).',
        account_help: 'For account assistance, please provide your email address. Contact support@shopall.com or call 1-800-SHOPALL (1-800-746-7255) for account issues.',
        general_inquiry: 'I\'m here to help! What specific question do you have? For additional support, contact support@shopall.com or call 1-800-SHOPALL (1-800-746-7255).'
      };
      
      reply = mockResponses[intent] || 'I\'m here to help! Could you please provide more details?';
      confidence = 0.8; // High confidence in mock mode
      isRealGPT = false;
      console.log('3.4 MOCK RESPONSE GENERATED:', reply);
    } else {
      console.log('3.3 USING REAL GPT API');
      // Real GPT API call
      const latestUser = lastUserMessage ?? { role: 'user', content: userText || '' };

      const body = {
        model,
        messages: [
          system,
          { role: 'user', content: latestUser.content }
        ],
        max_tokens: 150,
        temperature: 0.7
      };

      console.log('3.4 REQUEST BODY:', JSON.stringify(body, null, 2));

      const resp = await fetch(`${base}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });

      console.log('3.5 API RESPONSE STATUS:', resp.status);

      if (!resp.ok) {
        const errText = await resp.text();
        console.error('3.6 API ERROR:', {
          status: resp.status,
          statusText: resp.statusText,
          error: errText,
          apiKey: apiKey ? `${apiKey.substring(0, 10)}...` : 'missing'
        });
        
        // Check for quota/billing errors specifically
        if (resp.status === 429 || resp.status === 402) {
          console.log('3.7 QUOTA EXCEEDED - Falling back to mock mode');
        }
        
        // Fall back to mock mode on API error
        const mockResponses: Record<string, string> = {
          track_order: 'I can help you track your order. Please provide your order number and email address. For additional assistance, contact us at support@shopall.com or call 1-800-SHOPALL (1-800-746-7255).',
          return_request: 'I can assist with your return. Please provide your order number and reason for return. For return questions, email returns@shopall.com or call 1-800-SHOPALL (1-800-746-7255).',
          payment_issue: 'I can help with payment issues. Please provide your order number and email address. For billing support, contact billing@shopall.com or call 1-800-SHOPALL (1-800-746-7255).',
          shipping_inquiry: 'For shipping information, please provide your order number. For shipping questions, contact shipping@shopall.com or call 1-800-SHOPALL (1-800-746-7255).',
          size_inquiry: 'I can help with sizing. Please let me know which product and your measurements. For sizing questions, contact support@shopall.com or call 1-800-SHOPALL (1-800-746-7255).',
          discount_request: 'Here are our current offers: 10% off with code SAVE10, 20% off orders over $100. For promo questions, contact promotions@shopall.com or call 1-800-SHOPALL (1-800-746-7255).',
          account_help: 'For account assistance, please provide your email address. Contact support@shopall.com or call 1-800-SHOPALL (1-800-746-7255) for account issues.',
          general_inquiry: 'I\'m here to help! What specific question do you have? For additional support, contact support@shopall.com or call 1-800-SHOPALL (1-800-746-7255).'
        };
        reply = mockResponses[intent] || 'I\'m here to help! Could you please provide more details?';
        confidence = 0.8;
        isRealGPT = false;
        console.log('3.8 FALLBACK MOCK RESPONSE:', reply);
      } else {
        const data = await resp.json();
        reply = data.choices?.[0]?.message?.content || 'Sorry, I could not generate a response.';
        isRealGPT = true;
        console.log('3.6 REAL GPT RESPONSE:', reply);
        console.log('3.7 GPT USAGE:', data.usage);
      }
    }

    // Normalize and ensure non-empty reply before proceeding
    const intentFallbacks: Record<string, string> = {
      track_order: 'I can help you track your order. Please provide your order number and email address. For additional assistance, contact us at support@shopall.com or call 1-800-SHOPALL (1-800-746-7255).',
      return_request: 'I can assist with your return. Please provide your order number and reason for return. For return questions, email returns@shopall.com or call 1-800-SHOPALL (1-800-746-7255).',
      payment_issue: 'I can help with payment issues. Please provide your order number and email address. For billing support, contact billing@shopall.com or call 1-800-SHOPALL (1-800-746-7255).',
      shipping_inquiry: 'For shipping information, please provide your order number. For shipping questions, contact shipping@shopall.com or call 1-800-SHOPALL (1-800-746-7255).',
      size_inquiry: 'I can help with sizing. Please let me know which product and your measurements. For sizing questions, contact support@shopall.com or call 1-800-SHOPALL (1-800-746-7255).',
      discount_request: 'Here are our current offers: 10% off with code SAVE10, 20% off orders over $100. For promo questions, contact promotions@shopall.com or call 1-800-SHOPALL (1-800-746-7255).',
      account_help: 'For account assistance, please provide your email address. Contact support@shopall.com or call 1-800-SHOPALL (1-800-746-7255) for account issues.',
      general_inquiry: 'I\'m here to help! Could you please provide more details? For additional support, contact support@shopall.com or call 1-800-SHOPALL (1-800-746-7255).'
    };
    const trimmed = (reply || '').trim();
    reply = trimmed.length > 0 ? trimmed : (intentFallbacks[intent] || 'I\'m here to help! Could you please provide more details?');

    // Step 4: Calculate confidence score
    const confidenceDetails: ConfidenceCheck = {
      intentClarity: calculateIntentClarity(userText, intent),
      dataCompleteness: calculateDataCompleteness(intent, entities),
      knowledgeMatch: calculateKnowledgeMatch(intent, faqText),
      responseCertainty: calculateResponseCertainty(reply)
    };

    confidence = calculateConfidenceScore(confidenceDetails);

    console.log('4. CONFIDENCE CALCULATION:');
    console.log('4.1 Intent Clarity:', confidenceDetails.intentClarity);
    console.log('4.2 Data Completeness:', confidenceDetails.dataCompleteness);
    console.log('4.3 Knowledge Match:', confidenceDetails.knowledgeMatch);
    console.log('4.4 Response Certainty:', confidenceDetails.responseCertainty);
    console.log('4.5 OVERALL CONFIDENCE:', confidence);

    // Step 5: Decision point - confidence evaluation
    const escalate = confidence < 0.7; // Changed back to 0.7 threshold
    const suggestedAction = escalate ? 'Escalate to human agent' : 'Send automated response';

    console.log('5. DECISION POINT:');
    console.log('5.1 Confidence Threshold (0.7):', confidence >= 0.7 ? 'PASSED' : 'FAILED');
    console.log('5.2 Action:', suggestedAction);
    console.log('5.3 Escalate:', escalate);
    console.log('5.4 Is Real GPT:', isRealGPT);

    const response = {
      reply,
      confidence,
      confidenceDetails,
      escalate,
      suggestedAction,
      entities,
      intent,
      isRealGPT
    };

    console.log('6. FINAL RESPONSE:', JSON.stringify(response, null, 2));
    console.log('=== GPT SUPPORT FLOW END ===');

    res.status(200).json(response);

  } catch (e) {
    console.error('=== ERROR IN GPT SUPPORT FLOW ===');
    console.error('Error details:', e);
    // Fall back to basic mock response on any error
    const basicReply = 'I\'m here to help! Could you please provide more details about your request?';
    const basicConfidence = 0.5;
    
    const confidenceDetails: ConfidenceCheck = {
      intentClarity: 0.3,
      dataCompleteness: 0.3,
      knowledgeMatch: 0.3,
      responseCertainty: 0.3
    };

    const errorResponse = {
      reply: basicReply,
      confidence: basicConfidence,
      confidenceDetails,
      escalate: basicConfidence < 0.7, // Updated to match new threshold
      suggestedAction: 'Escalate to human agent',
      entities: {},
      intent: 'general_inquiry',
      isRealGPT: false
    };

    console.log('ERROR FALLBACK RESPONSE:', JSON.stringify(errorResponse, null, 2));
    console.log('=== GPT SUPPORT FLOW END (ERROR) ===');

    res.status(200).json(errorResponse);
  }
}
