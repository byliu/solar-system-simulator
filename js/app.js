/**
 * 太阳系探索器 - 主应用入口
 */
class SolarSystemApp {
    constructor() {
        this.solarSystem = null;
        this.controls = null;
        this.isLoading = true;
        
        this.init();
    }
    
    async init() {
        try {
            // 首先进行浏览器兼容性检测
            this.browserCompatibility = new BrowserCompatibility();
            
            this.showLoading(true);
            await this.loadResources();
            this.initializeApp();
            this.showLoading(false);
        } catch (error) {
            console.error('应用初始化失败:', error);
            this.showError(error.message);
        }
    }
    
    async loadResources() {
        // 模拟资源加载过程
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // 这里可以预加载纹理、模型等资源
        console.log('资源加载完成');
    }
    
    initializeApp() {
        // 获取3D容器
        const container = document.getElementById('three-container');
        if (!container) {
            throw new Error('找不到3D渲染容器');
        }
        
        // 初始化太阳系
        this.solarSystem = new SolarSystem(container);
        
        // 初始化控制系统
        this.controls = new SolarSystemControls(this.solarSystem);
        
        // 绑定全局事件
        this.bindGlobalEvents();
        
        console.log('太阳系探索器初始化完成');
        
        // 显示欢迎信息
        this.showWelcomeMessage();
    }
    
    bindGlobalEvents() {
        // 防止页面刷新时的确认
        window.addEventListener('beforeunload', (event) => {
            if (!this.isProduction()) {
                event.preventDefault();
                event.returnValue = '';
            }
        });
        
        // 页面隐藏时暂停动画
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.solarSystem.pause();
            }
        });
        
        // 错误处理
        window.addEventListener('error', (event) => {
            console.error('全局错误:', event.error);
            this.showError('发生了一个错误，请刷新页面重试');
        });
        
        // 性能监控
        if ('performance' in window) {
            this.monitorPerformance();
        }
    }
    
    showLoading(show) {
        const loadingElement = document.getElementById('loading');
        if (loadingElement) {
            if (show) {
                loadingElement.classList.remove('hidden');
            } else {
                loadingElement.classList.add('hidden');
            }
        }
    }
    
    showError(message) {
        const errorHtml = `
            <div class="error-message">
                <h2>❌ 出现错误</h2>
                <p>${message}</p>
                <button onclick="window.location.reload()" class="btn-primary">重新加载</button>
            </div>
        `;
        
        document.body.innerHTML = errorHtml;
    }
    
    showWelcomeMessage() {
        // 创建欢迎提示
        const welcomeToast = document.createElement('div');
        welcomeToast.className = 'welcome-toast';
        welcomeToast.innerHTML = `
            <div class="toast-content">
                <h3>🌟 欢迎来到太阳系探索器！</h3>
                <p>点击帮助按钮了解操作方法，开始你的太空之旅吧！</p>
            </div>
        `;
        
        document.body.appendChild(welcomeToast);
        
        // 3秒后自动消失
        setTimeout(() => {
            welcomeToast.classList.add('fade-out');
            setTimeout(() => {
                welcomeToast.remove();
            }, 500);
        }, 3000);
    }
    
    monitorPerformance() {
        let frameCount = 0;
        let lastTime = performance.now();
        
        const checkPerformance = () => {
            frameCount++;
            const currentTime = performance.now();
            
            if (currentTime - lastTime >= 1000) {
                const fps = Math.round(frameCount * 1000 / (currentTime - lastTime));
                
                // 如果FPS过低，显示警告
                if (fps < 30) {
                    this.showPerformanceWarning(fps);
                }
                
                frameCount = 0;
                lastTime = currentTime;
            }
            
            requestAnimationFrame(checkPerformance);
        };
        
        requestAnimationFrame(checkPerformance);
    }
    
    showPerformanceWarning(fps) {
        console.warn(`性能警告: FPS = ${fps}`);
        
        // 可以在这里实现性能优化建议
        // 比如降低渲染质量、减少粒子数量等
    }
    
    isProduction() {
        return window.location.hostname !== 'localhost' && 
               window.location.hostname !== '127.0.0.1';
    }
    
    // 公共API方法
    play() {
        if (this.controls) {
            this.controls.togglePlayPause();
        }
    }
    
    reset() {
        if (this.controls) {
            this.controls.reset();
        }
    }
    
    setTimeSpeed(speed) {
        if (this.controls) {
            this.controls.setTimeSpeed(speed);
        }
    }
}

