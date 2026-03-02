import React from 'react';
import { Maximize2, Minimize2, AlignLeft, AlignCenter, AlignRight, Bold, Italic, Underline } from 'lucide-react';

interface WordEditorProps {
  isFullScreen?: boolean;
  onToggleFullScreen?: () => void;
}

const WordEditor: React.FC<WordEditorProps> = ({ isFullScreen, onToggleFullScreen }) => {
  return (
    <div className="flex h-full flex-col bg-[#F3F4F6]">
      {/* Toolbar */}
      <div className="flex h-10 items-center justify-between border-b border-[#E5E7EB] bg-white px-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 border-r border-[#E5E7EB] pr-4">
            <button className="rounded p-1 hover:bg-[#F3F4F6]"><Bold size={14} /></button>
            <button className="rounded p-1 hover:bg-[#F3F4F6]"><Italic size={14} /></button>
            <button className="rounded p-1 hover:bg-[#F3F4F6]"><Underline size={14} /></button>
          </div>
          <div className="flex items-center gap-2 border-r border-[#E5E7EB] pr-4">
            <button className="rounded p-1 hover:bg-[#F3F4F6]"><AlignLeft size={14} /></button>
            <button className="rounded p-1 hover:bg-[#F3F4F6]"><AlignCenter size={14} /></button>
            <button className="rounded p-1 hover:bg-[#F3F4F6]"><AlignRight size={14} /></button>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-6 w-24 rounded border border-[#E5E7EB] bg-[#F9FAFB] px-2 text-[10px] leading-6">맑은 고딕</div>
            <div className="h-6 w-12 rounded border border-[#E5E7EB] bg-[#F9FAFB] px-2 text-[10px] leading-6">11</div>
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
                <span>문서 축소하기</span>
              </>
            ) : (
              <>
                <Maximize2 size={14} />
                <span>문서 전체보기</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Editor Area */}
      <div className="flex-1 overflow-auto p-8 flex justify-center">
        <div 
          className="w-[210mm] min-h-[297mm] bg-white shadow-sm border border-[#E5E7EB] p-12 outline-none" 
          contentEditable 
          suppressContentEditableWarning
        >
          <h1 className="text-2xl font-bold mb-4">마케팅 캠페인 기획안</h1>
          <p className="text-sm leading-relaxed mb-2">1. 캠페인 목적</p>
          <p className="text-sm leading-relaxed text-gray-600 mb-4">- 신규 제품 인지도 향상 및 초기 판매량 확보</p>
          <p className="text-sm leading-relaxed mb-2">2. 타겟 고객</p>
          <p className="text-sm leading-relaxed text-gray-600 mb-4">- 2030 직장인 및 대학생</p>
        </div>
      </div>
    </div>
  );
};

export default WordEditor;
