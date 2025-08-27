/**
 * 性能监控系统
 * 监控FPS、内存使用、渲染性能等指标
 */
class PerformanceMonitor {
    constructor() {
        this.isEnabled = true;
        this.frameCount = 0;
        this.lastTime = performance.now();
        this.fps = 60;
        this.fpsHistory = [];
        this.maxHistoryLength = 60; // 保存60帧历史
        
        // 性能指标
        this.metrics = {
            fps: 0,
            frameTime: 0,
            memoryUsage: 0,
            triangleCount: 0,
            drawCalls: 0,
            geometries: 0,
            textures: 0
        };
        
        // 性能阈值
        this.thresholds = {
            lowFPS: 30,
            highFrameTime: 33.33, // 30fps = 33.33ms per frame
            highMemory: 100 // MB
        };
        
        // 警告系统
        this.warnings = [];
        this.maxWarnings = 10;
        
        this.createMonitorPanel();
        this.setupMemoryMonitoring();
    }
    
    createMonitorPanel() {
        // 创建性能监控面板
        this.panel = document.createElement('div');
        this.panel.id = 'performance-monitor';
        this.panel.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            background: rgba(0, 0, 0, 0.8);
            color: #00ff00;
            font-family: 'Courier New', monospace;
            font-size: 12px;
            padding: 10px;
            border-radius: 5px;
            border: 1px solid #333;
            z-index: 1000;
            min-width: 200px;
            display: none;
        `;
        
        document.body.appendChild(this.panel);
        
        // 添加切换按钮
        this.toggleButton = document.createElement('button');
        this.toggleButton.textContent = '📊';
        this.toggleButton.title = '性能监控';
        this.toggleButton.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            background: rgba(0, 0, 0, 0.7);
            color: #00ff00;
            border: 1px solid #333;
            border-radius: 3px;
            padding: 5px 8px;
            cursor: pointer;
            font-size: 14px;
            z-index: 1001;
        `;
        
        this.toggleButton.addEventListener('click', () => {
            this.togglePanel();
        });
        
        document.body.appendChild(this.toggleButton);
    }
    
    setupMemoryMonitoring() {
        // 设置内存监控（如果浏览器支持）
        if (performance.memory) {
            setInterval(() => {
                this.updateMemoryMetrics();
            }, 1000);
        }
    }
    
    update(renderer, scene) {
        if (!this.isEnabled) return;
        
        const currentTime = performance.now();
        const deltaTime = currentTime - this.lastTime;
        
        this.frameCount++;
        
        // 计算FPS
        if (deltaTime >= 1000) { // 每秒更新一次FPS
            this.fps = (this.frameCount * 1000) / deltaTime;
            this.frameCount = 0;
            this.lastTime = currentTime;
            
            // 更新FPS历史
            this.fpsHistory.push(this.fps);
            if (this.fpsHistory.length > this.maxHistoryLength) {
                this.fpsHistory.shift();
            }
        }
        
        // 更新渲染指标
        this.updateRenderingMetrics(renderer, scene);
        
        // 检查性能警告
        this.checkPerformanceWarnings();
        
        // 更新显示
        this.updateDisplay();
    }
    
    updateRenderingMetrics(renderer, scene) {
        const info = renderer.info;
        
        this.metrics.fps = Math.round(this.fps);
        this.metrics.frameTime = (1000 / this.fps).toFixed(2);
        this.metrics.triangleCount = info.render.triangles;
        this.metrics.drawCalls = info.render.calls;
        this.metrics.geometries = info.memory.geometries;
        this.metrics.textures = info.memory.textures;
    }
    
    updateMemoryMetrics() {
        if (performance.memory) {
            this.metrics.memoryUsage = Math.round(
                performance.memory.usedJSHeapSize / (1024 * 1024)
            );
        }
    }
    
    checkPerformanceWarnings() {
        this.warnings = [];
        
        // FPS警告
        if (this.metrics.fps < this.thresholds.lowFPS) {
            this.warnings.push(`低FPS: ${this.metrics.fps}`);
        }
        
        // 帧时间警告
        if (parseFloat(this.metrics.frameTime) > this.thresholds.highFrameTime) {
            this.warnings.push(`帧时间过高: ${this.metrics.frameTime}ms`);
        }
        
        // 内存警告
        if (this.metrics.memoryUsage > this.thresholds.highMemory) {
            this.warnings.push(`内存使用过高: ${this.metrics.memoryUsage}MB`);
        }
        
        // 渲染调用警告
        if (this.metrics.drawCalls > 100) {
            this.warnings.push(`绘制调用过多: ${this.metrics.drawCalls}`);
        }
        
        // 三角形数量警告
        if (this.metrics.triangleCount > 50000) {
            this.warnings.push(`三角形过多: ${this.metrics.triangleCount}`);
        }
    }
    
