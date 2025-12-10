import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { GoldButton } from './components/GoldButton';
import { ProjectType, MediaType, ARCHITECTURE_MODULES, GenerationResult } from './types';
import { enhancePrompt, generateArchitecturalImage, generateArchitecturalVideo, checkAndRequestApiKey } from './services/geminiService';

const App = () => {
  // State
  const [activeType, setActiveType] = useState<ProjectType>(ProjectType.MAQUETE);
  const [userInput, setUserInput] = useState("");
  const [mediaFormat, setMediaFormat] = useState<MediaType>(MediaType.IMAGE);
  const [generatePreviewFirst, setGeneratePreviewFirst] = useState(false);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentStep, setCurrentStep] = useState<string>("");
  const [result, setResult] = useState<GenerationResult | null>(null);
  
  // History State
  const [history, setHistory] = useState<GenerationResult[]>([]);
  const [historyFilterType, setHistoryFilterType] = useState<string>("ALL");
  const [historySortOrder, setHistorySortOrder] = useState<"NEWEST" | "OLDEST">("NEWEST");

  // Handlers
  const handleGenerate = async () => {
    if (!userInput.trim()) return;

    // CRITICAL FIX: Always check for API Key. 
    // Both Gemini 3 Pro (Image) and Veo (Video) require a valid key with appropriate permissions.
    const hasKey = await checkAndRequestApiKey();
    if (!hasKey) {
      alert("É necessário selecionar uma chave API válida para usar os modelos avançados (Gemini 3 Pro / Veo).");
      return;
    }

    setIsGenerating(true);
    setResult(null);

    try {
      // Step 1: Engineering Brain (Text)
      setCurrentStep("Engenharia Civil: Analisando parâmetros estruturais...");
      const enhancedPromptText = await enhancePrompt(activeType, userInput);
      
      let mediaUrl = "";
      let finalMediaType = mediaFormat;

      // WORKFLOW: Generate Preview Image First (for Video) OR Standard Image
      if (mediaFormat === MediaType.IMAGE || (mediaFormat === MediaType.VIDEO && generatePreviewFirst)) {
          setCurrentStep("Gemini Vision: Renderizando imagem de pré-visualização...");
          mediaUrl = await generateArchitecturalImage(enhancedPromptText);
          finalMediaType = MediaType.IMAGE; // Currently it is an image
      } else {
          // Direct Video Generation
          setCurrentStep("Veo Engine: Renderizando vídeo (Isso pode levar alguns minutos)...");
          mediaUrl = await generateArchitecturalVideo(enhancedPromptText);
          finalMediaType = MediaType.VIDEO;
      }

      const newResult: GenerationResult = {
        id: crypto.randomUUID(),
        type: activeType,
        prompt: userInput,
        enhancedPrompt: enhancedPromptText,
        mediaUrl: mediaUrl,
        mediaType: finalMediaType,
        createdAt: new Date()
      };

      setResult(newResult);
      setHistory(prev => [newResult, ...prev]);

    } catch (error: any) {
      console.error(error);
      const errorMessage = error.message || "";
      if (errorMessage.includes("403") || errorMessage.includes("permission denied")) {
         alert("Erro de permissão na API. Verifique se sua chave API tem acesso ao projeto GCP correto e tente novamente.");
      } else {
         alert("Erro na geração: " + errorMessage);
      }
    } finally {
      setIsGenerating(false);
      setCurrentStep("");
    }
  };

  const handleAnimateFromPreview = async () => {
    if (!result || result.mediaType !== MediaType.IMAGE) return;

    const hasKey = await checkAndRequestApiKey();
    if (!hasKey) {
       alert("É necessário selecionar uma chave API válida para gerar vídeo com o Veo.");
       return;
    }

    setIsGenerating(true);
    try {
      setCurrentStep("Veo Engine: Transformando imagem estática em vídeo cinematico...");
      // Pass the current image as reference to Veo
      const videoUrl = await generateArchitecturalVideo(result.enhancedPrompt, result.mediaUrl);

      const newResult: GenerationResult = {
        id: crypto.randomUUID(),
        type: result.type,
        prompt: result.prompt,
        enhancedPrompt: result.enhancedPrompt,
        mediaUrl: videoUrl,
        mediaType: MediaType.VIDEO,
        createdAt: new Date()
      };

      setResult(newResult);
      setHistory(prev => [newResult, ...prev]);
    } catch (error: any) {
      console.error(error);
      alert("Erro ao animar imagem: " + (error.message || "Erro desconhecido"));
    } finally {
      setIsGenerating(false);
      setCurrentStep("");
    }
  };

  // Filter Logic
  const filteredHistory = history
    .filter(item => historyFilterType === "ALL" || item.type === historyFilterType)
    .sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return historySortOrder === "NEWEST" ? dateB - dateA : dateA - dateB;
    });

  return (
    <Layout>
      <header className="mb-12">
        <h2 className="font-serif text-4xl text-white mb-2">Novo Projeto</h2>
        <p className="text-gray-400">Configure os parâmetros do motor de engenharia FVS.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        
        {/* Left Column: Controls */}
        <div className="space-y-8">
          
          {/* Module Selector */}
          <section className="bg-charcoal p-6 rounded-2xl border border-gray-800">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Módulo de Engenharia</h3>
            <div className="grid grid-cols-2 gap-3">
              {Object.values(ARCHITECTURE_MODULES).map((module) => (
                <button
                  key={module.id}
                  onClick={() => setActiveType(module.id)}
                  className={`p-4 rounded-xl text-left border transition-all ${
                    activeType === module.id 
                    ? 'bg-gold-500/10 border-gold-500 text-gold-400' 
                    : 'bg-black/20 border-gray-800 text-gray-400 hover:border-gray-600'
                  }`}
                >
                  <div className="font-semibold text-sm mb-1">{module.label}</div>
                  <div className="text-xs opacity-60 line-clamp-1">{module.description}</div>
                </button>
              ))}
            </div>
          </section>

          {/* Input Area */}
          <section className="bg-charcoal p-6 rounded-2xl border border-gray-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider">Parâmetros do Projeto</h3>
              <div className="flex bg-black/40 rounded-lg p-1">
                <button 
                  onClick={() => setMediaFormat(MediaType.IMAGE)}
                  className={`px-3 py-1 text-xs rounded-md transition-colors ${mediaFormat === MediaType.IMAGE ? 'bg-gold-500 text-white' : 'text-gray-500'}`}
                >
                  Imagem
                </button>
                <button 
                  onClick={() => setMediaFormat(MediaType.VIDEO)}
                  className={`px-3 py-1 text-xs rounded-md transition-colors ${mediaFormat === MediaType.VIDEO ? 'bg-gold-500 text-white' : 'text-gray-500'}`}
                >
                  Veo Vídeo
                </button>
              </div>
            </div>
            
            <textarea
              className="w-full h-40 bg-black/30 border border-gray-700 rounded-xl p-4 text-gray-200 focus:outline-none focus:border-gold-500 transition-colors resize-none mb-2"
              placeholder="Descreva o projeto arquitetônico (ex: Casa modernista em penhasco de calcário, janelas do chão ao teto, pôr do sol...)"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
            />
            
            {/* Logic for Image Preview before Video */}
            {mediaFormat === MediaType.VIDEO && (
               <div className="flex items-center gap-2 mt-3 p-2 bg-gold-600/10 border border-gold-600/30 rounded-lg">
                 <input 
                   type="checkbox" 
                   id="preview-check" 
                   checked={generatePreviewFirst} 
                   onChange={(e) => setGeneratePreviewFirst(e.target.checked)}
                   className="w-4 h-4 accent-gold-500 rounded cursor-pointer"
                 />
                 <label htmlFor="preview-check" className="text-xs text-gold-200 cursor-pointer select-none">
                   Renderizar imagem de referência antes de gerar vídeo
                 </label>
               </div>
            )}
            
            <p className="text-xs text-gray-600 italic mt-2">
              *O motor QI 350 irá expandir sua descrição com normas técnicas automaticamente.
            </p>
          </section>

          <GoldButton 
            className="w-full text-lg" 
            onClick={handleGenerate} 
            isLoading={isGenerating}
            disabled={!userInput}
          >
            {isGenerating ? currentStep : (mediaFormat === MediaType.VIDEO && generatePreviewFirst ? "Gerar Preview" : "Iniciar Renderização")}
          </GoldButton>

        </div>

        {/* Right Column: Preview / Result / History */}
        <div className="space-y-8">
          <section className="min-h-[400px] bg-charcoal rounded-2xl border border-gray-800 overflow-hidden relative flex flex-col">
            
            {/* Header */}
            <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-black/20">
              <h3 className="font-serif text-gray-300">Visualização de Saída</h3>
              {result && (
                <span className="text-xs bg-gold-500/20 text-gold-400 px-2 py-1 rounded">
                  {result.mediaType === MediaType.VIDEO ? 'VEO 3.1' : 'GEMINI PRO VISION'}
                </span>
              )}
            </div>

            {/* Content Area */}
            <div className="flex-1 flex items-center justify-center p-6 relative">
              
              {!result && !isGenerating && (
                <div className="text-center text-gray-600">
                  <div className="text-6xl mb-4 opacity-20">❖</div>
                  <p>Aguardando input do sistema...</p>
                </div>
              )}

              {isGenerating && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm z-20">
                  <div className="w-16 h-16 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mb-6"></div>
                  <p className="text-gold-400 font-mono text-sm animate-pulse max-w-[80%] text-center">{currentStep}</p>
                </div>
              )}

              {result && (
                <div className="w-full flex flex-col gap-4">
                  <div className="relative rounded-lg overflow-hidden border border-gray-700 shadow-2xl group">
                    {result.mediaType === MediaType.VIDEO ? (
                      <video 
                        src={result.mediaUrl} 
                        controls 
                        autoPlay 
                        loop 
                        className="w-full h-auto object-cover"
                      />
                    ) : (
                      <img 
                        src={result.mediaUrl} 
                        alt="Render Result" 
                        className="w-full h-auto object-cover"
                      />
                    )}
                    
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/70 to-transparent p-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                       <p className="text-xs text-gray-400 font-mono uppercase mb-1">Prompt de Engenharia:</p>
                       <p className="text-xs text-white line-clamp-3">{result.enhancedPrompt}</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 justify-between items-center">
                     {result.mediaType === MediaType.IMAGE && mediaFormat === MediaType.VIDEO && (
                        <button 
                          onClick={handleAnimateFromPreview}
                          className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold uppercase rounded-lg shadow-lg hover:scale-105 transition-transform flex items-center gap-2"
                        >
                           <span className="text-lg">▶</span> Animate with Veo
                        </button>
                     )}
                     
                     <a 
                       href={result.mediaUrl} 
                       download={`fvs-render-${result.id}.${result.mediaType === MediaType.VIDEO ? 'mp4' : 'png'}`}
                       className="text-xs text-gold-400 hover:text-white transition-colors flex items-center gap-1 ml-auto"
                       target="_blank"
                       rel="noreferrer"
                     >
                       <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                       Download High-Res
                     </a>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Project History List */}
          <section className="bg-charcoal rounded-2xl border border-gray-800 overflow-hidden">
             <div className="p-4 border-b border-gray-800 bg-black/20 flex flex-wrap gap-4 justify-between items-center">
               <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Histórico de Projetos</h3>
               
               <div className="flex gap-2">
                 <select 
                   value={historyFilterType}
                   onChange={(e) => setHistoryFilterType(e.target.value)}
                   className="bg-black/40 border border-gray-700 text-xs text-gray-300 rounded px-2 py-1 outline-none focus:border-gold-500"
                 >
                   <option value="ALL">Todos os Tipos</option>
                   {Object.values(ARCHITECTURE_MODULES).map(m => (
                     <option key={m.id} value={m.id}>{m.label}</option>
                   ))}
                 </select>
                 
                 <select 
                   value={historySortOrder}
                   onChange={(e) => setHistorySortOrder(e.target.value as any)}
                   className="bg-black/40 border border-gray-700 text-xs text-gray-300 rounded px-2 py-1 outline-none focus:border-gold-500"
                 >
                   <option value="NEWEST">Mais Recente</option>
                   <option value="OLDEST">Mais Antigo</option>
                 </select>
               </div>
             </div>
             
             <div className="max-h-[300px] overflow-y-auto p-4 space-y-3">
               {filteredHistory.length === 0 ? (
                 <p className="text-center text-gray-600 text-sm py-4">Nenhum projeto encontrado.</p>
               ) : (
                 filteredHistory.map(item => (
                   <div 
                     key={item.id} 
                     onClick={() => setResult(item)}
                     className={`flex gap-4 p-3 rounded-xl border transition-all cursor-pointer group hover:bg-white/5 ${
                       result?.id === item.id ? 'border-gold-500 bg-gold-500/5' : 'border-gray-800 bg-black/20'
                     }`}
                   >
                      {/* Thumbnail */}
                      <div className="w-16 h-16 flex-shrink-0 bg-black rounded-lg overflow-hidden relative">
                         {item.mediaType === MediaType.VIDEO ? (
                           <div className="w-full h-full flex items-center justify-center bg-gray-900 text-gray-500">
                             <span className="text-xl">▶</span>
                           </div>
                         ) : (
                           <img src={item.mediaUrl} className="w-full h-full object-cover" alt="thumb" />
                         )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                         <div className="flex justify-between items-start">
                           <span className="text-xs font-bold text-gold-500 uppercase tracking-wide">
                             {ARCHITECTURE_MODULES[item.type]?.label || item.type}
                           </span>
                           <span className="text-[10px] text-gray-600">
                             {new Date(item.createdAt).toLocaleDateString()}
                           </span>
                         </div>
                         <p className="text-sm text-gray-300 truncate mt-1">{item.prompt}</p>
                         <p className="text-[10px] text-gray-500 mt-1 truncate">
                           {item.mediaType === MediaType.VIDEO ? 'Veo 3.1 Video' : 'Gemini 3 Pro Image'}
                         </p>
                      </div>
                   </div>
                 ))
               )}
             </div>
          </section>
        </div>
      </div>
    </Layout>
  );
};

export default App;