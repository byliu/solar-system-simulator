/**
 * 纹理管理器
 * 负责加载和管理行星纹理资源
 */
class TextureManager {
    constructor() {
        this.loader = new THREE.TextureLoader();
        this.textures = new Map();
        this.loadingPromises = new Map();
        
        // 纹理URL映射（使用程序生成的纹理数据URL）
        this.textureUrls = this.generateTextureDataUrls();
    }
    
    // 生成程序化纹理数据URL
    generateTextureDataUrls() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        
        const textures = {};
        
        // 生成太阳纹理 - 火焰效果
        this.generateSunTexture(ctx, canvas);
        textures.sun = canvas.toDataURL();
        
        // 生成水星纹理 - 灰色陨石坑
        this.generateMercuryTexture(ctx, canvas);
        textures.mercury = canvas.toDataURL();
        
        // 生成金星纹理 - 黄色云层
        this.generateVenusTexture(ctx, canvas);
        textures.venus = canvas.toDataURL();
        
        // 生成地球纹理 - 蓝色海洋和绿色大陆
        this.generateEarthTexture(ctx, canvas);
        textures.earth = canvas.toDataURL();
        
        // 生成火星纹理 - 红色表面
        this.generateMarsTexture(ctx, canvas);
        textures.mars = canvas.toDataURL();
        
        // 生成木星纹理 - 条纹
        this.generateJupiterTexture(ctx, canvas);
        textures.jupiter = canvas.toDataURL();
        
        // 生成土星纹理 - 淡黄条纹
        this.generateSaturnTexture(ctx, canvas);
        textures.saturn = canvas.toDataURL();
        
        // 生成天王星纹理 - 蓝绿色
        this.generateUranusTexture(ctx, canvas);
        textures.uranus = canvas.toDataURL();
        
        // 生成海王星纹理 - 深蓝色
        this.generateNeptuneTexture(ctx, canvas);
        textures.neptune = canvas.toDataURL();
        
