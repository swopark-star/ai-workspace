/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { 
  Sparkles, 
  UserRoundSearch, 
  Database, 
  Link as LinkIcon, 
  CreditCard, 
  LogOut,
  Plus,
  Globe,
  ChevronDown,
  CornerDownLeft,
  Upload,
  Search,
  Image as ImageIcon,
  Video,
  X,
  FileText,
  FolderOpen,
  Star,
  Presentation,
  Table,
  Filter,
  History,
  Maximize2,
  User,
  Bot,
  Copy,
  GitFork,
  Edit2,
  Save,
  CheckCircle2,
  Download,
  MessageSquare,
  ArrowRight,
  Zap,
  Menu,
  Settings,
  Layers,
  RefreshCw,
  Trash2,
  Monitor,
  Smartphone,
  Square
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Spreadsheet from './components/Spreadsheet';
import WordEditor from './components/WordEditor';
import SlideEditor from './components/SlideEditor';

const MENU_ITEMS = [
  { 
    id: 'agent', 
    name: 'AI Agent', 
    icon: Sparkles,
    subItems: [
      { id: 'workspace', name: 'Agent Workspace' },
      { id: 'workbuilder', name: 'Agent Workbuilder' }
    ]
  },
  { id: 'persona', name: 'Persona', icon: UserRoundSearch },
  { id: 'datahub', name: 'Data-hub', icon: Database },
  { id: 'work', name: 'For Work', icon: LinkIcon },
  { id: 'payment', name: 'Payment', icon: CreditCard },
];

interface Agent {
  id: string;
  name: string;
  description: string;
  type: '생산성' | '문서' | '데이터' | '미디어' | '개발' | '마케팅';
  isFavorite: boolean;
}

const INITIAL_AGENTS: Agent[] = [
  { id: '1', name: '문서 전문가', description: '복잡한 문서를 분석하고 요약해 드립니다.', type: '문서', isFavorite: true },
  { id: '2', name: '슬라이드 전문가', description: '발표 자료를 위한 최적의 슬라이드 구성을 제안합니다.', type: '생산성', isFavorite: false },
  { id: '3', name: '시트 전문가', description: '데이터 분석 및 복잡한 수식 작성을 도와드립니다.', type: '데이터', isFavorite: true },
  { id: '4', name: '이미지 전문가', description: '텍스트를 고해상도 이미지로 변환해 드립니다.', type: '미디어', isFavorite: false },
  { id: '5', name: '영상 전문가', description: '짧은 텍스트로 역동적인 영상을 생성합니다.', type: '미디어', isFavorite: false },
  { id: '6', name: '번역 전문가', description: '다국어 문서를 자연스럽게 번역합니다.', type: '문서', isFavorite: false },
  { id: '7', name: '코드 리뷰어', description: '프로그래밍 코드를 분석하고 개선점을 제안합니다.', type: '개발', isFavorite: false },
  { id: '8', name: '마케팅 카피라이터', description: '매력적인 광고 문구와 콘텐츠를 작성합니다.', type: '마케팅', isFavorite: false },
];

export default function App() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeSubMenu, setActiveSubMenu] = useState('workspace');
  
  // New states for the requested features
  const [isPlusMenuOpen, setIsPlusMenuOpen] = useState(false);
  const [activeMode, setActiveMode] = useState<string | null>(null);
  const [showUploadPopup, setShowUploadPopup] = useState(false);
  const [showDataHubPopup, setShowDataHubPopup] = useState(false);
  const [showHistoryLayer, setShowHistoryLayer] = useState(false);
  const [historySearchTerm, setHistorySearchTerm] = useState('');
  const [selectedAgents, setSelectedAgents] = useState<string[]>([]);
  const [historyDateFilter, setHistoryDateFilter] = useState('오늘');
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [chatMessage, setChatMessage] = useState('');
  const [chatMessages, setChatMessages] = useState<{
    role: 'user' | 'ai';
    content: string;
    agentType?: string;
    files?: {name: string, size: string, type: string}[];
    imageUrl?: string;
    hasArtifact?: boolean;
    showSave?: boolean;
    showContinueWork?: boolean;
    showAutomation?: boolean;
  }[]>([]);
  const [pendingFiles, setPendingFiles] = useState<{name: string, size: string, type: string}[]>([]);
  const [isExpandedInput, setIsExpandedInput] = useState(false);
  const [isChatPlusMenuOpen, setIsChatPlusMenuOpen] = useState(false);
  const [isMcpMenuOpen, setIsMcpMenuOpen] = useState(false);
  const [selectedMcpServices, setSelectedMcpServices] = useState<string[]>([]);
  const [isSheetFullScreen, setIsSheetFullScreen] = useState(false);
  const [workspaceMessage, setWorkspaceMessage] = useState('');
  const [workspaceMessages, setWorkspaceMessages] = useState<{
    role: 'user' | 'ai';
    content: string;
    agentType?: string;
    files?: {name: string, size: string, type: string}[];
    imageUrl?: string;
    hasArtifact?: boolean;
    showSave?: boolean;
    showContinueWork?: boolean;
    showAutomation?: boolean;
  }[]>([]);
  
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [imageSettings, setImageSettings] = useState({
    aspectRatio: '1:1',
    style: 'None',
    negativePrompt: ''
  });
  const [generatedImages, setGeneratedImages] = useState<{
    id: string;
    url: string;
    prompt: string;
    settings: typeof imageSettings;
    timestamp: number;
  }[]>([]);
  const [selectionPopup, setSelectionPopup] = useState<{ visible: boolean, x: number, y: number, text: string } | null>(null);
  const [forkChat, setForkChat] = useState<{ visible: boolean, text: string, messages: {role: 'user' | 'ai', content: string}[] } | null>(null);
  const [forkChatInput, setForkChatInput] = useState('');
  const [forkedTexts, setForkedTexts] = useState<string[]>([]);

  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);
  const [chatTitle, setChatTitle] = useState('새로운 대화');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const [showContinueWorkPopup, setShowContinueWorkPopup] = useState(false);
  const [showAutomationPopup, setShowAutomationPopup] = useState(false);
  const [continueWorkAgent, setContinueWorkAgent] = useState<Agent | null>(null);
  const [continueWorkTask, setContinueWorkTask] = useState('');
  const [hasContinuedWork, setHasContinuedWork] = useState(false);

  const chatTextareaRef = useRef<HTMLTextAreaElement>(null);
  const workspaceTextareaRef = useRef<HTMLTextAreaElement>(null);
  const chatPlusMenuRef = useRef<HTMLDivElement>(null);
  const mcpMenuRef = useRef<HTMLDivElement>(null);
  const forkChatScrollRef = useRef<HTMLDivElement>(null);

  const MCP_SERVICES = [
    { id: 'google_drive', name: 'Google Drive', icon: Database },
    { id: 'slack', name: 'Slack', icon: LinkIcon },
    { id: 'notion', name: 'Notion', icon: FileText },
    { id: 'github', name: 'GitHub', icon: Database },
  ];
  
  // Agent states
  const [agents, setAgents] = useState<Agent[]>(INITIAL_AGENTS);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('전체');
  
  const plusMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (plusMenuRef.current && !plusMenuRef.current.contains(event.target as Node)) {
        setIsPlusMenuOpen(false);
      }
      if (chatPlusMenuRef.current && !chatPlusMenuRef.current.contains(event.target as Node)) {
        setIsChatPlusMenuOpen(false);
      }
      if (mcpMenuRef.current && !mcpMenuRef.current.contains(event.target as Node)) {
        setIsMcpMenuOpen(false);
      }
      if (selectionPopup && !(event.target as Element).closest('.selection-popup')) {
        setSelectionPopup(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [selectionPopup]);

  // Auto-resize chat textarea
  useEffect(() => {
    if (chatTextareaRef.current) {
      chatTextareaRef.current.style.height = 'auto';
      const newHeight = Math.min(chatTextareaRef.current.scrollHeight, 6 * 20);
      chatTextareaRef.current.style.height = `${newHeight}px`;
    }
  }, [chatMessage]);

  // Auto-resize workspace textarea
  useEffect(() => {
    if (workspaceTextareaRef.current) {
      workspaceTextareaRef.current.style.height = 'auto';
      const newHeight = Math.min(workspaceTextareaRef.current.scrollHeight, 12 * 28); // 28px is roughly line height for text-lg
      workspaceTextareaRef.current.style.height = `${Math.max(96, newHeight)}px`; // min-height 24 (96px)
    }
  }, [workspaceMessage]);

  const renderImageGenerationView = () => (
    <div className="flex h-full w-full bg-[#0F172A] text-white">
      {/* Left Sidebar - Settings */}
      <div className="w-80 shrink-0 border-r border-slate-800 bg-slate-900/50 p-6 overflow-y-auto custom-scrollbar">
        <div className="mb-8 flex items-center gap-2">
          <Settings size={20} className="text-indigo-400" />
          <h3 className="text-lg font-bold">Image Settings</h3>
        </div>

        <div className="space-y-8">
          {/* Aspect Ratio */}
          <div>
            <label className="mb-3 block text-xs font-bold uppercase tracking-wider text-slate-400">Aspect Ratio</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: '1:1', icon: Square, label: '1:1' },
                { id: '16:9', icon: Monitor, label: '16:9' },
                { id: '9:16', icon: Smartphone, label: '9:16' },
                { id: '4:3', icon: Monitor, label: '4:3' },
                { id: '3:4', icon: Smartphone, label: '3:4' },
              ].map((ratio) => (
                <button
                  key={ratio.id}
                  onClick={() => setImageSettings(prev => ({ ...prev, aspectRatio: ratio.id }))}
                  className={`flex flex-col items-center justify-center rounded-xl border p-3 transition-all ${
                    imageSettings.aspectRatio === ratio.id 
                      ? 'border-indigo-500 bg-indigo-500/10 text-indigo-400' 
                      : 'border-slate-800 bg-slate-800/50 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <ratio.icon size={18} className="mb-1" />
                  <span className="text-[10px] font-bold">{ratio.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Style */}
          <div>
            <label className="mb-3 block text-xs font-bold uppercase tracking-wider text-slate-400">Style</label>
            <div className="grid grid-cols-2 gap-2">
              {['None', 'Cinematic', 'Anime', 'Digital Art', 'Photographic', '3D Render', 'Oil Painting', 'Sketch'].map((style) => (
                <button
                  key={style}
                  onClick={() => setImageSettings(prev => ({ ...prev, style }))}
                  className={`rounded-xl border px-3 py-2 text-xs font-medium transition-all ${
                    imageSettings.style === style 
                      ? 'border-indigo-500 bg-indigo-500/10 text-indigo-400' 
                      : 'border-slate-800 bg-slate-800/50 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          {/* Negative Prompt */}
          <div>
            <label className="mb-3 block text-xs font-bold uppercase tracking-wider text-slate-400">Negative Prompt</label>
            <textarea
              value={imageSettings.negativePrompt}
              onChange={(e) => setImageSettings(prev => ({ ...prev, negativePrompt: e.target.value }))}
              placeholder="What to exclude from the image..."
              className="w-full rounded-xl border border-slate-800 bg-slate-800/50 p-3 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              rows={3}
            />
          </div>
        </div>

        <div className="mt-12">
          <button 
            onClick={() => {
              setGeneratedImages([]);
              setActiveMode(null);
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800 py-3 text-sm font-bold text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <RefreshCw size={16} />
            Reset Workspace
          </button>
        </div>
      </div>

      {/* Main Content - Image Grid */}
      <div className="relative flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/50 px-8 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-lg shadow-indigo-500/20">
              <ImageIcon size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold">AI Image Generator</h2>
              <p className="text-xs text-slate-400">Create stunning visuals with Gemini 2.5</p>
            </div>
          </div>
          <button 
            onClick={() => setActiveMode(null)}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X size={24} />
          </button>
        </div>

        {/* Image Grid Area */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          {generatedImages.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              <AnimatePresence mode="popLayout">
                {generatedImages.map((img) => (
                  <motion.div
                    key={img.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="group relative aspect-square overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-xl"
                  >
                    <img 
                      src={img.url} 
                      alt={img.prompt} 
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* Overlay on Hover */}
                    <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/20 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      <p className="mb-4 line-clamp-2 text-xs font-medium text-white">{img.prompt}</p>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => {
                            setWorkspaceMessage(img.prompt);
                            setImageSettings(img.settings);
                          }}
                          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-white py-2 text-[10px] font-bold text-black transition-transform hover:scale-105 active:scale-95"
                        >
                          <RefreshCw size={12} />
                          Remix
                        </button>
                        <a 
                          href={img.url} 
                          download={`ai-image-${img.id}.png`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-white transition-colors hover:bg-slate-700"
                        >
                          <Download size={14} />
                        </a>
                        <button 
                          onClick={() => setGeneratedImages(prev => prev.filter(i => i.id !== img.id))}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-500/20 text-red-400 transition-colors hover:bg-red-500/40"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-slate-800/50 text-slate-600">
                <ImageIcon size={48} />
              </div>
              <h3 className="mb-2 text-xl font-bold">Start Generating</h3>
              <p className="max-w-md text-sm text-slate-400">
                Enter a prompt below to create your first image. Use the settings on the left to refine the output.
              </p>
            </div>
          )}
        </div>

        {/* Prompt Input Area */}
        <div className="border-t border-slate-800 bg-slate-900/80 p-8 backdrop-blur-xl">
          <div className="mx-auto max-w-4xl">
            <div className="relative flex items-end gap-4 rounded-2xl border border-slate-700 bg-slate-800/50 p-4 shadow-2xl focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500">
              <textarea
                ref={workspaceTextareaRef}
                value={workspaceMessage}
                onChange={(e) => setWorkspaceMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleWorkspaceSubmit();
                  }
                }}
                placeholder="Describe the image you want to create..."
                className="flex-1 resize-none bg-transparent py-2 text-lg text-white placeholder-slate-500 focus:outline-none"
                style={{ minHeight: '48px', maxHeight: '200px' }}
              />
              <button 
                onClick={handleWorkspaceSubmit}
                disabled={isGeneratingImage || !workspaceMessage.trim()}
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 ${isGeneratingImage ? 'animate-pulse' : ''}`}
              >
                {isGeneratingImage ? <RefreshCw size={24} className="animate-spin" /> : <CornerDownLeft size={24} />}
              </button>
            </div>
            <div className="mt-4 flex items-center justify-center gap-6 text-[10px] font-bold uppercase tracking-widest text-slate-500">
              <div className="flex items-center gap-1.5">
                <Layers size={12} />
                <span>Gemini 2.5 Flash</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Square size={12} />
                <span>{imageSettings.aspectRatio} Ratio</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Sparkles size={12} />
                <span>{imageSettings.style} Style</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const handlePlusItemClick = (action: string) => {
    setIsPlusMenuOpen(false);
    switch (action) {
      case 'upload':
        setShowUploadPopup(true);
        break;
      case 'datahub':
        setShowDataHubPopup(true);
        break;
      case 'deepsearch':
        setActiveMode('딥서치');
        break;
      case 'image':
        setActiveMode('이미지 생성');
        break;
      case 'video':
        setActiveMode('영상 생성');
        break;
    }
  };

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case '딥서치': return <Search size={14} />;
      case '이미지 생성': return <ImageIcon size={14} />;
      case '영상 생성': return <Video size={14} />;
      default: return <Search size={14} />;
    }
  };

  const toggleFavorite = (id: string) => {
    setAgents(prev => prev.map(agent => 
      agent.id === id ? { ...agent, isFavorite: !agent.isFavorite } : agent
    ));
  };

  const filteredAgents = agents.filter(agent => {
    const matchesSearch = agent.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         agent.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === '전체' || agent.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const favoriteAgents = agents.filter(agent => agent.isFavorite);

  const getAgentIcon = (type: string) => {
    switch (type) {
      case '문서': return <FileText className="text-blue-500" size={20} />;
      case '생산성': return <Presentation className="text-orange-500" size={20} />;
      case '데이터': return <Table className="text-emerald-500" size={20} />;
      case '미디어': return <ImageIcon className="text-purple-500" size={20} />;
      case '개발': return <Sparkles className="text-indigo-500" size={20} />;
      case '마케팅': return <Sparkles className="text-rose-500" size={20} />;
      default: return <Sparkles className="text-indigo-500" size={20} />;
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    setTimeout(() => {
      const selection = window.getSelection();
      if (selection && selection.toString().trim().length > 0) {
        const text = selection.toString().trim();
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        
        setSelectionPopup({
          visible: true,
          x: rect.left + rect.width / 2,
          y: rect.top - 10,
          text
        });
      } else {
        setSelectionPopup(null);
      }
    }, 10);
  };

  const renderHighlightedText = (content: string) => {
    if (forkedTexts.length === 0) return content;

    const sortedTexts = [...forkedTexts].sort((a, b) => b.length - a.length);
    const escapeRegExp = (string: string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`(${sortedTexts.map(escapeRegExp).join('|')})`, 'g');
    
    const parts = content.split(pattern);
    
    return parts.map((part, i) => {
      if (sortedTexts.includes(part)) {
        return (
          <mark 
            key={i} 
            className="cursor-pointer bg-amber-200 text-amber-900 rounded px-1 hover:bg-amber-300 transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              setForkChat({
                visible: true,
                text: part,
                messages: [{
                  role: 'ai',
                  content: `"${part}"에 대해 더 자세히 설명해 드릴게요. 이 부분은 사용자의 의도를 파악하여 최적의 결과를 도출하기 위한 핵심 과정입니다.`
                }]
              });
            }}
          >
            {part}
          </mark>
        );
      }
      return part;
    });
  };

  useEffect(() => {
    if (forkChatScrollRef.current) {
      forkChatScrollRef.current.scrollTop = forkChatScrollRef.current.scrollHeight;
    }
  }, [forkChat?.messages]);

  const handleForkChatSubmit = () => {
    if (!forkChatInput.trim() || !forkChat) return;
    
    const newMsg = forkChatInput;
    setForkChatInput('');
    
    setForkChat(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        messages: [...prev.messages, { role: 'user', content: newMsg }]
      };
    });
    
    // Simulate AI response
    setTimeout(() => {
      setForkChat(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          messages: [...prev.messages, { 
            role: 'ai', 
            content: `"${newMsg}"에 대한 추가 답변입니다. 더 궁금한 점이 있으신가요?` 
          }]
        };
      });
    }, 1000);
  };

  const generateAIImage = async (prompt: string, isWorkspace: boolean) => {
    setIsGeneratingImage(true);
    
    // Add loading message
    const loadingMsg = {
      role: 'ai' as const,
      content: '이미지를 생성하고 있습니다. 잠시만 기다려 주세요...',
      agentType: '미디어'
    };
    
    if (isWorkspace) {
      setWorkspaceMessages(prev => [...prev, loadingMsg]);
    } else {
      setChatMessages(prev => [...prev, loadingMsg]);
    }

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: prompt + (imageSettings.negativePrompt ? ` (Negative: ${imageSettings.negativePrompt})` : '') + (imageSettings.style !== 'None' ? ` Style: ${imageSettings.style}` : '') }],
        },
        config: {
          imageConfig: {
            aspectRatio: imageSettings.aspectRatio as any,
          }
        }
      });

      let imageUrl = '';
      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            imageUrl = `data:image/png;base64,${part.inlineData.data}`;
            break;
          }
        }
      }

      if (imageUrl) {
        setGeneratedImages(prev => [{
          id: Date.now().toString(),
          url: imageUrl,
          prompt: prompt,
          settings: { ...imageSettings },
          timestamp: Date.now()
        }, ...prev]);
      }

      const aiMsg = {
        role: 'ai' as const,
        content: imageUrl ? '요청하신 이미지를 생성했습니다.' : '이미지 생성에 실패했습니다.',
        imageUrl: imageUrl,
        agentType: '미디어'
      };

      if (isWorkspace) {
        setWorkspaceMessages(prev => {
          const newMsgs = [...prev];
          newMsgs[newMsgs.length - 1] = aiMsg;
          return newMsgs;
        });
      } else {
        setChatMessages(prev => {
          const newMsgs = [...prev];
          newMsgs[newMsgs.length - 1] = aiMsg;
          return newMsgs;
        });
      }
    } catch (error) {
      console.error('Image generation error:', error);
      const errorMsg = {
        role: 'ai' as const,
        content: '이미지 생성 중 오류가 발생했습니다. 다시 시도해 주세요.',
        agentType: '미디어'
      };
      if (isWorkspace) {
        setWorkspaceMessages(prev => {
          const newMsgs = [...prev];
          newMsgs[newMsgs.length - 1] = errorMsg;
          return newMsgs;
        });
      } else {
        setChatMessages(prev => {
          const newMsgs = [...prev];
          newMsgs[newMsgs.length - 1] = errorMsg;
          return newMsgs;
        });
      }
    } finally {
      setIsGeneratingImage(false);
      setActiveMode(null);
    }
  };

  const handleWorkspaceSubmit = () => {
    if (!workspaceMessage.trim() && pendingFiles.length === 0) return;
    const newMsg = workspaceMessage;
    const filesToSend = [...pendingFiles];
    setWorkspaceMessage('');
    setPendingFiles([]);
    setWorkspaceMessages(prev => [...prev, { role: 'user', content: newMsg, files: filesToSend }]);
    
    if (activeMode === '이미지 생성') {
      generateAIImage(newMsg, true);
      return;
    }

    setTimeout(() => {
      setWorkspaceMessages(prev => [...prev, { 
        role: 'ai', 
        content: selectedAgent ? `요청하신 작업을 진행 중입니다. 잠시만 기다려 주세요...` : '안녕하세요! 통합 AI 어시스턴트입니다.\n\n요청하신 내용을 분석 중입니다. 최적의 답변을 제공하거나 가장 적합한 전문 에이전트를 연결해 드리겠습니다. 추가로 필요하신 사항이 있다면 언제든 말씀해 주세요.',
        agentType: selectedAgent?.type || 'bot'
      }]);

      if (selectedAgent) {
        setTimeout(() => {
          setWorkspaceMessages(prev => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1] = {
              role: 'ai',
              content: hasContinuedWork ? '요청하신 이어서 작업을 완료했습니다. 새로운 산출물을 확인해 보세요.' : '요청하신 작업을 완료했습니다. 아래 산출물을 확인해 보세요.',
              agentType: selectedAgent?.type || 'bot',
              hasArtifact: true,
              showSave: true,
              showContinueWork: true,
              showAutomation: hasContinuedWork
            };
            return newMessages;
          });
        }, 2000);
      }
    }, 1000);
  };

  const handleChatSubmit = (customMsg?: string) => {
    const msgToSend = customMsg || chatMessage;
    if (!msgToSend.trim() && pendingFiles.length === 0) return;
    
    const filesToSend = [...pendingFiles];
    setChatMessage('');
    setPendingFiles([]);
    setChatMessages(prev => [...prev, { role: 'user', content: msgToSend, files: filesToSend }]);
    
    if (activeMode === '이미지 생성') {
      generateAIImage(msgToSend, false);
      return;
    }

    setTimeout(() => {
      setChatMessages(prev => [...prev, { 
        role: 'ai', 
        content: `요청하신 작업을 진행 중입니다. 잠시만 기다려 주세요...`,
        agentType: selectedAgent?.type
      }]);

      setTimeout(() => {
        setChatMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1] = {
            role: 'ai',
            content: hasContinuedWork ? '요청하신 이어서 작업을 완료했습니다. 새로운 산출물을 확인해 보세요.' : '요청하신 작업을 완료했습니다. 아래 산출물을 확인해 보세요.',
            agentType: selectedAgent?.type,
            hasArtifact: true,
            showSave: true,
            showContinueWork: true,
            showAutomation: hasContinuedWork
          };
          return newMessages;
        });
      }, 2000);
    }, 1000);
  };

  const handleWorkspaceKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleWorkspaceSubmit();
    }
  };

  const renderWorkspaceInput = () => (
    <div className="relative w-full max-w-3xl mx-auto">
      <div className="rounded-2xl border border-[#E5E7EB] bg-white shadow-2xl shadow-indigo-100/50">
        <div className="p-6">
          <textarea
            ref={workspaceTextareaRef}
            value={workspaceMessage}
            onChange={(e) => setWorkspaceMessage(e.target.value)}
            onKeyDown={handleWorkspaceKeyDown}
            placeholder="무엇이든 물어보고 요청하세요!"
            className="w-full resize-none border-none bg-transparent text-lg text-[#111827] placeholder-[#9CA3AF] focus:ring-0 outline-none"
            style={{ minHeight: '96px', maxHeight: '336px' }} // 24 (96px) to ~12 lines
          />
          
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative" ref={plusMenuRef}>
                <button 
                  onClick={() => setIsPlusMenuOpen(!isPlusMenuOpen)}
                  className={`flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E7EB] transition-colors ${
                    isPlusMenuOpen ? 'bg-indigo-50 text-[#4F46E5] border-indigo-200' : 'text-[#9CA3AF] hover:bg-[#F9FAFB] hover:text-[#4F46E5]'
                  }`}
                >
                  <Plus size={20} className={`transition-transform duration-200 ${isPlusMenuOpen ? 'rotate-45' : ''}`} />
                </button>

                {/* Plus Dropdown Menu - Now opening upwards */}
                <AnimatePresence>
                  {isPlusMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 10 }}
                      className="absolute bottom-full left-0 z-[60] mb-2 w-64 rounded-xl border border-[#E5E7EB] bg-white p-2 shadow-2xl"
                    >
                      <div className="flex flex-col gap-1 max-h-[184px] overflow-y-auto custom-scrollbar">
                        <button onClick={() => handlePlusItemClick('upload')} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#4B5563] transition-colors hover:bg-[#F9FAFB] hover:text-[#4F46E5] shrink-0">
                          <Upload size={18} className="text-[#9CA3AF]" />
                          <span>파일 업로드</span>
                        </button>
                        <button onClick={() => handlePlusItemClick('datahub')} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#4B5563] transition-colors hover:bg-[#F9FAFB] hover:text-[#4F46E5] shrink-0">
                          <Database size={18} className="text-[#9CA3AF]" />
                          <span>Data-Hub에서 파일 선택</span>
                        </button>
                        <div className="my-1 border-t border-[#F3F4F6] shrink-0" />
                        <button onClick={() => handlePlusItemClick('deepsearch')} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#4B5563] transition-colors hover:bg-[#F9FAFB] hover:text-[#4F46E5] shrink-0">
                          <Search size={18} className="text-[#9CA3AF]" />
                          <span>딥서치</span>
                        </button>
                        <button onClick={() => handlePlusItemClick('image')} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#4B5563] transition-colors hover:bg-[#F9FAFB] hover:text-[#4F46E5] shrink-0">
                          <ImageIcon size={18} className="text-[#9CA3AF]" />
                          <span>이미지 생성</span>
                        </button>
                        <button onClick={() => handlePlusItemClick('video')} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#4B5563] transition-colors hover:bg-[#F9FAFB] hover:text-[#4F46E5] shrink-0">
                          <Video size={18} className="text-[#9CA3AF]" />
                          <span>영상 생성</span>
                        </button>
                        <div className="my-1 border-t border-[#F3F4F6] shrink-0" />
                        <button onClick={() => { setIsPlusMenuOpen(false); setShowHistoryLayer(true); }} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#4B5563] transition-colors hover:bg-[#F9FAFB] hover:text-[#4F46E5] shrink-0">
                          <MessageSquare size={18} className="text-[#9CA3AF]" />
                          <span>다른 대화 가져오기</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              
              <div className="flex items-center gap-2">
                {/* MCP Toggle Button */}
                <div className="relative" ref={mcpMenuRef}>
                  <button 
                    onClick={() => setIsMcpMenuOpen(!isMcpMenuOpen)}
                    className={`flex items-center gap-2 rounded-full border border-[#E5E7EB] px-4 py-2 text-sm font-medium transition-colors ${
                      isMcpMenuOpen || selectedMcpServices.length > 0 
                        ? 'bg-indigo-50 text-[#4F46E5] border-indigo-200' 
                        : 'text-[#4B5563] hover:bg-[#F9FAFB] hover:text-[#4F46E5]'
                    }`}
                    title="연동 데이터 사용"
                  >
                    <Database size={16} />
                    <span>MCP 연동</span>
                    {selectedMcpServices.length > 0 && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#4F46E5] text-[10px] font-bold text-white">
                        {selectedMcpServices.length}
                      </span>
                    )}
                  </button>

                  {/* MCP Dropdown Menu */}
                  <AnimatePresence>
                    {isMcpMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        className="absolute bottom-full right-0 z-[60] mb-2 w-64 rounded-xl border border-[#E5E7EB] bg-white p-3 shadow-2xl"
                      >
                        <h4 className="mb-3 text-xs font-bold text-[#111827]">MCP 연동 서비스 선택</h4>
                        <div className="flex flex-col gap-2">
                          {MCP_SERVICES.map(service => {
                            const isSelected = selectedMcpServices.includes(service.id);
                            return (
                              <button 
                                key={service.id}
                                onClick={() => {
                                  setSelectedMcpServices(prev => 
                                    isSelected ? prev.filter(id => id !== service.id) : [...prev, service.id]
                                  );
                                }}
                                className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                                  isSelected ? 'bg-indigo-50 text-[#4F46E5]' : 'text-[#4B5563] hover:bg-[#F9FAFB]'
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <service.icon size={16} className={isSelected ? 'text-[#4F46E5]' : 'text-[#9CA3AF]'} />
                                  <span>{service.name}</span>
                                </div>
                                <div className={`h-4 w-4 rounded border transition-colors ${
                                  isSelected ? 'border-[#4F46E5] bg-[#4F46E5]' : 'border-[#E5E7EB]'
                                }`}>
                                  {isSelected && <X size={12} className="text-white" />}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <button className="flex items-center gap-2 rounded-full border border-[#E5E7EB] px-4 py-2 text-sm font-medium text-[#4F46E5] transition-colors hover:bg-indigo-50">
                  <Globe size={16} />
                  <span>웹 검색 ON</span>
                </button>

                {/* Active Mode Badges - Now next to Web Search button */}
                <AnimatePresence>
                  {activeMode && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="group relative flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50 px-4 py-2 text-sm font-medium text-[#4F46E5]"
                    >
                      {getModeIcon(activeMode)}
                      <span>{activeMode}</span>
                      <button 
                        onClick={() => setActiveMode(null)} 
                        className="ml-1 opacity-0 transition-opacity group-hover:opacity-100 hover:text-indigo-700"
                      >
                        <X size={14} />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button 
                onClick={() => {
                  setChatMessage(workspaceMessage);
                  setIsExpandedInput(true);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#9CA3AF] hover:bg-[#F3F4F6] hover:text-[#4F46E5]"
                title="확대해서 입력"
              >
                <Maximize2 size={20} />
              </button>
              <button 
                onClick={handleWorkspaceSubmit} 
                disabled={isGeneratingImage}
                className={`flex h-10 w-10 items-center justify-center rounded-xl bg-[#4F46E5] text-white shadow-lg shadow-indigo-200 transition-transform hover:scale-105 active:scale-95 ${isGeneratingImage ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <CornerDownLeft size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative flex h-screen w-full bg-[#F9FAFB] font-sans text-[#1A1A1A]">
      {/* Sidebar Placeholder to prevent layout shift */}
      <div className="w-[72px] shrink-0 border-r border-[#E5E7EB] bg-white" />

      {/* Sidebar (LNB) */}
      <motion.aside 
        initial={false}
        animate={{ width: isExpanded ? 240 : 72 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        onMouseEnter={() => setIsExpanded(true)}
        onMouseLeave={() => setIsExpanded(false)}
        className={`absolute left-0 top-0 h-full z-50 flex flex-col border-r border-[#E5E7EB] bg-white py-3 ${isExpanded ? 'shadow-2xl' : 'shadow-sm'}`}
      >
        {/* Hamburger Menu Section */}
        <div className="mb-10 flex items-center px-4 overflow-hidden">
          <button 
            onClick={() => setShowHistoryLayer(true)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#4F46E5] transition-colors hover:bg-indigo-50"
          >
            <Menu size={24} />
          </button>
          <motion.div
            initial={false}
            animate={{ 
              opacity: isExpanded ? 1 : 0,
              x: isExpanded ? 0 : -10,
              display: isExpanded ? 'block' : 'none'
            }}
            transition={{ duration: 0.2, delay: isExpanded ? 0.1 : 0 }}
            className="ml-3 whitespace-nowrap cursor-pointer"
            onClick={() => {
              setSelectedAgent(null);
              setChatMessages([]);
              setWorkspaceMessages([]);
              setHasContinuedWork(false);
              setChatTitle('새로운 대화');
            }}
          >
            <div className="text-lg font-bold leading-tight text-[#111827]">CENTAUS</div>
          </motion.div>
        </div>

        {/* Navigation Items */}
        <nav className="flex flex-1 flex-col gap-4 px-4 overflow-hidden">
          {MENU_ITEMS.map((item) => (
            <div key={item.id} className="flex flex-col gap-2">
              <button 
                onClick={() => {
                  if (item.id === 'datahub') setShowDataHubPopup(true);
                  if (item.id === 'history') setShowHistoryLayer(true);
                  if (item.subItems) setIsExpanded(!isExpanded);
                }}
                className={`flex h-10 w-full items-center rounded-xl transition-colors duration-200 ${
                  isExpanded ? 'px-3' : 'justify-center'
                } ${
                  !isExpanded ? 'hover:bg-[#F3F4F6] hover:text-[#7C3AED]' : ''
                } text-[#6366F1]`}
              >
                <item.icon size={22} className="shrink-0" />
                <motion.span
                  initial={false}
                  animate={{ 
                    opacity: isExpanded ? 1 : 0,
                    display: isExpanded ? 'block' : 'none'
                  }}
                  transition={{ duration: 0.2, delay: isExpanded ? 0.1 : 0 }}
                  className="ml-3 whitespace-nowrap text-sm font-semibold"
                >
                  {item.name}
                </motion.span>
              </button>

              {/* Sub-menus for AI Agent */}
              {item.subItems && (
                <motion.div 
                  initial={false}
                  animate={{ 
                    height: isExpanded ? 'auto' : 0,
                    opacity: isExpanded ? 1 : 0
                  }}
                  transition={{ duration: 0.3 }}
                  className={`ml-9 flex flex-col gap-3 overflow-hidden ${isExpanded ? 'py-1 pointer-events-auto' : 'py-0 pointer-events-none'}`}
                >
                  {item.subItems.map((sub) => (
                    <button
                      key={sub.id}
                      onClick={() => {
                        setActiveSubMenu(sub.id);
                        if (sub.id === 'history') {
                          setShowHistoryLayer(true);
                        } else if (sub.id === 'workspace') {
                          setSelectedAgent(null);
                          setWorkspaceMessages([]);
                          setChatMessages([]);
                          setHasContinuedWork(false);
                          setShowHistoryLayer(false);
                          setChatTitle('새로운 대화');
                        }
                      }}
                      className={`whitespace-nowrap text-left text-xs font-semibold transition-colors ${
                        activeSubMenu === sub.id ? 'text-[#6366F1]' : 'text-[#94A3B8] hover:text-[#6366F1]'
                      }`}
                    >
                      {sub.name}
                    </button>
                  ))}
                </motion.div>
              )}
            </div>
          ))}
        </nav>

        {/* User Profile & Logout */}
        <div className="mt-auto px-4 overflow-hidden flex flex-col gap-2">
          {/* User Profile */}
          <div className={`flex h-12 w-full items-center rounded-xl transition-colors duration-200 ${
            isExpanded ? 'px-3' : 'justify-center'
          } hover:bg-[#F3F4F6]`}>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 text-xs font-bold text-white shadow-sm">
              길동
            </div>
            <motion.div
              initial={false}
              animate={{ 
                opacity: isExpanded ? 1 : 0,
                display: isExpanded ? 'block' : 'none'
              }}
              transition={{ duration: 0.2, delay: isExpanded ? 0.1 : 0 }}
              className="ml-3 flex flex-col whitespace-nowrap"
            >
              <span className="text-sm font-bold text-[#111827]">홍길동</span>
              <span className="text-[10px] font-medium text-[#6366F1]">Pro Plan</span>
            </motion.div>
          </div>

          {/* Logout */}
          <button className={`flex h-10 w-full items-center rounded-xl text-[#6366F1] transition-colors duration-200 ${
            isExpanded ? 'px-3' : 'justify-center'
          } hover:bg-[#FEE2E2] hover:text-[#EF4444]`}>
            <LogOut size={22} className="shrink-0" />
            <motion.span
              initial={false}
              animate={{ 
                opacity: isExpanded ? 1 : 0,
                display: isExpanded ? 'block' : 'none'
              }}
              transition={{ duration: 0.2, delay: isExpanded ? 0.1 : 0 }}
              className="ml-3 whitespace-nowrap text-sm font-semibold"
            >
              로그아웃
            </motion.span>
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex flex-1 flex-col overflow-y-auto">
        {activeMode === '이미지 생성' ? (
          renderImageGenerationView()
        ) : selectedAgent ? (
          <div className="flex h-full flex-col bg-[#F9FAFB]">
            <div className={`flex flex-1 overflow-hidden ${['시트 전문가', '문서 전문가', '슬라이드 전문가'].includes(selectedAgent.name) ? 'flex-row' : 'flex-col'}`}>
              {/* Chat Area */}
              {(!isSheetFullScreen || !['시트 전문가', '문서 전문가', '슬라이드 전문가'].includes(selectedAgent.name)) && (
                <div className={`flex h-full flex-col ${['시트 전문가', '문서 전문가', '슬라이드 전문가'].includes(selectedAgent.name) ? 'w-1/2 border-r border-[#E5E7EB]' : 'w-full'}`}>
                  {/* Chat Messages Area */}
                  <div className="flex-1 overflow-y-auto bg-[#F9FAFB] p-8">
                    <div className={`mx-auto space-y-8 ${['시트 전문가', '문서 전문가', '슬라이드 전문가'].includes(selectedAgent.name) ? 'max-w-full' : 'max-w-3xl'}`}>
                      {/* Agent Welcome Message */}
                      <div className="flex gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-black/5">
                          {getAgentIcon(selectedAgent.type)}
                        </div>
                        <div className="max-w-[80%] rounded-2xl rounded-tl-none bg-white p-5 shadow-sm ring-1 ring-black/5">
                          <p 
                            className="text-sm leading-relaxed text-[#4B5563]"
                            onMouseUp={handleMouseUp}
                          >
                            {renderHighlightedText(`안녕하세요! **${selectedAgent.name}**입니다. ${selectedAgent.description} 무엇을 도와드릴까요?`)}
                          </p>
                          <div className="mt-4 flex flex-wrap gap-2">
                            {["오늘의 할 일 요약해줘", "새로운 아이디어 제안해봐", "관련 데이터 찾아줘"].map((suggestion, i) => (
                              <button key={i} className="rounded-full border border-indigo-100 bg-indigo-50/50 px-3 py-1.5 text-xs font-medium text-[#4F46E5] transition-colors hover:bg-indigo-100">
                                {suggestion}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* User Message Example */}
                      <div className="flex flex-row-reverse gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4F46E5] text-white shadow-lg shadow-indigo-200">
                          <FileText size={20} />
                        </div>
                        <div className="max-w-[80%] rounded-2xl rounded-tr-none bg-[#4F46E5] p-5 text-white shadow-lg shadow-indigo-200">
                          <p className="text-sm leading-relaxed">
                            최근 마케팅 트렌드에 대해서 분석해줄 수 있어?
                          </p>
                        </div>
                      </div>

                      {/* Artifact Generation Example with Save UI */}
                      <div className="flex gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-black/5">
                          {getAgentIcon(selectedAgent.type)}
                        </div>
                        <div className="flex flex-col gap-3 max-w-[80%]">
                          <div className="rounded-2xl rounded-tl-none bg-white p-5 shadow-sm ring-1 ring-black/5">
                            <p className="text-sm leading-relaxed text-[#4B5563]">
                              요청하신 마케팅 트렌드 분석 보고서를 생성했습니다. 아래 산출물을 확인해 보세요.
                            </p>
                            <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4">
                              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-[#4F46E5]">
                                <FileText size={20} />
                              </div>
                              <div className="flex-1">
                                <p className="text-sm font-bold text-[#111827]">2024_마케팅_트렌드_분석.pdf</p>
                                <p className="text-[10px] text-[#9CA3AF]">PDF 문서 • 1.2 MB</p>
                              </div>
                              <button className="rounded-lg p-2 text-[#9CA3AF] hover:bg-white hover:text-[#4F46E5]">
                                <Download size={18} />
                              </button>
                            </div>
                          </div>
                          
                          {/* Save Confirmation UI */}
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 shadow-sm"
                          >
                            <div className="flex items-center gap-2">
                              <Save size={16} className="text-[#4F46E5]" />
                              <span className="text-xs font-medium text-[#4F46E5]">이 산출물을 Data-Hub에 저장하시겠습니까?</span>
                            </div>
                            <div className="flex gap-2">
                              <button className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#4B5563] border border-[#E5E7EB] hover:bg-[#F9FAFB]">
                                취소
                              </button>
                              <button className="flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700">
                                <CheckCircle2 size={14} />
                                저장하기
                              </button>
                            </div>
                          </motion.div>

                          {/* Continue Work with Another Agent UI */}
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 shadow-sm"
                          >
                            <div className="flex items-center gap-2">
                              <Sparkles size={16} className="text-emerald-600" />
                              <span className="text-xs font-medium text-emerald-600">다른 에이전트로 이어서 작업하시겠어요?</span>
                            </div>
                            <button 
                              onClick={() => setShowContinueWorkPopup(true)}
                              className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
                            >
                              이어서 작업
                              <ArrowRight size={14} />
                            </button>
                          </motion.div>
                        </div>
                      </div>

                      {/* Render Dynamic Chat Messages */}
                      {chatMessages.map((msg, idx) => (
                        <div key={idx} className={`group flex ${msg.role === 'user' ? 'flex-row-reverse' : ''} gap-4`}>
                          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${msg.role === 'user' ? 'bg-[#4F46E5] text-white shadow-lg shadow-indigo-200' : 'bg-white shadow-sm ring-1 ring-black/5'}`}>
                            {msg.role === 'user' ? <User size={20} /> : getAgentIcon(msg.agentType || selectedAgent.type)}
                          </div>
                          <div className={`max-w-[80%] space-y-3 flex items-start gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                            <div className="flex-1 space-y-3">
                              <div className={`rounded-2xl p-5 ${msg.role === 'user' ? 'rounded-tr-none bg-[#4F46E5] text-white shadow-lg shadow-indigo-200' : 'rounded-tl-none bg-white text-[#4B5563] shadow-sm ring-1 ring-black/5'}`}>
                                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                                  {msg.role === 'ai' ? renderHighlightedText(msg.content) : msg.content}
                                </p>
                                {msg.imageUrl && (
                                  <div className="mt-3 overflow-hidden rounded-xl border border-[#E5E7EB]">
                                    <img 
                                      src={msg.imageUrl} 
                                      alt="Generated AI" 
                                      className="h-auto w-full object-cover"
                                      referrerPolicy="no-referrer"
                                    />
                                  </div>
                                )}
                              </div>
                              
                              {/* Attached Files in Message */}
                              {msg.files && msg.files.length > 0 && (
                                <div className={`flex flex-wrap gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                  {msg.files.map((file, fIdx) => (
                                    <div key={fIdx} className="flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white p-3 shadow-sm">
                                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-[#4F46E5]">
                                        <FileText size={16} />
                                      </div>
                                      <div className="overflow-hidden">
                                        <p className="truncate text-xs font-bold text-[#111827]">{file.name}</p>
                                        <p className="text-[10px] text-[#9CA3AF]">{file.type} • {file.size}</p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {/* Dynamic Artifact */}
                              {msg.hasArtifact && (
                                <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4">
                                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-[#4F46E5]">
                                    <FileText size={20} />
                                  </div>
                                  <div className="flex-1">
                                    <p className="text-sm font-bold text-[#111827]">2차_작업_결과물.pdf</p>
                                    <p className="text-[10px] text-[#9CA3AF]">PDF 문서 • 1.5 MB</p>
                                  </div>
                                  <button className="rounded-lg p-2 text-[#9CA3AF] hover:bg-white hover:text-[#4F46E5]">
                                    <Download size={18} />
                                  </button>
                                </div>
                              )}

                              {/* Dynamic Save Confirmation UI */}
                              {msg.showSave && (
                                <motion.div 
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  className="flex items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 shadow-sm"
                                >
                                  <div className="flex items-center gap-2">
                                    <Save size={16} className="text-[#4F46E5]" />
                                    <span className="text-xs font-medium text-[#4F46E5]">이 산출물을 Data-Hub에 저장하시겠습니까?</span>
                                  </div>
                                  <div className="flex gap-2">
                                    <button className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#4B5563] border border-[#E5E7EB] hover:bg-[#F9FAFB]">
                                      취소
                                    </button>
                                    <button className="flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700">
                                      <CheckCircle2 size={14} />
                                      저장하기
                                    </button>
                                  </div>
                                </motion.div>
                              )}

                              {/* Dynamic Continue Work with Another Agent UI */}
                              {msg.showContinueWork && (
                                <motion.div 
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: 0.1 }}
                                  className="flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 shadow-sm"
                                >
                                  <div className="flex items-center gap-2">
                                    <Sparkles size={16} className="text-emerald-600" />
                                    <span className="text-xs font-medium text-emerald-600">다른 에이전트로 이어서 작업하시겠어요?</span>
                                  </div>
                                  <button 
                                    onClick={() => setShowContinueWorkPopup(true)}
                                    className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
                                  >
                                    이어서 작업
                                    <ArrowRight size={14} />
                                  </button>
                                </motion.div>
                              )}

                              {/* Dynamic Automation Suggestion */}
                              {msg.showAutomation && (
                                <motion.div 
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: 0.2 }}
                                  className="flex items-center justify-between rounded-xl border border-amber-100 bg-amber-50/50 p-4 shadow-sm"
                                >
                                  <div className="flex items-center gap-2">
                                    <Zap size={16} className="text-amber-600" />
                                    <span className="text-xs font-medium text-amber-600">지금까지의 과정을 자동화 해볼까요?</span>
                                  </div>
                                  <button 
                                    onClick={() => setShowAutomationPopup(true)}
                                    className="flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-amber-700"
                                  >
                                    자동화 시작
                                    <Sparkles size={14} />
                                  </button>
                                </motion.div>
                              )}
                            </div>
                            
                            {/* Copy Button */}
                            <button
                              onClick={() => navigator.clipboard.writeText(msg.content)}
                              className="opacity-0 group-hover:opacity-100 transition-opacity p-2 text-[#9CA3AF] hover:text-[#4F46E5] hover:bg-[#F3F4F6] rounded-lg shrink-0"
                              title="복사하기"
                            >
                              <Copy size={16} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Chat Input Area */}
                  <div className="bg-[#F9FAFB] p-6">
                    <div className={`mx-auto ${['시트 전문가', '문서 전문가', '슬라이드 전문가'].includes(selectedAgent.name) ? 'max-w-full' : 'max-w-3xl'}`}>
                      {/* Pending Files Preview */}
                      {pendingFiles.length > 0 && (
                        <div className="mb-3 flex flex-wrap gap-2">
                          {pendingFiles.map((file, idx) => (
                            <div key={idx} className="group relative flex items-center gap-2 rounded-xl border border-indigo-100 bg-white p-2 pr-8 shadow-sm">
                              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-[#4F46E5]">
                                <FileText size={16} />
                              </div>
                              <div className="overflow-hidden">
                                <p className="truncate text-[10px] font-bold text-[#111827]">{file.name}</p>
                                <p className="text-[8px] text-[#9CA3AF]">{file.size}</p>
                              </div>
                              <button 
                                onClick={() => setPendingFiles(prev => prev.filter((_, i) => i !== idx))}
                                className="absolute right-1 top-1 rounded-full p-1 text-[#9CA3AF] opacity-0 transition-opacity hover:bg-[#F3F4F6] hover:text-[#EF4444] group-hover:opacity-100"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="relative flex items-end gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-3 shadow-lg focus-within:border-[#4F46E5] focus-within:ring-1 focus-within:ring-[#4F46E5]">
                        <div className="relative" ref={chatPlusMenuRef}>
                          <button 
                            onClick={() => setIsChatPlusMenuOpen(!isChatPlusMenuOpen)}
                            className={`mb-1 rounded-lg p-2 transition-colors ${
                              isChatPlusMenuOpen ? 'bg-indigo-50 text-[#4F46E5]' : 'text-[#9CA3AF] hover:bg-[#F3F4F6] hover:text-[#4F46E5]'
                            }`}
                          >
                            <Plus size={20} className={`transition-transform duration-200 ${isChatPlusMenuOpen ? 'rotate-45' : ''}`} />
                          </button>

                          {/* Chat Plus Dropdown Menu */}
                          <AnimatePresence>
                            {isChatPlusMenuOpen && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                className="absolute bottom-full left-0 z-[60] mb-2 w-64 rounded-xl border border-[#E5E7EB] bg-white p-2 shadow-2xl"
                              >
                                <div className="flex flex-col gap-1 max-h-[184px] overflow-y-auto custom-scrollbar">
                                  <button onClick={() => { setIsChatPlusMenuOpen(false); setShowUploadPopup(true); }} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#4B5563] transition-colors hover:bg-[#F9FAFB] hover:text-[#4F46E5] shrink-0">
                                    <Upload size={18} className="text-[#9CA3AF]" />
                                    <span>파일 업로드</span>
                                  </button>
                                  <button onClick={() => { setIsChatPlusMenuOpen(false); setShowDataHubPopup(true); }} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#4B5563] transition-colors hover:bg-[#F9FAFB] hover:text-[#4F46E5] shrink-0">
                                    <Database size={18} className="text-[#9CA3AF]" />
                                    <span>Data-Hub에서 파일 선택</span>
                                  </button>
                                  <button onClick={() => { setIsChatPlusMenuOpen(false); setShowHistoryLayer(true); }} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#4B5563] transition-colors hover:bg-[#F9FAFB] hover:text-[#4F46E5] shrink-0">
                                    <MessageSquare size={18} className="text-[#9CA3AF]" />
                                    <span>다른 대화 가져오기</span>
                                  </button>
                                  <div className="my-1 border-t border-[#F3F4F6] shrink-0" />
                                  <button onClick={() => { setIsChatPlusMenuOpen(false); setActiveMode('이미지 생성'); }} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#4B5563] transition-colors hover:bg-[#F9FAFB] hover:text-[#4F46E5] shrink-0">
                                    <ImageIcon size={18} className="text-[#9CA3AF]" />
                                    <span>이미지 생성</span>
                                  </button>
                                  <button onClick={() => { setIsChatPlusMenuOpen(false); setActiveMode('영상 생성'); }} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#4B5563] transition-colors hover:bg-[#F9FAFB] hover:text-[#4F46E5] shrink-0">
                                    <Video size={18} className="text-[#9CA3AF]" />
                                    <span>영상 생성</span>
                                  </button>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        <textarea 
                          ref={chatTextareaRef}
                          placeholder={`${selectedAgent.name}에게 메시지 보내기...`}
                          value={chatMessage}
                          onChange={(e) => setChatMessage(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              handleChatSubmit();
                            }
                          }}
                          className="flex-1 resize-none bg-transparent py-2 text-sm focus:outline-none"
                          rows={1}
                          style={{ minHeight: '20px', maxHeight: '120px' }} // 6 lines * 20px
                        />
                        
                        <div className="mb-1 flex items-center gap-1">
                          {/* MCP Toggle Button */}
                          <div className="relative" ref={mcpMenuRef}>
                            <button 
                              onClick={() => setIsMcpMenuOpen(!isMcpMenuOpen)}
                              className={`rounded-lg p-2 transition-colors ${
                                isMcpMenuOpen || selectedMcpServices.length > 0 
                                  ? 'bg-indigo-50 text-[#4F46E5]' 
                                  : 'text-[#9CA3AF] hover:bg-[#F3F4F6] hover:text-[#4F46E5]'
                              }`}
                              title="연동 데이터 사용"
                            >
                              <Database size={18} />
                              {selectedMcpServices.length > 0 && (
                                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#4F46E5] text-[8px] font-bold text-white">
                                  {selectedMcpServices.length}
                                </span>
                              )}
                            </button>

                            {/* MCP Dropdown Menu */}
                            <AnimatePresence>
                              {isMcpMenuOpen && (
                                <motion.div
                                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                  animate={{ opacity: 1, scale: 1, y: 0 }}
                                  exit={{ opacity: 0, scale: 0.95, y: -10 }}
                                  className="absolute bottom-full right-0 z-[60] mb-2 w-64 rounded-xl border border-[#E5E7EB] bg-white p-3 shadow-2xl"
                                >
                                  <h4 className="mb-3 text-xs font-bold text-[#111827]">MCP 연동 서비스 선택</h4>
                                  <div className="flex flex-col gap-2">
                                    {MCP_SERVICES.map(service => {
                                      const isSelected = selectedMcpServices.includes(service.id);
                                      return (
                                        <button 
                                          key={service.id}
                                          onClick={() => {
                                            setSelectedMcpServices(prev => 
                                              isSelected ? prev.filter(id => id !== service.id) : [...prev, service.id]
                                            );
                                          }}
                                          className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                                            isSelected ? 'bg-indigo-50 text-[#4F46E5]' : 'text-[#4B5563] hover:bg-[#F9FAFB]'
                                          }`}
                                        >
                                          <div className="flex items-center gap-3">
                                            <service.icon size={16} className={isSelected ? 'text-[#4F46E5]' : 'text-[#9CA3AF]'} />
                                            <span>{service.name}</span>
                                          </div>
                                          <div className={`h-4 w-4 rounded border transition-colors ${
                                            isSelected ? 'border-[#4F46E5] bg-[#4F46E5]' : 'border-[#E5E7EB]'
                                          }`}>
                                            {isSelected && <X size={12} className="text-white" />}
                                          </div>
                                        </button>
                                      );
                                    })}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>

                          <button 
                            onClick={() => setIsExpandedInput(true)}
                            className="rounded-lg p-2 text-[#9CA3AF] hover:bg-[#F3F4F6] hover:text-[#4F46E5]"
                            title="확대해서 입력"
                          >
                            <Maximize2 size={18} />
                          </button>
                          <button 
                            onClick={() => handleChatSubmit()}
                            disabled={isGeneratingImage}
                            className={`rounded-xl bg-[#4F46E5] p-2 text-white shadow-lg shadow-indigo-200 transition-transform hover:scale-105 active:scale-95 ${isGeneratingImage ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                            <CornerDownLeft size={20} />
                          </button>
                        </div>
                      </div>
                      <p className="mt-3 text-center text-[10px] text-[#9CA3AF]">
                        AI는 실수를 할 수 있습니다. 중요한 정보는 항상 확인하세요.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Editor Area (For Sheet, Word, Slide Experts) */}
              {['시트 전문가', '문서 전문가', '슬라이드 전문가'].includes(selectedAgent.name) && (
                <div className={`h-full overflow-hidden bg-white transition-all duration-300 ${isSheetFullScreen ? 'w-full' : 'w-1/2'}`}>
                  {selectedAgent.name === '시트 전문가' && (
                    <Spreadsheet 
                      isFullScreen={isSheetFullScreen} 
                      onToggleFullScreen={() => setIsSheetFullScreen(!isSheetFullScreen)} 
                    />
                  )}
                  {selectedAgent.name === '문서 전문가' && (
                    <WordEditor 
                      isFullScreen={isSheetFullScreen} 
                      onToggleFullScreen={() => setIsSheetFullScreen(!isSheetFullScreen)} 
                    />
                  )}
                  {selectedAgent.name === '슬라이드 전문가' && (
                    <SlideEditor 
                      isFullScreen={isSheetFullScreen} 
                      onToggleFullScreen={() => setIsSheetFullScreen(!isSheetFullScreen)} 
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <React.Fragment>
            {/* Workspace Area */}
            {workspaceMessages.length === 0 ? (
              <div className="flex flex-1 flex-col items-center p-8 pb-20">
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-12 mt-10 text-center"
                >
                  <h2 className="text-3xl font-bold tracking-tight text-[#111827]">Agent Workspace</h2>
                </motion.div>

                {/* Central Input Box */}
                <div className="mb-16 w-full">
                  {renderWorkspaceInput()}
                </div>

                {/* Favorite Agents Section */}
              <div className="w-full max-w-5xl px-4">
                <div className="mb-8">
                  <div className="mb-4 flex items-center gap-2">
                    <Star className="fill-amber-400 text-amber-400" size={20} />
                    <h3 className="text-xl font-bold text-[#111827]">즐겨찾는 에이전트</h3>
                  </div>
                  
                  {favoriteAgents.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      {favoriteAgents.map(agent => (
                        <motion.div
                          layout
                          key={agent.id}
                          onClick={() => {
                            setSelectedAgent(agent);
                            setChatMessages([]);
                            setHasContinuedWork(false);
                            setChatTitle('새로운 대화');
                          }}
                          className="group relative cursor-pointer rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400 hover:bg-indigo-50/30 hover:shadow-xl"
                        >
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavorite(agent.id);
                            }}
                            className="absolute right-4 top-4 text-amber-400 transition-transform hover:scale-110"
                          >
                            <Star className="fill-current" size={18} />
                          </button>
                          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#F9FAFB]">
                            {getAgentIcon(agent.type)}
                          </div>
                          <h4 className="mb-1 font-bold text-[#111827]">{agent.name}</h4>
                          <p className="text-xs leading-relaxed text-[#6B7280]">{agent.description}</p>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex h-32 items-center justify-center rounded-2xl border-2 border-dashed border-[#E5E7EB] bg-[#F9FAFB] text-sm text-[#9CA3AF]">
                      즐겨찾는 에이전트가 없습니다.
                    </div>
                  )}
                </div>

                {/* Agent Library Section */}
                <div className="mt-12">
                  {/* Row 1: Title and Search Bar */}
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-xl font-bold text-[#111827]">에이전트 라이브러리</h3>
                    
                    {/* Search Bar */}
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" size={16} />
                      <input 
                        type="text"
                        placeholder="에이전트 검색..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#E5E7EB] bg-white pl-10 pr-4 text-sm focus:border-[#4F46E5] focus:outline-none focus:ring-1 focus:ring-[#4F46E5] sm:w-64"
                      />
                    </div>
                  </div>

                  {/* Row 2: Filter Tabs */}
                  <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-2">
                    {['전체', '생산성', '문서', '데이터', '미디어', '개발', '마케팅'].map(type => (
                      <button
                        key={type}
                        onClick={() => setFilterType(type)}
                        className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                          filterType === type 
                            ? 'bg-[#4F46E5] text-white' 
                            : 'bg-white text-[#6B7280] border border-[#E5E7EB] hover:bg-[#F9FAFB]'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>

                  {filteredAgents.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      {filteredAgents.map(agent => (
                        <motion.div
                          layout
                          key={agent.id}
                          onClick={() => {
                            setSelectedAgent(agent);
                            setChatMessages([]);
                            setHasContinuedWork(false);
                            setChatTitle('새로운 대화');
                          }}
                          className="group relative cursor-pointer rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400 hover:bg-indigo-50/30 hover:shadow-xl"
                        >
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavorite(agent.id);
                            }}
                            className={`absolute right-4 top-4 transition-all hover:scale-110 ${
                              agent.isFavorite ? 'text-amber-400' : 'text-[#E5E7EB] hover:text-amber-200'
                            }`}
                          >
                            <Star className={agent.isFavorite ? 'fill-current' : ''} size={18} />
                          </button>
                          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#F9FAFB]">
                            {getAgentIcon(agent.type)}
                          </div>
                          <h4 className="mb-1 font-bold text-[#111827]">{agent.name}</h4>
                          <p className="text-xs leading-relaxed text-[#6B7280]">{agent.description}</p>
                          <div className="mt-4 flex items-center justify-between">
                            <span className="rounded-md bg-[#F3F4F6] px-2 py-0.5 text-[10px] font-bold text-[#4B5563]">{agent.type}</span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex h-48 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#E5E7EB] bg-[#F9FAFB] text-[#9CA3AF]">
                      <Search size={32} className="mb-2 opacity-20" />
                      <p className="text-sm">검색 결과가 없습니다.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            ) : (
              <div className="flex h-full flex-col w-full bg-[#F9FAFB]">
                <div className="flex-1 overflow-y-auto p-8">
                  <div className="mx-auto max-w-3xl space-y-8">
                    {workspaceMessages.map((msg, idx) => (
                      <div key={idx} className={`flex ${msg.role === 'user' ? 'flex-row-reverse' : ''} gap-4`}>
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${msg.role === 'user' ? 'bg-[#4F46E5] text-white shadow-lg shadow-indigo-200' : 'bg-white shadow-sm ring-1 ring-black/5'}`}>
                          {msg.role === 'user' ? <User size={20} /> : (msg.agentType === 'bot' ? <Bot size={20} /> : getAgentIcon(msg.agentType || 'bot'))}
                        </div>
                        <div className={`max-w-[80%] space-y-3`}>
                          <div className={`rounded-2xl p-5 ${msg.role === 'user' ? 'rounded-tr-none bg-[#4F46E5] text-white shadow-lg shadow-indigo-200' : 'rounded-tl-none bg-white text-[#4B5563] shadow-sm ring-1 ring-black/5'}`}>
                            <p 
                              className="text-sm leading-relaxed whitespace-pre-wrap"
                              onMouseUp={msg.role === 'ai' ? handleMouseUp : undefined}
                            >
                              {msg.role === 'ai' ? renderHighlightedText(msg.content) : msg.content}
                            </p>
                            {msg.imageUrl && (
                              <div className="mt-3 overflow-hidden rounded-xl border border-[#E5E7EB]">
                                <img 
                                  src={msg.imageUrl} 
                                  alt="Generated AI" 
                                  className="h-auto w-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              </div>
                            )}
                          </div>

                          {/* Attached Files in Message */}
                          {msg.files && msg.files.length > 0 && (
                            <div className={`flex flex-wrap gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                              {msg.files.map((file, fIdx) => (
                                <div key={fIdx} className="flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white p-3 shadow-sm">
                                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-[#4F46E5]">
                                    <FileText size={16} />
                                  </div>
                                  <div className="overflow-hidden">
                                    <p className="truncate text-xs font-bold text-[#111827]">{file.name}</p>
                                    <p className="text-[10px] text-[#9CA3AF]">{file.type} • {file.size}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Dynamic Artifact */}
                          {msg.hasArtifact && (
                            <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4">
                              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-[#4F46E5]">
                                <FileText size={20} />
                              </div>
                              <div className="flex-1">
                                <p className="text-sm font-bold text-[#111827]">2차_작업_결과물.pdf</p>
                                <p className="text-[10px] text-[#9CA3AF]">PDF 문서 • 1.5 MB</p>
                              </div>
                              <button className="rounded-lg p-2 text-[#9CA3AF] hover:bg-white hover:text-[#4F46E5]">
                                <Download size={18} />
                              </button>
                            </div>
                          )}

                          {/* Dynamic Automation Suggestion */}
                          {msg.showAutomation && (
                            <motion.div 
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.2 }}
                              className="flex items-center justify-between rounded-xl border border-amber-100 bg-amber-50/50 p-4 shadow-sm"
                            >
                              <div className="flex items-center gap-2">
                                <Zap size={16} className="text-amber-600" />
                                <span className="text-xs font-medium text-amber-600">지금까지의 과정을 자동화 해볼까요?</span>
                              </div>
                              <button 
                                className="flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-amber-700"
                              >
                                자동화 시작
                                <Sparkles size={14} />
                              </button>
                            </motion.div>
                          )}
                        </div>
                      </div>
                    ))}

                    {/* Artifact Generation Example for Workspace Chat */}
                    {workspaceMessages.length > 0 && (
                      <div className="flex gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-black/5">
                          <Bot size={20} />
                        </div>
                        <div className="flex flex-col gap-3 max-w-[80%]">
                          <div className="rounded-2xl rounded-tl-none bg-white p-5 shadow-sm ring-1 ring-black/5">
                            <p className="text-sm leading-relaxed text-[#4B5563]">
                              요청하신 분석 결과 산출물을 생성했습니다.
                            </p>
                            <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4">
                              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-[#4F46E5]">
                                <FileText size={20} />
                              </div>
                              <div className="flex-1">
                                <p className="text-sm font-bold text-[#111827]">분석_보고서_최종.pdf</p>
                                <p className="text-[10px] text-[#9CA3AF]">PDF 문서 • 850 KB</p>
                              </div>
                              <button className="rounded-lg p-2 text-[#9CA3AF] hover:bg-white hover:text-[#4F46E5]">
                                <Download size={18} />
                              </button>
                            </div>
                          </div>
                          
                          {/* Save Confirmation UI */}
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 shadow-sm"
                          >
                            <div className="flex items-center gap-2">
                              <Save size={16} className="text-[#4F46E5]" />
                              <span className="text-xs font-medium text-[#4F46E5]">이 산출물을 Data-Hub에 저장하시겠습니까?</span>
                            </div>
                            <div className="flex gap-2">
                              <button className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#4B5563] border border-[#E5E7EB] hover:bg-[#F9FAFB]">
                                취소
                              </button>
                              <button className="flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700">
                                <CheckCircle2 size={14} />
                                저장하기
                              </button>
                            </div>
                          </motion.div>

                          {/* Continue Work with Another Agent UI */}
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 shadow-sm"
                          >
                            <div className="flex items-center gap-2">
                              <Sparkles size={16} className="text-emerald-600" />
                              <span className="text-xs font-medium text-emerald-600">다른 에이전트로 이어서 작업하시겠어요?</span>
                            </div>
                            <button 
                              onClick={() => setShowContinueWorkPopup(true)}
                              className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
                            >
                              이어서 작업
                              <ArrowRight size={14} />
                            </button>
                          </motion.div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="p-6 bg-transparent">
                  {/* Pending Files Preview for Workspace */}
                  {pendingFiles.length > 0 && (
                    <div className="mx-auto mb-3 flex max-w-3xl flex-wrap gap-2">
                      {pendingFiles.map((file, idx) => (
                        <div key={idx} className="group relative flex items-center gap-2 rounded-xl border border-indigo-100 bg-white p-2 pr-8 shadow-sm">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-[#4F46E5]">
                            <FileText size={16} />
                          </div>
                          <div className="overflow-hidden">
                            <p className="truncate text-[10px] font-bold text-[#111827]">{file.name}</p>
                            <p className="text-[8px] text-[#9CA3AF]">{file.size}</p>
                          </div>
                          <button 
                            onClick={() => setPendingFiles(prev => prev.filter((_, i) => i !== idx))}
                            className="absolute right-1 top-1 rounded-full p-1 text-[#9CA3AF] opacity-0 transition-opacity hover:bg-[#F3F4F6] hover:text-[#EF4444] group-hover:opacity-100"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  {renderWorkspaceInput()}
                </div>
              </div>
            )}
          </React.Fragment>
        )}
      </main>

      {/* Popups */}
      <AnimatePresence>
        {/* Selection Popup */}
        {selectionPopup && selectionPopup.visible && (
          <div 
            className="selection-popup fixed z-[70] flex -translate-x-1/2 -translate-y-full items-center gap-1 rounded-lg bg-gray-900 p-1 shadow-xl"
            style={{ left: selectionPopup.x, top: selectionPopup.y }}
          >
            <button 
              onClick={() => {
                navigator.clipboard.writeText(selectionPopup.text);
                setSelectionPopup(null);
                window.getSelection()?.removeAllRanges();
              }}
              className="flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium text-white hover:bg-gray-800 transition-colors"
            >
              <Copy size={14} />
              복사
            </button>
            <div className="h-4 w-[1px] bg-gray-700" />
            <button 
              onClick={() => {
                setForkedTexts(prev => [...prev, selectionPopup.text]);
                setForkChat({
                  visible: true,
                  text: selectionPopup.text,
                  messages: [{
                    role: 'ai',
                    content: `"${selectionPopup.text}"에 대해 더 자세히 설명해 드릴게요. 이 부분은 사용자의 의도를 파악하여 최적의 결과를 도출하기 위한 핵심 과정입니다.`
                  }]
                });
                setSelectionPopup(null);
                window.getSelection()?.removeAllRanges();
              }}
              className="flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium text-white hover:bg-gray-800 transition-colors"
            >
              <GitFork size={14} />
              포크질문
            </button>
          </div>
        )}

        {/* Fork Chat Window */}
        {forkChat && forkChat.visible && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-8 z-[80] w-80 rounded-2xl border border-[#E5E7EB] bg-white shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3">
              <div className="flex items-center gap-2">
                <GitFork size={16} className="text-[#4F46E5]" />
                <h4 className="text-sm font-bold text-[#111827]">포크 질문</h4>
              </div>
              <button onClick={() => setForkChat(null)} className="text-[#9CA3AF] hover:text-[#111827] transition-colors">
                <X size={16} />
              </button>
            </div>
            <div ref={forkChatScrollRef} className="flex-1 p-4 overflow-y-auto max-h-80 bg-white space-y-4">
              <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900 border border-amber-100 shadow-sm">
                <span className="font-bold mr-1">Q.</span> "{forkChat.text}"
              </div>
              {forkChat.messages.map((msg, idx) => (
                <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                    msg.role === 'user' ? 'bg-[#4F46E5] text-white' : 'bg-indigo-50 text-[#4F46E5]'
                  }`}>
                    {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                  </div>
                  <div className={`text-sm leading-relaxed max-w-[80%] rounded-2xl p-3 ${
                    msg.role === 'user' 
                      ? 'rounded-tr-none bg-[#4F46E5] text-white' 
                      : 'rounded-tl-none bg-[#F9FAFB] text-[#4B5563] border border-[#E5E7EB]'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-[#E5E7EB] p-3 bg-[#F9FAFB]">
              <div className="relative">
                <input 
                  type="text" 
                  value={forkChatInput}
                  onChange={(e) => setForkChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      handleForkChatSubmit();
                    }
                  }}
                  placeholder="추가 질문하기..." 
                  className="w-full rounded-xl border border-[#E5E7EB] bg-white px-4 py-2.5 pr-10 text-xs focus:border-[#4F46E5] focus:outline-none focus:ring-1 focus:ring-[#4F46E5]"
                />
                <button 
                  onClick={handleForkChatSubmit}
                  className="absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-lg bg-[#4F46E5] text-white hover:bg-indigo-700 transition-colors"
                >
                  <CornerDownLeft size={14} />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {showUploadPopup && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#111827]">파일 업로드</h3>
                <button onClick={() => setShowUploadPopup(false)} className="text-[#9CA3AF] hover:text-[#111827]">
                  <X size={20} />
                </button>
              </div>
              <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#E5E7EB] bg-[#F9FAFB] py-12">
                <Upload size={40} className="mb-4 text-[#9CA3AF]" />
                <p className="mb-2 text-sm font-medium text-[#4B5563]">파일을 드래그하거나 클릭하여 업로드하세요</p>
                <p className="text-xs text-[#9CA3AF]">최대 50MB까지 지원</p>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button onClick={() => setShowUploadPopup(false)} className="rounded-lg px-4 py-2 text-sm font-medium text-[#4B5563] hover:bg-[#F3F4F6]">취소</button>
                <button 
                  onClick={() => {
                    setPendingFiles(prev => [...prev, { name: '새_업로드_파일.pdf', size: '2.4 MB', type: 'PDF' }]);
                    setShowUploadPopup(false);
                  }}
                  className="rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white shadow-lg shadow-indigo-200"
                >
                  업로드
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {showDataHubPopup && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#111827]">Data-Hub 데이터 탐색</h3>
                <button onClick={() => setShowDataHubPopup(false)} className="text-[#9CA3AF] hover:text-[#111827]">
                  <X size={20} />
                </button>
              </div>
              
              <div className="mb-4 flex items-center gap-2 rounded-lg bg-[#F3F4F6] px-3 py-2">
                <FolderOpen size={16} className="text-[#4B5563]" />
                <span className="text-xs font-medium text-[#4B5563]">Root / MyData / Projects</span>
              </div>

              <div className="max-h-80 overflow-y-auto rounded-xl border border-[#E5E7EB]">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex items-center justify-between border-b border-[#E5E7EB] p-4 last:border-0 hover:bg-[#F9FAFB]">
                    <div className="flex items-center gap-3">
                      <FileText size={20} className="text-indigo-400" />
                      <div>
                        <p className="text-sm font-medium text-[#111827]">분석_데이터_v{i}.csv</p>
                        <p className="text-[10px] text-[#9CA3AF]">2024.02.25 • 2.4 MB</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        setPendingFiles(prev => [...prev, { name: `분석_데이터_v${i}.csv`, size: '2.4 MB', type: 'CSV' }]);
                        setShowDataHubPopup(false);
                      }}
                      className="rounded-lg border border-[#E5E7EB] px-3 py-1 text-xs font-medium text-[#4B5563] hover:bg-white"
                    >
                      선택
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button onClick={() => setShowDataHubPopup(false)} className="rounded-lg px-4 py-2 text-sm font-medium text-[#4B5563] hover:bg-[#F3F4F6]">취소</button>
                <button className="rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white shadow-lg shadow-indigo-200">확인</button>
              </div>
            </motion.div>
          </div>
        )}

        {showHistoryLayer && (
          <div 
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm"
            onClick={() => setShowHistoryLayer(false)}
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="h-[800px] w-full max-w-2xl rounded-3xl bg-white shadow-2xl ring-1 ring-black/5"
            >
              <div className="flex h-full flex-col">
                <div className="flex items-center justify-between border-b border-[#F3F4F6] p-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
                      <History size={22} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#111827]">대화 이력</h3>
                      <p className="text-xs text-[#9CA3AF]">과거 AI 에이전트와의 대화 기록을 확인하세요.</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowHistoryLayer(false)}
                    className="rounded-xl p-2 text-[#9CA3AF] transition-colors hover:bg-[#F3F4F6] hover:text-[#111827]"
                  >
                    <X size={24} />
                  </button>
                </div>

                {/* Search and Filters in History */}
                <div className="border-b border-[#F3F4F6] bg-[#F9FAFB]/50 p-6">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" size={14} />
                      <input 
                        type="text"
                        placeholder="제목 검색..."
                        value={historySearchTerm}
                        onChange={(e) => setHistorySearchTerm(e.target.value)}
                        className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white pl-9 pr-3 text-xs focus:border-[#4F46E5] focus:outline-none focus:ring-1 focus:ring-[#4F46E5]"
                      />
                    </div>
                    <div className="relative">
                      <select 
                        value={historyDateFilter}
                        onChange={(e) => setHistoryDateFilter(e.target.value)}
                        className="h-10 w-full appearance-none rounded-xl border border-[#E5E7EB] bg-white px-3 text-xs text-[#4B5563] focus:border-[#4F46E5] focus:outline-none focus:ring-1 focus:ring-[#4F46E5]"
                      >
                        <option>오늘</option>
                        <option>일주일</option>
                        <option>한달</option>
                        <option>6개월</option>
                        <option>1년</option>
                        <option>전체 기간</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" size={14} />
                    </div>
                  </div>

                  {/* Agent Filter Buttons (Wrapped for Multi-select) */}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setSelectedAgents([])}
                      className={`rounded-lg px-3 py-1.5 text-[11px] font-bold transition-all ${
                        selectedAgents.length === 0 
                          ? 'bg-[#4F46E5] text-white shadow-md shadow-indigo-100' 
                          : 'bg-white text-[#6B7280] border border-[#E5E7EB] hover:bg-[#F3F4F6]'
                      }`}
                    >
                      전체 에이전트
                    </button>
                    {INITIAL_AGENTS.map(agent => (
                      <button
                        key={agent.id}
                        onClick={() => {
                          setSelectedAgents(prev => 
                            prev.includes(agent.name) 
                              ? prev.filter(name => name !== agent.name)
                              : [...prev, agent.name]
                          );
                        }}
                        className={`rounded-lg px-3 py-1.5 text-[11px] font-bold transition-all ${
                          selectedAgents.includes(agent.name) 
                            ? 'bg-[#4F46E5] text-white shadow-md shadow-indigo-100' 
                            : 'bg-white text-[#6B7280] border border-[#E5E7EB] hover:bg-[#F3F4F6]'
                        }`}
                      >
                        {agent.name}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4">
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { date: '오늘', items: [
                        { title: "마케팅 캠페인 기획안 작성", agent: "마케팅 카피라이터", time: "14:20", fullDate: "2024.02.26" },
                        { title: "데이터 분석 결과 보고서 요약", agent: "문서 전문가", time: "11:05", fullDate: "2024.02.26" },
                        { title: "신규 프로젝트 일정 관리", agent: "시트 전문가", time: "09:45", fullDate: "2024.02.26" }
                      ]},
                      { date: '어제', items: [
                        { title: "이미지 생성 가이드라인 확인", agent: "이미지 전문가", time: "17:30", fullDate: "2024.02.25" },
                        { title: "코드 리뷰 및 리팩토링 제안", agent: "코드 리뷰어", time: "15:15", fullDate: "2024.02.25" },
                        { title: "제품 소개 영상 스크립트", agent: "영상 전문가", time: "10:00", fullDate: "2024.02.25" }
                      ]}
                    ].map((group) => {
                      const filteredItems = group.items.filter(item => {
                        const matchesSearch = item.title.toLowerCase().includes(historySearchTerm.toLowerCase());
                        const matchesAgent = selectedAgents.length === 0 || selectedAgents.includes(item.agent);
                        const matchesDate = historyDateFilter === '전체 기간' || group.date === historyDateFilter;
                        return matchesSearch && matchesAgent && matchesDate;
                      });

                      return filteredItems.map((item, i) => {
                        const agentObj = INITIAL_AGENTS.find(a => a.name === item.agent);
                        const historyId = `${group.date}-${i}`;
                        const isExpanded = expandedHistoryId === historyId;

                        return (
                          <div key={historyId} className="group flex flex-col rounded-2xl border border-[#E5E7EB] bg-white transition-all hover:border-indigo-200 hover:shadow-sm">
                            <div className="flex items-center gap-4 p-4">
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F9FAFB] group-hover:bg-white">
                                {agentObj ? getAgentIcon(agentObj.type) : <FileText size={20} className="text-[#4F46E5]" />}
                              </div>
                              <div className="flex-1 overflow-hidden">
                                <div className="flex items-center justify-between gap-2">
                                  <h4 className="truncate text-sm font-bold text-[#111827] group-hover:text-[#4F46E5]">{item.title}</h4>
                                  <span className="shrink-0 text-[10px] font-medium text-[#9CA3AF]">{item.fullDate} / {item.time}</span>
                                </div>
                                <div className="mt-1 flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <span className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-bold text-[#4F46E5] ring-1 ring-indigo-100">{item.agent}</span>
                                  </div>
                                  <div className="flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                                    <button 
                                      onClick={() => setExpandedHistoryId(isExpanded ? null : historyId)}
                                      className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-[#4F46E5] hover:bg-indigo-100"
                                    >
                                      산출물 가져오기
                                    </button>
                                    <button className="rounded-lg bg-[#4F46E5] px-3 py-1.5 text-xs font-bold text-white shadow-sm shadow-indigo-200 hover:bg-indigo-700">
                                      대화 가져오기
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                            
                            {/* Artifacts List */}
                            <AnimatePresence>
                              {isExpanded && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  className="overflow-hidden border-t border-[#F3F4F6] bg-[#F9FAFB] rounded-b-2xl"
                                >
                                  <div className="p-4">
                                    <h5 className="mb-3 text-xs font-bold text-[#6B7280]">이 대화의 산출물</h5>
                                    <div className="grid grid-cols-2 gap-3">
                                      <div className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-white p-3 shadow-sm">
                                        <div className="flex items-center gap-3">
                                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-500">
                                            <FileText size={16} />
                                          </div>
                                          <div>
                                            <p className="text-xs font-bold text-[#111827]">기획안_초안.docx</p>
                                            <p className="text-[10px] text-[#9CA3AF]">Word 문서</p>
                                          </div>
                                        </div>
                                        <button className="text-[#4F46E5] hover:text-indigo-700">
                                          <Plus size={16} />
                                        </button>
                                      </div>
                                      <div className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-white p-3 shadow-sm">
                                        <div className="flex items-center gap-3">
                                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-500">
                                            <Table size={16} />
                                          </div>
                                          <div>
                                            <p className="text-xs font-bold text-[#111827]">예상_비용_분석.xlsx</p>
                                            <p className="text-[10px] text-[#9CA3AF]">Spreadsheet</p>
                                          </div>
                                        </div>
                                        <button className="text-[#4F46E5] hover:text-indigo-700">
                                          <Plus size={16} />
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      });
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
        {isExpandedInput && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex h-[80vh] w-full max-w-4xl flex-col rounded-3xl border border-[#E5E7EB] bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#E5E7EB] px-8 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
                    <Maximize2 size={20} />
                  </div>
                  <h3 className="text-lg font-bold text-[#111827]">메시지 크게 보기</h3>
                </div>
                <button 
                  onClick={() => setIsExpandedInput(false)}
                  className="rounded-lg p-2 text-[#9CA3AF] hover:bg-[#F3F4F6] hover:text-[#111827]"
                >
                  <X size={24} />
                </button>
              </div>
              <div className="flex-1 p-8 overflow-hidden">
                <textarea
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  placeholder="여기에 긴 메시지를 입력하세요..."
                  className="h-full w-full resize-none bg-transparent text-base leading-relaxed text-[#111827] focus:outline-none overflow-y-auto"
                  autoFocus
                />
              </div>
              <div className="flex items-center justify-end gap-3 border-t border-[#E5E7EB] bg-[#F9FAFB] px-8 py-4 rounded-b-3xl">
                <button 
                  onClick={() => setIsExpandedInput(false)}
                  className="rounded-xl border border-[#E5E7EB] bg-white px-6 py-2.5 text-sm font-bold text-[#4B5563] hover:bg-[#F9FAFB]"
                >
                  취소
                </button>
                <button 
                  onClick={() => setIsExpandedInput(false)}
                  className="rounded-xl bg-[#4F46E5] px-8 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition-transform hover:scale-105 active:scale-95"
                >
                  완료
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {showContinueWorkPopup && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="flex w-full max-w-2xl flex-col rounded-3xl border border-[#E5E7EB] bg-white shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Sparkles size={20} />
                  </div>
                  <h3 className="text-lg font-bold text-[#111827]">에이전트 이어서 작업하기</h3>
                </div>
                <button 
                  onClick={() => setShowContinueWorkPopup(false)}
                  className="rounded-lg p-2 text-[#9CA3AF] hover:bg-[#F3F4F6] hover:text-[#111827]"
                >
                  <X size={24} />
                </button>
              </div>
              
              <div className="p-6 space-y-6">
                <div>
                  <label className="mb-2 block text-sm font-bold text-[#4B5563]">이어서 작업할 에이전트 선택</label>
                  <div className="grid grid-cols-2 gap-3 max-h-48 overflow-y-auto p-1">
                    {INITIAL_AGENTS.map(agent => (
                      <button
                        key={agent.id}
                        onClick={() => setContinueWorkAgent(agent)}
                        className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                          continueWorkAgent?.id === agent.id 
                            ? 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500' 
                            : 'border-[#E5E7EB] bg-white hover:border-emerald-200 hover:bg-emerald-50/30'
                        }`}
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F9FAFB]">
                          {getAgentIcon(agent.type)}
                        </div>
                        <div className="overflow-hidden">
                          <p className="truncate text-xs font-bold text-[#111827]">{agent.name}</p>
                          <p className="truncate text-[10px] text-[#9CA3AF]">{agent.type}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold text-[#4B5563]">어떤 작업을 이어서 할까요?</label>
                  <textarea
                    value={continueWorkTask}
                    onChange={(e) => setContinueWorkTask(e.target.value)}
                    placeholder="예: 생성된 보고서를 바탕으로 블로그 포스트를 작성해줘"
                    className="h-32 w-full resize-none rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-[#E5E7EB] bg-[#F9FAFB] px-6 py-4">
                <button 
                  onClick={() => setShowContinueWorkPopup(false)}
                  className="rounded-xl border border-[#E5E7EB] bg-white px-6 py-2.5 text-sm font-bold text-[#4B5563] hover:bg-[#F9FAFB]"
                >
                  취소
                </button>
                <button 
                  onClick={() => {
                    if (continueWorkAgent) {
                      const finalMsg = `${continueWorkTask}\n\n(이전 작업 산출물: 2024_마케팅_트렌드_분석.pdf 포함)`;
                      
                      // If coming from workspace, transfer messages to chat
                      if (!selectedAgent && workspaceMessages.length > 0) {
                        setChatMessages([...workspaceMessages]);
                      }
                      
                      setSelectedAgent(continueWorkAgent);
                      setHasContinuedWork(true);
                      setShowContinueWorkPopup(false);
                      setContinueWorkAgent(null);
                      setContinueWorkTask('');
                      setWorkspaceMessages([]); // Reset workspace as we are moving to Agent Chat
                      
                      // Execute the message after a short delay to ensure screen transition
                      setTimeout(() => {
                        handleChatSubmit(finalMsg);
                      }, 100);
                    }
                  }}
                  disabled={!continueWorkAgent || !continueWorkTask}
                  className="flex items-center gap-2 rounded-xl bg-emerald-600 px-8 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-100 transition-transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
                >
                  확인
                  <ArrowRight size={16} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Automation Confirmation Popup */}
      <AnimatePresence>
        {showAutomationPopup && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
              <div className="border-b border-[#E5E7EB] px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <Zap size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#111827]">자동화 시작</h3>
                    <p className="text-sm text-[#6B7280]">Work Builder 생성</p>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  지금까지의 작업 내용을 기반으로 Work Builder를 생성 하시겠습니까?
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-[#E5E7EB] bg-[#F9FAFB] px-6 py-4">
                <button 
                  onClick={() => setShowAutomationPopup(false)}
                  className="rounded-xl border border-[#E5E7EB] bg-white px-6 py-2.5 text-sm font-bold text-[#4B5563] hover:bg-[#F9FAFB]"
                >
                  취소
                </button>
                <button 
                  onClick={() => {
                    setShowAutomationPopup(false);
                    setActiveSubMenu('workbuilder');
                  }}
                  className="flex items-center gap-2 rounded-xl bg-amber-600 px-8 py-2.5 text-sm font-bold text-white shadow-lg shadow-amber-100 transition-transform hover:scale-105 active:scale-95"
                >
                  생성하기
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
