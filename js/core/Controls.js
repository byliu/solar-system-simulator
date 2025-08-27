/**
 * 控制系统类
 * 负责处理用户交互和UI控制
 */
class SolarSystemControls {
    constructor(solarSystem) {
        this.solarSystem = solarSystem;
        
        // 安全检查并创建信息显示组件
        const planetInfoElement = document.getElementById('planet-info');
        if (planetInfoElement) {
            this.infoDisplay = new PlanetInfoDisplay(planetInfoElement);
        } else {
            console.warn('Controls: planet-info element not found, creating dummy display');
            this.infoDisplay = {
                showWelcome: () => {},
                showPlanetInfo: () => {},
                hide: () => {}
            };
        }
        
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        
        this.isPlaying = false;
        this.currentSpeed = 1;
        this.selectedPlanet = null;
        
        // 教程系统
        this.tutorialSystem = new TutorialSystem(solarSystem, this);
        
        // 设置面板
        this.settingsPanel = null;
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.setupUI();
        this.infoDisplay.showWelcome();
        
        // 初始化设置面板
        this.settingsPanel = new SettingsPanel(
            this.solarSystem,
            this,
            this.solarSystem.audioSystem,
            this.solarSystem.performanceMonitor,
            this.solarSystem.mobileAdapter
        );
        
        // 更新移动适配器的控制引用
        if (this.solarSystem.mobileAdapter) {
            this.solarSystem.mobileAdapter.controls = this;
        }
    }
    
    bindEvents() {
        // 安全检查渲染器和DOM元素
        if (!this.solarSystem.renderer) {
            console.error('Controls: SolarSystem renderer not initialized');
            return;
        }
        
        if (!this.solarSystem.renderer.domElement) {
            console.error('Controls: Renderer domElement not available');
            return;
        }
        
        // 鼠标点击事件
        this.solarSystem.renderer.domElement.addEventListener('click', (event) => {
            this.onMouseClick(event);
        });
        
        // 窗口大小改变
        window.addEventListener('resize', () => {
            this.solarSystem.onWindowResize();
        });
        
        // 键盘事件
        document.addEventListener('keydown', (event) => {
            this.onKeyDown(event);
        });
    }
    
