import React from 'react';
import { Maximize2, Minimize2, Type, Image as ImageIcon, Square, Circle } from 'lucide-react';

interface SlideEditorProps {
  isFullScreen?: boolean;
  onToggleFullScreen?: () => void;
}

const SlideEditor: React.FC<SlideEditorProps> = ({ isFullScreen, onToggleFullScreen }) => {
  return (
    <div className="flex h-full flex-col bg-[#F3F4F6]">
      {/* Toolbar */}
      <div className="flex h-10 items-center justify-between border-b border-[#E5E7EB] bg-white px-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 border-r border-[#E5E7EB] pr-4">
            <button className="rounded p-1 hover:bg-[#F3F4F6]"><Type size={14} /></button>
            <button className="rounded p-1 hover:bg-[#F3F4F6]"><ImageIcon size={14} /></button>
            <button className="rounded p-1 hover:bg-[#F3F4F6]"><Square size={14} /></button>
            <button className="rounded p-1 hover:bg-[#F3F4F6]"><Circle size={14} /></button>
          </div>
        </div>
        
        {onToggleFullScreen && (
          <button 
            onClick={onToggleFullScreen}
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#4F46E5]"
          >
            {isFullScreen ? (
              <>
                <Minimize2 size={14} />
                <span>슬라이드 축소하기</span>
              </>
            ) : (
              <>
                <Maximize2 size={14} />
                <span>슬라이드 전체보기</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Editor Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-48 border-r border-[#E5E7EB] bg-white p-4 overflow-y-auto flex flex-col gap-4">
          <div className="aspect-video w-full rounded border-2 border-[#4F46E5] bg-gray-50 flex items-center justify-center text-xs font-medium text-gray-500">1</div>
          <div className="aspect-video w-full rounded border border-[#E5E7EB] bg-gray-50 flex items-center justify-center text-xs font-medium text-gray-500">2</div>
          <div className="aspect-video w-full rounded border border-[#E5E7EB] bg-gray-50 flex items-center justify-center text-xs font-medium text-gray-500">3</div>
        </div>
        {/* Main Slide */}
        <div className="flex-1 p-8 flex items-center justify-center bg-[#F9FAFB] overflow-auto">
          <div className="aspect-video w-full max-w-3xl bg-white shadow-sm border border-[#E5E7EB] flex flex-col items-center justify-center p-12 relative">
            <div className="absolute top-8 left-8 text-sm font-bold text-gray-400">Company Logo</div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">2024년 1분기 실적 보고</h1>
            <p className="text-xl text-gray-500">영업팀</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SlideEditor;
