import { Download, Copy, Check, Tag } from 'lucide-react';
import { useState } from 'react';
import html2pdf from 'html2pdf.js';
import { toast } from 'react-toastify';

export default function Dashboard({ articles }) {
  const [copied, setCopied] = useState(false);

  // Group all unique entities across articles
  const globalEntities = Array.from(new Set(
    articles.flatMap(article => article.entities || [])
  )).sort();

  const handleCopy = () => {
    const textToCopy = articles.map(a => `${a.title}\nCategory: ${a.category}\nSentiment: ${a.sentiment}\nSummary: ${a.summary}\n`).join('\n---\n\n');
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    toast.success("All summaries copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExport = () => {
    const element = document.getElementById('report-export-area');
    const opt = {
      margin:       0.5,
      filename:     'classification-report.pdf',
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    html2pdf().set(opt).from(element).save()
      .then(() => toast.success("Downloaded PDF successfully"))
      .catch(() => toast.error("Failed to generate PDF"));
  };

  const scrollToArticle = (id) => {
    const element = document.getElementById(`article-${id}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Add a brief highlight flash
      element.classList.add('ring-2', 'ring-primary', 'ring-offset-2', 'ring-offset-black');
      setTimeout(() => element.classList.remove('ring-2', 'ring-primary', 'ring-offset-2', 'ring-offset-black'), 1500);
    }
  };

  if (!articles || articles.length === 0) return null;

  return (
    <div className="mt-8">
      {/* Top Controls */}
      <div className="flex justify-between items-center bg-black/40 p-4 rounded-xl border border-[#2e303a] mb-6">
         <div className="font-bold text-white flex items-center">
           Found {articles.length} {articles.length === 1 ? 'Article' : 'Articles'}
         </div>
         <div className="flex space-x-2">
            <button onClick={handleCopy} className="flex flex-row items-center space-x-2 p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors" title="Copy All">
               {copied ? <Check className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5" />}
               <span className="hidden sm:inline">Copy All</span>
            </button>
            <button onClick={handleExport} className="flex flex-row items-center space-x-2 p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors" title="Export as PDF">
               <Download className="w-5 h-5" />
               <span className="hidden sm:inline">Download PDF</span>
            </button>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 relative items-start">
        {/* Left Side: Articles List */}
        <div id="report-export-area" className="lg:col-span-3 space-y-6">
           {articles.map((article, idx) => (
             <div 
               key={idx} 
               id={`article-${article.id || idx}`} 
               className="bg-[#1a1b24] p-6 rounded-2xl border border-[#2e303a] shadow-lg transition-all"
             >
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-4 gap-4">
                   <h3 className="text-xl font-bold text-white leading-tight flex-1">
                      {article.title || `Article ${idx + 1}`}
                   </h3>
                   <div className="flex items-center space-x-2 flex-shrink-0">
                      <span className="px-3 py-1 bg-primary/20 text-primary text-sm rounded-lg font-bold border border-primary/30">
                         {article.category}
                      </span>
                      <span className={`px-3 py-1 text-sm rounded-lg font-medium border ${
                         article.sentiment?.toLowerCase() === 'positive' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                         article.sentiment?.toLowerCase() === 'negative' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                         'bg-blue-500/10 text-blue-400 border-blue-500/20'
                      }`}>
                         {article.sentiment}
                      </span>
                   </div>
                </div>

                <p className="text-gray-300 leading-relaxed text-lg font-light border-l-2 border-[#2e303a] pl-4 mb-4">
                  {article.summary}
                </p>
                
                {/* Internal Entities inside the PDF export but mostly visual for the report */}
                <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-[#2e303a]/50">
                  {article.entities && article.entities.map((e, i) => (
                     <span key={i} className="text-xs px-2 py-1 bg-black/30 rounded text-gray-500">{e}</span>
                  ))}
                </div>
             </div>
           ))}
        </div>

        {/* Right Side: Global Entities Sidebar (Sticky) */}
        <div className="lg:col-span-1 bg-[#1a1b24] p-6 rounded-2xl border border-[#2e303a] shadow-lg sticky top-6">
           <h3 className="text-lg font-bold mb-4 text-white flex items-center">
              <Tag className="w-5 h-5 mr-2 text-primary" />
              Mentions
           </h3>
           <p className="text-xs text-gray-500 mb-4">Click an entity to jump to its article</p>
           
           <div className="flex flex-wrap gap-2 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
             {globalEntities.length > 0 ? (
               globalEntities.map((entity, i) => {
                 // Find which article this entity belongs to, to jump there
                 const parentArticle = articles.find(a => (a.entities || []).includes(entity));
                 return (
                   <button 
                     key={i} 
                     onClick={() => scrollToArticle(parentArticle.id || articles.indexOf(parentArticle))}
                     className="px-3 py-1.5 bg-black/50 border border-[#2e303a] text-sm text-gray-300 rounded-lg hover:border-primary/50 hover:bg-primary/10 hover:text-primary transition-all text-left"
                   >
                     {entity}
                   </button>
                 );
               })
             ) : (
               <span className="text-sm text-gray-500">No entities found.</span>
             )}
           </div>
        </div>
      </div>
    </div>
  );
}
