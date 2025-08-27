/**
 * 行星类
 * 负责单个行星的3D模型创建和动画
 */
class Planet {
    constructor(data, textureManager = null) {
        this.data = data;
        this.mesh = null;
        this.angle = 0; // 当前轨道角度
        this.rotationAngle = 0; // 自转角度
        this.textureManager = textureManager;
        
        // 不在构造函数中调用异步方法
        // this.createMesh() 将在外部调用
    }
    
    async createMesh() {
        // 创建行星几何体
        const geometry = new THREE.SphereGeometry(this.data.displayRadius, 64, 32); // 增加细节
        
        let material;
        
        // 尝试加载纹理材质
        if (this.textureManager) {
            try {
                material = await this.textureManager.createPlanetMaterial(this.data.nameEn.toLowerCase(), this.data);
            } catch (error) {
                console.warn(`创建 ${this.data.name} 纹理材质失败，使用基础材质:`, error);
                material = this.createBasicMaterial();
            }
        } else {
            material = this.createBasicMaterial();
        }
        
        // 创建网格
        this.mesh = new THREE.Mesh(geometry, material);
        
        // 设置初始位置
        this.updatePosition();
        
        // 存储数据引用
        this.mesh.userData = {
            type: 'planet',
            name: this.data.name,
            data: this.data
        };
        
        // 启用阴影
        this.mesh.castShadow = true;
        this.mesh.receiveShadow = true;
    }
    
    createBasicMaterial() {
        return new THREE.MeshStandardMaterial({
            color: this.data.color,
            roughness: 0.7,
            metalness: 0.1
        });
    }
    
    update(deltaTime) {
        // 更新公转
        this.angle += this.data.orbitSpeed * deltaTime;
        this.updatePosition();
        
        // 更新自转
        this.rotationAngle += this.data.rotationSpeed * deltaTime;
        this.mesh.rotation.y = this.rotationAngle;
        
        // 处理特殊情况：天王星的轴倾斜
        if (this.data.tilt) {
            this.mesh.rotation.z = THREE.MathUtils.degToRad(this.data.tilt);
        }
        
        // 更新选中状态动画
        this.updateSelectionAnimations(deltaTime);
    }
    
    updateSelectionAnimations(deltaTime) {
        // 更新脉冲动画
        if (this.mesh.userData.pulseAnimation) {
            const time = Date.now() * 0.003;
            const scale = 1 + Math.sin(time) * 0.1;
            this.mesh.scale.setScalar(scale);
        }
        
        // 更新选择环旋转
        if (this.mesh.userData.selectionRing) {
            this.mesh.userData.ringRotation += deltaTime * 2;
            this.mesh.userData.selectionRing.rotation.z = this.mesh.userData.ringRotation;
            
            // 透明度脉冲
            const opacity = 0.5 + Math.sin(Date.now() * 0.005) * 0.3;
            this.mesh.userData.selectionRing.material.opacity = opacity;
        }
    }
    
    updatePosition() {
        // 简化的圆形轨道
        const x = Math.cos(this.angle) * this.data.displayDistance;
        const z = Math.sin(this.angle) * this.data.displayDistance;
        
        this.mesh.position.set(x, 0, z);
    }
    
    reset() {
        this.angle = 0;
        this.rotationAngle = 0;
        this.updatePosition();
        this.mesh.rotation.y = 0;
        
        // 重新设置特殊倾斜
        if (this.data.tilt) {
            this.mesh.rotation.z = THREE.MathUtils.degToRad(this.data.tilt);
        }
    }
    
    // 获取世界坐标位置
    getWorldPosition() {
        const position = new THREE.Vector3();
        this.mesh.getWorldPosition(position);
        return position;
    }
    
    // 设置选中状态
    setSelected(selected) {
        if (selected) {
            // 添加选中效果 - 发光边框
            this.mesh.material.emissive.setHex(0x666666);
            this.addSelectionRing();
            
            // 添加脉冲动画
            this.mesh.userData.originalScale = this.mesh.scale.clone();
            this.mesh.userData.pulseAnimation = true;
        } else {
            // 移除选中效果
            this.mesh.material.emissive.setHex(0x000000);
            this.removeSelectionRing();
            
            // 恢复原始大小
            if (this.mesh.userData.originalScale) {
                this.mesh.scale.copy(this.mesh.userData.originalScale);
                this.mesh.userData.pulseAnimation = false;
            }
        }
    }
    
