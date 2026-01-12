
export interface ImageReference {
  url: string;
  description: string;
}

export interface Lesson {
  id: number;
  title: string;
  focus: string;
  stages: {
    intro: string;
    body: string;
    outro: string;
  };
  work: string;
  masterpieces: ImageReference[]; 
  pictureBooks: ImageReference[]; 
  visualInspirations: string[];   
  aiCollaborationTip?: string;    
  masterpieceDescription?: string;
  pictureBookDescription?: string;
  finalArtworkUrl?: string;
  // 新增：用于持久化存储 AI 生成的参考图
  masterpieceImages?: string[];
  pictureBookImages?: string[];
  aiInspirationImages?: string[];
}

export interface Curriculum {
  name: string;
  ageGroup: string;
  duration: string;
  lessonCount: number;
  goals: string[];
  themeImages: string[]; 
  lessons: Lesson[];
  preferredMovements: string[]; 
  preferredMaterials: string[];  
  referenceStyleFiles?: string[]; 
  materials?: {
    traditional: string[];
    artTools: {
      tool: string;
      purpose: string;
      promptTemplate: string;
    }
  };
}