    updateDisplay() {
        if (!this.panel || this.panel.style.display === 'none') return;
        
        let html = '<div style="font-weight: bold; color: #ffff00;">🚀 性能监控</div>';
        
        // 基本指标
        html += `<div>FPS: <span style="color: ${this.metrics.fps >= 30 ? '#00ff00' : '#ff0000'}">${this.metrics.fps}</span></div>`;
        html += `<div>帧时间: ${this.metrics.frameTime}ms</div>`;
        html += `<div>内存: ${this.metrics.memoryUsage}MB</div>`;
        
        // 渲染指标
        html += '<div style="margin-top: 10px; color: #00ffff;">渲染信息:</div>';
        html += `<div>三角形: ${this.metrics.triangleCount.toLocaleString()}</div>`;
        html += `<div>绘制调用: ${this.metrics.drawCalls}</div>`;
        html += `<div>几何体: ${this.metrics.geometries}</div>`;
        html += `<div>纹理: ${this.metrics.textures}</div>`;
        
        // 性能建议
        if (this.warnings.length > 0) {
            html += '<div style="margin-top: 10px; color: #ff6600;">⚠️ 性能警告:</div>';
            this.warnings.slice(0, this.maxWarnings).forEach(warning => {
                html += `<div style="font-size: 11px;">• ${warning}</div>`;
            });
        }
        
        // FPS历史图表（简单版本）
        if (this.fpsHistory.length > 10) {
            html += '<div style="margin-top: 10px; color: #ffff00;">FPS趋势:</div>';
            html += '<div style="font-family: monospace; font-size: 10px;">';
            const recentFPS = this.fpsHistory.slice(-20);
            const maxFPS = Math.max(...recentFPS);
            const minFPS = Math.min(...recentFPS);
            
            for (let i = 0; i < recentFPS.length; i++) {
                const fps = recentFPS[i];
                const height = Math.round((fps / maxFPS) * 10);
                const char = fps >= 45 ? '█' : fps >= 30 ? '▓' : '░';
                html += `<span style="color: ${fps >= 45 ? '#00ff00' : fps >= 30 ? '#ffff00' : '#ff0000'}">${char}</span>`;
            }
            html += `</div><div style="font-size: 10px;">范围: ${Math.round(minFPS)}-${Math.round(maxFPS)} FPS</div>`;
        }
        
        this.panel.innerHTML = html;
    }
    
    togglePanel() {
        if (this.panel.style.display === 'none') {
            this.panel.style.display = 'block';
            this.toggleButton.style.background = 'rgba(0, 255, 0, 0.7)';
        } else {
            this.panel.style.display = 'none';
            this.toggleButton.style.background = 'rgba(0, 0, 0, 0.7)';
        }
    }
    
    // 获取性能报告
    getPerformanceReport() {
        const avgFPS = this.fpsHistory.length > 0 ? 
            this.fpsHistory.reduce((a, b) => a + b, 0) / this.fpsHistory.length : 0;
        
        return {
            currentFPS: this.metrics.fps,
            averageFPS: Math.round(avgFPS),
            frameTime: this.metrics.frameTime,
            memoryUsage: this.metrics.memoryUsage,
            renderingStats: {
                triangles: this.metrics.triangleCount,
                drawCalls: this.metrics.drawCalls,
                geometries: this.metrics.geometries,
                textures: this.metrics.textures
            },
            warnings: this.warnings.slice(),
            recommendations: this.getOptimizationRecommendations()
        };
    }
    
    // 获取优化建议
    getOptimizationRecommendations() {
        const recommendations = [];
        
        if (this.metrics.fps < 30) {
            recommendations.push('降低粒子数量或简化材质');
            recommendations.push('考虑使用LOD (细节层次) 技术');
        }
        
        if (this.metrics.drawCalls > 50) {
            recommendations.push('合并几何体以减少绘制调用');
        }
        
        if (this.metrics.memoryUsage > 80) {
            recommendations.push('优化纹理大小或使用纹理压缩');
            recommendations.push('及时销毁不用的对象');
        }
        
        if (this.metrics.triangleCount > 30000) {
            recommendations.push('简化行星几何体');
            recommendations.push('使用较低面数的球体');
        }
        
        return recommendations;
    }
    
    // 设置性能阈值
    setThresholds(newThresholds) {
        Object.assign(this.thresholds, newThresholds);
    }
    
    // 启用/禁用监控
    setEnabled(enabled) {
        this.isEnabled = enabled;
        if (this.toggleButton) {
            this.toggleButton.style.display = enabled ? 'block' : 'none';
        }
    }
    
    // 清理资源
    dispose() {
        if (this.panel) {
            this.panel.remove();
        }
        if (this.toggleButton) {
            this.toggleButton.remove();
        }
    }
}