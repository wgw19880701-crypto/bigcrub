
import { Curriculum } from '../types';

// Fix: Added missing properties and updated field names to strictly follow the Curriculum and Lesson type definitions.
export const curriculumData: Curriculum = {
  name: "AI视界下的自然与城市空间重构",
  ageGroup: "6-12岁",
  duration: "10课时，每课时30分钟",
  lessonCount: 10,
  goals: [
    "培养跨学科联想力：将自然形态与城市建筑逻辑进行重组。",
    "提升空间感知力：通过平面、半立体创作理解空间维度。",
    "AI协同思维：学会利用AI辅助工具进行灵感发散而非替代思考。",
    "多感官表达力：运用色彩、触感、叙事进行综合创作。"
  ],
  // Fix: Added missing themeImages property
  themeImages: [],
  // Fix: Added missing preferredMovements and preferredMaterials properties
  preferredMovements: [],
  preferredMaterials: [],
  lessons: [
    {
      id: 1,
      title: "自然之眼：显微镜下的城市肌理",
      focus: "微观纹理与微型景观",
      stages: {
        intro: "AI显微镜：观察叶脉、蝴蝶翅膀的微观图，提问：这像不像俯瞰的城市街道？",
        body: "提取自然线条，在卡纸上用马克笔勾勒出一座由‘叶脉’构成的地图。",
        outro: "分享：你的‘叶脉城市’里住着谁？"
      },
      work: "《脉动城图》",
      // Fix: Added missing Lesson properties
      masterpieces: [],
      pictureBooks: [],
      visualInspirations: []
    },
    {
      id: 2,
      title: "垂直森林：会呼吸的高楼大厦",
      focus: "建筑仿生学与垂直绿化",
      stages: {
        intro: "展示Stefano Boeri的垂直森林。AI互动：输入'Forest Skyscrapers'观察光影。",
        body: "用废旧纸壳搭建高层立柱，在缝隙中填入彩色粘土和干花，制造呼吸感。",
        outro: "讨论：为什么楼房需要呼吸？"
      },
      work: "《呼吸大楼》模型",
      // Fix: Added missing Lesson properties
      masterpieces: [],
      pictureBooks: [],
      visualInspirations: []
    },
    {
      id: 3,
      title: "云端织梦：流动的空中社区",
      focus: "流体形态与重力挑战",
      stages: {
        intro: "AI生成‘Cloud Architecture’。讨论：如果没有重力，房子会是什么形状？",
        body: "使用棉花、镭射纸 and 细铁丝，制作漂浮在半空中的悬浮聚落。",
        outro: "连接：用丝线将同学们的社区连成一片云端王国。"
      },
      work: "《悬浮云居》",
      // Fix: Added missing Lesson properties
      masterpieces: [],
      pictureBooks: [],
      visualInspirations: []
    },
    {
      id: 4,
      title: "地下光城：地心引力的实验室",
      focus: "光影透视与地下空间",
      stages: {
        intro: "观察蚂蚁窝结构图。AI辅助：‘Underground luminous city’，分析光源方向。",
        body: "黑底纸上用荧光色绘出交错的隧道，利用小手电筒寻找最佳光源点。",
        outro: "体验：在全黑环境下用UV灯观察作品。"
      },
      work: "《发光地心城》",
      // Fix: Added missing Lesson properties
      masterpieces: [],
      pictureBooks: [],
      visualInspirations: []
    },
    {
      id: 5,
      title: "机械昆虫：公园里的智能巡航员",
      focus: "仿生机械设计与生态平衡",
      stages: {
        intro: "视频展示机械昆虫运作。AI脑洞：如果蜜蜂是无人机，它怎么保护花朵？",
        body: "综合材料拼贴：齿轮、铁丝与自然蝉蜕/树枝结合，创造生态保卫员。",
        outro: "演示：模拟巡航员的动作和声音。"
      },
      work: "《AI生态卫士》拼贴",
      // Fix: Added missing Lesson properties
      masterpieces: [],
      pictureBooks: [],
      visualInspirations: []
    },
    {
      id: 6,
      title: "变色龙广场：会变色的公共空间",
      focus: "材料对环境的感应",
      stages: {
        intro: "介绍互动景观。AI模拟：根据心情变换颜色的广场。颜色代表什么情绪？",
        body: "使用温感颜料或镭射水彩，在城市广场底稿上涂色，手温改变颜色。",
        outro: "讲述：今天的广场是什么心情？"
      },
      work: "《心情感应广场》",
      // Fix: Added missing Lesson properties
      masterpieces: [],
      pictureBooks: [],
      visualInspirations: []
    },
    {
      id: 7,
      title: "像素落日：数字时代的自然剪影",
      focus: "像素艺术与色彩分解",
      stages: {
        intro: "对比莫奈的《日出》与数字像素画。AI生成：像素风自然景观。",
        body: "用乐高积木或正方形彩纸碎，重构一幅城市落日余晖图。",
        outro: "观察：走远看，模糊感是否让落日更真实了？"
      },
      work: "《数字落日剪影》",
      // Fix: Added missing Lesson properties
      masterpieces: [],
      pictureBooks: [],
      visualInspirations: []
    },
    {
      id: 8,
      title: "管道森林：城市工业的绿野仙踪",
      focus: "旧物改造与空间遮蔽",
      stages: {
        intro: "观察城市下水道管网。AI联想：如果管道里开满了花？",
        body: "透明吸管或PVC管内填充彩色毛线和绿植剪贴，制作管道森林装置。",
        outro: "组装：将所有管道对接，形成大型装置。"
      },
      work: "《管道里的春天》",
      // Fix: Added missing Lesson properties
      masterpieces: [],
      pictureBooks: [],
      visualInspirations: []
    },
    {
      id: 9,
      title: "胶囊之家：最小单元的未来梦想",
      focus: "人体工程学初探与胶囊设计",
      stages: {
        intro: "观看日本中银胶囊大楼。AI对话：如果你住在一个盒子里，需要什么？",
        body: "在鞋盒内进行精细室内设计，包括微型床铺、全息投影墙（贴纸）。",
        outro: "思考：未来的家一定很大吗？"
      },
      work: "《梦幻胶囊屋》",
      // Fix: Added missing Lesson properties
      masterpieces: [],
      pictureBooks: [],
      visualInspirations: []
    },
    {
      id: 10,
      title: "策展人行动：我们的重构视界",
      focus: "策展逻辑与表达闭环",
      stages: {
        intro: "观看艺术展视频。讨论：如何把这10次的作品讲成一个完整的故事？",
        body: "布置个人作品展台，撰写（口述）作品背后的AI灵感故事。",
        outro: "结课典礼：小小策展人导览，邀请‘家长观众’入场。"
      },
      work: "《未来城市展》",
      // Fix: Added missing Lesson properties
      masterpieces: [],
      pictureBooks: [],
      visualInspirations: []
    }
  ],
  materials: {
    traditional: [
      "250g 荷兰白卡纸 / 黑卡纸 / 镭射纸",
      "温感颜料、荧光色丙烯、马克笔",
      "废旧纸塑材料（鞋盒、纸筒、吸管）",
      "干花、树枝、齿轮小零件、彩色粘土"
    ],
    // Fix: Renamed aiTools to artTools to match Curriculum interface
    artTools: {
      tool: "Gemini / Stable Diffusion / Midjourney",
      purpose: "用于每课‘导入’阶段的视觉发散。建议教师预设好Prompt并投屏。",
      promptTemplate: "/imagine prompt: [Natural Element] hybridized with [Urban Architecture], futuristic organic style, high detail, volumetric lighting, unreal engine 5 render --ar 16:9"
    }
  }
};