    setupUI() {
        // 安全检查并设置播放/暂停按钮
        const playPauseBtn = document.getElementById('play-pause-btn');
        if (playPauseBtn) {
            playPauseBtn.addEventListener('click', () => {
                this.togglePlayPause();
            });
        }
        
        // 安全检查并设置重置按钮
        const resetBtn = document.getElementById('reset-btn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                this.reset();
            });
        }
        
        // 安全检查并设置时间速度滑块
        const timeSpeedSlider = document.getElementById('time-speed');
        const speedDisplay = document.getElementById('speed-display');
        
        if (timeSpeedSlider && speedDisplay) {
            timeSpeedSlider.addEventListener('input', (event) => {
                const speed = parseFloat(event.target.value);
                this.setTimeSpeed(speed);
                speedDisplay.textContent = `${speed.toFixed(1)}x`;
            });
        }
        
        // 安全检查并设置视角切换按钮
        const freeCameraBtn = document.getElementById('free-camera');
        const followCameraBtn = document.getElementById('follow-camera');
        const orbitCameraBtn = document.getElementById('orbit-camera');
        
        if (freeCameraBtn) {
            freeCameraBtn.addEventListener('click', () => {
                this.setCameraMode('free');
                this.updateCameraButtons();
            });
        }
        
        
        if (followCameraBtn) {
            followCameraBtn.addEventListener('click', () => {
                if (this.selectedPlanet) {
                    this.setCameraMode('follow');
                } else {
                    this.showToast('请先选择一个行星');
                }
                this.updateCameraButtons();
            });
        }
        
        if (orbitCameraBtn) {
            orbitCameraBtn.addEventListener('click', () => {
                if (this.selectedPlanet) {
                    this.setCameraMode('orbit');
                } else {
                    this.showToast('请先选择一个行星');
                }
                this.updateCameraButtons();
            });
        }
        
        // 安全检查并设置显示选项
        const showOrbitsCheckbox = document.getElementById('show-orbits');
        if (showOrbitsCheckbox) {
            showOrbitsCheckbox.addEventListener('change', (event) => {
                this.solarSystem.toggleOrbits(event.target.checked);
            });
        }
        
        const showLabelsCheckbox = document.getElementById('show-labels');
        if (showLabelsCheckbox) {
            showLabelsCheckbox.addEventListener('change', (event) => {
                this.toggleLabels(event.target.checked);
            });
        }
        
        const realisticScaleCheckbox = document.getElementById('realistic-scale');
        if (realisticScaleCheckbox) {
            realisticScaleCheckbox.addEventListener('change', (event) => {
                this.solarSystem.toggleRealisticScale(event.target.checked);
            });
        }
        
        // 安全检查并设置教程、帮助和设置按钮
        const tutorialBtn = document.getElementById('tutorial-btn');
        if (tutorialBtn) {
            tutorialBtn.addEventListener('click', () => {
                if (this.solarSystem.audioSystem) {
                    this.solarSystem.audioSystem.playClickSound();
                }
                this.tutorialSystem.startTutorial();
            });
        }
        
        const helpBtn = document.getElementById('help-btn');
        if (helpBtn) {
            helpBtn.addEventListener('click', () => {
                if (this.solarSystem.audioSystem) {
                    this.solarSystem.audioSystem.playClickSound();
                }
                this.showHelp();
            });
        }
        
        const settingsBtn = document.getElementById('settings-btn');
        if (settingsBtn) {
            settingsBtn.addEventListener('click', () => {
                if (this.solarSystem.audioSystem) {
                    this.solarSystem.audioSystem.playClickSound();
                }
                if (this.settingsPanel) {
                    this.settingsPanel.show();
                }
            });
        }
    }
    
    onMouseClick(event) {
        // 计算鼠标在标准化设备坐标中的位置
        const rect = this.solarSystem.renderer.domElement.getBoundingClientRect();
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        
        // 射线检测
        this.raycaster.setFromCamera(this.mouse, this.solarSystem.camera);
        
        // 检测与太阳和行星的交互
        const intersectables = [this.solarSystem.sun];
        this.solarSystem.planets.forEach(planet => {
            intersectables.push(planet.mesh);
        });
        
        const intersects = this.raycaster.intersectObjects(intersectables);
        
        if (intersects.length > 0) {
            const clickedObject = intersects[0].object;
            this.selectCelestialBody(clickedObject);
        }
    }
    
    selectCelestialBody(object) {
        // 清除之前的选中状态
        if (this.selectedPlanet) {
            this.selectedPlanet.setSelected(false);
            this.solarSystem.labelSystem?.highlightLabel(this.selectedPlanet.data.nameEn.toLowerCase(), false);
        }
        
        const userData = object.userData;
        
        if (userData.type === 'sun') {
            this.solarSystem.audioSystem.playPlanetSelectSound('sun');
            this.infoDisplay.showSunInfo(userData.data);
            this.selectedPlanet = null;
            this.solarSystem.labelSystem?.highlightLabel('sun', true);
        } else if (userData.type === 'planet') {
            // 找到对应的Planet实例
            this.solarSystem.planets.forEach(planet => {
                if (planet.mesh === object) {
                    planet.setSelected(true);
                    this.selectedPlanet = planet;
                    this.infoDisplay.showInfo(userData.data);
                    
                    // 播放行星选择音效和高亮标签
                    const planetType = userData.data.nameEn.toLowerCase();
                    this.solarSystem.audioSystem.playPlanetSelectSound(planetType);
                    this.solarSystem.labelSystem?.highlightLabel(planetType, true);
                }
            });
        }
    }
    
    togglePlayPause() {
        this.isPlaying = !this.isPlaying;
        const playPauseBtn = document.getElementById('play-pause-btn');
        
        if (this.isPlaying) {
            this.solarSystem.play();
            this.solarSystem.audioSystem.playTimeControlSound('play');
            playPauseBtn.textContent = '⏸️ 暂停';
            playPauseBtn.classList.add('playing');
        } else {
            this.solarSystem.pause();
            this.solarSystem.audioSystem.playTimeControlSound('pause');
            playPauseBtn.textContent = '▶️ 播放';
            playPauseBtn.classList.remove('playing');
        }
    }
    
    reset() {
        this.solarSystem.reset();
        
        // 重置UI
        const timeSpeedSlider = document.getElementById('time-speed');
        const speedDisplay = document.getElementById('speed-display');
        timeSpeedSlider.value = 1;
        speedDisplay.textContent = '1.0x';
        this.currentSpeed = 1;
        
        // 清除选中状态
        if (this.selectedPlanet) {
            this.selectedPlanet.setSelected(false);
            this.selectedPlanet = null;
        }
        
        this.infoDisplay.showWelcome();
    }
    
    setTimeSpeed(speed) {
        this.currentSpeed = speed;
        this.solarSystem.setTimeSpeed(speed);
    }
    
    setCameraMode(mode) {
        this.cameraMode = mode;
        
        if (mode === 'free') {
            this.solarSystem.setCameraMode('free');
        } else if (mode === 'follow' && this.selectedPlanet) {
            this.solarSystem.setCameraMode('follow', this.selectedPlanet);
        } else if (mode === 'orbit' && this.selectedPlanet) {
            this.solarSystem.setCameraMode('orbit', this.selectedPlanet);
        }
    }
    
    updateCameraButtons() {
        const freeCameraBtn = document.getElementById('free-camera');
        const followCameraBtn = document.getElementById('follow-camera');
        const orbitCameraBtn = document.getElementById('orbit-camera');
        
        // 清除所有活动状态
        [freeCameraBtn, followCameraBtn, orbitCameraBtn].forEach(btn => {
            btn.classList.remove('active');
        });
        
        // 设置当前活动按钮
        if (this.cameraMode === 'free') {
            freeCameraBtn.classList.add('active');
        } else if (this.cameraMode === 'follow') {
            followCameraBtn.classList.add('active');
        } else if (this.cameraMode === 'orbit') {
            orbitCameraBtn.classList.add('active');
        }
    }
    
    // 显示提示消息
    showToast(message, duration = 3000) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('fade-out');
            setTimeout(() => toast.remove(), 500);
        }, duration);
    }
    
    toggleLabels(show) {
        this.solarSystem.toggleLabels(show);
    }
    
    onKeyDown(event) {
        switch(event.code) {
            case 'Space':
                event.preventDefault();
                this.togglePlayPause();
                break;
            case 'KeyR':
                event.preventDefault();
                this.reset();
                break;
            case 'ArrowUp':
                event.preventDefault();
                this.adjustTimeSpeed(0.1);
                break;
            case 'ArrowDown':
                event.preventDefault();
                this.adjustTimeSpeed(-0.1);
                break;
        }
    }
    
    adjustTimeSpeed(delta) {
        const newSpeed = Math.max(0, Math.min(10, this.currentSpeed + delta));
        const timeSpeedSlider = document.getElementById('time-speed');
        const speedDisplay = document.getElementById('speed-display');
        
        timeSpeedSlider.value = newSpeed;
        speedDisplay.textContent = `${newSpeed.toFixed(1)}x`;
        this.setTimeSpeed(newSpeed);
    }
    
    showHelp() {
        const helpContent = `
            <div class="help-modal">
                <div class="help-content">
                    <h2>🎮 太阳系探索器 - 操作指南</h2>
                    
                    <div class="help-section">
                        <h3>🖱️ 鼠标操作</h3>
                        <ul>
                            <li>左键拖拽：旋转视角</li>
                            <li>滚轮：缩放远近</li>
                            <li>右键拖拽：平移视图</li>
                            <li>点击天体：查看详细信息</li>
                        </ul>
                    </div>
                    
                    <div class="help-section">
                        <h3>⌨️ 键盘快捷键</h3>
                        <ul>
                            <li>空格键：播放/暂停</li>
                            <li>R键：重置场景</li>
                            <li>↑/↓键：调节时间速度</li>
                        </ul>
                    </div>
                    
                    <div class="help-section">
                        <h3>🎛️ 控制面板</h3>
                        <ul>
                            <li>播放控制：启动/暂停动画</li>
                            <li>时间速度：调节行星运行速度</li>
                            <li>视角切换：自由视角或跟随模式</li>
                            <li>显示选项：开关轨道、标签等</li>
                        </ul>
                    </div>
                    
                    <button onclick="this.parentElement.parentElement.remove()" class="btn-primary">知道了</button>
                </div>
            </div>
        `;
        
        const helpModal = document.createElement('div');
        helpModal.innerHTML = helpContent;
        helpModal.className = 'modal-overlay';
        document.body.appendChild(helpModal);
    }
    
    // 添加控制设置方法
    setMouseSensitivity(sensitivity) {
        this.mouseSensitivity = sensitivity;
        // 这里可以调整轨道控制的灵敏度
        if (this.solarSystem.orbitControls) {
            this.solarSystem.orbitControls.rotateSpeed = sensitivity;
            this.solarSystem.orbitControls.zoomSpeed = sensitivity;
        }
    }
    
    setKeyboardShortcuts(enabled) {
        this.keyboardShortcuts = enabled;
    }
    
    setAutoRotate(enabled) {
        this.autoRotate = enabled;
        if (this.solarSystem.orbitControls) {
            this.solarSystem.orbitControls.autoRotate = enabled;
        }
    }
}