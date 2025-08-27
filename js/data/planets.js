// 太阳系天体数据
// 包含太阳和8大行星的基础信息

const SOLAR_SYSTEM_DATA = {
    // 太阳
    sun: {
        name: '太阳',
        nameEn: 'Sun',
        radius: 695700, // km (真实半径)
        displayRadius: 5,   // 显示半径(教学比例)
        color: 0xFDB813,
        emissive: 0xFDB813,
        emissiveIntensity: 0.3,
        rotationSpeed: 0.001,
        description: '太阳系的中心恒星，为地球提供光和热。它是一个巨大的气体球，主要由氢和氦组成。',
        facts: [
            '太阳的温度高达5500℃',
            '太阳的质量占整个太阳系的99.86%',
            '太阳每秒燃烧600万吨氢气',
            '光从太阳到地球需要8分钟'
        ]
    },

    // 行星数据（按距离太阳远近排序）
    planets: {
        mercury: {
            name: '水星',
            nameEn: 'Mercury',
            radius: 2439,       // km (真实半径)
            displayRadius: 0.8, // 显示半径(教学比例)
            distance: 57.9,     // 百万km (距离太阳真实距离)
            displayDistance: 15, // 显示距离(教学比例)
            color: 0x8C7853,
            orbitSpeed: 0.004,  // 公转速度
            rotationSpeed: 0.0001, // 自转速度
            orbitPeriod: 88,    // 公转周期(地球日)
            rotationPeriod: 59, // 自转周期(地球日)
            description: '水星是距离太阳最近的行星，也是太阳系中最小的行星。由于距离太阳很近，表面温度变化很大。',
            facts: [
                '水星是太阳系中最小的行星',
                '一天比一年还长(自转比公转慢)',
                '表面温度可达427℃',
                '没有大气层和卫星'
            ]
        },

        venus: {
            name: '金星',
            nameEn: 'Venus',
            radius: 6052,
            displayRadius: 1.2,
            distance: 108.2,
            displayDistance: 25,
            color: 0xFFC649,
            orbitSpeed: 0.0035,
            rotationSpeed: -0.00005, // 逆向自转
            orbitPeriod: 225,
            rotationPeriod: -243,    // 逆向
            description: '金星是太阳系中最热的行星，被厚厚的二氧化碳大气层包围。从地球看，金星是最亮的行星。',
            facts: [
                '金星是太阳系中最热的行星(462℃)',
                '金星逆向自转',
                '被称为地球的"孪生兄弟"',
                '大气压是地球的90倍'
            ]
        },

        earth: {
            name: '地球',
            nameEn: 'Earth',
            radius: 6371,
            displayRadius: 1.3,
            distance: 149.6,
            displayDistance: 35,
            color: 0x6B93D6,
            orbitSpeed: 0.003,
            rotationSpeed: 0.02,
            orbitPeriod: 365,
            rotationPeriod: 1,
            description: '地球是我们的家园，也是目前已知唯一有生命的行星。地球71%的表面被海洋覆盖。',
            facts: [
                '地球是太阳系中唯一有生命的行星',
                '71%的表面被海洋覆盖',
                '拥有一个天然卫星——月亮',
                '大气层保护我们免受有害辐射'
            ]
        },

        mars: {
            name: '火星',
            nameEn: 'Mars',
            radius: 3390,
            displayRadius: 1.0,
            distance: 227.9,
            displayDistance: 50,
            color: 0xCD5C5C,
            orbitSpeed: 0.0024,
            rotationSpeed: 0.018,
            orbitPeriod: 687,
            rotationPeriod: 1.03,
            description: '火星被称为"红色星球"，因为表面富含铁氧化物。科学家们正在研究火星上是否曾经有生命。',
            facts: [
                '被称为"红色星球"',
                '拥有太阳系最大的火山——奥林匹斯山',
                '一天的长度与地球相似',
                '有两个小卫星：火卫一和火卫二'
            ]
        },

        jupiter: {
            name: '木星',
            nameEn: 'Jupiter',
            radius: 69911,
            displayRadius: 3.0,
            distance: 778.5,
            displayDistance: 75,
            color: 0xD8CA9D,
            orbitSpeed: 0.0013,
            rotationSpeed: 0.04,
            orbitPeriod: 4333,
            rotationPeriod: 0.41,
            description: '木星是太阳系最大的行星，是一个气体巨星。它有著名的大红斑，实际上是一个巨大的风暴。',
            facts: [
                '太阳系最大的行星',
                '主要由氢和氦组成',
                '拥有79个已知卫星',
                '大红斑是持续了数百年的风暴'
            ]
        },

        saturn: {
            name: '土星',
            nameEn: 'Saturn',
            radius: 58232,
            displayRadius: 2.5,
            distance: 1432,
            displayDistance: 95,
            color: 0xFAD5A5,
            orbitSpeed: 0.0009,
            rotationSpeed: 0.038,
            orbitPeriod: 10759,
            rotationPeriod: 0.45,
            hasRings: true,
            description: '土星以其美丽的光环而闻名。它是一个气体巨星，密度比水还小。',
            facts: [
                '拥有美丽的光环系统',
                '密度比水还小，理论上能浮在水上',
                '拥有82个已知卫星',
                '光环主要由冰和岩石颗粒组成'
            ]
        },

        uranus: {
            name: '天王星',
            nameEn: 'Uranus',
            radius: 25362,
            displayRadius: 2.0,
            distance: 2867,
            displayDistance: 115,
            color: 0x4FD0E7,
            orbitSpeed: 0.0007,
            rotationSpeed: 0.03,
            orbitPeriod: 30687,
            rotationPeriod: 0.72,
            tilt: 98, // 轴倾斜角度
            description: '天王星是一个冰巨星，它独特地侧着"躺"在轨道上运行，轴倾斜达98度。',
            facts: [
                '侧着"躺"在轨道上运行',
                '是一个冰巨星',
                '拥有微弱的光环',
                '拥有27个已知卫星'
            ]
        },

        neptune: {
            name: '海王星',
            nameEn: 'Neptune',
            radius: 24622,
            displayRadius: 1.9,
            distance: 4515,
            displayDistance: 135,
            color: 0x4B70DD,
            orbitSpeed: 0.0005,
            rotationSpeed: 0.032,
            orbitPeriod: 60190,
            rotationPeriod: 0.67,
            description: '海王星是太阳系最远的行星，也是一个冰巨星。它有着太阳系中最强的风，风速可达2100公里/小时。',
            facts: [
                '太阳系最远的行星',
                '拥有太阳系中最强的风',
                '是一个冰巨星',
                '拥有14个已知卫星'
            ]
        }
    }
};

// 教学用的简化物理常数
const PHYSICS_CONSTANTS = {
    // 时间缩放因子（1秒 = 1天）
    TIME_SCALE: 1,
    
    // 距离缩放因子
    DISTANCE_SCALE: 1,
    
    // 重力常数（简化）
    GRAVITY: 0.001,
    
    // 轨道椭圆度（简化为圆形轨道）
    ORBIT_ECCENTRICITY: 0
};

// 颜色主题
const THEME_COLORS = {
    background: 0x000000,
    stars: 0xFFFFFF,
    orbit: 0x444444,
    ui: {
        primary: 0xFFD700,
        secondary: 0x888888,
        success: 0x00FF00,
        warning: 0xFF8800,
        danger: 0xFF0000
    }
};