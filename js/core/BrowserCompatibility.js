/**
 * 浏览器兼容性检测和优化系统
 * 检测浏览器功能支持，提供兼容性解决方案
 */
class BrowserCompatibility {
    constructor() {
        this.browserInfo = this.detectBrowser();
        this.features = this.detectFeatures();
        this.compatibility = this.checkCompatibility();
        
        this.init();
    }
    
    detectBrowser() {
        const userAgent = navigator.userAgent;
        const browsers = {
            chrome: /chrome/i.test(userAgent) && !/edge/i.test(userAgent),
            firefox: /firefox/i.test(userAgent),
            safari: /safari/i.test(userAgent) && !/chrome/i.test(userAgent),
            edge: /edge/i.test(userAgent) || /edg/i.test(userAgent),
            ie: /msie/i.test(userAgent) || /trident/i.test(userAgent),
            opera: /opera/i.test(userAgent) || /opr/i.test(userAgent)
        };
        
        const browserName = Object.keys(browsers).find(key => browsers[key]) || 'unknown';
        
        // 获取版本号
        let version = 'unknown';
        try {
            if (browserName === 'chrome') {
                version = userAgent.match(/chrome\/(\d+)/i)?.[1] || 'unknown';
            } else if (browserName === 'firefox') {
                version = userAgent.match(/firefox\/(\d+)/i)?.[1] || 'unknown';
            } else if (browserName === 'safari') {
                version = userAgent.match(/version\/(\d+)/i)?.[1] || 'unknown';
            } else if (browserName === 'edge') {
                version = userAgent.match(/edge?\/(\d+)/i)?.[1] || 'unknown';
            }
        } catch (e) {
            console.warn('版本检测失败');
        }
        
        return {
            name: browserName,
            version: version,
            userAgent: userAgent,
            isMobile: /mobile|android|iphone|ipad/i.test(userAgent)
        };
    }
    
    detectFeatures() {
        return {
            webgl: this.checkWebGL(),
            webgl2: this.checkWebGL2(),
            webAudio: this.checkWebAudio(),
            fullscreen: this.checkFullscreen(),
            pointerLock: this.checkPointerLock(),
            touch: this.checkTouch(),
            deviceMotion: this.checkDeviceMotion(),
            localStorage: this.checkLocalStorage(),
            indexedDB: this.checkIndexedDB(),
            workers: this.checkWorkers(),
            modules: this.checkModules(),
            arrow: this.checkArrowFunctions(),
            classes: this.checkClasses(),
            promises: this.checkPromises(),
            asyncAwait: this.checkAsyncAwait(),
            destructuring: this.checkDestructuring(),
            templateLiterals: this.checkTemplateLiterals()
        };
    }
    
    checkCompatibility() {
        const issues = [];
        const warnings = [];
        const recommendations = [];
        
        // 检查关键功能
        if (!this.features.webgl) {
            issues.push('WebGL不支持 - 3D渲染功能将无法使用');
            recommendations.push('请更新浏览器或使用支持WebGL的浏览器');
        }
        
        if (!this.features.webAudio) {
            warnings.push('Web Audio API不支持 - 音效功能将被禁用');
        }
        
        if (!this.features.localStorage) {
            warnings.push('Local Storage不支持 - 设置无法保存');
        }
        
        // 浏览器特定检查
        if (this.browserInfo.name === 'ie') {
            issues.push('Internet Explorer不支持现代Web标准');
            recommendations.push('建议使用Chrome、Firefox、Safari或Edge浏览器');
        }
        
        if (this.browserInfo.name === 'safari' && this.features.webgl) {
            warnings.push('Safari的WebGL实现可能存在兼容性问题');
            recommendations.push('如遇问题请尝试Chrome或Firefox浏览器');
        }
        
        if (this.browserInfo.name === 'firefox' && !this.features.webgl2) {
            warnings.push('Firefox的WebGL2支持可能受限');
        }
        
        // 移动设备检查
        if (this.browserInfo.isMobile) {
            warnings.push('移动设备性能可能受限');
            recommendations.push('建议在WiFi环境下使用，关闭后台应用以提升性能');
        }
        
        // 性能评估
        const performance = this.evaluatePerformance();
        
        return {
            level: this.getCompatibilityLevel(issues, warnings),
            issues: issues,
            warnings: warnings,
            recommendations: recommendations,
            performance: performance
        };
    }
    
    getCompatibilityLevel(issues, warnings) {
        if (issues.length > 0) return 'incompatible';
        if (warnings.length > 2) return 'limited';
        if (warnings.length > 0) return 'compatible';
        return 'excellent';
    }
    