    // 添加选择指示环
    addSelectionRing() {
        if (this.mesh.userData.selectionRing) return;
        
        const ringGeometry = new THREE.RingGeometry(
            this.data.displayRadius * 1.5,
            this.data.displayRadius * 1.7,
            32
        );
        
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: 0xFFD700,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });
        
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = Math.PI / 2;
        this.mesh.add(ring);
        
        this.mesh.userData.selectionRing = ring;
        
        // 旋转动画
        this.mesh.userData.ringRotation = 0;
    }
    
    // 移除选择指示环
    removeSelectionRing() {
        if (this.mesh.userData.selectionRing) {
            this.mesh.remove(this.mesh.userData.selectionRing);
            this.mesh.userData.selectionRing.geometry.dispose();
            this.mesh.userData.selectionRing.material.dispose();
            this.mesh.userData.selectionRing = null;
        }
    }
    
    // 清理资源
    dispose() {
        if (this.mesh) {
            if (this.mesh.geometry) {
                this.mesh.geometry.dispose();
            }
            if (this.mesh.material) {
                this.mesh.material.dispose();
            }
        }
    }
}

/**
 * 行星信息显示类
 * 负责显示选中行星的详细信息
 */
class PlanetInfoDisplay {
    constructor(container) {
        this.container = container;
    }
    
    showInfo(planetData) {
        const html = `
            <h2>🪐 ${planetData.name} (${planetData.nameEn})</h2>
            <div class="planet-details">
                <div class="planet-description">
                    <p>${planetData.description}</p>
                </div>
                <div class="planet-facts">
                    <h3>🌟 有趣事实：</h3>
                    <ul>
                        ${planetData.facts.map(fact => `<li>${fact}</li>`).join('')}
                    </ul>
                </div>
                <div class="planet-data">
                    <h3>📊 基本数据：</h3>
                    <div class="data-grid">
                        <div class="data-item">
                            <span class="data-label">公转周期：</span>
                            <span class="data-value">${planetData.orbitPeriod} 天</span>
                        </div>
                        <div class="data-item">
                            <span class="data-label">自转周期：</span>
                            <span class="data-value">${Math.abs(planetData.rotationPeriod)} 天</span>
                        </div>
                        <div class="data-item">
                            <span class="data-label">距离太阳：</span>
                            <span class="data-value">${planetData.distance} 百万公里</span>
                        </div>
                        <div class="data-item">
                            <span class="data-label">半径：</span>
                            <span class="data-value">${planetData.radius} 公里</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        this.container.innerHTML = html;
        this.container.classList.add('fade-in');
    }
    
    showSunInfo(sunData) {
        const html = `
            <h2>☀️ ${sunData.name} (${sunData.nameEn})</h2>
            <div class="planet-details">
                <div class="planet-description">
                    <p>${sunData.description}</p>
                </div>
                <div class="planet-facts">
                    <h3>🌟 有趣事实：</h3>
                    <ul>
                        ${sunData.facts.map(fact => `<li>${fact}</li>`).join('')}
                    </ul>
                </div>
                <div class="planet-data">
                    <h3>📊 基本数据：</h3>
                    <div class="data-grid">
                        <div class="data-item">
                            <span class="data-label">半径：</span>
                            <span class="data-value">${sunData.radius} 公里</span>
                        </div>
                        <div class="data-item">
                            <span class="data-label">表面温度：</span>
                            <span class="data-value">5,500°C</span>
                        </div>
                        <div class="data-item">
                            <span class="data-label">质量：</span>
                            <span class="data-value">太阳系总质量的99.86%</span>
                        </div>
                        <div class="data-item">
                            <span class="data-label">年龄：</span>
                            <span class="data-value">约46亿年</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        this.container.innerHTML = html;
        this.container.classList.add('fade-in');
    }
    
    showWelcome() {
        const html = `
            <h2>🌟 欢迎来到太阳系探索器</h2>
            <div class="welcome-content">
                <p>点击任意天体了解更多信息！</p>
                <div class="quick-tips">
                    <h3>🎮 操作提示：</h3>
                    <ul>
                        <li>🖱️ 拖拽鼠标旋转视角</li>
                        <li>🔍 滚轮缩放远近</li>
                        <li>⏯️ 使用控制面板调节时间速度</li>
                        <li>🪐 点击行星查看详细信息</li>
                    </ul>
                </div>
            </div>
        `;
        
        this.container.innerHTML = html;
    }
}