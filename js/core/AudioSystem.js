/**
 * 音效系统
 * 使用Web Audio API创建程序化音效
 */
class AudioSystem {
    constructor() {
        this.audioContext = null;
        this.masterGain = null;
        this.isEnabled = true;
        this.isInitialized = false;
        
        // 音量设置
        this.volumes = {
            master: 0.3,
            ui: 0.5,
            ambient: 0.2,
            effects: 0.4
        };
        
        // 初始化音频上下文（需要用户交互后才能创建）
        this.initializeAudio();
    }
    
    async initializeAudio() {
        try {
            // 等待用户交互
            document.addEventListener('click', () => this.createAudioContext(), { once: true });
            document.addEventListener('keydown', () => this.createAudioContext(), { once: true });
        } catch (error) {
            console.warn('音频系统初始化失败:', error);
            this.isEnabled = false;
        }
    }
    
    createAudioContext() {
        if (this.isInitialized || !this.isEnabled) return;
        
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.audioContext.createGain();
            this.masterGain.connect(this.audioContext.destination);
            this.masterGain.gain.value = this.volumes.master;
            
            this.isInitialized = true;
            console.log('音频系统初始化完成');
        } catch (error) {
            console.warn('音频上下文创建失败:', error);
            this.isEnabled = false;
        }
    }
    
    // 生成点击音效
    playClickSound() {
        if (!this.isEnabled || !this.isInitialized) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        // 设置音调
        oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.1);
        
        // 设置音量包络
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volumes.ui * 0.3, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.15);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.15);
    }
    
    // 生成悬停音效
    playHoverSound() {
        if (!this.isEnabled || !this.isInitialized) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime);
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volumes.ui * 0.1, this.audioContext.currentTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.1);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.1);
    }
    
    // 生成错误音效
    playErrorSound() {
        if (!this.isEnabled || !this.isInitialized) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
        oscillator.frequency.linearRampToValueAtTime(150, this.audioContext.currentTime + 0.3);
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volumes.ui * 0.4, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.3);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.3);
    }
    
    // 生成成功音效
    playSuccessSound() {
        if (!this.isEnabled || !this.isInitialized) return;
        
        const oscillator1 = this.audioContext.createOscillator();
        const oscillator2 = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator1.connect(gainNode);
        oscillator2.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        // 和弦音效
        oscillator1.frequency.setValueAtTime(523, this.audioContext.currentTime); // C5
        oscillator2.frequency.setValueAtTime(659, this.audioContext.currentTime); // E5
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volumes.ui * 0.3, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.4);
        
        oscillator1.start(this.audioContext.currentTime);
        oscillator2.start(this.audioContext.currentTime);
        oscillator1.stop(this.audioContext.currentTime + 0.4);
        oscillator2.stop(this.audioContext.currentTime + 0.4);
    }
    
    // 生成环境音效（太空深度音）
    playAmbientSound(duration = 10) {
        if (!this.isEnabled || !this.isInitialized) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        const filter = this.audioContext.createBiquadFilter();
        
        oscillator.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        // 低频环境音
        oscillator.frequency.setValueAtTime(60, this.audioContext.currentTime);
        oscillator.type = 'sawtooth';
        
        // 低通滤波器
        filter.type = 'lowpass';
        filter.frequency.value = 200;
        filter.Q.value = 0.5;
        
        // 渐入渐出
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volumes.ambient * 0.1, this.audioContext.currentTime + 2);
        gainNode.gain.linearRampToValueAtTime(this.volumes.ambient * 0.1, this.audioContext.currentTime + duration - 2);
        gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + duration);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }
    
    // 行星选择音效
    playPlanetSelectSound(planetType) {
        if (!this.isEnabled || !this.isInitialized) return;
        
        const frequencies = {
            sun: 130,      // C3 - 低沉有力
            mercury: 523,  // C5 - 高亮快速
            venus: 440,    // A4 - 温和
            earth: 392,    // G4 - 和谐
            mars: 330,     // E4 - 稍显尖锐
            jupiter: 196,  // G3 - 深沉宏大
            saturn: 220,   // A3 - 神秘
            uranus: 294,   // D4 - 冷酷
            neptune: 247   // B3 - 深邃
        };
        
        const baseFreq = frequencies[planetType] || 440;
        
        const oscillator1 = this.audioContext.createOscillator();
        const oscillator2 = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        const filter = this.audioContext.createBiquadFilter();
        
        oscillator1.connect(gainNode);
        oscillator2.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        // 主音调
        oscillator1.frequency.setValueAtTime(baseFreq, this.audioContext.currentTime);
        oscillator1.type = 'sine';
        
        // 泛音
        oscillator2.frequency.setValueAtTime(baseFreq * 1.5, this.audioContext.currentTime);
        oscillator2.type = 'triangle';
        
        // 滤波器设置
        filter.type = 'lowpass';
        filter.frequency.value = baseFreq * 4;
        filter.Q.value = 2;
        
        // 音量包络
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volumes.effects * 0.4, this.audioContext.currentTime + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.8);
        
        oscillator1.start(this.audioContext.currentTime);
        oscillator2.start(this.audioContext.currentTime);
        oscillator1.stop(this.audioContext.currentTime + 0.8);
        oscillator2.stop(this.audioContext.currentTime + 0.8);
    }
    
    // 时间控制音效
    playTimeControlSound(action) {
        if (!this.isEnabled || !this.isInitialized) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        if (action === 'play') {
            // 上升音调
            oscillator.frequency.setValueAtTime(300, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(500, this.audioContext.currentTime + 0.2);
        } else if (action === 'pause') {
            // 下降音调
            oscillator.frequency.setValueAtTime(500, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(300, this.audioContext.currentTime + 0.2);
        } else if (action === 'reset') {
            // 复合音调
            oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
            oscillator.frequency.linearRampToValueAtTime(600, this.audioContext.currentTime + 0.1);
            oscillator.frequency.linearRampToValueAtTime(400, this.audioContext.currentTime + 0.2);
        }
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volumes.ui * 0.3, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.25);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.25);
    }
    
    // 设置音量
    setVolume(type, volume) {
        if (this.volumes[type] !== undefined) {
            this.volumes[type] = Math.max(0, Math.min(1, volume));
            
            if (type === 'master' && this.masterGain) {
                this.masterGain.gain.value = this.volumes.master;
            }
        }
    }
    
    // 启用/禁用音效
    setEnabled(enabled) {
        this.isEnabled = enabled;
        if (!enabled && this.masterGain) {
            this.masterGain.gain.value = 0;
        } else if (enabled && this.masterGain) {
            this.masterGain.gain.value = this.volumes.master;
        }
    }
    
    // 清理资源
    dispose() {
        if (this.audioContext && this.audioContext.state !== 'closed') {
            this.audioContext.close();
        }
    }
}