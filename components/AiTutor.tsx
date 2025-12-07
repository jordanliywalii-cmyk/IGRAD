import React, { useState, useRef, useEffect } from 'react';
import { chatWithTutor } from '../services/geminiService';
import { ChatMessage } from '../types';
import { MapPin, Send, User, Bot, Loader2 } from 'lucide-react';

const AiTutor: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: 'Muli bwanji! I am JD. I can help you with your studies or find places on campus (Libraries, Cafes, etc.). What do you need?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Mock history construction
      const history = messages.map(m => ({ role: m.role, parts: [{ text: m.text }] }));
      
      // Get location (Mocking a default location for demo purposes if geolocation fails/is blocked)
      // University of Zambia coords: -15.3926, 28.3278
      const location = { lat: -15.3926, lng: 28.3278 };

      const response = await chatWithTutor(history, userMsg.text, location);
      
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      const text = response.text || "I couldn't generate a response.";

      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text,
        groundingMetadata: groundingChunks
      }]);

    } catch (error) {
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: "Sorry, I encountered an error connecting to the AI service." }]);
    } finally {
      setLoading(false);
    }
  };

  const renderGrounding = (chunks: any[]) => {
    if (!chunks || chunks.length === 0) return null;
    
    // Extract map links
    const mapLinks = chunks.filter(c => c.web?.uri || c.web?.title).map(c => ({
        uri: c.web?.uri,
        title: c.web?.title
    }));
    
    // Also support maps grounding specific structure if available in future SDK
    
    if (mapLinks.length === 0) return null;

    return (
      <div className="mt-2 flex flex-wrap gap-2">
        {mapLinks.map((link, idx) => (
            link.uri && (
                <a 
                key={idx}
                href={link.uri}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full hover:bg-orange-200 transition-colors"
                >
                <MapPin className="w-3 h-3 mr-1" />
                {link.title || "View on Map"}
                </a>
            )
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-xl overflow-hidden">
      <div className="p-4 border-b bg-gray-50 flex items-center justify-between">
        <h3 className="font-bold text-gray-800 flex items-center">
          <Bot className="w-5 h-5 mr-2 text-green-700" />
          JD Assistant
        </h3>
        <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full border border-green-200">Online</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-4 shadow-sm ${
              msg.role === 'user' 
                ? 'bg-green-700 text-white rounded-tr-none' 
                : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
            }`}>
              <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.text}</p>
              {msg.groundingMetadata && renderGrounding(msg.groundingMetadata)}
            </div>
          </div>
        ))}
        {loading && (
           <div className="flex justify-start">
             <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-none p-4 flex items-center space-x-2 shadow-sm">
                <Loader2 className="w-4 h-4 animate-spin text-green-600" />
                <span className="text-sm text-gray-500">Thinking...</span>
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t bg-white">
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask JD something..."
            className="flex-1 border-gray-200 border rounded-full px-4 py-2.5 focus:ring-2 focus:ring-green-500 outline-none text-sm bg-gray-50"
          />
          <button 
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="bg-green-700 hover:bg-green-800 text-white p-2.5 rounded-full transition-colors disabled:opacity-50 shadow-md shadow-green-200"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AiTutor;