/**
 * 粒子特效系统
 * 用于太阳耀斑、彗星尾巴等视觉效果
 */
class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
        this.particleSystems = new Map();
        this.targetParticleCount = 1000; // 默认粒子数量
    }
    
    // 创建太阳耀斑粒子系统
    createSunFlares() {
        const particleCount = this.targetParticleCount || 1000;
        const geometry = new THREE.BufferGeometry();
        
        // 粒子位置
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);
        
        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            
            // 在太阳周围随机分布
            const radius = Math.random() * 15 + 5;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            
            positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i3 + 2] = radius * Math.cos(phi);
            
            // 火焰颜色
            colors[i3] = 1.0;     // Red
            colors[i3 + 1] = Math.random() * 0.8 + 0.2; // Green
            colors[i3 + 2] = Math.random() * 0.3; // Blue
            
            // 粒子大小
            sizes[i] = Math.random() * 3 + 1;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        // 粒子材质
        const material = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0.0 },
                pointTexture: { value: this.createParticleTexture() }
            },
            vertexShader: `
                attribute float size;
                attribute vec3 color;
                varying vec3 vColor;
                uniform float time;
                
                void main() {
                    vColor = color;
                    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                    
                    // 添加动画效果
                    float animation = sin(time + position.x * 0.1) * 0.5;
                    mvPosition.xyz += normalize(position) * animation;
                    
                    gl_PointSize = size * (300.0 / -mvPosition.z);
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
            fragmentShader: `
                uniform sampler2D pointTexture;
                varying vec3 vColor;
                
                void main() {
                    gl_FragColor = vec4(vColor, 1.0);
                    gl_FragColor = gl_FragColor * texture2D(pointTexture, gl_PointCoord);
                    
                    if (gl_FragColor.a < 0.1) discard;
                }
            `,
            blending: THREE.AdditiveBlending,
            depthTest: false,
            transparent: true,
            vertexColors: true
        });
        
        const particles = new THREE.Points(geometry, material);
        this.scene.add(particles);
        
        this.particleSystems.set('sunFlares', {
            particles,
            material,
            geometry,
            time: 0
        });
    }
    
    // 创建星尘粒子系统
    createStardust() {
        const particleCount = Math.floor((this.targetParticleCount || 1000) * 2); // 星尘粒子是太阳粒子的2倍
        const geometry = new THREE.BufferGeometry();
        
        const positions = new Float32Array(particleCount * 3);
        const velocities = new Float32Array(particleCount * 3);
        
        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            
            // 随机分布在大范围内
            positions[i3] = (Math.random() - 0.5) * 1000;
            positions[i3 + 1] = (Math.random() - 0.5) * 1000;
            positions[i3 + 2] = (Math.random() - 0.5) * 1000;
            
            // 缓慢移动
            velocities[i3] = (Math.random() - 0.5) * 0.1;
            velocities[i3 + 1] = (Math.random() - 0.5) * 0.1;
            velocities[i3 + 2] = (Math.random() - 0.5) * 0.1;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
        
        // 创建圆形纹理让粒子看起来像星星
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 32;
        const context = canvas.getContext('2d');
        
        // 绘制圆形渐变
        const gradient = context.createRadialGradient(16, 16, 0, 16, 16, 16);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.5)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        context.fillStyle = gradient;
        context.fillRect(0, 0, 32, 32);
        
        const starTexture = new THREE.CanvasTexture(canvas);
        
        const material = new THREE.PointsMaterial({
            color: 0xFFFFFF,
            size: 2,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending,
            map: starTexture,
            sizeAttenuation: true
        });
        
        const stardust = new THREE.Points(geometry, material);
        this.scene.add(stardust);
        
        this.particleSystems.set('stardust', {
            particles: stardust,
            material,
            geometry,
            velocities
        });
    }
    
    // 为行星创建大气光晕
    createAtmosphere(planet, color = 0x4488FF) {
        const radius = planet.data.displayRadius;
        
        // 大气几何体
        const atmosphereGeometry = new THREE.SphereGeometry(radius * 1.05, 32, 32);
        
        const atmosphereMaterial = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0.0 },
                color: { value: new THREE.Color(color) }
            },
            vertexShader: `
                varying vec3 vNormal;
                varying vec3 vPosition;
                
                void main() {
                    vNormal = normalize(normalMatrix * normal);
                    vPosition = position;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float time;
                uniform vec3 color;
                varying vec3 vNormal;
                varying vec3 vPosition;
                
                void main() {
                    float fresnel = pow(1.0 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
                    float pulse = sin(time * 2.0) * 0.1 + 0.9;
                    
                    gl_FragColor = vec4(color, fresnel * 0.3 * pulse);
                }
            `,
            transparent: true,
            blending: THREE.AdditiveBlending,
            side: THREE.BackSide
        });
        
        const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
        planet.mesh.add(atmosphere);
        
        return {
            mesh: atmosphere,
            material: atmosphereMaterial
        };
    }
    
    // 创建彗星尾巴效果
    createCometTail(startPos, endPos, particleCount = 200) {
        const geometry = new THREE.BufferGeometry();
        
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);
        
        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            const t = i / particleCount;
            
            // 沿着尾巴路径分布
            const x = THREE.MathUtils.lerp(startPos.x, endPos.x, t) + (Math.random() - 0.5) * 2;
            const y = THREE.MathUtils.lerp(startPos.y, endPos.y, t) + (Math.random() - 0.5) * 2;
            const z = THREE.MathUtils.lerp(startPos.z, endPos.z, t) + (Math.random() - 0.5) * 2;
            
            positions[i3] = x;
            positions[i3 + 1] = y;
            positions[i3 + 2] = z;
            
            // 颜色从白色渐变到透明
            const alpha = 1.0 - t;
            colors[i3] = 0.8 + Math.random() * 0.2;
            colors[i3 + 1] = 0.9 + Math.random() * 0.1;
            colors[i3 + 2] = 1.0;
            
            sizes[i] = (1.0 - t) * 3 + 0.5;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        const material = new THREE.PointsMaterial({
            size: 2,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending,
            vertexColors: true
        });
        
        const cometTail = new THREE.Points(geometry, material);
        this.scene.add(cometTail);
        
        return cometTail;
    }
    
    // 创建粒子纹理
    createParticleTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 32;
        
        const ctx = canvas.getContext('2d');
        const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
        gradient.addColorStop(0, 'rgba(255,255,255,1)');
        gradient.addColorStop(0.5, 'rgba(255,255,255,0.5)');
        gradient.addColorStop(1, 'rgba(255,255,255,0)');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 32, 32);
        
        const texture = new THREE.Texture(canvas);
        texture.needsUpdate = true;
        
        return texture;
    }
    
    // 更新粒子系统
    update(deltaTime) {
        // 更新太阳耀斑
        if (this.particleSystems.has('sunFlares')) {
            const sunFlares = this.particleSystems.get('sunFlares');
            sunFlares.time += deltaTime;
            sunFlares.material.uniforms.time.value = sunFlares.time;
            
            // 旋转粒子系统
            sunFlares.particles.rotation.y += deltaTime * 0.1;
        }
        
        // 更新星尘
        if (this.particleSystems.has('stardust')) {
            const stardust = this.particleSystems.get('stardust');
            const positions = stardust.geometry.attributes.position.array;
            const velocities = stardust.velocities;
            
            for (let i = 0; i < positions.length; i += 3) {
                positions[i] += velocities[i] * deltaTime;
                positions[i + 1] += velocities[i + 1] * deltaTime;
                positions[i + 2] += velocities[i + 2] * deltaTime;
                
                // 边界检查
                if (Math.abs(positions[i]) > 500) velocities[i] *= -1;
                if (Math.abs(positions[i + 1]) > 500) velocities[i + 1] *= -1;
                if (Math.abs(positions[i + 2]) > 500) velocities[i + 2] *= -1;
            }
            
            stardust.geometry.attributes.position.needsUpdate = true;
        }
    }
    
    // 设置粒子数量
    setParticleCount(count) {
        if (!this.scene) {
            console.warn('ParticleSystem: scene is null, cannot set particle count');
            return;
        }
        
        this.targetParticleCount = count;
        
        // 重新创建粒子系统
        this.particleSystems.forEach((system, name) => {
            if (system.particles) {
                this.scene.remove(system.particles);
                system.geometry.dispose();
                system.material.dispose();
            }
        });
        this.particleSystems.clear();
        
        // 根据名称重新创建适当的粒子系统
        this.createSunFlares();
        this.createStardust();
    }
    
    // 显示粒子系统
    show() {
        this.particleSystems.forEach((system) => {
            if (system.particles) {
                system.particles.visible = true;
            }
        });
    }
    
    // 隐藏粒子系统
    hide() {
        this.particleSystems.forEach((system) => {
            if (system.particles) {
                system.particles.visible = false;
            }
        });
    }
    
    // 清理资源
    dispose() {
        this.particleSystems.forEach((system, name) => {
            if (system.particles) {
                this.scene.remove(system.particles);
            }
            if (system.geometry) {
                system.geometry.dispose();
            }
            if (system.material) {
                system.material.dispose();
            }
        });
        this.particleSystems.clear();
    }
}