// 添加CSS样式（通过JavaScript动态添加）
const additionalStyles = `
    .welcome-toast {
        position: fixed;
        top: 20px;
        right: 20px;
        background: rgba(0, 0, 0, 0.9);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 215, 0, 0.5);
        border-radius: 10px;
        padding: 20px;
        max-width: 300px;
        z-index: 1000;
        animation: slideIn 0.5s ease-out;
    }
    
    .welcome-toast.fade-out {
        animation: slideOut 0.5s ease-out forwards;
    }
    
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .toast-content h3 {
        margin: 0 0 10px 0;
        color: #ffd700;
        font-size: 16px;
    }
    
    .toast-content p {
        margin: 0;
        color: #cccccc;
        font-size: 14px;
        line-height: 1.4;
    }
    
    .error-message {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100vh;
        text-align: center;
        background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%);
        color: white;
    }
    
    .error-message h2 {
        font-size: 24px;
        margin-bottom: 20px;
        color: #ff6b6b;
    }
    
    .error-message p {
        font-size: 16px;
        margin-bottom: 30px;
        color: #cccccc;
    }
    
    .modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 2000;
    }
    
    .help-modal {
        background: rgba(20, 20, 40, 0.95);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 215, 0, 0.3);
        border-radius: 15px;
        max-width: 500px;
        max-height: 80vh;
        overflow-y: auto;
    }
    
    .help-content {
        padding: 30px;
    }
    
    .help-content h2 {
        color: #ffd700;
        margin-bottom: 20px;
        text-align: center;
    }
    
    .help-section {
        margin-bottom: 20px;
    }
    
    .help-section h3 {
        color: #ffd700;
        font-size: 16px;
        margin-bottom: 10px;
    }
    
    .help-section ul {
        list-style: none;
        padding: 0;
    }
    
    .help-section li {
        background: rgba(255, 255, 255, 0.1);
        margin: 5px 0;
        padding: 8px 12px;
        border-radius: 5px;
        font-size: 14px;
    }
    
    .planet-details {
        display: grid;
        gap: 20px;
    }
    
    .planet-description p {
        font-size: 16px;
        line-height: 1.6;
        color: #e0e0e0;
    }
    
    .planet-facts h3,
    .planet-data h3 {
        color: #ffd700;
        font-size: 16px;
        margin-bottom: 10px;
    }
    
    .planet-facts ul {
        list-style: none;
        padding: 0;
    }
    
    .planet-facts li {
        background: rgba(255, 215, 0, 0.1);
        margin: 5px 0;
        padding: 8px 12px;
        border-radius: 5px;
        border-left: 3px solid #ffd700;
    }
    
    .data-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 10px;
    }
    
    .data-item {
        background: rgba(255, 255, 255, 0.05);
        padding: 10px;
        border-radius: 5px;
        display: flex;
        justify-content: space-between;
    }
    
    .data-label {
        color: #aaa;
        font-size: 14px;
    }
    
    .data-value {
        color: #ffd700;
        font-weight: bold;
        font-size: 14px;
    }
    
    .welcome-content {
        text-align: center;
    }
    
    .quick-tips h3 {
        color: #ffd700;
        margin: 20px 0 10px 0;
    }
    
    .quick-tips ul {
        list-style: none;
        padding: 0;
        text-align: left;
        display: inline-block;
    }
    
    .quick-tips li {
        background: rgba(255, 215, 0, 0.1);
        margin: 5px 0;
        padding: 8px 12px;
        border-radius: 5px;
        border-left: 3px solid #ffd700;
    }
    
    .toast-message {
        position: fixed;
        top: 100px;
        right: 20px;
        background: rgba(0, 0, 0, 0.9);
        color: #ffd700;
        padding: 12px 20px;
        border-radius: 8px;
        border: 1px solid rgba(255, 215, 0, 0.5);
        font-size: 14px;
        z-index: 1001;
        animation: slideInRight 0.3s ease-out;
    }
    
    .toast-message.fade-out {
        animation: slideOutRight 0.5s ease-out forwards;
    }
    
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;

// 动态添加样式
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

// 全局变量
let app;

// 等待所有脚本加载完成后启动应用
function startAppWhenReady() {
    // 检查关键依赖
    if (typeof THREE === 'undefined' || 
        typeof SolarSystem === 'undefined' || 
        typeof SolarSystemControls === 'undefined' ||
        typeof SOLAR_SYSTEM_DATA === 'undefined') {
        // 依赖未就绪，稍后重试
        setTimeout(startAppWhenReady, 100);
        return;
    }
    
    try {
        app = new SolarSystemApp();
        // 将app实例挂载到window对象，方便调试
        window.solarSystemApp = app;
    } catch (error) {
        console.error('应用启动失败:', error);
        // 显示友好的错误信息
        const loading = document.getElementById('loading');
        if (loading) {
            loading.innerHTML = `<div style="color: #ff4444; text-align: center;">
                <h3>❌ 应用启动失败</h3>
                <p>${error.message}</p>
                <button onclick="location.reload()" style="padding: 10px 20px; background: #333; color: white; border: 1px solid #555; border-radius: 5px; cursor: pointer;">刷新重试</button>
            </div>`;
        }
    }
}

// 页面加载完成后启动应用
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(startAppWhenReady, 100));
} else {
    setTimeout(startAppWhenReady, 100);
}

// 导出给其他模块使用
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SolarSystemApp;
}