    evaluatePerformance() {
        let score = 100;
        
        // 浏览器性能基准
        const browserScores = {
            chrome: 95,
            firefox: 90,
            safari: 85,
            edge: 90,
            opera: 85,
            ie: 30,
            unknown: 50
        };
        
        score = browserScores[this.browserInfo.name] || 50;
        
        // 移动设备性能扣分
        if (this.browserInfo.isMobile) {
            score -= 20;
        }
        
        // 功能支持影响
        if (!this.features.webgl2) score -= 10;
        if (!this.features.webAudio) score -= 5;
        if (!this.features.fullscreen) score -= 5;
        
        return {
            score: Math.max(0, score),
            category: this.getPerformanceCategory(score)
        };
    }
    
    getPerformanceCategory(score) {
        if (score >= 90) return 'excellent';
        if (score >= 75) return 'good';
        if (score >= 60) return 'fair';
        if (score >= 40) return 'poor';
        return 'incompatible';
    }
    
    // 功能检测方法
    checkWebGL() {
        try {
            const canvas = document.createElement('canvas');
            const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
            return !!gl;
        } catch (e) {
            return false;
        }
    }
    
    checkWebGL2() {
        try {
            const canvas = document.createElement('canvas');
            const gl = canvas.getContext('webgl2');
            return !!gl;
        } catch (e) {
            return false;
        }
    }
    
    checkWebAudio() {
        return !!(window.AudioContext || window.webkitAudioContext);
    }
    
    checkFullscreen() {
        return !!(document.fullscreenEnabled ||
                document.webkitFullscreenEnabled ||
                document.mozFullScreenEnabled ||
                document.msFullscreenEnabled);
    }
    
    checkPointerLock() {
        return !!(document.pointerLockElement !== undefined ||
                document.mozPointerLockElement !== undefined ||
                document.webkitPointerLockElement !== undefined);
    }
    
