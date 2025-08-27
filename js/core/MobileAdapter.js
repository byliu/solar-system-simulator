/**
 * 移动设备适配器
 * 处理触摸控制、响应式布局、性能优化
 */
class MobileAdapter {
    constructor(solarSystem, controls) {
        this.solarSystem = solarSystem;
        this.controls = controls;
        this.touchSupported = 'ontouchstart' in window;
        
        // 响应式断点 - 必须在检测方法之前定义
        this.breakpoints = {
            mobile: 768,
            tablet: 1024,
            desktop: 1200
        };
        
        // 现在可以安全调用检测方法
        this.isMobile = this.detectMobile();
        this.isTablet = this.detectTablet();
        
        // 触摸状态
        this.touchState = {
            touching: false,
            pinching: false,
            rotating: false,
            lastTouches: [],
            startDistance: 0,
            startRotation: 0
        };
        
        // 移动端优化设置
        this.mobileSettings = {
            reducedParticles: true,
            lowerQualityTextures: true,
            reducedStarField: true,
            simplifiedMaterials: true,
            limitedAnimations: this.isMobile,
            touchFeedback: true
        };
        
        this.init();
    }
    
    detectMobile() {
        const userAgent = navigator.userAgent;
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent) ||
               window.innerWidth <= this.breakpoints.mobile;
    }
    
    detectTablet() {
        return /iPad|Android.*tablet|Tablet/i.test(navigator.userAgent) ||
               (window.innerWidth > this.breakpoints.mobile && 
                window.innerWidth <= this.breakpoints.tablet);
    }
    
    init() {
        if (this.isMobile || this.touchSupported) {
            this.setupTouchControls();
            this.applyMobileOptimizations();
            this.setupMobileUI();
        }
        
        this.setupResponsiveLayout();
        this.addOrientationHandling();
    }
    
    setupTouchControls() {
        const canvas = this.solarSystem.renderer.domElement;
        
        // 阻止默认的触摸行为
        canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
        canvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
        canvas.addEventListener('touchend', (e) => e.preventDefault(), { passive: false });
        
        // 触摸开始
        canvas.addEventListener('touchstart', (event) => {
            this.handleTouchStart(event);
        });
        
        // 触摸移动
        canvas.addEventListener('touchmove', (event) => {
            this.handleTouchMove(event);
        });
        
        // 触摸结束
        canvas.addEventListener('touchend', (event) => {
            this.handleTouchEnd(event);
        });
        
        // 长按检测
        this.setupLongPress();
    }
    
    handleTouchStart(event) {
        const touches = Array.from(event.touches);
        this.touchState.lastTouches = touches;
        this.touchState.touching = true;
        
        if (touches.length === 1) {
            // 单指触摸 - 模拟鼠标点击
            this.simulateMouseEvent('mousedown', touches[0]);
        } else if (touches.length === 2) {
            // 双指触摸 - 缩放和旋转
            this.touchState.pinching = true;
            this.touchState.startDistance = this.getTouchDistance(touches[0], touches[1]);
            this.touchState.startRotation = this.getTouchAngle(touches[0], touches[1]);
        }
        
        // 触摸反馈
        if (this.mobileSettings.touchFeedback) {
            this.provideTouchFeedback();
        }
    }
    
    handleTouchMove(event) {
        const touches = Array.from(event.touches);
        
        if (touches.length === 1 && this.touchState.lastTouches.length === 1) {
            // 单指拖拽 - 旋转视角
            const touch = touches[0];
            const lastTouch = this.touchState.lastTouches[0];
            
            const deltaX = touch.clientX - lastTouch.clientX;
            const deltaY = touch.clientY - lastTouch.clientY;
            
            // 模拟鼠标移动
            this.simulateMouseDrag(deltaX, deltaY);
            
        } else if (touches.length === 2 && this.touchState.pinching) {
            // 双指操作 - 缩放和旋转
            const currentDistance = this.getTouchDistance(touches[0], touches[1]);
            const currentRotation = this.getTouchAngle(touches[0], touches[1]);
            
            // 缩放
            const zoomFactor = currentDistance / this.touchState.startDistance;
            this.handlePinchZoom(zoomFactor);
            
            // 旋转（可选）
            const rotationDelta = currentRotation - this.touchState.startRotation;
            if (Math.abs(rotationDelta) > 0.1) {
                this.handleRotation(rotationDelta);
            }
        }
        
        this.touchState.lastTouches = touches;
    }
    
    handleTouchEnd(event) {
        const touches = Array.from(event.touches);
        
        if (touches.length === 0) {
            // 所有触摸结束
            if (this.touchState.lastTouches.length === 1 && !this.touchState.moved) {
                // 单指轻点 - 模拟点击
                this.simulateMouseEvent('click', this.touchState.lastTouches[0]);
            }
            
            this.resetTouchState();
        } else if (touches.length === 1 && this.touchState.pinching) {
            // 从双指变单指
            this.touchState.pinching = false;
        }
        
        this.touchState.lastTouches = touches;
    }
    
    setupLongPress() {
        let longPressTimer = null;
        const canvas = this.solarSystem.renderer.domElement;
        
        canvas.addEventListener('touchstart', (event) => {
            if (event.touches.length === 1) {
                longPressTimer = setTimeout(() => {
                    this.handleLongPress(event.touches[0]);
                }, 800); // 800ms长按
            }
        });
        
        canvas.addEventListener('touchend', () => {
            if (longPressTimer) {
                clearTimeout(longPressTimer);
                longPressTimer = null;
            }
        });
        
        canvas.addEventListener('touchmove', () => {
            if (longPressTimer) {
                clearTimeout(longPressTimer);
                longPressTimer = null;
            }
        });
    }
    
    handleLongPress(touch) {
        // 长按显示上下文菜单或详细信息
        this.showContextMenu(touch.clientX, touch.clientY);
        this.provideTouchFeedback('long');
    }
    
    simulateMouseEvent(type, touch) {
        const mouseEvent = new MouseEvent(type, {
            clientX: touch.clientX,
            clientY: touch.clientY,
            bubbles: true,
            cancelable: true
        });
        
        this.solarSystem.renderer.domElement.dispatchEvent(mouseEvent);
    }
    
    simulateMouseDrag(deltaX, deltaY) {
        // 直接控制相机旋转
        if (this.solarSystem.orbitControls) {
            const controls = this.solarSystem.orbitControls;
            controls.azimuthalAngle -= deltaX * 0.01;
            controls.polarAngle -= deltaY * 0.01;
            controls.update();
        }
    }
    
    handlePinchZoom(zoomFactor) {
        if (this.solarSystem.orbitControls) {
            const controls = this.solarSystem.orbitControls;
            const newDistance = controls.target.distanceTo(controls.object.position) / zoomFactor;
            
            // 限制缩放范围
            const minDistance = 10;
            const maxDistance = 500;
            
            if (newDistance > minDistance && newDistance < maxDistance) {
                const direction = new THREE.Vector3()
                    .subVectors(controls.object.position, controls.target)
                    .normalize();
                
                controls.object.position.copy(controls.target)
                    .add(direction.multiplyScalar(newDistance));
                
                controls.update();
            }
        }
    }
    
    handleRotation(rotationDelta) {
        // 处理双指旋转
        if (this.solarSystem.orbitControls) {
            this.solarSystem.orbitControls.azimuthalAngle += rotationDelta;
            this.solarSystem.orbitControls.update();
        }
    }
    
    getTouchDistance(touch1, touch2) {
        const dx = touch1.clientX - touch2.clientX;
        const dy = touch1.clientY - touch2.clientY;
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    getTouchAngle(touch1, touch2) {
        const dx = touch1.clientX - touch2.clientX;
        const dy = touch1.clientY - touch2.clientY;
        return Math.atan2(dy, dx);
    }
    
    resetTouchState() {
        this.touchState = {
            touching: false,
            pinching: false,
            rotating: false,
            lastTouches: [],
            startDistance: 0,
            startRotation: 0,
            moved: false
        };
    }
    
    provideTouchFeedback(type = 'tap') {
        // 触觉反馈
        if (navigator.vibrate) {
            if (type === 'tap') {
                navigator.vibrate(50);
            } else if (type === 'long') {
                navigator.vibrate([100, 50, 100]);
            }
        }
        
        // 视觉反馈
        this.showTouchRipple();
    }
    
    showTouchRipple() {
        // 创建触摸水波纹效果
        const ripple = document.createElement('div');
        ripple.className = 'touch-ripple';
        ripple.style.cssText = `
            position: fixed;
            width: 20px;
            height: 20px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            transform: translate(-50%, -50%) scale(0);
            animation: ripple 0.6s ease-out;
            pointer-events: none;
            z-index: 9999;
        `;
        
        // 添加动画样式
        if (!document.getElementById('ripple-style')) {
            const style = document.createElement('style');
            style.id = 'ripple-style';
            style.textContent = `
                @keyframes ripple {
                    to {
                        transform: translate(-50%, -50%) scale(4);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    }
    
    applyMobileOptimizations() {
        if (!this.isMobile) return;
        
        // 降低粒子数量
        if (this.mobileSettings.reducedParticles && this.solarSystem.particleSystem) {
            this.solarSystem.particleSystem.setParticleCount(500); // 从1000降低到500
        }
        
        // 简化星空
        if (this.mobileSettings.reducedStarField) {
            // 减少星星数量
            this.reduceStarField();
        }
        
        // 使用较低质量的纹理
        if (this.mobileSettings.lowerQualityTextures) {
            this.optimizeTextures();
        }
        
        // 简化材质
        if (this.mobileSettings.simplifiedMaterials) {
            this.simplifyMaterials();
        }
    }
    
    setupMobileUI() {
        // 调整UI元素大小
        const controlPanel = document.querySelector('.control-panel');
        if (controlPanel && this.isMobile) {
            controlPanel.style.fontSize = '14px';
            controlPanel.style.padding = '8px';
            
            // 调整按钮大小
            const buttons = controlPanel.querySelectorAll('button');
            buttons.forEach(button => {
                button.style.minHeight = '44px'; // iOS推荐的最小触摸尺寸
                button.style.padding = '8px 12px';
                button.style.fontSize = '14px';
            });
        }
        
        // 添加移动端特定的控制提示
        this.showMobileInstructions();
    }
    
    setupResponsiveLayout() {
        // 监听窗口大小变化
        window.addEventListener('resize', () => {
            this.handleResize();
        });
        
        // 初始布局调整
        this.handleResize();
    }
    
    handleResize() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        
        // 更新渲染器大小
        if (this.solarSystem.renderer) {
            this.solarSystem.renderer.setSize(width, height);
        }
        
        // 更新相机纵横比
        if (this.solarSystem.camera) {
            this.solarSystem.camera.aspect = width / height;
            this.solarSystem.camera.updateProjectionMatrix();
        }
        
        // 调整UI布局
        this.adjustUILayout(width, height);
    }
    
    adjustUILayout(width, height) {
        const controlPanel = document.querySelector('.control-panel');
        const infoPanel = document.querySelector('.info-panel');
        
        if (width <= this.breakpoints.mobile) {
            // 移动端布局
            if (controlPanel) {
                controlPanel.style.position = 'fixed';
                controlPanel.style.bottom = '0';
                controlPanel.style.left = '0';
                controlPanel.style.right = '0';
                controlPanel.style.width = '100%';
                controlPanel.style.height = 'auto';
                controlPanel.style.maxHeight = '40vh';
                controlPanel.style.overflowY = 'auto';
            }
            
            if (infoPanel) {
                infoPanel.style.position = 'fixed';
                infoPanel.style.top = '60px';
                infoPanel.style.left = '0';
                infoPanel.style.right = '0';
                infoPanel.style.height = 'auto';
                infoPanel.style.maxHeight = '30vh';
            }
        } else {
            // 桌面布局 - 恢复到CSS grid布局
            if (controlPanel) {
                controlPanel.style.position = '';
                controlPanel.style.top = '';
                controlPanel.style.left = '';
                controlPanel.style.width = '';
                controlPanel.style.height = '';
                controlPanel.style.maxHeight = '';
                controlPanel.style.bottom = '';
                controlPanel.style.right = '';
            }
            
            if (infoPanel) {
                infoPanel.style.position = '';
                infoPanel.style.bottom = '';
                infoPanel.style.left = '';
                infoPanel.style.right = '';
                infoPanel.style.top = '';
                infoPanel.style.height = '';
                infoPanel.style.maxHeight = '';
            }
        }
    }
    
    addOrientationHandling() {
        // 监听屏幕方向变化
        window.addEventListener('orientationchange', () => {
            setTimeout(() => {
                this.handleResize();
                this.showOrientationTip();
            }, 500); // 延迟以确保方向变化完成
        });
    }
    
    showOrientationTip() {
        if (!this.isMobile) return;
        
        const isLandscape = window.innerWidth > window.innerHeight;
        
        if (isLandscape) {
            this.controls.showToast('横屏模式下体验更佳！', 2000);
        }
    }
    
    showMobileInstructions() {
        if (!this.isMobile) return;
        
        const instructions = `
            <div style="background: rgba(0,0,0,0.9); color: white; padding: 15px; border-radius: 10px; margin: 10px;">
                <h3 style="margin: 0 0 10px 0;">📱 移动端操作指南</h3>
                <p style="margin: 5px 0;">• 单指拖拽：旋转视角</p>
                <p style="margin: 5px 0;">• 双指缩放：放大缩小</p>
                <p style="margin: 5px 0;">• 轻点：选择行星</p>
                <p style="margin: 5px 0;">• 长按：显示详细信息</p>
                <button onclick="this.parentElement.remove()" style="
                    background: #007AFF; color: white; border: none; 
                    padding: 8px 16px; border-radius: 5px; margin-top: 10px;
                ">知道了</button>
            </div>
        `;
        
        const instructionDiv = document.createElement('div');
        instructionDiv.innerHTML = instructions;
        instructionDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            z-index: 10000;
        `;
        
        document.body.appendChild(instructionDiv);
        
        // 5秒后自动关闭
        setTimeout(() => {
            if (instructionDiv.parentElement) {
                instructionDiv.remove();
            }
        }, 5000);
    }
    
    showContextMenu(x, y) {
        // 显示上下文菜单
        const menu = document.createElement('div');
        menu.style.cssText = `
            position: fixed;
            left: ${x}px;
            top: ${y}px;
            background: rgba(0, 0, 0, 0.9);
            color: white;
            border-radius: 8px;
            padding: 10px;
            z-index: 10000;
            font-size: 14px;
        `;
        
        menu.innerHTML = `
            <div style="padding: 5px 0; cursor: pointer;" onclick="this.parentElement.remove()">📊 性能信息</div>
            <div style="padding: 5px 0; cursor: pointer;" onclick="this.parentElement.remove()">🔧 设置</div>
            <div style="padding: 5px 0; cursor: pointer;" onclick="this.parentElement.remove()">❓ 帮助</div>
        `;
        
        document.body.appendChild(menu);
        
        // 点击其他地方关闭菜单
        setTimeout(() => {
            document.addEventListener('click', () => {
                if (menu.parentElement) {
                    menu.remove();
                }
            }, { once: true });
        }, 100);
    }
    
    // 性能优化方法
    reduceStarField() {
        // 减少星星数量
        if (this.solarSystem.starField) {
            const starGeometry = this.solarSystem.starField.geometry;
            const positions = starGeometry.attributes.position.array;
            const reducedPositions = new Float32Array(positions.length / 2);
            
            for (let i = 0; i < reducedPositions.length; i++) {
                reducedPositions[i] = positions[i * 2];
            }
            
            starGeometry.setAttribute('position', new THREE.BufferAttribute(reducedPositions, 3));
        }
    }
    
    optimizeTextures() {
        // 降低纹理分辨率
        const textureManager = this.solarSystem.textureManager;
        if (textureManager && textureManager.setTextureSize) {
            textureManager.setTextureSize(256); // 从512降低到256
        }
    }
    
    simplifyMaterials() {
        // 使用更简单的材质
        this.solarSystem.planets.forEach(planet => {
            if (planet.mesh && planet.mesh.material) {
                const material = planet.mesh.material;
                
                // 禁用一些高消耗的特性
                if (material.normalMap) {
                    material.normalMap = null;
                }
                if (material.roughnessMap) {
                    material.roughnessMap = null;
                }
                
                material.needsUpdate = true;
            }
        });
    }
    
    // 获取设备信息
    getDeviceInfo() {
        return {
            isMobile: this.isMobile,
            isTablet: this.isTablet,
            touchSupported: this.touchSupported,
            screenSize: {
                width: window.innerWidth,
                height: window.innerHeight
            },
            pixelRatio: window.devicePixelRatio || 1,
            userAgent: navigator.userAgent,
            optimizations: this.mobileSettings
        };
    }
}