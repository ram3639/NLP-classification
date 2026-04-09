import { Clock, ChevronRight, X } from 'lucide-react';

export default function Sidebar({ history, onSelect, onRemove, isOpen, toggleSidebar }) {
  return (
    <div className={`
       fixed top-0 left-0 z-40 bg-[#0c0d12] border-r border-[#2e303a] 
       w-80 h-full flex flex-col transition-transform duration-300
       ${isOpen ? 'translate-x-0 shadow-[20px_0_50px_rgba(0,0,0,0.5)]' : '-translate-x-full'}
    `}>
      <div className="p-6 border-b border-[#2e303a] flex justify-between items-center mt-14 xl:mt-0">
        <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-400 flex items-center">
          <Clock className="w-5 h-5 mr-2 text-primary" />
          History
        </h2>
        <button onClick={toggleSidebar} className="text-gray-400 hover:text-white">
           <X className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {history.length === 0 ? (
          <p className="text-gray-500 text-sm text-center mt-10">No recent activity</p>
        ) : (
          history.map((item) => (
            <div 
              key={item.id} 
              onClick={() => onSelect(item)}
              className="bg-[#1a1b24] hover:bg-[#232532] p-4 rounded-xl cursor-pointer border border-transparent hover:border-[#2e303a] transition-all group"
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs font-mono text-primary bg-primary/10 px-2 py-0.5 rounded">
                   {item.category}
                </span>
                <div className="flex items-center space-x-1">
                   <button 
                     onClick={(e) => { e.stopPropagation(); onRemove(item.id); }} 
                     className="text-gray-600 hover:text-red-400 p-1 rounded hover:bg-black/20 transition-colors"
                     title="Remove from memory"
                   >
                     <X className="w-3.5 h-3.5" />
                   </button>
                   <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-white transition-colors" />
                </div>
              </div>
              <p className="text-sm text-gray-300 font-medium truncate mb-1">
                {item.title}
              </p>
              <p className="text-xs text-gray-500">
                {item.date}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
