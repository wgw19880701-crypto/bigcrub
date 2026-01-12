
import React, { useState, useEffect } from 'react';
import { CurriculumGenerator } from './components/CurriculumGenerator';
import { InteractiveLessonDetail } from './components/InteractiveLessonDetail';
import { Curriculum, Lesson } from './types';

const App: React.FC = () => {
  const [curriculum, setCurriculum] = useState<Curriculum | null>(() => {
    try {
      const saved = localStorage.getItem('art_curriculum_persisted_v2');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  const [isSettingMode, setIsSettingMode] = useState(!curriculum);

  useEffect(() => {
    if (curriculum) {
      localStorage.setItem('art_curriculum_persisted_v2', JSON.stringify(curriculum));
    }
  }, [curriculum]);

  const handleUpdateLesson = (lessonId: number, updates: Partial<Lesson>) => {
    if (!curriculum) return;
    const newLessons = curriculum.lessons.map(l => 
      l.id === lessonId ? { ...l, ...updates } : l
    );
    setCurriculum({ ...curriculum, lessons: newLessons });
  };

  const handleFullExport = () => {
    if (!curriculum) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const lessonsHtml = curriculum.lessons.map(lesson => `
      <div class="page-break">
        <header>
          <div class="meta">LESSON 0${lesson.id} / ${curriculum.ageGroup} / PROJECT: ${curriculum.name.toUpperCase()}</div>
          <h1 class="lesson-title">${lesson.title}</h1>
        </header>

        <section class="goal-section">
          <div class="label">01. 核心教学目标与课题重点</div>
          <div class="focus-text">${lesson.focus}</div>
        </section>

        <div class="content-body">
          <div class="main-content">
            <div class="visual-section">
              <div class="label">02. 艺术大师参照 (艺术之源)</div>
              <div class="img-row-4">
                ${(lesson.masterpieceImages || Array(4).fill(null)).map(img => 
                  img ? `<img src="${img}" class="ref-img" />` : `<div class="placeholder"></div>`
                ).join('')}
              </div>
              <div class="desc-box">
                ${lesson.masterpieceDescription || '<span class="empty">尚未生成艺术大师建议内容</span>'}
              </div>
            </div>

            <div class="visual-section">
              <div class="label">03. 绘本视觉联想 (跨媒介启发)</div>
              <div class="img-row-4">
                ${(lesson.pictureBookImages || Array(4).fill(null)).map(img => 
                  img ? `<img src="${img}" class="ref-img" />` : `<div class="placeholder"></div>`
                ).join('')}
              </div>
              <div class="desc-box">
                ${lesson.pictureBookDescription || '<span class="empty">尚未生成绘本联想内容</span>'}
              </div>
            </div>

            <div class="visual-section">
              <div class="label">04. AI 视觉激发采样 (发散思维)</div>
              <div class="img-grid-3x2">
                ${(lesson.aiInspirationImages || Array(6).fill(null)).map(img => 
                  img ? `<img src="${img}" class="inspire-img" />` : `<div class="placeholder"></div>`
                ).join('')}
              </div>
            </div>
          </div>

          <div class="sidebar">
            <div class="label">教学路径规划</div>
            <div class="step-card">
              <div class="step-label">环节 1：感官导入与观察</div>
              <p>${lesson.stages.intro}</p>
            </div>
            <div class="step-card highlight">
              <div class="step-label">环节 2：创意实践与表现</div>
              <p>${lesson.stages.body}</p>
            </div>
            
            <div class="label" style="margin-top: 50px">本课最终成品示范</div>
            <div class="final-artwork-placeholder">
              ${lesson.finalArtworkUrl ? 
                `<img src="${lesson.finalArtworkUrl}" class="final-img" />` : 
                `<div class="no-img">尚未上传参考范画</div>`
              }
            </div>
          </div>
        </div>
        
        <footer>
          <p>“${curriculum.name}” 专家级艺术教育数字化手册 · 第 ${lesson.id} 课 · 生成日期: ${new Date().toLocaleDateString()}</p>
        </footer>
      </div>
    `).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${curriculum.name} - 数字化教案手册</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@300;500;700;900&display=swap');
          * { box-sizing: border-box; }
          body { 
            font-family: 'Noto Sans SC', sans-serif; 
            margin: 0; padding: 0; 
            color: #1e293b; background: #fff;
            line-height: 1.5;
          }
          .page-break { 
            page-break-after: always; 
            padding: 60px; 
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            background: white;
          }
          header { margin-bottom: 40px; border-bottom: 6px solid #1e293b; padding-bottom: 20px; }
          .meta { font-size: 11px; font-weight: 900; letter-spacing: 0.25em; color: #94a3b8; margin-bottom: 10px; }
          .lesson-title { font-size: 44px; font-weight: 900; margin: 0; letter-spacing: -0.03em; color: #000; line-height: 1.1; }
          
          .label { font-size: 11px; font-weight: 900; color: #000; text-transform: uppercase; letter-spacing: 0.12em; margin-bottom: 18px; border-left: 5px solid #4f46e5; padding-left: 12px; }
          
          .goal-section { margin-bottom: 45px; }
          .focus-text { font-size: 19px; font-weight: 700; color: #334155; max-width: 90%; }

          .content-body { display: grid; grid-template-cols: 1.6fr 1fr; gap: 60px; flex-grow: 1; }
          
          .visual-section { margin-bottom: 40px; }
          .img-row-4 { display: grid; grid-template-cols: repeat(4, 1fr); gap: 12px; margin-bottom: 15px; }
          .ref-img, .placeholder { aspect-ratio: 1; width: 100%; object-fit: cover; border-radius: 8px; background: #f8fafc; border: 1px solid #f1f5f9; }
          .desc-box { font-size: 13px; color: #64748b; background: #f9fafb; padding: 20px; border-radius: 12px; border: 1px solid #f1f5f9; }
          .empty { opacity: 0.4; font-style: italic; font-size: 12px; }

          .img-grid-3x2 { display: grid; grid-template-cols: repeat(3, 1fr); gap: 12px; }
          .inspire-img { aspect-ratio: 1; width: 100%; object-fit: cover; border-radius: 12px; border: 1px solid #f1f5f9; }

          .step-card { padding: 24px; border-radius: 18px; border: 1px solid #f1f5f9; margin-bottom: 20px; font-size: 14px; }
          .step-label { font-size: 11px; font-weight: 900; color: #94a3b8; margin-bottom: 10px; text-transform: uppercase; }
          .step-card.highlight { background: #f8fafc; border-color: #4f46e5; }
          
          .final-artwork-placeholder { width: 100%; aspect-ratio: 1.4; background: #f8fafc; border-radius: 24px; overflow: hidden; display: flex; align-items: center; justify-content: center; border: 2px dashed #cbd5e1; }
          .final-img { width: 100%; height: 100%; object-fit: contain; }
          .no-img { font-size: 13px; color: #cbd5e1; font-weight: 700; letter-spacing: 0.1em; }

          footer { margin-top: auto; padding-top: 40px; font-size: 11px; color: #94a3b8; text-align: center; border-top: 1px solid #f8fafc; font-weight: 500; }

          .cover-page { 
            page-break-after: always;
            height: 100vh;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            background: #0f172a;
            color: #fff;
            padding: 100px;
            text-align: center;
          }
          .cover-label { font-size: 16px; letter-spacing: 0.5em; opacity: 0.5; font-weight: 700; text-transform: uppercase; margin-bottom: 20px; }
          .cover-title { font-size: 72px; font-weight: 900; margin: 0; line-height: 1.1; }
          .cover-accent { width: 120px; height: 6px; background: #4f46e5; margin: 40px 0; border-radius: 10px; }
          .cover-meta { font-size: 18px; letter-spacing: 0.3em; font-weight: 500; opacity: 0.8; }

          @media print {
            .page-break { height: auto; min-height: 100vh; break-inside: avoid; }
            body { -webkit-print-color-adjust: exact; }
          }
        </style>
      </head>
      <body>
        <div class="cover-page">
          <div class="cover-label">PROFESSIONAL CURRICULUM MANUAL</div>
          <div class="cover-accent"></div>
          <h1 class="cover-title">${curriculum.name}</h1>
          <div class="cover-meta">${curriculum.ageGroup} / ${curriculum.duration}</div>
        </div>
        ${lessonsHtml}
        <script>
          window.onload = () => {
            const images = Array.from(document.querySelectorAll('img'));
            const loadPromises = images.map(img => {
              if (img.complete) return Promise.resolve();
              return new Promise(r => { img.onload = r; img.onerror = r; });
            });
            Promise.all(loadPromises).then(() => {
              setTimeout(() => {
                window.print();
                window.onafterprint = () => window.close();
              }, 1200);
            });
          }
        </script>
      </body>
      </html>
    `;
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  return (
    <div className="min-h-screen bg-[#fcfcfd] pb-32">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100 px-12 py-6 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-black italic shadow-lg shadow-slate-200">A</div>
          <div>
            <h1 className="text-lg font-black tracking-tight">AI 视界艺术教育专家</h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none mt-1">Visionary Art Educator Dashboard</p>
          </div>
        </div>
        <div className="flex gap-4">
          {curriculum && (
            <>
              <button 
                onClick={handleFullExport}
                className="px-8 py-3 bg-indigo-600 text-white rounded-2xl text-xs font-black shadow-lg shadow-indigo-100 hover:scale-105 transition-all active:scale-95"
              >
                导出完整教学手册
              </button>
              <button 
                onClick={() => setIsSettingMode(!isSettingMode)}
                className="px-8 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-black hover:bg-slate-50 transition-all"
              >
                {isSettingMode ? "查看当前教案" : "课题配置"}
              </button>
            </>
          )}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto mt-20 px-6">
        {isSettingMode ? (
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-5xl font-black text-slate-900 mb-4 tracking-tighter">定制您的艺术课题</h2>
              <p className="text-slate-400 font-medium italic">“融合大师眼界与人工智能，重塑艺术教育的感官维度”</p>
            </div>
            <CurriculumGenerator onGenerated={(data) => {
              setCurriculum(data);
              setIsSettingMode(false);
            }} />
          </div>
        ) : (
          <div className="space-y-12">
            <header className="mb-24 flex justify-between items-end">
              <div className="space-y-4">
                <span className="px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest inline-block border border-indigo-100/50">Active Project</span>
                <h2 className="text-6xl font-black text-slate-900 tracking-tighter">{curriculum?.name}</h2>
                <div className="flex gap-10 text-slate-400 font-bold text-[11px] uppercase tracking-[0.2em] pt-2">
                  <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-indigo-300"></div>{curriculum?.ageGroup}</span>
                  <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-300"></div>{curriculum?.duration}</span>
                  <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-amber-300"></div>{curriculum?.lessonCount} 课时</span>
                </div>
              </div>
              <div className="flex gap-2">
                {curriculum?.preferredMovements.map(m => (
                  <span key={m} className="px-4 py-2 bg-slate-100 text-slate-500 rounded-xl text-[9px] font-black uppercase tracking-wider">{m.split(' ')[0]}</span>
                ))}
              </div>
            </header>

            <div className="space-y-12">
              {curriculum?.lessons.map((lesson) => (
                <InteractiveLessonDetail 
                  key={lesson.id} 
                  lesson={lesson} 
                  curriculum={curriculum}
                  onUpdateLesson={(updates) => handleUpdateLesson(lesson.id, updates)}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="mt-40 py-20 border-t border-slate-100 text-center">
        <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.5em]">Expert System for Digital Art Educators · Powered by Gemini Visionary Engine</p>
      </footer>
    </div>
  );
};

export default App;
