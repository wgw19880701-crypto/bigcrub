
import React, { useState } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { Curriculum } from '../types';

interface CurriculumGeneratorProps {
  onGenerated: (curriculum: Curriculum) => void;
}

const ART_MOVEMENTS = [
  "印象派 (捕捉瞬时光影)", "抽象派 (点线面的节奏)", "野兽派 (纯粹的情感色彩)", 
  "超现实主义 (梦境与荒诞)", "波普艺术 (大众符号重组)", "表现主义 (扭曲的情绪笔触)", 
  "极简主义 (少即是多)", "立体主义 (多维几何重构)"
];

const ART_MATERIALS = [
  "油画棒/重彩油画", "透明水彩", "水粉/不透明丙烯", "专业马克笔/线描", "水溶性彩铅", "拼贴/综合材料", "数码质感"
];

const AGE_CONFIGS = [
  { label: "3-5岁 (感知启蒙)", value: "3-5岁" },
  { label: "6-8岁 (创意成型)", value: "6-8岁" },
  { label: "8-12岁 (跨界表达)", value: "8-12岁" }
];

export const CurriculumGenerator: React.FC<CurriculumGeneratorProps> = ({ onGenerated }) => {
  const [theme, setTheme] = useState("");
  const [ageGroup, setAgeGroup] = useState("6-8岁");
  const [lessonCount, setLessonCount] = useState(4);
  const [selectedMovements, setSelectedMovements] = useState<string[]>([]);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [styleFiles, setStyleFiles] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const toggleSelection = (item: string, list: string[], setList: (l: string[]) => void) => {
    if (list.includes(item)) {
      setList(list.filter(i => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  // Fix: Added explicit type (f: File) to avoid "Property 'name' does not exist on type 'unknown'" error
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const names = Array.from(e.target.files).map((f: File) => f.name);
      setStyleFiles([...styleFiles, ...names]);
    }
  };

  const generatePlan = async () => {
    if (!theme.trim()) return alert("请输入艺术课题主题");
    setIsGenerating(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      // 深度专家级 Prompt
      const prompt = `你是一位拥有20年教龄的创意美术教育专家，擅长将艺术史与少儿身心发展结合。请为以下参数设计课程：

      【核心约束 - 必须绝对服从】
      - 课题主题：${theme}
      - 目标学员：${ageGroup}。
        * 若为3-5岁：教学重点必须是“感官体验”和“动作轨迹”，步骤需极度简化。
        * 若为6-8岁：教学重点是“视觉表现”和“故事叙述”。
        * 若为8-12岁：重点在于“艺术逻辑”、“空间透视”和“跨媒介思考”。
      - 课时数：${lessonCount}课
      
      【风格与媒介逻辑】
      - 参考画派：${selectedMovements.join(", ") || "当代自由风格"}。教案中必须体现该画派的笔触特征或视觉哲学。
      - 参考材料：${selectedMaterials.join(", ") || "综合媒介"}。
      - 参考素材文件：${styleFiles.join(", ") || "无外部文件"}。请基于这些素材的名称（如包含特定艺术家或绘本名）进行风格延伸。

      【输出规范】
      - 输出必须为 JSON，严禁提及任何 AI 技术字眼。
      - 每节课必须关联一位真正的大师作品和一本经典绘本。`;

      const response = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              goals: { type: Type.ARRAY, items: { type: Type.STRING } },
              lessons: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.NUMBER },
                    title: { type: Type.STRING },
                    focus: { type: Type.STRING },
                    stages: {
                      type: Type.OBJECT,
                      properties: {
                        intro: { type: Type.STRING },
                        body: { type: Type.STRING },
                        outro: { type: Type.STRING },
                      }
                    },
                    work: { type: Type.STRING },
                    masterpieceDescription: { type: Type.STRING },
                    pictureBookDescription: { type: Type.STRING }
                  },
                  required: ["id", "title", "focus", "stages", "work"]
                }
              }
            },
            required: ["name", "goals", "lessons"]
          }
        }
      });

      const text = response.text;
      if (!text) throw new Error("Empty response");
      // Fix: Cast JSON result to any to avoid potential "unknown" type spread or property access issues
      const data = JSON.parse(text) as any;
      
      // 强制校验机制：确保 AI 返回的数据不会在核心字段上撒谎
      // Fix: Added missing required fields (duration, themeImages) for Curriculum interface
      onGenerated({
        ...data,
        name: theme, 
        ageGroup: ageGroup, 
        duration: `${lessonCount}课时`,
        themeImages: [],
        lessonCount: lessonCount,
        preferredMovements: selectedMovements,
        preferredMaterials: selectedMaterials,
        referenceStyleFiles: styleFiles
      } as Curriculum);
    } catch (error) {
      console.error(error);
      alert("生成失败，请重试。");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-white p-12 rounded-[3rem] shadow-2xl shadow-slate-200/50 border border-slate-100 space-y-12">
      {/* 01. 基础定义 */}
      <section className="space-y-6">
        <h3 className="text-sm font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2">
          <span className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center text-[10px]">01</span>
          课程定义
        </h3>
        <div className="space-y-8">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">艺术课题主题</label>
            <input 
              type="text" 
              placeholder="例如：流动的调色盘" 
              className="w-full text-2xl font-bold border-b-2 border-slate-100 focus:border-indigo-500 outline-none pb-4 transition-all"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-8">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">目标学员 (关键筛选)</label>
              <select 
                className="w-full bg-slate-50 px-4 py-4 rounded-2xl font-bold outline-none border border-transparent focus:border-indigo-200"
                value={ageGroup}
                onChange={(e) => setAgeGroup(e.target.value)}
              >
                {AGE_CONFIGS.map(cfg => (
                  <option key={cfg.value} value={cfg.value}>{cfg.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">课时安排</label>
              <input 
                type="number" 
                className="w-full bg-slate-50 px-4 py-4 rounded-2xl font-bold outline-none border border-transparent focus:border-indigo-200"
                value={lessonCount}
                onChange={(e) => setLessonCount(Number(e.target.value))}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 02. 画派参照 */}
      <section className="space-y-6">
        <h3 className="text-sm font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2">
          <span className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center text-[10px]">02</span>
          风格画派参照
        </h3>
        <div className="flex flex-wrap gap-3">
          {ART_MOVEMENTS.map(m => (
            <button
              key={m}
              onClick={() => toggleSelection(m, selectedMovements, setSelectedMovements)}
              className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all border ${
                selectedMovements.includes(m) 
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-200' 
                : 'bg-white border-slate-200 text-slate-500 hover:border-indigo-300'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </section>

      {/* 03. 绘画材料 */}
      <section className="space-y-6">
        <h3 className="text-sm font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2">
          <span className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center text-[10px]">03</span>
          核心绘画媒介
        </h3>
        <div className="flex flex-wrap gap-3">
          {ART_MATERIALS.map(m => (
            <button
              key={m}
              onClick={() => toggleSelection(m, selectedMaterials, setSelectedMaterials)}
              className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all border ${
                selectedMaterials.includes(m) 
                ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-100' 
                : 'bg-white border-slate-200 text-slate-500 hover:border-emerald-300'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </section>

      {/* 04. 素材参照 (Restored) */}
      <section className="space-y-6">
        <h3 className="text-sm font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2">
          <span className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center text-[10px]">04</span>
          风格参照资料 (PDF/图片)
        </h3>
        <div className="relative">
          <input 
            type="file" 
            multiple 
            onChange={handleFileUpload}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          <div className="border-2 border-dashed border-slate-200 rounded-[2rem] p-8 text-center bg-slate-50 hover:bg-slate-100 transition-all">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
              <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
              </svg>
            </div>
            <p className="text-sm font-bold text-slate-600">点击上传参考素材 (如艺术家画册PDF)</p>
            <p className="text-xs text-slate-400 mt-1">AI 将解析文件名称作为风格参考</p>
          </div>
        </div>
        {styleFiles.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {styleFiles.map((f, i) => (
              <span key={i} className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-bold text-slate-500 flex items-center gap-2">
                📄 {f}
                <button onClick={() => setStyleFiles(styleFiles.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-600">×</button>
              </span>
            ))}
          </div>
        )}
      </section>

      <button 
        onClick={generatePlan}
        disabled={isGenerating}
        className="w-full bg-slate-900 text-white py-8 rounded-[2rem] font-black text-2xl hover:bg-indigo-600 transition-all shadow-xl shadow-slate-200 disabled:bg-slate-300 relative overflow-hidden group"
      >
        <div className={`absolute inset-0 bg-indigo-600 transition-transform duration-500 ${isGenerating ? 'translate-x-0' : '-translate-x-full'}`}></div>
        <span className="relative z-10 flex items-center justify-center gap-4">
          {isGenerating ? (
            <>
              <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
              正在为您定制专家级教案...
            </>
          ) : "生成完整课件方案"}
        </span>
      </button>
    </div>
  );
};
