
import React, { useState, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Lesson, Curriculum } from '../types';

interface Props {
  lesson: Lesson;
  curriculum?: Curriculum; 
  onUpdateLesson?: (updates: Partial<Lesson>) => void;
}

// Helper for exponential backoff retry to handle 429 errors
async function callWithRetry<T>(fn: () => Promise<T>, maxRetries = 3, initialDelay = 1500): Promise<T> {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      // Check for common rate limit error indicators
      const isRateLimit = error.message?.includes('429') || error.status === 429 || error.message?.includes('RESOURCE_EXHAUSTED');
      if (isRateLimit) {
        const delay = initialDelay * Math.pow(2, i);
        console.warn(`Rate limit hit. Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

export const InteractiveLessonDetail: React.FC<Props> = ({ lesson, curriculum, onUpdateLesson }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingMasterpiece, setIsGeneratingMasterpiece] = useState(false);
  const [isGeneratingPictureBook, setIsGeneratingPictureBook] = useState(false);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generateImagesForSection = async (prompt: string, count: number) => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const imgs: string[] = [];
    
    // Process images sequentially with retries to avoid overwhelming the API
    for(let i = 0; i < count; i++) {
      try {
        const imgData = await callWithRetry(async () => {
          const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: [{ text: `${prompt}. Unique version ${i+1}. Professional high-end fine art quality, visible painterly texture.` }] },
            config: { imageConfig: { aspectRatio: "1:1" } },
          });
          const part = response.candidates[0].content.parts.find(p => p.inlineData);
          if (!part?.inlineData) throw new Error("No image data received");
          return `data:image/png;base64,${part.inlineData.data}`;
        });
        imgs.push(imgData);
      } catch (e: any) {
        console.error(`Failed to generate image ${i+1}:`, e);
        setErrorStatus(`部分图片生成失败 (429/Network)`);
      }
    }
    return imgs;
  };

  const generateMasterpieceContent = async () => {
    if (isGeneratingMasterpiece) return;
    setIsGeneratingMasterpiece(true);
    setErrorStatus(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const movements = curriculum?.preferredMovements.join(", ");
      
      const textPrompt = `作为艺术教育专家，为课程“${lesson.title}”推荐4位符合“${movements}”风格的大师及其作品，并说明对${curriculum?.ageGroup}孩子的启发。200字以内。`;
      
      const textRes = await callWithRetry(() => 
        ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: textPrompt })
      );
      const desc = textRes.text || "";

      const imgPrompt = `A museum-quality masterpiece in ${movements} style, depicting motifs related to ${lesson.title}, rich painterly texture, oil or canvas style.`;
      const imgs = await generateImagesForSection(imgPrompt, 4);
      
      onUpdateLesson?.({ 
        masterpieceDescription: desc,
        masterpieceImages: imgs
      });
    } catch (error: any) {
      console.error(error);
      setErrorStatus(error.message?.includes('429') || error.message?.includes('EXHAUSTED') ? "请求过于频繁，请稍后再试。" : "内容生成出错。");
    } finally {
      setIsGeneratingMasterpiece(false);
    }
  };

  const generatePictureBookContent = async () => {
    if (isGeneratingPictureBook) return;
    setIsGeneratingPictureBook(true);
    setErrorStatus(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const textPrompt = `为${curriculum?.ageGroup}孩子推荐3本视觉风格契合“${curriculum?.preferredMovements.join("/")}”的艺术绘本，简述其色彩和造型特点。150字以内。`;
      
      const textRes = await callWithRetry(() => 
        ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: textPrompt })
      );
      const desc = textRes.text || "";

      const imgPrompt = `High-quality children's book illustration, artistic style: ${curriculum?.preferredMovements[0]}, whimsical, vibrant, storybook feel, related to ${lesson.title}.`;
      const imgs = await generateImagesForSection(imgPrompt, 4);
      
      onUpdateLesson?.({ 
        pictureBookDescription: desc,
        pictureBookImages: imgs
      });
    } catch (error: any) {
      console.error(error);
      setErrorStatus(error.message?.includes('429') || error.message?.includes('EXHAUSTED') ? "请求过于频繁，请稍后再试。" : "内容生成出错。");
    } finally {
      setIsGeneratingPictureBook(false);
    }
  };

  const generateArtVisuals = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    setErrorStatus(null);
    try {
      const imgPrompt = `Experimental pure artistic visual for lesson: ${lesson.title}. Style: ${curriculum?.preferredMovements.join("/")}. Abstract, inspiring, vivid color, high aesthetics.`;
      const imgs = await generateImagesForSection(imgPrompt, 6);
      onUpdateLesson?.({ aiInspirationImages: imgs });
    } catch (error: any) {
      console.error(error);
      setErrorStatus("图片生成出错。");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFinalArtworkUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => onUpdateLesson?.({ finalArtworkUrl: reader.result as string });
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden mb-16 transition-all hover:shadow-xl hover:shadow-slate-100/50">
      {/* Header */}
      <div className="bg-slate-900 px-10 py-7 flex justify-between items-center text-white">
        <div className="flex items-center gap-5">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500 flex items-center justify-center text-xs font-black">
            L{lesson.id}
          </div>
          <h3 className="text-2xl font-black tracking-tight">{lesson.title}</h3>
        </div>
        <div className="flex items-center gap-4">
          {errorStatus && <span className="text-[10px] text-red-400 font-bold bg-red-400/10 px-3 py-1 rounded-lg animate-pulse">{errorStatus}</span>}
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{curriculum?.ageGroup}</span>
        </div>
      </div>

      <div className="p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          
          {/* LEFT: Textual Path */}
          <div className="lg:col-span-5 space-y-12">
            <section>
              <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] block mb-3">01. 教学重点与核心目标</span>
              <p className="text-xl font-bold text-slate-800 leading-snug">{lesson.focus}</p>
            </section>

            <div className="space-y-6">
              <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-4">感官导入环节</span>
                <p className="text-sm text-slate-600 leading-relaxed italic">“{lesson.stages.intro}”</p>
              </div>
              <div className="p-8 bg-indigo-50/50 rounded-[2.5rem] border border-indigo-100/50">
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block mb-4">创作实践环节</span>
                <p className="text-sm text-slate-600 leading-relaxed font-medium">“{lesson.stages.body}”</p>
              </div>
            </div>

            <section className="pt-10 border-t border-slate-50">
              <div className="flex justify-between items-end mb-6">
                <div>
                  <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest block mb-1">本课成品示范 (范画)</h4>
                  <p className="text-xs text-slate-400">建立清晰的教学终局视觉参考</p>
                </div>
                <button onClick={() => fileInputRef.current?.click()} className="text-[10px] font-bold text-indigo-600 border-b border-indigo-200 hover:text-indigo-800 transition-colors">上传参考图</button>
                <input type="file" ref={fileInputRef} onChange={handleFinalArtworkUpload} className="hidden" accept="image/*" />
              </div>
              <div onClick={() => !lesson.finalArtworkUrl && fileInputRef.current?.click()} className="aspect-video rounded-[2.5rem] border-2 border-dashed border-slate-100 bg-slate-50 flex items-center justify-center cursor-pointer overflow-hidden group hover:bg-slate-100 transition-all">
                {lesson.finalArtworkUrl ? <img src={lesson.finalArtworkUrl} className="w-full h-full object-cover" alt="Master Demo" /> : <span className="text-[10px] text-slate-300 font-bold uppercase tracking-widest opacity-60">Upload Masterpiece Demo</span>}
              </div>
            </section>
          </div>

          {/* RIGHT: Visual Flow (Order: Masterpiece -> Picture Book -> AI) */}
          <div className="lg:col-span-7 space-y-16">
            
            {/* 01. Masterpiece (4 images) */}
            <section className="space-y-6">
              <div className="flex justify-between items-center">
                <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-[0.2em]">02. 艺术大师参照 (艺术溯源)</h4>
                <button 
                  onClick={generateMasterpieceContent} 
                  disabled={isGeneratingMasterpiece} 
                  className="text-[9px] font-black bg-amber-500 text-white px-4 py-1.5 rounded-full hover:bg-amber-600 transition-all disabled:opacity-50"
                >
                  {isGeneratingMasterpiece ? "溯源中..." : "匹配大师内容 & 4张参考图"}
                </button>
              </div>
              <div className="grid grid-cols-4 gap-3">
                {(lesson.masterpieceImages?.length ? lesson.masterpieceImages : Array(4).fill(null)).map((img, i) => (
                  <div key={i} className="aspect-square bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                    {img && <img src={img} className="w-full h-full object-cover" alt={`Masterpiece ref ${i+1}`} />}
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed bg-amber-50/30 p-5 rounded-3xl border border-amber-100/50">{lesson.masterpieceDescription || "系统将根据课程主题匹配相应的大师画作及视觉采样..."}</p>
            </section>

            {/* 02. Picture Book (4 images) */}
            <section className="space-y-6">
              <div className="flex justify-between items-center">
                <h4 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em]">03. 绘本视觉联想 (跨媒介共鸣)</h4>
                <button 
                  onClick={generatePictureBookContent} 
                  disabled={isGeneratingPictureBook} 
                  className="text-[9px] font-black bg-emerald-500 text-white px-4 py-1.5 rounded-full hover:bg-emerald-600 transition-all disabled:opacity-50"
                >
                  {isGeneratingPictureBook ? "检索中..." : "匹配绘本推荐 & 4张样本"}
                </button>
              </div>
              <div className="grid grid-cols-4 gap-3">
                {(lesson.pictureBookImages?.length ? lesson.pictureBookImages : Array(4).fill(null)).map((img, i) => (
                  <div key={i} className="aspect-square bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                    {img && <img src={img} className="w-full h-full object-cover" alt={`Picture book ref ${i+1}`} />}
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed bg-emerald-50/30 p-5 rounded-3xl border border-emerald-100/50">{lesson.pictureBookDescription || "寻找视觉风格契合的经典绘本参考样本..."}</p>
            </section>

            {/* 03. AI Visual Inspiration (6 pure images) */}
            <section className="space-y-6">
              <div className="flex justify-between items-center">
                <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em]">04. AI 视觉激发 (创意多维扩散)</h4>
                <button 
                  onClick={generateArtVisuals} 
                  disabled={isGenerating} 
                  className="text-[9px] font-black bg-indigo-600 text-white px-4 py-1.5 rounded-full hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50"
                >
                  {isGenerating ? "生成中..." : "生成 6 张灵感采样图"}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {(lesson.aiInspirationImages?.length ? lesson.aiInspirationImages : Array(6).fill(null)).map((img, i) => (
                  <div key={i} className="aspect-square bg-slate-50 rounded-[2rem] border border-slate-100 overflow-hidden transition-all group shadow-sm">
                    {img ? <img src={img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={`AI inspiration ${i+1}`} /> : (
                      <div className="w-full h-full flex items-center justify-center opacity-10">
                         <div className="w-6 h-6 rounded-full border-2 border-slate-400"></div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
};
