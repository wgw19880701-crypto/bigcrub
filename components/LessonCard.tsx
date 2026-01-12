
import React from 'react';
import { Lesson } from '../types';

interface LessonCardProps {
  lesson: Lesson;
}

export const LessonCard: React.FC<LessonCardProps> = ({ lesson }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
      <div className="bg-indigo-600 px-6 py-4 flex justify-between items-center">
        <h3 className="text-white font-bold text-lg">第 {lesson.id} 课：{lesson.title}</h3>
        <span className="bg-white/20 text-white text-xs px-2 py-1 rounded-full uppercase tracking-wider">30 MINS</span>
      </div>
      <div className="p-6 space-y-4">
        <div>
          <h4 className="text-indigo-600 font-semibold text-sm mb-1 uppercase tracking-wider">重点概念</h4>
          <p className="text-slate-700">{lesson.focus}</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-100 pt-4">
          <div>
            <h5 className="text-slate-400 font-medium text-xs mb-1">导入</h5>
            <p className="text-slate-600 text-sm">{lesson.stages.intro}</p>
          </div>
          <div>
            <h5 className="text-slate-400 font-medium text-xs mb-1">展开</h5>
            <p className="text-slate-600 text-sm">{lesson.stages.body}</p>
          </div>
          <div>
            <h5 className="text-slate-400 font-medium text-xs mb-1">总结</h5>
            <p className="text-slate-600 text-sm">{lesson.stages.outro}</p>
          </div>
        </div>
        
        <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-100">
          <span className="text-indigo-600 font-bold text-xs">最终产出：</span>
          <span className="text-slate-800 text-sm ml-2 font-medium">{lesson.work}</span>
        </div>
      </div>
    </div>
  );
};
