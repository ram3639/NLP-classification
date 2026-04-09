import { useState } from 'react';
import axios from 'axios';
import { MessageSquare, Send } from 'lucide-react';

export default function ChatDialog({ contextText, apiUrl }) {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim() || loading) return;

    const userQ = question;
    setChatHistory([...chatHistory, { role: 'user', content: userQ }]);
    setQuestion("");
    setLoading(true);

    try {
      const res = await axios.post(`${apiUrl}/api/chat`, {
        document_text: contextText,
        question: userQ
      });
      if (res.data.success) {
        setChatHistory(prev => [...prev, { role: 'ai', content: res.data.answer }]);
      }
    } catch (err) {
      setChatHistory(prev => [...prev, { role: 'ai', content: "Sorry, I couldn't process that question." }]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-primary hover:bg-primary/90 text-white p-4 rounded-full shadow-[0_0_20px_rgba(170,59,255,0.4)] flex items-center justify-center transition-transform hover:scale-110 group z-50"
      >
        <MessageSquare className="w-6 h-6" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 ease-in-out whitespace-nowrap group-hover:ml-2 font-medium">
          Ask the Document
        </span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-80 md:w-96 bg-[#16171d] border border-[#2e303a] rounded-2xl shadow-2xl flex flex-col overflow-hidden z-50 animate-in slide-in-from-bottom-8">
      <div className="bg-[#1a1b24] p-4 border-b border-[#2e303a] flex justify-between items-center">
         <h3 className="text-white font-bold flex items-center">
            <MessageSquare className="w-5 h-5 mr-2 text-primary" />
            Ask the Document
         </h3>
         <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white pb-1 font-bold text-xl">&times;</button>
      </div>

      <div className="flex-1 p-4 overflow-y-auto min-h-[300px] max-h-[400px] space-y-4 bg-black/20">
         {chatHistory.length === 0 && (
            <p className="text-gray-500 text-sm text-center mt-10">
               Ask me a follow-up question about the extracted document!
            </p>
         )}
         {chatHistory.map((msg, i) => (
           <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
             <div className={`max-w-[85%] p-3 rounded-xl text-sm ${msg.role === 'user' ? 'bg-primary text-white rounded-br-none' : 'bg-[#232532] text-gray-200 border border-[#2e303a] rounded-bl-none'}`}>
                {msg.content}
             </div>
           </div>
         ))}
         {loading && (
           <div className="flex justify-start">
             <div className="max-w-[85%] p-3 rounded-xl text-sm bg-[#232532] text-gray-400 border border-[#2e303a] rounded-bl-none flex items-center space-x-2">
                <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{animationDelay:'0.1s'}}></div>
                <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{animationDelay:'0.2s'}}></div>
             </div>
           </div>
         )}
      </div>

      <form onSubmit={handleAsk} className="p-3 bg-[#1a1b24] border-t border-[#2e303a] flex items-center space-x-2">
         <input 
           type="text" 
           value={question}
           onChange={(e) => setQuestion(e.target.value)}
           placeholder="Ask something..."
           className="flex-1 bg-black/40 border border-[#2e303a] text-white p-2.5 rounded-lg outline-none focus:border-primary/50 text-sm"
         />
         <button 
           type="submit"
           disabled={loading || !question.trim()}
           className="bg-primary hover:bg-primary/90 text-white p-2.5 rounded-lg disabled:opacity-50 transition-colors"
         >
            <Send className="w-4 h-4" />
         </button>
      </form>
    </div>
  );
}
