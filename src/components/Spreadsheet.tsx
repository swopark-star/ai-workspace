import React, { useState } from 'react';
import { Plus, Maximize2, Minimize2 } from 'lucide-react';

interface SpreadsheetProps {
  isFullScreen?: boolean;
  onToggleFullScreen?: () => void;
}

const Spreadsheet: React.FC<SpreadsheetProps> = ({ isFullScreen, onToggleFullScreen }) => {
  const rows = 50;
  const cols = 26; // A-Z
  
  const [data, setData] = useState<Record<string, string>>({
    'A1': 'ID', 'B1': '제품명', 'C1': '수량', 'D1': '단가', 'E1': '합계',
    'A2': '1', 'B2': '노트북', 'C2': '5', 'D2': '1200000', 'E2': '6000000',
    'A3': '2', 'B3': '모니터', 'C3': '10', 'D3': '350000', 'E3': '3500000',
    'A4': '3', 'B4': '키보드', 'C4': '15', 'D4': '150000', 'E4': '2250000',
  });

  const getColLabel = (index: number) => String.fromCharCode(65 + index);

  return (
    <div className="flex h-full flex-col bg-[#F3F4F6]">
      {/* Toolbar */}
      <div className="flex h-10 items-center justify-between border-b border-[#E5E7EB] bg-white px-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 border-r border-[#E5E7EB] pr-4">
            <button className="rounded p-1 hover:bg-[#F3F4F6]"><span className="text-xs font-bold">B</span></button>
            <button className="rounded p-1 hover:bg-[#F3F4F6]"><span className="text-xs italic">I</span></button>
            <button className="rounded p-1 hover:bg-[#F3F4F6]"><span className="text-xs underline">U</span></button>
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
                <span>시트 축소하기</span>
              </>
            ) : (
              <>
                <Maximize2 size={14} />
                <span>시트 전체보기</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Formula Bar */}
      <div className="flex h-8 items-center border-b border-[#E5E7EB] bg-white px-2">
        <div className="flex h-6 w-12 items-center justify-center border-r border-[#E5E7EB] text-[10px] font-bold text-[#6B7280]">A1</div>
        <div className="flex h-6 w-8 items-center justify-center italic text-[#4F46E5]">fx</div>
        <input className="h-6 flex-1 px-2 text-xs focus:outline-none" defaultValue={data['A1']} />
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-auto bg-white">
        <div className="relative inline-block min-w-full">
          {/* Header Row */}
          <div className="flex sticky top-0 z-10">
            <div className="h-6 w-10 shrink-0 border-b border-r border-[#D1D5DB] bg-[#F3F4F6]" />
            {Array.from({ length: cols }).map((_, i) => (
              <div key={i} className="flex h-6 w-24 shrink-0 items-center justify-center border-b border-r border-[#D1D5DB] bg-[#F3F4F6] text-[10px] font-bold text-[#6B7280]">
                {getColLabel(i)}
              </div>
            ))}
          </div>

          {/* Data Rows */}
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <div key={rowIndex} className="flex">
              <div className="flex h-6 w-10 shrink-0 items-center justify-center border-b border-r border-[#D1D5DB] bg-[#F3F4F6] text-[10px] font-bold text-[#6B7280]">
                {rowIndex + 1}
              </div>
              {Array.from({ length: cols }).map((_, colIndex) => {
                const cellId = `${getColLabel(colIndex)}${rowIndex + 1}`;
                return (
                  <div 
                    key={colIndex} 
                    className="h-6 w-24 shrink-0 border-b border-r border-[#E5E7EB] px-2 text-xs leading-6 focus-within:ring-2 focus-within:ring-[#4F46E5] focus-within:z-20"
                  >
                    <input 
                      className="w-full bg-transparent focus:outline-none"
                      defaultValue={data[cellId] || ''}
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Footer / Tabs */}
      <div className="flex h-8 items-center border-t border-[#E5E7EB] bg-[#F3F4F6] px-4">
        <div className="flex h-full items-center border-r border-[#D1D5DB] bg-white px-4 text-[10px] font-bold text-[#4F46E5]">Sheet1</div>
        <button className="px-2 text-[#6B7280] hover:text-[#4F46E5]"><Plus size={14} /></button>
      </div>
    </div>
  );
};

export default Spreadsheet;
