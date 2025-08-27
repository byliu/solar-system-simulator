/**
 * 设置面板系统
 * 提供图形质量、音频、控制等设置选项
 */
class SettingsPanel {
    constructor(solarSystem, controls, audioSystem, performanceMonitor, mobileAdapter) {
        this.solarSystem = solarSystem;
        this.controls = controls;
        this.audioSystem = audioSystem;
        this.performanceMonitor = performanceMonitor;
        this.mobileAdapter = mobileAdapter;
        
        // 默认设置
        this.settings = {
            graphics: {
                quality: 'high', // low, medium, high
                antialiasing: true,
                shadows: true,
                particles: true,
                starField: true,
                planetTextures: true,
                atmosphericEffects: true
            },
            audio: {
                enabled: true,
                masterVolume: 0.3,
                uiVolume: 0.5,
                ambientVolume: 0.2,
                effectsVolume: 0.4
            },
            controls: {
                mouseSensitivity: 1.0,
                keyboardShortcuts: true,
                autoRotate: false,
                invertY: false,
                touchSensitivity: 1.0
            },
            display: {
                showFPS: false,
                showLabels: true,
                showOrbits: true,
                showInfo: true,
                fullscreen: false
            },
            accessibility: {
                highContrast: false,
                largeUI: false,
                reducedMotion: false,
                screenReader: false
            },
            advanced: {
                renderDistance: 1000,
                lodDistance: 200,
                particleCount: 1000,
                textureQuality: 'high'
            }
        };
        
        // 从本地存储加载设置
        this.loadSettings();
        
        this.createSettingsModal();
        this.bindEvents();
        this.applyAllSettings();
    }
    
