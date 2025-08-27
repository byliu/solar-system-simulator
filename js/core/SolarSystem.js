/**
 * 太阳系核心类
 * 负责Three.js场景的创建和管理
 */
class SolarSystem {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        
        // 太阳系天体
        this.sun = null;
        this.planets = new Map();
        this.orbits = new Map();
        
        // 动画和时间
        this.animationId = null;
        this.clock = new THREE.Clock();
        this.timeSpeed = 1;
        this.isPaused = false;
        this.totalTime = 0; // 累计时间
        this.realTimeStart = Date.now(); // 真实开始时间
        
        // 设置选项
        this.showOrbits = true;
        this.showLabels = true;
        this.realisticScale = false;
        
        // 选中的天体
        this.selectedPlanet = null;
        
        // 相机模式
        this.cameraMode = 'free'; // 'free', 'follow', 'orbit'
        this.followTarget = null;
        
        // 纹理管理器
        this.textureManager = new TextureManager();
        
        // 粒子系统
        this.particleSystem = null;
        
        // 标签系统
        this.labelSystem = null;
        
        // 音效系统
        this.audioSystem = typeof AudioSystem !== 'undefined' ? new AudioSystem() : null;
        
        // 性能监控系统
        this.performanceMonitor = typeof PerformanceMonitor !== 'undefined' ? new PerformanceMonitor() : null;
        
        // 移动设备适配器
        this.mobileAdapter = null;
        
        // 设置面板
        this.settingsPanel = null;
        