    checkTouch() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }
    
    checkDeviceMotion() {
        return 'DeviceMotionEvent' in window;
    }
    
    checkLocalStorage() {
        try {
            localStorage.setItem('test', 'test');
            localStorage.removeItem('test');
            return true;
        } catch (e) {
            return false;
        }
    }
    
    checkIndexedDB() {
        return !!(window.indexedDB ||
                window.mozIndexedDB ||
                window.webkitIndexedDB ||
                window.msIndexedDB);
    }
    
    checkWorkers() {
        return !!window.Worker;
    }
    
    checkModules() {
        try {
            new Function('import("data:text/javascript,")');
            return true;
        } catch (e) {
            return false;
        }
    }
    
    checkArrowFunctions() {
        try {
            new Function('return (x) => x');
            return true;
        } catch (e) {
            return false;
        }
    }
    
    checkClasses() {
        try {
            new Function('class Test {}');
            return true;
        } catch (e) {
            return false;
        }
    }
    
    checkPromises() {
        return typeof Promise !== 'undefined';
    }
    
    checkAsyncAwait() {
        try {
            new Function('async function test() { await Promise.resolve(); }');
            return true;
        } catch (e) {
            return false;
        }
    }
    
    checkDestructuring() {
        try {
            new Function('const {a} = {a: 1}');
            return true;
        } catch (e) {
            return false;
        }
    }
    
    checkTemplateLiterals() {
        try {
            new Function('return `template`');
            return true;
        } catch (e) {
            return false;
        }
    }
    
    init() {
        this.showCompatibilityInfo();
        this.applyOptimizations();
    }
    
    showCompatibilityInfo() {
        if (this.compatibility.level === 'incompatible') {
            this.showIncompatibilityWarning();
        } else if (this.compatibility.issues.length > 0 || this.compatibility.warnings.length > 0) {
            this.showCompatibilityNotice();
        }
        
        // 在控制台显示详细信息
        this.logCompatibilityInfo();
    }
    
    showIncompatibilityWarning() {
        const warningDiv = document.createElement('div');
        warningDiv.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.9);
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            font-family: Arial, sans-serif;
        `;
        
        warningDiv.innerHTML = `
            <div style="text-align: center; max-width: 600px; padding: 40px;">
                <h1 style="color: #ff6b6b; margin-bottom: 20px;">⚠️ 浏览器不兼容</h1>
                <p style="font-size: 18px; line-height: 1.6; margin-bottom: 20px;">
                    很抱歉，您的浏览器不支持运行此太阳系模拟器所需的现代Web技术。
                </p>
                <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 10px; margin: 20px 0;">
                    <h3>检测到的问题:</h3>
                    <ul style="text-align: left; margin: 10px 0;">
                        ${this.compatibility.issues.map(issue => `<li>${issue}</li>`).join('')}
                    </ul>
                </div>
                <div style="background: rgba(0,255,0,0.1); padding: 20px; border-radius: 10px; margin: 20px 0;">
                    <h3>建议:</h3>
                    <ul style="text-align: left; margin: 10px 0;">
                        ${this.compatibility.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                    </ul>
                </div>
                <button onclick="this.parentElement.parentElement.remove()" style="
                    background: #007AFF;
                    border: none;
                    color: white;
                    padding: 12px 24px;
                    border-radius: 6px;
                    font-size: 16px;
                    cursor: pointer;
                    margin-top: 20px;
                ">仍然继续</button>
            </div>
        `;
        
        document.body.appendChild(warningDiv);
    }
    
    showCompatibilityNotice() {
        if (this.compatibility.warnings.length === 0) return;
        
        const noticeDiv = document.createElement('div');
        noticeDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            max-width: 400px;
            z-index: 9999;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            border-left: 4px solid #ffd93d;
        `;
        
        let content = `<h4 style="margin: 0 0 10px 0;">⚠️ 兼容性提醒</h4>`;
        
        if (this.compatibility.warnings.length > 0) {
            content += `<p style="margin: 5px 0; font-size: 14px;">检测到以下问题:</p>`;
            content += `<ul style="margin: 5px 0 10px 20px; font-size: 13px;">`;
            this.compatibility.warnings.slice(0, 3).forEach(warning => {
                content += `<li>${warning}</li>`;
            });
            content += `</ul>`;
        }
        
        content += `<p style="margin: 5px 0; font-size: 13px; opacity: 0.9;">性能评分: ${this.compatibility.performance.score}/100</p>`;
        
        content += `<button onclick="this.parentElement.remove()" style="
            background: rgba(255,255,255,0.2);
            border: none;
            color: white;
            padding: 5px 10px;
            border-radius: 4px;
            font-size: 12px;
            cursor: pointer;
            float: right;
            margin-top: 5px;
        ">关闭</button>`;
        
        noticeDiv.innerHTML = content;
        document.body.appendChild(noticeDiv);
        
        // 10秒后自动关闭
        setTimeout(() => {
            if (noticeDiv.parentElement) {
                noticeDiv.remove();
            }
        }, 10000);
    }
    
    logCompatibilityInfo() {
        console.group('🔍 浏览器兼容性检测结果');
        
        console.log('📊 浏览器信息:', this.browserInfo);
        console.log('⚙️ 功能支持:', this.features);
        console.log('🎯 兼容性等级:', this.compatibility.level);
        console.log('🚀 性能评估:', this.compatibility.performance);
        
        if (this.compatibility.issues.length > 0) {
            console.warn('❌ 严重问题:', this.compatibility.issues);
        }
        
        if (this.compatibility.warnings.length > 0) {
            console.warn('⚠️ 兼容性警告:', this.compatibility.warnings);
        }
        
        if (this.compatibility.recommendations.length > 0) {
            console.info('💡 建议:', this.compatibility.recommendations);
        }
        
        console.groupEnd();
    }
    
    applyOptimizations() {
        // 根据浏览器和性能情况应用优化
        const optimizations = this.getOptimizations();
        
        if (optimizations.reduceQuality) {
            console.log('🔧 应用性能优化：降低渲染质量');
            // 这些优化会被设置面板使用
            window.browserOptimizations = optimizations;
        }
    }
    
    getOptimizations() {
        const opts = {
            reduceQuality: false,
            disableAnimations: false,
            simplifyMaterials: false,
            reduceParticles: false,
            lowerResolution: false
        };
        
        // 基于性能评分的优化
        const score = this.compatibility.performance.score;
        
        if (score < 60) {
            opts.reduceQuality = true;
            opts.reduceParticles = true;
        }
        
        if (score < 40) {
            opts.disableAnimations = true;
            opts.simplifyMaterials = true;
            opts.lowerResolution = true;
        }
        
        // 浏览器特定优化
        if (this.browserInfo.name === 'safari') {
            opts.simplifyMaterials = true;
        }
        
        if (this.browserInfo.isMobile) {
            opts.reduceParticles = true;
            opts.lowerResolution = true;
        }
        
        return opts;
    }
    
    // 公共API
    getReport() {
        return {
            browser: this.browserInfo,
            features: this.features,
            compatibility: this.compatibility,
            timestamp: new Date().toISOString()
        };
    }
    
    isFeatureSupported(feature) {
        return this.features[feature] || false;
    }
    
    getRecommendations() {
        return this.compatibility.recommendations;
    }
    
    getPerformanceScore() {
        return this.compatibility.performance.score;
    }
    
    // 导出兼容性报告
    exportReport() {
        const report = this.getReport();
        const dataStr = JSON.stringify(report, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `browser-compatibility-report-${Date.now()}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
    }
}