    createSettingsModal() {
        // 创建设置模态框
        this.modal = document.createElement('div');
        this.modal.className = 'settings-modal';
        this.modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: none;
            z-index: 10000;
            overflow-y: auto;
        `;
        
        this.modal.innerHTML = `
            <div class="settings-content" style="
                background: linear-gradient(135deg, #1a1a2e, #16213e);
                border-radius: 15px;
                margin: 20px auto;
                max-width: 800px;
                padding: 30px;
                box-shadow: 0 20px 40px rgba(0,0,0,0.5);
                border: 1px solid rgba(255,255,255,0.1);
            ">
                <div class="settings-header" style="
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 30px;
                    border-bottom: 1px solid rgba(255,255,255,0.2);
                    padding-bottom: 15px;
                ">
                    <h2 style="color: #FFD700; margin: 0; font-size: 24px;">⚙️ 系统设置</h2>
                    <button class="close-btn" style="
                        background: rgba(255,0,0,0.7);
                        border: none;
                        border-radius: 50%;
                        width: 35px;
                        height: 35px;
                        color: white;
                        cursor: pointer;
                        font-size: 18px;
                    ">×</button>
                </div>
                
                <div class="settings-tabs" style="
                    display: flex;
                    margin-bottom: 20px;
                    border-bottom: 1px solid rgba(255,255,255,0.2);
                ">
                    <button class="tab-btn active" data-tab="graphics">🎨 图形</button>
                    <button class="tab-btn" data-tab="audio">🔊 音频</button>
                    <button class="tab-btn" data-tab="controls">🎮 控制</button>
                    <button class="tab-btn" data-tab="display">📺 显示</button>
                    <button class="tab-btn" data-tab="accessibility">♿ 无障碍</button>
                    <button class="tab-btn" data-tab="advanced">🔧 高级</button>
                </div>
                
                <div class="settings-panels">
                    ${this.createGraphicsPanel()}
                    ${this.createAudioPanel()}
                    ${this.createControlsPanel()}
                    ${this.createDisplayPanel()}
                    ${this.createAccessibilityPanel()}
                    ${this.createAdvancedPanel()}
                </div>
                
                <div class="settings-footer" style="
                    margin-top: 30px;
                    padding-top: 20px;
                    border-top: 1px solid rgba(255,255,255,0.2);
                    display: flex;
                    justify-content: space-between;
                    gap: 10px;
                ">
                    <div>
                        <button class="btn-secondary restore-defaults">🔄 恢复默认</button>
                        <button class="btn-secondary export-settings">📤 导出设置</button>
                        <button class="btn-secondary import-settings">📥 导入设置</button>
                    </div>
                    <div>
                        <button class="btn-secondary cancel-btn">取消</button>
                        <button class="btn-primary apply-btn">应用设置</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(this.modal);
        this.addSettingsStyles();
    }
    
    createGraphicsPanel() {
        return `
            <div class="settings-panel active" data-panel="graphics">
                <div class="settings-group">
                    <h3>🎯 渲染质量</h3>
                    <div class="setting-row">
                        <label>图形质量预设:</label>
                        <select id="graphics-quality">
                            <option value="low">低 (流畅优先)</option>
                            <option value="medium">中 (平衡)</option>
                            <option value="high">高 (效果优先)</option>
                            <option value="ultra">极高 (最佳效果)</option>
                        </select>
                    </div>
                    <div class="setting-row">
                        <label>抗锯齿:</label>
                        <input type="checkbox" id="antialiasing" />
                        <span class="toggle-slider"></span>
                    </div>
                    <div class="setting-row">
                        <label>阴影效果:</label>
                        <input type="checkbox" id="shadows" />
                        <span class="toggle-slider"></span>
                    </div>
                </div>
                
                <div class="settings-group">
                    <h3>✨ 视觉效果</h3>
                    <div class="setting-row">
                        <label>粒子效果:</label>
                        <input type="checkbox" id="particles" />
                        <span class="toggle-slider"></span>
                    </div>
                    <div class="setting-row">
                        <label>星空背景:</label>
                        <input type="checkbox" id="starField" />
                        <span class="toggle-slider"></span>
                    </div>
                    <div class="setting-row">
                        <label>行星纹理:</label>
                        <input type="checkbox" id="planetTextures" />
                        <span class="toggle-slider"></span>
                    </div>
                    <div class="setting-row">
                        <label>大气效果:</label>
                        <input type="checkbox" id="atmosphericEffects" />
                        <span class="toggle-slider"></span>
                    </div>
                </div>
            </div>
        `;
    }
    
    createAudioPanel() {
        return `
            <div class="settings-panel" data-panel="audio">
                <div class="settings-group">
                    <h3>🔊 音量控制</h3>
                    <div class="setting-row">
                        <label>启用音效:</label>
                        <input type="checkbox" id="audio-enabled" />
                        <span class="toggle-slider"></span>
                    </div>
                    <div class="setting-row">
                        <label>主音量: <span id="master-volume-value">30%</span></label>
                        <input type="range" id="master-volume" min="0" max="100" value="30" />
                    </div>
                    <div class="setting-row">
                        <label>界面音效: <span id="ui-volume-value">50%</span></label>
                        <input type="range" id="ui-volume" min="0" max="100" value="50" />
                    </div>
                    <div class="setting-row">
                        <label>环境音效: <span id="ambient-volume-value">20%</span></label>
                        <input type="range" id="ambient-volume" min="0" max="100" value="20" />
                    </div>
                    <div class="setting-row">
                        <label>交互音效: <span id="effects-volume-value">40%</span></label>
                        <input type="range" id="effects-volume" min="0" max="100" value="40" />
                    </div>
                </div>
                
                <div class="settings-group">
                    <h3>🎵 音效测试</h3>
                    <div class="setting-row">
                        <button class="btn-secondary test-click">测试点击音效</button>
                        <button class="btn-secondary test-planet">测试行星音效</button>
                        <button class="btn-secondary test-ambient">测试环境音效</button>
                    </div>
                </div>
            </div>
        `;
    }
    
    createControlsPanel() {
        return `
            <div class="settings-panel" data-panel="controls">
                <div class="settings-group">
                    <h3>🖱️ 鼠标控制</h3>
                    <div class="setting-row">
                        <label>鼠标灵敏度: <span id="mouse-sensitivity-value">1.0</span></label>
                        <input type="range" id="mouse-sensitivity" min="0.1" max="3.0" step="0.1" value="1.0" />
                    </div>
                    <div class="setting-row">
                        <label>Y轴反转:</label>
                        <input type="checkbox" id="invert-y" />
                        <span class="toggle-slider"></span>
                    </div>
                </div>
                
                <div class="settings-group">
                    <h3>⌨️ 键盘控制</h3>
                    <div class="setting-row">
                        <label>键盘快捷键:</label>
                        <input type="checkbox" id="keyboard-shortcuts" />
                        <span class="toggle-slider"></span>
                    </div>
                    <div class="setting-row">
                        <label>自动旋转:</label>
                        <input type="checkbox" id="auto-rotate" />
                        <span class="toggle-slider"></span>
                    </div>
                </div>
                
                <div class="settings-group">
                    <h3>📱 触摸控制</h3>
                    <div class="setting-row">
                        <label>触摸灵敏度: <span id="touch-sensitivity-value">1.0</span></label>
                        <input type="range" id="touch-sensitivity" min="0.1" max="3.0" step="0.1" value="1.0" />
                    </div>
                </div>
            </div>
        `;
    }
    
    createDisplayPanel() {
        return `
            <div class="settings-panel" data-panel="display">
                <div class="settings-group">
                    <h3>📊 信息显示</h3>
                    <div class="setting-row">
                        <label>显示FPS:</label>
                        <input type="checkbox" id="show-fps" />
                        <span class="toggle-slider"></span>
                    </div>
                    <div class="setting-row">
                        <label>显示标签:</label>
                        <input type="checkbox" id="show-labels" />
                        <span class="toggle-slider"></span>
                    </div>
                    <div class="setting-row">
                        <label>显示轨道:</label>
                        <input type="checkbox" id="show-orbits" />
                        <span class="toggle-slider"></span>
                    </div>
                    <div class="setting-row">
                        <label>显示信息面板:</label>
                        <input type="checkbox" id="show-info" />
                        <span class="toggle-slider"></span>
                    </div>
                </div>
                
                <div class="settings-group">
                    <h3>🖥️ 显示模式</h3>
                    <div class="setting-row">
                        <button class="btn-secondary toggle-fullscreen">切换全屏</button>
                        <button class="btn-secondary reset-camera">重置相机位置</button>
                    </div>
                </div>
            </div>
        `;
    }
    
    createAccessibilityPanel() {
        return `
            <div class="settings-panel" data-panel="accessibility">
                <div class="settings-group">
                    <h3>♿ 视觉辅助</h3>
                    <div class="setting-row">
                        <label>高对比度模式:</label>
                        <input type="checkbox" id="high-contrast" />
                        <span class="toggle-slider"></span>
                    </div>
                    <div class="setting-row">
                        <label>大界面模式:</label>
                        <input type="checkbox" id="large-ui" />
                        <span class="toggle-slider"></span>
                    </div>
                    <div class="setting-row">
                        <label>减少动画:</label>
                        <input type="checkbox" id="reduced-motion" />
                        <span class="toggle-slider"></span>
                    </div>
                </div>
                
                <div class="settings-group">
                    <h3>🔊 听觉辅助</h3>
                    <div class="setting-row">
                        <label>屏幕阅读器支持:</label>
                        <input type="checkbox" id="screen-reader" />
                        <span class="toggle-slider"></span>
                    </div>
                </div>
                
                <div class="settings-group">
                    <h3>📱 设备信息</h3>
                    <div class="device-info" id="device-info">
                        <p>检测中...</p>
                    </div>
                </div>
            </div>
        `;
    }
    
    createAdvancedPanel() {
        return `
            <div class="settings-panel" data-panel="advanced">
                <div class="settings-group">
                    <h3>🚀 性能优化</h3>
                    <div class="setting-row">
                        <label>渲染距离: <span id="render-distance-value">1000</span></label>
                        <input type="range" id="render-distance" min="100" max="2000" step="50" value="1000" />
                    </div>
                    <div class="setting-row">
                        <label>LOD距离: <span id="lod-distance-value">200</span></label>
                        <input type="range" id="lod-distance" min="50" max="500" step="25" value="200" />
                    </div>
                    <div class="setting-row">
                        <label>粒子数量: <span id="particle-count-value">1000</span></label>
                        <input type="range" id="particle-count" min="100" max="5000" step="100" value="1000" />
                    </div>
                </div>
                
                <div class="settings-group">
                    <h3>🎨 纹理设置</h3>
                    <div class="setting-row">
                        <label>纹理质量:</label>
                        <select id="texture-quality">
                            <option value="low">低 (256px)</option>
                            <option value="medium">中 (512px)</option>
                            <option value="high">高 (1024px)</option>
                            <option value="ultra">极高 (2048px)</option>
                        </select>
                    </div>
                </div>
                
                <div class="settings-group">
                    <h3>📊 调试信息</h3>
                    <div class="setting-row">
                        <button class="btn-secondary show-performance">显示性能报告</button>
                        <button class="btn-secondary clear-cache">清除缓存</button>
                    </div>
                </div>
            </div>
        `;
    }
    
    addSettingsStyles() {
        if (document.getElementById('settings-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'settings-styles';
        style.textContent = `
            .settings-modal * {
                box-sizing: border-box;
            }
            
            .settings-tabs {
                overflow-x: auto;
            }
            
            .tab-btn {
                background: rgba(255,255,255,0.1);
                border: none;
                padding: 10px 20px;
                margin-right: 5px;
                color: #ccc;
                cursor: pointer;
                border-radius: 8px 8px 0 0;
                font-size: 14px;
                white-space: nowrap;
            }
            
            .tab-btn.active {
                background: rgba(255,215,0,0.2);
                color: #FFD700;
            }
            
            .settings-panel {
                display: none;
                animation: fadeIn 0.3s ease;
            }
            
            .settings-panel.active {
                display: block;
            }
            
            .settings-group {
                background: rgba(255,255,255,0.05);
                border-radius: 8px;
                padding: 20px;
                margin-bottom: 20px;
                border: 1px solid rgba(255,255,255,0.1);
            }
            
            .settings-group h3 {
                color: #FFD700;
                margin: 0 0 15px 0;
                font-size: 16px;
            }
            
            .setting-row {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 10px 0;
                border-bottom: 1px solid rgba(255,255,255,0.1);
            }
            
            .setting-row:last-child {
                border-bottom: none;
            }
            
            .setting-row label {
                color: white;
                font-size: 14px;
                min-width: 120px;
            }
            
            .setting-row input[type="range"] {
                flex: 1;
                margin: 0 15px;
                height: 6px;
                background: rgba(255,255,255,0.2);
                border-radius: 3px;
                outline: none;
            }
            
            .setting-row input[type="range"]::-webkit-slider-thumb {
                appearance: none;
                width: 18px;
                height: 18px;
                background: #FFD700;
                border-radius: 50%;
                cursor: pointer;
            }
            
            .setting-row select {
                background: rgba(255,255,255,0.1);
                border: 1px solid rgba(255,255,255,0.3);
                border-radius: 5px;
                color: white;
                padding: 8px 12px;
                font-size: 14px;
            }
            
            .setting-row input[type="checkbox"] {
                display: none;
            }
            
            .toggle-slider {
                position: relative;
                width: 50px;
                height: 24px;
                background: rgba(255,255,255,0.2);
                border-radius: 12px;
                cursor: pointer;
                transition: background 0.3s;
            }
            
            .toggle-slider::after {
                content: '';
                position: absolute;
                top: 2px;
                left: 2px;
                width: 20px;
                height: 20px;
                background: white;
                border-radius: 50%;
                transition: transform 0.3s;
            }
            
            .setting-row input[type="checkbox"]:checked + .toggle-slider {
                background: #FFD700;
            }
            
            .setting-row input[type="checkbox"]:checked + .toggle-slider::after {
                transform: translateX(26px);
            }
            
            .btn-primary {
                background: linear-gradient(45deg, #FFD700, #FFA500);
                border: none;
                border-radius: 8px;
                padding: 12px 24px;
                color: #000;
                font-weight: bold;
                cursor: pointer;
                font-size: 14px;
            }
            
            .btn-secondary {
                background: rgba(255,255,255,0.1);
                border: 1px solid rgba(255,255,255,0.3);
                border-radius: 8px;
                padding: 10px 20px;
                color: white;
                cursor: pointer;
                font-size: 14px;
                margin-right: 10px;
            }
            
            .btn-secondary:hover {
                background: rgba(255,255,255,0.2);
            }
            
            .device-info {
                background: rgba(0,0,0,0.3);
                padding: 15px;
                border-radius: 5px;
                font-family: monospace;
                font-size: 12px;
                color: #ccc;
            }
            
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            
            @media (max-width: 768px) {
                .settings-content {
                    margin: 10px;
                    padding: 20px;
                }
                
                .setting-row {
                    flex-direction: column;
                    align-items: stretch;
                    gap: 10px;
                }
                
                .setting-row label {
                    min-width: auto;
                }
                
                .settings-footer {
                    flex-direction: column;
                }
                
                .settings-footer > div {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 10px;
                }
            }
        `;
        
        document.head.appendChild(style);
    }
    
    bindEvents() {
        // 关闭按钮
        this.modal.querySelector('.close-btn').addEventListener('click', () => {
            this.hide();
        });
        
        this.modal.querySelector('.cancel-btn').addEventListener('click', () => {
            this.hide();
        });
        
        // 标签页切换
        const tabBtns = this.modal.querySelectorAll('.tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.switchTab(btn.dataset.tab);
            });
        });
        
        // 应用按钮
        this.modal.querySelector('.apply-btn').addEventListener('click', () => {
            this.applySettings();
            this.saveSettings();
            this.hide();
        });
        
        // 恢复默认
        this.modal.querySelector('.restore-defaults').addEventListener('click', () => {
            this.restoreDefaults();
        });
        
        // 绑定各个设置项的事件
        this.bindSettingEvents();
        
        // 点击背景关闭
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.hide();
            }
        });
    }
    
    bindSettingEvents() {
        // 音量滑块
        const volumeSliders = ['master-volume', 'ui-volume', 'ambient-volume', 'effects-volume'];
        volumeSliders.forEach(id => {
            const slider = this.modal.querySelector(`#${id}`);
            const valueSpan = this.modal.querySelector(`#${id}-value`);
            
            slider.addEventListener('input', () => {
                valueSpan.textContent = `${slider.value}%`;
            });
        });
        
        // 灵敏度滑块
        const sensitivitySliders = ['mouse-sensitivity', 'touch-sensitivity'];
        sensitivitySliders.forEach(id => {
            const slider = this.modal.querySelector(`#${id}`);
            const valueSpan = this.modal.querySelector(`#${id}-value`);
            
            slider.addEventListener('input', () => {
                valueSpan.textContent = slider.value;
            });
        });
        
        // 高级设置滑块
        const advancedSliders = ['render-distance', 'lod-distance', 'particle-count'];
        advancedSliders.forEach(id => {
            const slider = this.modal.querySelector(`#${id}`);
            const valueSpan = this.modal.querySelector(`#${id}-value`);
            
            slider.addEventListener('input', () => {
                valueSpan.textContent = slider.value;
            });
        });
        
        // 音效测试按钮
        this.modal.querySelector('.test-click').addEventListener('click', () => {
            this.audioSystem.playClickSound();
        });
        
        this.modal.querySelector('.test-planet').addEventListener('click', () => {
            this.audioSystem.playPlanetSelectSound('earth');
        });
        
        this.modal.querySelector('.test-ambient').addEventListener('click', () => {
            this.audioSystem.playAmbientSound(3);
        });
        
        // 显示设置按钮
        this.modal.querySelector('.toggle-fullscreen').addEventListener('click', () => {
            this.toggleFullscreen();
        });
        
        this.modal.querySelector('.reset-camera').addEventListener('click', () => {
            this.resetCamera();
        });
        
        // 高级功能按钮
        this.modal.querySelector('.show-performance').addEventListener('click', () => {
            this.showPerformanceReport();
        });
        
        this.modal.querySelector('.clear-cache').addEventListener('click', () => {
            this.clearCache();
        });
        
        // 导入导出
        this.modal.querySelector('.export-settings').addEventListener('click', () => {
            this.exportSettings();
        });
        
        this.modal.querySelector('.import-settings').addEventListener('click', () => {
            this.importSettings();
        });
    }
    
    show() {
        this.modal.style.display = 'block';
        this.loadSettingsToUI();
        this.updateDeviceInfo();
    }
    
    hide() {
        this.modal.style.display = 'none';
    }
    
    switchTab(tabName) {
        // 切换标签页
        const tabBtns = this.modal.querySelectorAll('.tab-btn');
        const panels = this.modal.querySelectorAll('.settings-panel');
        
        tabBtns.forEach(btn => btn.classList.remove('active'));
        panels.forEach(panel => panel.classList.remove('active'));
        
        this.modal.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        this.modal.querySelector(`[data-panel="${tabName}"]`).classList.add('active');
    }
    
    loadSettingsToUI() {
        // 将设置值加载到UI控件中
        Object.entries(this.settings).forEach(([category, settings]) => {
            Object.entries(settings).forEach(([key, value]) => {
                const element = this.modal.querySelector(`#${this.camelToKebab(key)}`);
                if (element) {
                    if (element.type === 'checkbox') {
                        element.checked = value;
                    } else if (element.type === 'range') {
                        element.value = value;
                        const valueSpan = this.modal.querySelector(`#${this.camelToKebab(key)}-value`);
                        if (valueSpan) {
                            if (key.includes('Volume')) {
                                valueSpan.textContent = `${Math.round(value * 100)}%`;
                            } else {
                                valueSpan.textContent = value;
                            }
                        }
                    } else {
                        element.value = value;
                    }
                }
            });
        });
    }
    
    applySettings() {
        // 从UI读取设置值
        this.readSettingsFromUI();
        
        // 应用所有设置
        this.applyAllSettings();
        
        this.controls.showToast('设置已应用', 2000);
    }
    
    readSettingsFromUI() {
        // 从UI控件读取设置值
        Object.keys(this.settings).forEach(category => {
            Object.keys(this.settings[category]).forEach(key => {
                const element = this.modal.querySelector(`#${this.camelToKebab(key)}`);
                if (element) {
                    if (element.type === 'checkbox') {
                        this.settings[category][key] = element.checked;
                    } else if (element.type === 'range') {
                        let value = parseFloat(element.value);
                        if (key.includes('Volume')) {
                            value = value / 100; // 转换为0-1范围
                        }
                        this.settings[category][key] = value;
                    } else {
                        this.settings[category][key] = element.value;
                    }
                }
            });
        });
    }
    
    applyAllSettings() {
        this.applyGraphicsSettings();
        this.applyAudioSettings();
        this.applyControlSettings();
        this.applyDisplaySettings();
        this.applyAccessibilitySettings();
        this.applyAdvancedSettings();
    }
    
    applyGraphicsSettings() {
        const graphics = this.settings.graphics;
        
        // 应用图形质量预设
        this.applyQualityPreset(graphics.quality);
        
        // 应用具体设置
        if (this.solarSystem.renderer) {
            this.solarSystem.renderer.antialias = graphics.antialiasing;
            this.solarSystem.renderer.shadowMap.enabled = graphics.shadows;
        }
        
        if (this.solarSystem.particleSystem && !graphics.particles) {
            this.solarSystem.particleSystem.hide();
        } else if (this.solarSystem.particleSystem && graphics.particles) {
            this.solarSystem.particleSystem.show();
        }
        
        if (this.solarSystem.starField) {
            this.solarSystem.starField.visible = graphics.starField;
        }
    }
    
    applyQualityPreset(quality) {
        const presets = {
            low: {
                particleCount: 200,
                textureSize: 256,
                antialiasing: false,
                shadows: false
            },
            medium: {
                particleCount: 500,
                textureSize: 512,
                antialiasing: true,
                shadows: false
            },
            high: {
                particleCount: 1000,
                textureSize: 1024,
                antialiasing: true,
                shadows: true
            },
            ultra: {
                particleCount: 2000,
                textureSize: 2048,
                antialiasing: true,
                shadows: true
            }
        };
        
        const preset = presets[quality];
        if (preset && this.solarSystem.particleSystem) {
            this.solarSystem.particleSystem.setParticleCount(preset.particleCount);
        }
    }
    
    applyAudioSettings() {
        const audio = this.settings.audio;
        
        this.audioSystem.setEnabled(audio.enabled);
        this.audioSystem.setVolume('master', audio.masterVolume);
        this.audioSystem.setVolume('ui', audio.uiVolume);
        this.audioSystem.setVolume('ambient', audio.ambientVolume);
        this.audioSystem.setVolume('effects', audio.effectsVolume);
    }
    
    applyControlSettings() {
        // 控制设置将在Controls类中使用
        if (this.controls) {
            this.controls.setMouseSensitivity(this.settings.controls.mouseSensitivity);
            this.controls.setKeyboardShortcuts(this.settings.controls.keyboardShortcuts);
            this.controls.setAutoRotate(this.settings.controls.autoRotate);
        }
    }
    
    applyDisplaySettings() {
        const display = this.settings.display;
        
        if (this.performanceMonitor) {
            this.performanceMonitor.setEnabled(display.showFPS);
        }
        
        if (this.solarSystem.labelSystem) {
            this.solarSystem.labelSystem.setVisible(display.showLabels);
        }
        
        this.solarSystem.toggleOrbits(display.showOrbits);
        
        const infoPanel = document.querySelector('.info-panel');
        if (infoPanel) {
            infoPanel.style.display = display.showInfo ? 'block' : 'none';
        }
    }
    
    applyAccessibilitySettings() {
        const accessibility = this.settings.accessibility;
        
        if (accessibility.highContrast) {
            document.body.classList.add('high-contrast');
        } else {
            document.body.classList.remove('high-contrast');
        }
        
        if (accessibility.largeUI) {
            document.body.classList.add('large-ui');
        } else {
            document.body.classList.remove('large-ui');
        }
        
        if (accessibility.reducedMotion) {
            document.body.classList.add('reduced-motion');
        } else {
            document.body.classList.remove('reduced-motion');
        }
    }
    
    applyAdvancedSettings() {
        const advanced = this.settings.advanced;
        
        if (this.solarSystem.camera) {
            this.solarSystem.camera.far = advanced.renderDistance;
            this.solarSystem.camera.updateProjectionMatrix();
        }
        
        if (this.solarSystem.particleSystem) {
            this.solarSystem.particleSystem.setParticleCount(advanced.particleCount);
        }
    }
    
    restoreDefaults() {
        if (confirm('确定要恢复所有设置为默认值吗？')) {
            // 重新创建默认设置
            this.settings = this.getDefaultSettings();
            this.loadSettingsToUI();
            this.controls.showToast('设置已恢复为默认值', 2000);
        }
    }
    
    getDefaultSettings() {
        return {
            graphics: {
                quality: 'high',
                antialiasing: true,
                shadows: true,
                particles: true,
                starField: true,
                planetTextures: true,
                atmosphericEffects: true
            },
            audio: {
                enabled: true,
                masterVolume: 0.3,
                uiVolume: 0.5,
                ambientVolume: 0.2,
                effectsVolume: 0.4
            },
            controls: {
                mouseSensitivity: 1.0,
                keyboardShortcuts: true,
                autoRotate: false,
                invertY: false,
                touchSensitivity: 1.0
            },
            display: {
                showFPS: false,
                showLabels: true,
                showOrbits: true,
                showInfo: true,
                fullscreen: false
            },
            accessibility: {
                highContrast: false,
                largeUI: false,
                reducedMotion: false,
                screenReader: false
            },
            advanced: {
                renderDistance: 1000,
                lodDistance: 200,
                particleCount: 1000,
                textureQuality: 'high'
            }
        };
    }
    
    saveSettings() {
        localStorage.setItem('solarSystemSettings', JSON.stringify(this.settings));
    }
    
    loadSettings() {
        const saved = localStorage.getItem('solarSystemSettings');
        if (saved) {
            try {
                const parsedSettings = JSON.parse(saved);
                this.settings = { ...this.settings, ...parsedSettings };
            } catch (e) {
                console.warn('加载设置失败，使用默认设置');
            }
        }
    }
    
    exportSettings() {
        const dataStr = JSON.stringify(this.settings, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = 'solar-system-settings.json';
        link.click();
        
        URL.revokeObjectURL(url);
        this.controls.showToast('设置已导出', 2000);
    }
    
    importSettings() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const imported = JSON.parse(e.target.result);
                        this.settings = { ...this.settings, ...imported };
                        this.loadSettingsToUI();
                        this.controls.showToast('设置已导入', 2000);
                    } catch (err) {
                        this.controls.showToast('导入失败：文件格式错误', 3000);
                    }
                };
                reader.readAsText(file);
            }
        };
        
        input.click();
    }
    
    updateDeviceInfo() {
        const deviceInfoElement = this.modal.querySelector('#device-info');
        if (deviceInfoElement && this.mobileAdapter) {
            const info = this.mobileAdapter.getDeviceInfo();
            deviceInfoElement.innerHTML = `
                <strong>设备信息:</strong><br>
                移动设备: ${info.isMobile ? '是' : '否'}<br>
                平板设备: ${info.isTablet ? '是' : '否'}<br>
                触摸支持: ${info.touchSupported ? '是' : '否'}<br>
                屏幕尺寸: ${info.screenSize.width} x ${info.screenSize.height}<br>
                像素比例: ${info.pixelRatio}<br>
                <strong>优化状态:</strong><br>
                粒子简化: ${info.optimizations.reducedParticles ? '启用' : '禁用'}<br>
                纹理简化: ${info.optimizations.lowerQualityTextures ? '启用' : '禁用'}<br>
                动画限制: ${info.optimizations.limitedAnimations ? '启用' : '禁用'}
            `;
        }
    }
    
    // 工具方法
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
            this.settings.display.fullscreen = true;
        } else {
            document.exitFullscreen();
            this.settings.display.fullscreen = false;
        }
    }
    
    resetCamera() {
        if (this.solarSystem.resetCamera) {
            this.solarSystem.resetCamera();
            this.controls.showToast('相机位置已重置', 2000);
        }
    }
    
    showPerformanceReport() {
        if (this.performanceMonitor) {
            const report = this.performanceMonitor.getPerformanceReport();
            
            let reportText = `性能报告:\n`;
            reportText += `当前FPS: ${report.currentFPS}\n`;
            reportText += `平均FPS: ${report.averageFPS}\n`;
            reportText += `帧时间: ${report.frameTime}ms\n`;
            reportText += `内存使用: ${report.memoryUsage}MB\n`;
            reportText += `三角形数: ${report.renderingStats.triangles}\n`;
            reportText += `绘制调用: ${report.renderingStats.drawCalls}\n`;
            
            if (report.warnings.length > 0) {
                reportText += `\n性能警告:\n`;
                report.warnings.forEach(warning => {
                    reportText += `• ${warning}\n`;
                });
            }
            
            if (report.recommendations.length > 0) {
                reportText += `\n优化建议:\n`;
                report.recommendations.forEach(rec => {
                    reportText += `• ${rec}\n`;
                });
            }
            
            alert(reportText);
        }
    }
    
    clearCache() {
        // 清除本地存储
        localStorage.removeItem('solarSystemSettings');
        
        // 清除纹理缓存
        if (this.solarSystem.textureManager && this.solarSystem.textureManager.clearCache) {
            this.solarSystem.textureManager.clearCache();
        }
        
        this.controls.showToast('缓存已清除', 2000);
    }
    
    camelToKebab(str) {
        return str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
    }
}