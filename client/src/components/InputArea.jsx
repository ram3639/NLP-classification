import { useState, useRef } from 'react';
import { Upload, Link, FileText, Send } from 'lucide-react';

export default function InputArea({ onSubmit, isLoading }) {
  const [activeTab, setActiveTab] = useState('url');
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  
  const fileInputRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    
    const formData = new FormData();
    formData.append('input_type', activeTab);
    
    if (activeTab === 'url' && url.trim()) {
      formData.append('url', url);
    } else if (activeTab === 'text' && text.trim()) {
      formData.append('text', text);
    } else if (activeTab === 'file' && file) {
      formData.append('file', file);
    } else {
      return; 
    }
    
    const success = await onSubmit(formData);
    if(success) {
       setUrl('');
       setText('');
       setFile(null);
    }
  };

  return (
    <div className="w-full bg-[#16171d] border border-[#2e303a] rounded-2xl p-6 shadow-2xl">
      <div className="flex p-1 mb-6 space-x-1 bg-black/30 rounded-xl w-fit border border-[#2e303a]">
        {['url', 'file', 'text'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-all duration-300 ${
              activeTab === tab 
                ? 'bg-primary/20 text-primary border border-primary/30' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab === 'url' && <Link className="w-4 h-4 mr-2" />}
            {tab === 'file' && <Upload className="w-4 h-4 mr-2" />}
            {tab === 'text' && <FileText className="w-4 h-4 mr-2" />}
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {activeTab === 'url' && (
          <div className="relative group">
            <input 
              type="url" 
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste any article or URL here..." 
              required
              className="w-full bg-black/40 border-2 border-[#2e303a] group-focus-within:border-primary/50 text-white p-4 rounded-xl outline-none transition-all"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">
               <Link className="w-5 h-5" />
            </div>
          </div>
        )}

        {activeTab === 'text' && (
          <textarea 
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your raw text or notes here..." 
            rows={5}
            required
            className="w-full bg-black/40 border-2 border-[#2e303a] focus:border-primary/50 text-white p-4 rounded-xl outline-none transition-all resize-y"
          />
        )}

        {activeTab === 'file' && (
          <div 
             className="w-full border-2 border-dashed border-[#2e303a] hover:border-primary/50 bg-black/20 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all"
             onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              accept="application/pdf"
              className="hidden" 
              onChange={(e) => setFile(e.target.files[0])}
            />
            {file ? (
              <div className="text-center">
                 <FileText className="w-12 h-12 text-primary mx-auto mb-3" />
                 <p className="text-white font-medium">{file.name}</p>
                 <p className="text-gray-400 text-sm mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                 <p className="text-primary text-sm mt-4 hover:underline">Click to change file</p>
              </div>
            ) : (
              <div className="text-center text-gray-400">
                <Upload className="w-10 h-10 mx-auto mb-3 text-gray-500" />
                <p>Click or drag and drop a PDF file</p>
                <p className="text-xs mt-2">Only .pdf supported</p>
              </div>
            )}
          </div>
        )}

        <button 
          type="submit" 
          disabled={isLoading || (activeTab === 'url' && !url) || (activeTab === 'text' && !text) || (activeTab === 'file' && !file)}
          className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-xl flex items-center justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed group shadow-lg shadow-primary/20"
        >
           {isLoading ? 'Processing...' : 'Process Document'}
           {!isLoading && <Send className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />}
        </button>
      </form>
    </div>
  );
}