        return textures;
    }
    
    generateSunTexture(ctx, canvas) {
        // 径向渐变
        const gradient = ctx.createRadialGradient(
            canvas.width/2, canvas.height/2, 0,
            canvas.width/2, canvas.height/2, canvas.width/2
        );
        gradient.addColorStop(0, '#FFFF88');
        gradient.addColorStop(0.3, '#FFAA00');
        gradient.addColorStop(0.7, '#FF6600');
        gradient.addColorStop(1, '#CC3300');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 添加噪声效果
        this.addNoisePattern(ctx, canvas, 0.1);
    }
    
    generateMercuryTexture(ctx, canvas) {
        ctx.fillStyle = '#8C7853';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 添加陨石坑
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * canvas.width;
            const y = Math.random() * canvas.height;
            const radius = Math.random() * 20 + 5;
            
            const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
            gradient.addColorStop(0, '#6B5B47');
            gradient.addColorStop(1, '#4A3F35');
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    generateVenusTexture(ctx, canvas) {
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, '#FFC649');
        gradient.addColorStop(0.5, '#FFB347');
        gradient.addColorStop(1, '#FF8C42');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 添加云层效果
        this.addCloudPattern(ctx, canvas, '#FFDD88', 0.3);
    }
    
    generateEarthTexture(ctx, canvas) {
        // 海洋背景
        ctx.fillStyle = '#6B93D6';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 大陆
        ctx.fillStyle = '#4F7942';
        for (let i = 0; i < 15; i++) {
            const x = Math.random() * canvas.width;
            const y = Math.random() * canvas.height;
            const width = Math.random() * 100 + 50;
            const height = Math.random() * 50 + 25;
            
            ctx.beginPath();
            ctx.ellipse(x, y, width, height, Math.random() * Math.PI, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // 云层
        this.addCloudPattern(ctx, canvas, '#FFFFFF', 0.2);
    }
    
    generateMarsTexture(ctx, canvas) {
        ctx.fillStyle = '#CD5C5C';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 添加极地冰帽
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, 20);
        ctx.fillRect(0, canvas.height-20, canvas.width, 20);
        
        // 添加地形变化
        this.addNoisePattern(ctx, canvas, 0.05);
    }
    
    generateJupiterTexture(ctx, canvas) {
        // 条纹背景
        const stripeHeight = 20;
        for (let y = 0; y < canvas.height; y += stripeHeight) {
            const colors = ['#D8CA9D', '#C7B377', '#B8A082', '#A68B5B'];
            const color = colors[Math.floor(y / stripeHeight) % colors.length];
            ctx.fillStyle = color;
            ctx.fillRect(0, y, canvas.width, stripeHeight);
        }
        
        // 大红斑
        ctx.fillStyle = '#CC6666';
        ctx.beginPath();
        ctx.ellipse(canvas.width * 0.7, canvas.height * 0.4, 40, 25, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    
    generateSaturnTexture(ctx, canvas) {
        // 淡黄色条纹
        const stripeHeight = 15;
        for (let y = 0; y < canvas.height; y += stripeHeight) {
            const colors = ['#FAD5A5', '#E8C547', '#D4B04A', '#C19B26'];
            const color = colors[Math.floor(y / stripeHeight) % colors.length];
            ctx.fillStyle = color;
            ctx.fillRect(0, y, canvas.width, stripeHeight);
        }
    }
    
    generateUranusTexture(ctx, canvas) {
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, '#4FD0E7');
        gradient.addColorStop(0.5, '#3FB8CE');
        gradient.addColorStop(1, '#2E8B9B');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        this.addNoisePattern(ctx, canvas, 0.02);
    }
    
    generateNeptuneTexture(ctx, canvas) {
        const gradient = ctx.createRadialGradient(
            canvas.width/2, canvas.height/2, 0,
            canvas.width/2, canvas.height/2, canvas.width/2
        );
        gradient.addColorStop(0, '#5B7FDD');
        gradient.addColorStop(0.7, '#4B70DD');
        gradient.addColorStop(1, '#3A5FBB');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 添加风暴
        ctx.fillStyle = '#2A4F99';
        for (let i = 0; i < 5; i++) {
            const x = Math.random() * canvas.width;
            const y = Math.random() * canvas.height;
            ctx.beginPath();
            ctx.arc(x, y, Math.random() * 15 + 5, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    addNoisePattern(ctx, canvas, intensity) {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        for (let i = 0; i < data.length; i += 4) {
            const noise = (Math.random() - 0.5) * intensity * 255;
            data[i] = Math.max(0, Math.min(255, data[i] + noise));     // Red
            data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise)); // Green
            data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise)); // Blue
        }
        
        ctx.putImageData(imageData, 0, 0);
    }
    
    addCloudPattern(ctx, canvas, color, opacity) {
        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.fillStyle = color;
        
        for (let i = 0; i < 20; i++) {
            const x = Math.random() * canvas.width;
            const y = Math.random() * canvas.height;
            const radius = Math.random() * 30 + 10;
            
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }
    
    // 异步加载纹理
    async loadTexture(name) {
        if (this.textures.has(name)) {
            return this.textures.get(name);
        }
        
        if (this.loadingPromises.has(name)) {
            return this.loadingPromises.get(name);
        }
        
        const promise = new Promise((resolve, reject) => {
            if (!this.textureUrls[name]) {
                reject(new Error(`纹理 ${name} 不存在`));
                return;
            }
            
            const texture = this.loader.load(
                this.textureUrls[name],
                (texture) => {
                    // 纹理加载成功
                    texture.wrapS = THREE.RepeatWrapping;
                    texture.wrapT = THREE.RepeatWrapping;
                    texture.minFilter = THREE.LinearMipmapLinearFilter;
                    texture.magFilter = THREE.LinearFilter;
                    
                    this.textures.set(name, texture);
                    resolve(texture);
                },
                undefined,
                (error) => {
                    reject(error);
                }
            );
        });
        
        this.loadingPromises.set(name, promise);
        return promise;
    }
    
    // 获取或创建材质
    async createPlanetMaterial(planetName, data) {
        try {
            const texture = await this.loadTexture(planetName);
            
            const material = new THREE.MeshStandardMaterial({
                map: texture,
                color: new THREE.Color(data.color),
                roughness: 0.8,
                metalness: 0.1
            });
            
            // 特殊处理某些行星
            if (planetName === 'sun') {
                material.emissive = new THREE.Color(data.emissive);
                material.emissiveMap = texture;
                material.emissiveIntensity = data.emissiveIntensity || 0.3;
            }
            
            return material;
        } catch (error) {
            console.warn(`无法加载 ${planetName} 的纹理，使用基础材质:`, error);
            
            // 回退到基础材质
            return new THREE.MeshStandardMaterial({
                color: data.color,
                roughness: 0.7,
                metalness: 0.1
            });
        }
    }
    
    // 清理资源
    dispose() {
        this.textures.forEach(texture => {
            texture.dispose();
        });
        this.textures.clear();
        this.loadingPromises.clear();
    }
}