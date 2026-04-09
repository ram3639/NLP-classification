import { useState, useEffect } from 'react';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Menu } from 'lucide-react';
import Sidebar from './components/Sidebar';
import InputArea from './components/InputArea';
import Dashboard from './components/Dashboard';
import ChatDialog from './components/ChatDialog';

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null); // Now this should be { articles: [] }
  const [originalText, setOriginalText] = useState(null);
  const [history, setHistory] = useState([]);
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('classifier_history');
    if (saved) {
      try { setHistory(JSON.parse(saved)); } catch (e) { console.error(e); }
    }
  }, []);

  const saveToHistory = (newEntry) => {
    const updated = [newEntry, ...history].slice(0, 10); // Keep last 10
    setHistory(updated);
    localStorage.setItem('classifier_history', JSON.stringify(updated));
  };

  const handleProcess = async (formData) => {
    setLoading(true);
    setResult(null);
    setOriginalText(null);
    try {
      const res = await axios.post(`${API_URL}/api/process`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        setResult(res.data.data); // data is { articles: [...] }
        setOriginalText(res.data.original_text);
        
        let title = "Document processing";
        if(formData.get('url')) title = formData.get('url');
        if(formData.get('file')) title = formData.get('file').name;
        if(formData.get('text')) title = formData.get('text').substring(0, 30) + '...';
        
        // Grab category from first article or generic
        const cat = res.data.data.articles?.[0]?.category || "Multi-topic";

        saveToHistory({
          id: Date.now(),
          title: title,
          date: new Date().toLocaleString(),
          category: cat,
          result: res.data.data,
          originalText: res.data.original_text
        });
        toast.success("Processing complete!");
        return true; 
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || "Processing failed");
      console.error(err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const loadFromHistory = (item) => {
    setResult(item.result);
    setOriginalText(item.originalText);
    setSidebarOpen(false);
  };

  const removeFromHistory = (id) => {
    const updated = history.filter(item => item.id !== id);
    setHistory(updated);
    localStorage.setItem('classifier_history', JSON.stringify(updated));
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Overlay when sidebar open on mobile */}
      {isSidebarOpen && (
        <div 
           className="fixed inset-0 bg-black/60 z-30 transition-opacity"
           onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Hamburger Menu Toggle (Global) */}
      {!isSidebarOpen && (
        <button 
           onClick={() => setSidebarOpen(true)}
           className="absolute top-4 left-4 xl:top-6 xl:left-6 z-50 p-2 bg-[#1a1b24] border border-[#2e303a] hover:bg-[#232532] rounded-xl text-white shadow-lg transition-transform hover:scale-105"
        >
           <Menu className="w-6 h-6" />
        </button>
      )}

      <Sidebar 
        history={history} 
        onSelect={loadFromHistory}
        onRemove={removeFromHistory}
        isOpen={isSidebarOpen}
        toggleSidebar={() => setSidebarOpen(false)}
      />
      
      <main className="flex-1 flex flex-col items-center justify-start overflow-y-auto w-full p-4 md:p-8 relative">
        <div className="w-full max-w-6xl space-y-8 mt-12 md:mt-4">
          <header className="mb-10 text-center">
            <h1 className="text-4xl md:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-primary mb-3">
              Web Classifier
            </h1>
            <p className="text-foreground/70 text-lg">Universal Text Processing Engine</p>
          </header>

          <InputArea onSubmit={handleProcess} isLoading={loading} />

          {loading && (
            <div className="flex flex-col items-center justify-center p-12 space-y-4">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              <p className="text-primary font-medium animate-pulse">Analyzing with AI...</p>
            </div>
          )}

          {result && result.articles && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
               <Dashboard articles={result.articles} />
            </div>
          )}
        </div>
      </main>
      
      {result && originalText && (
        <ChatDialog contextText={originalText} apiUrl={API_URL} />
      )}
      
      <ToastContainer theme="dark" />
    </div>
  );
}

export default App;