        // 初始化Promise
        this.initPromise = this.init();
    }
    
    async init() {
        this.createScene();
        this.createCamera();
        this.createRenderer();
        this.createControls();
        this.createLighting();
        this.createStarField();
        await this.createSolarSystem();
        
        // 初始化粒子系统
        this.particleSystem = new ParticleSystem(this.scene);
        this.createParticleEffects();
        
        // 初始化标签系统
        if (typeof LabelSystem !== 'undefined') {
            this.labelSystem = new LabelSystem(this.scene, this.camera, this.renderer);
            this.setupLabels();
        }
        
        // 初始化移动设备适配器
        if (typeof MobileAdapter !== 'undefined') {
            this.mobileAdapter = new MobileAdapter(this, null); // Controls将在后面初始化
        }
        
        // 开始渲染循环
        this.animate();
    }
    
    createScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000000);
    }
    
    createCamera() {
        const width = this.container.clientWidth;
        const height = this.container.clientHeight;
        
        this.camera = new THREE.PerspectiveCamera(
            75, // fov
            width / height, // aspect
            0.1, // near
            10000 // far
        );
        
        // 设置相机初始位置
        this.camera.position.set(0, 50, 100);
        this.camera.lookAt(0, 0, 0);
    }
    
    createRenderer() {
        // Check if canvas exists, if not create one
        let canvas = this.container.querySelector('#three-canvas');
        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.id = 'three-canvas';
            canvas.style.display = 'block';
            this.container.appendChild(canvas);
        }
        
        this.renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            antialias: true,
            alpha: true
        });
        
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        // 色彩空间设置
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 0.5;
    }
    
    createControls() {
        // 确保OrbitControls正确加载
        if (typeof THREE.OrbitControls === 'undefined') {
            console.warn('OrbitControls未从CDN加载，使用备用版本');
        }
        
        try {
            this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        } catch (error) {
            console.error('创建OrbitControls失败:', error);
            return;
        }
        
        // 优化控制设置
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.08; // 增加阻尼，更平滑
        this.controls.enableZoom = true;
        this.controls.enablePan = true;
        this.controls.enableRotate = true;
        
        // 限制相机位置和角度
        this.controls.minDistance = 15; // 最近距离
        this.controls.maxDistance = 300; // 最远距离
        this.controls.maxPolarAngle = Math.PI * 0.8; // 限制垂直角度，避免翻转
        this.controls.minPolarAngle = Math.PI * 0.2;
        
        // 缩放和旋转速度优化
        this.controls.zoomSpeed = 1.2;
        this.controls.rotateSpeed = 0.8;
        this.controls.panSpeed = 1.0;
        
        // 自动旋转功能（可选）
        this.controls.autoRotate = false;
        this.controls.autoRotateSpeed = 0.5;
        
        // 键盘控制
        this.controls.enableKeys = true;
        this.controls.keys = {
            LEFT: 37,   // 左箭头
            UP: 38,     // 上箭头  
            RIGHT: 39,  // 右箭头
            BOTTOM: 40  // 下箭头
        };
    }
    
    createLighting() {
        // 太阳光（方向光）
        const sunLight = new THREE.DirectionalLight(0xffffff, 1.5);
        sunLight.position.set(0, 0, 0);
        sunLight.castShadow = true;
        sunLight.shadow.mapSize.width = 2048;
        sunLight.shadow.mapSize.height = 2048;
        sunLight.shadow.camera.near = 0.5;
        sunLight.shadow.camera.far = 500;
        sunLight.shadow.camera.left = -100;
        sunLight.shadow.camera.right = 100;
        sunLight.shadow.camera.top = 100;
        sunLight.shadow.camera.bottom = -100;
        this.scene.add(sunLight);
        
        // 环境光（微弱照明）
        const ambientLight = new THREE.AmbientLight(0x404040, 0.1);
        this.scene.add(ambientLight);
    }
    
    createStarField() {
        const starGeometry = new THREE.BufferGeometry();
        const starCount = 10000;
        const positions = new Float32Array(starCount * 3);
        
        for (let i = 0; i < starCount * 3; i += 3) {
            // 在球面上随机分布星星
            const radius = Math.random() * 4000 + 1000;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            
            positions[i] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i + 2] = radius * Math.cos(phi);
        }
        
        starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const starMaterial = new THREE.PointsMaterial({
            color: 0xFFFFFF,
            size: 2,
            sizeAttenuation: true
        });
        
        const stars = new THREE.Points(starGeometry, starMaterial);
        this.scene.add(stars);
    }
    
    async createSolarSystem() {
        // 按顺序创建，确保加载进度
        await this.createSun();
        await this.createPlanets();
        this.createOrbits();
        // 粒子效果将在粒子系统初始化后创建
    }
    
    createParticleEffects() {
        // 创建太阳耀斑
        this.particleSystem.createSunFlares();
        
        // 创建背景星尘
        this.particleSystem.createStardust();
        
        // 为地球添加大气层
        const earth = this.planets.get('earth');
        if (earth && earth.mesh) {
            this.earthAtmosphere = this.particleSystem.createAtmosphere(earth, 0x4488FF);
        }
        
        // 为火星添加薄大气层
        const mars = this.planets.get('mars');
        if (mars && mars.mesh) {
            this.marsAtmosphere = this.particleSystem.createAtmosphere(mars, 0xFFAA88);
        }
    }
    
    setupLabels() {
        // 添加太阳标签
        if (this.sun) {
            this.labelSystem.addSunLabel(SOLAR_SYSTEM_DATA.sun, this.sun);
        }
        
        // 添加行星标签
        this.planets.forEach((planet, planetName) => {
            if (planet.mesh) {
                this.labelSystem.addPlanetLabel(planetName, planet.data, planet.mesh);
            }
        });
    }
    
    async createSun() {
        const sunData = SOLAR_SYSTEM_DATA.sun;
        const geometry = new THREE.SphereGeometry(sunData.displayRadius, 64, 32);
        
        let material;
        try {
            material = await this.textureManager.createPlanetMaterial('sun', sunData);
        } catch (error) {
            console.warn('创建太阳纹理失败，使用基础材质:', error);
            material = new THREE.MeshStandardMaterial({
                color: sunData.color,
                emissive: sunData.emissive,
                emissiveIntensity: sunData.emissiveIntensity,
            });
        }
        
        this.sun = new THREE.Mesh(geometry, material);
        this.sun.position.set(0, 0, 0);
        this.sun.userData = { type: 'sun', data: sunData };
        
        // 添加点光源效果
        const pointLight = new THREE.PointLight(0xffffff, 2, 300);
        pointLight.position.set(0, 0, 0);
        this.scene.add(pointLight);
        
        this.scene.add(this.sun);
    }
    
    async createPlanets() {
        const planetNames = Object.keys(SOLAR_SYSTEM_DATA.planets);
        
        // 并行创建所有行星
        const planetPromises = planetNames.map(async (planetName) => {
            const planetData = SOLAR_SYSTEM_DATA.planets[planetName];
            const planet = new Planet(planetData, this.textureManager);
            
            // 等待行星网格创建完成
            await planet.createMesh();
            
            this.planets.set(planetName, planet);
            this.scene.add(planet.mesh);
            
            // 如果有光环（土星）
            if (planetData.hasRings) {
                const rings = this.createRings(planetData);
                planet.mesh.add(rings);
            }
            
            return planet;
        });
        
        // 等待所有行星创建完成
        await Promise.all(planetPromises);
    }
    
    createRings(planetData) {
        const ringGeometry = new THREE.RingGeometry(
            planetData.displayRadius * 1.5,
            planetData.displayRadius * 2.5,
            64
        );
        
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: 0xFAD5A5,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.7
        });
        
        const rings = new THREE.Mesh(ringGeometry, ringMaterial);
        rings.rotation.x = Math.PI / 2; // 水平放置
        
        return rings;
    }
    
    createOrbits() {
        const planetNames = Object.keys(SOLAR_SYSTEM_DATA.planets);
        
        planetNames.forEach(planetName => {
            const planetData = SOLAR_SYSTEM_DATA.planets[planetName];
            const orbitGeometry = new THREE.RingGeometry(
                planetData.displayDistance - 0.1,
                planetData.displayDistance + 0.1,
                64
            );
            
            const orbitMaterial = new THREE.MeshBasicMaterial({
                color: THEME_COLORS.orbit,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.3
            });
            
            const orbit = new THREE.Mesh(orbitGeometry, orbitMaterial);
            orbit.rotation.x = Math.PI / 2; // 水平放置
            orbit.visible = this.showOrbits;
            
            this.orbits.set(planetName, orbit);
            this.scene.add(orbit);
        });
    }
    
    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());
        
        const deltaTime = this.clock.getDelta();
        
        if (!this.isPaused) {
            this.totalTime += deltaTime * this.timeSpeed;
            this.updatePlanets(deltaTime);
            this.updateSun(deltaTime);
            this.updateParticleEffects(deltaTime);
        }
        
        // 更新相机
        this.updateCamera(deltaTime);
        
        if (this.controls && this.cameraMode === 'free') {
            this.controls.update();
        }
        
        // 更新标签位置
        if (this.labelSystem) {
            this.labelSystem.update();
        }
        
        // 更新性能监控
        if (this.performanceMonitor) {
            this.performanceMonitor.update(this.renderer, this.scene);
        }
        
        this.renderer.render(this.scene, this.camera);
    }
    
    updateSun(deltaTime) {
        if (this.sun) {
            this.sun.rotation.y += SOLAR_SYSTEM_DATA.sun.rotationSpeed * this.timeSpeed;
        }
    }
    
    updatePlanets(deltaTime) {
        this.planets.forEach((planet, planetName) => {
            planet.update(deltaTime * this.timeSpeed);
        });
    }
    
    updateParticleEffects(deltaTime) {
        if (this.particleSystem) {
            this.particleSystem.update(deltaTime * this.timeSpeed);
        }
        
        // 更新大气层动画
        if (this.earthAtmosphere) {
            this.earthAtmosphere.material.uniforms.time.value += deltaTime;
        }
        if (this.marsAtmosphere) {
            this.marsAtmosphere.material.uniforms.time.value += deltaTime;
        }
    }
    
    updateCamera(deltaTime) {
        if (this.cameraMode === 'follow' && this.followTarget) {
            this.followPlanet(this.followTarget);
        } else if (this.cameraMode === 'orbit' && this.followTarget) {
            this.orbitAroundTarget(this.followTarget, deltaTime);
        }
    }
    
    // 跟随行星模式
    followPlanet(planet) {
        const planetPosition = planet.getWorldPosition();
        const offset = new THREE.Vector3(
            planet.data.displayRadius * 8,
            planet.data.displayRadius * 5,
            planet.data.displayRadius * 8
        );
        
        // 平滑相机移动
        const targetPosition = planetPosition.clone().add(offset);
        this.camera.position.lerp(targetPosition, 0.02);
        this.camera.lookAt(planetPosition);
    }
    
    // 环绕行星模式
    orbitAroundTarget(planet, deltaTime) {
        const planetPosition = planet.getWorldPosition();
        const distance = planet.data.displayRadius * 12;
        
        // 创建环绕轨道
        if (!this.orbitAngle) this.orbitAngle = 0;
        this.orbitAngle += deltaTime * 0.5; // 环绕速度
        
        const x = planetPosition.x + Math.cos(this.orbitAngle) * distance;
        const y = planetPosition.y + Math.sin(this.orbitAngle * 0.3) * distance * 0.3;
        const z = planetPosition.z + Math.sin(this.orbitAngle) * distance;
        
        this.camera.position.set(x, y, z);
        this.camera.lookAt(planetPosition);
    }
    
    // 设置相机模式
    setCameraMode(mode, target = null) {
        this.cameraMode = mode;
        this.followTarget = target;
        
        if (mode === 'free') {
            this.controls.enabled = true;
            this.orbitAngle = 0;
        } else {
            this.controls.enabled = false;
        }
        
        this.dispatchEvent('cameraModeChange', { mode, target });
    }
    
    // 控制方法
    play() {
        this.isPaused = false;
    }
    
    pause() {
        this.isPaused = true;
    }
    
    reset() {
        this.planets.forEach(planet => {
            planet.reset();
        });
    }
    
    setTimeSpeed(speed) {
        this.timeSpeed = Math.max(0, Math.min(10, speed)); // 限制在0-10倍速
        
        // 广播时间速度变化事件
        this.dispatchEvent('timeSpeedChange', { speed: this.timeSpeed });
    }
    
    // 添加高级时间控制
    fastForward() {
        this.setTimeSpeed(Math.min(10, this.timeSpeed * 2));
    }
    
    slowDown() {
        this.setTimeSpeed(Math.max(0.1, this.timeSpeed * 0.5));
    }
    
    // 获取当前模拟时间信息
    getTimeInfo() {
        const realElapsed = (Date.now() - this.realTimeStart) / 1000; // 秒
        const simulatedDays = this.totalTime * 365; // 模拟天数
        
        return {
            realElapsed,
            simulatedDays,
            timeSpeed: this.timeSpeed,
            isPaused: this.isPaused
        };
    }
    
    // 事件分发器
    dispatchEvent(eventType, data) {
        const event = new CustomEvent(eventType, { detail: data });
        this.container.dispatchEvent(event);
    }
    
    toggleOrbits(show) {
        this.showOrbits = show;
        this.orbits.forEach(orbit => {
            orbit.visible = show;
        });
    }
    
    toggleRealisticScale(realistic) {
        this.realisticScale = realistic;
        // 这里可以实现真实比例切换的逻辑
        // 暂时留空，后续实现
    }
    
    toggleLabels(show) {
        this.showLabels = show;
        if (this.labelSystem) {
            this.labelSystem.setVisible(show);
        }
    }
    
    // 窗口大小改变时的处理
    onWindowResize() {
        const width = this.container.clientWidth;
        const height = this.container.clientHeight;
        
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        
        this.renderer.setSize(width, height);
    }
    
    // 安全的粒子系统方法
    safeSetParticleCount(count) {
        if (this.particleSystem && typeof this.particleSystem.setParticleCount === 'function') {
            this.particleSystem.setParticleCount(count);
            return true;
        }
        console.warn('SolarSystem: particleSystem not ready for setParticleCount');
        return false;
    }
    
    safeShowParticles() {
        if (this.particleSystem && typeof this.particleSystem.show === 'function') {
            this.particleSystem.show();
            return true;
        }
        console.warn('SolarSystem: particleSystem not ready for show');
        return false;
    }
    
    safeHideParticles() {
        if (this.particleSystem && typeof this.particleSystem.hide === 'function') {
            this.particleSystem.hide();
            return true;
        }
        console.warn('SolarSystem: particleSystem not ready for hide');
        return false;
    }
    
    // 检查初始化状态
    isFullyInitialized() {
        return this.scene !== null && 
               this.camera !== null && 
               this.renderer !== null && 
               this.particleSystem !== null;
    }

    // 清理资源
    dispose() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        this.planets.forEach(planet => {
            planet.dispose();
        });
        
        this.renderer.dispose();
    }
}