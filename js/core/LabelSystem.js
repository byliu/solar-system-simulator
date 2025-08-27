/**
 * 标签显示系统
 * 在3D空间中显示行星名称和信息标签
 */
class LabelSystem {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.labels = new Map();
        this.labelContainer = null;
        this.isVisible = true;
        
        this.createLabelContainer();
    }
    
    createLabelContainer() {
        this.labelContainer = document.createElement('div');
        this.labelContainer.className = 'label-container';
        this.labelContainer.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 100;
        `;
        
        // 添加到渲染器的父容器
        this.renderer.domElement.parentElement.appendChild(this.labelContainer);
        
        // 添加标签样式
        this.addLabelStyles();
    }
    
    addLabelStyles() {
        const style = `
            .planet-label {
                position: absolute;
                background: rgba(0, 0, 0, 0.8);
                color: #FFD700;
                padding: 4px 8px;
                border-radius: 12px;
                font-size: 12px;
                font-weight: bold;
                white-space: nowrap;
                border: 1px solid rgba(255, 215, 0, 0.5);
                backdrop-filter: blur(5px);
                transform: translate(-50%, -100%);
                transition: all 0.3s ease;
                pointer-events: none;
                user-select: none;
            }
            
            .planet-label.sun {
                color: #FF6600;
                border-color: rgba(255, 102, 0, 0.5);
                font-size: 14px;
            }
            
            .planet-label.earth {
                color: #6B93D6;
                border-color: rgba(107, 147, 214, 0.5);
            }
            
            .planet-label.mars {
                color: #CD5C5C;
                border-color: rgba(205, 92, 92, 0.5);
            }
            
            .planet-label.jupiter {
                color: #D8CA9D;
                border-color: rgba(216, 202, 157, 0.5);
            }
            
            .planet-label.saturn {
                color: #FAD5A5;
                border-color: rgba(250, 213, 165, 0.5);
            }
            
            .planet-label:hover {
                transform: translate(-50%, -100%) scale(1.1);
                background: rgba(0, 0, 0, 0.9);
                box-shadow: 0 0 10px rgba(255, 215, 0, 0.3);
            }
            
            .planet-label.hidden {
                opacity: 0;
                transform: translate(-50%, -100%) scale(0.8);
            }
            
            .distance-label {
                font-size: 10px;
                color: #CCCCCC;
                display: block;
                margin-top: 2px;
            }
        `;
        
        const styleSheet = document.createElement('style');
        styleSheet.textContent = style;
        document.head.appendChild(styleSheet);
    }
    
    // 添加行星标签
    addPlanetLabel(planetName, planetData, mesh) {
        const label = document.createElement('div');
        label.className = `planet-label ${planetName}`;
        
        // 创建标签内容
        const distance = this.formatDistance(planetData.distance);
        label.innerHTML = `
            <div>${planetData.name}</div>
            <div class="distance-label">${distance}</div>
        `;
        
        this.labelContainer.appendChild(label);
        
        this.labels.set(planetName, {
            element: label,
            mesh: mesh,
            data: planetData,
            visible: this.isVisible
        });
    }
    
    // 添加太阳标签
    addSunLabel(sunData, mesh) {
        const label = document.createElement('div');
        label.className = 'planet-label sun';
        label.innerHTML = `
            <div>${sunData.name}</div>
            <div class="distance-label">太阳系中心</div>
        `;
        
        this.labelContainer.appendChild(label);
        
        this.labels.set('sun', {
            element: label,
            mesh: mesh,
            data: sunData,
            visible: this.isVisible
        });
    }
    
    // 格式化距离显示
    formatDistance(distance) {
        if (distance < 1) {
            return `${(distance * 1000).toFixed(0)} 万公里`;
        } else if (distance < 1000) {
            return `${distance.toFixed(1)} 百万公里`;
        } else {
            return `${(distance / 1000).toFixed(2)} 十亿公里`;
        }
    }
    
    // 更新标签位置
    update() {
        if (!this.isVisible) return;
        
        const tempV = new THREE.Vector3();
        
        this.labels.forEach((labelInfo, name) => {
            if (!labelInfo.visible) return;
            
            const mesh = labelInfo.mesh;
            const label = labelInfo.element;
            
            // 获取3D位置
            let worldPosition;
            if (name === 'sun') {
                worldPosition = mesh.position.clone();
            } else {
                worldPosition = new THREE.Vector3();
                mesh.getWorldPosition(worldPosition);
            }
            
            // 转换为屏幕坐标
            tempV.copy(worldPosition);
            tempV.project(this.camera);
            
            const x = (tempV.x * 0.5 + 0.5) * this.renderer.domElement.clientWidth;
            const y = (tempV.y * -0.5 + 0.5) * this.renderer.domElement.clientHeight;
            
            // 检查是否在屏幕范围内
            const margin = 50;
            const inViewport = x >= -margin && 
                             x <= this.renderer.domElement.clientWidth + margin &&
                             y >= -margin && 
                             y <= this.renderer.domElement.clientHeight + margin &&
                             tempV.z < 1;
            
            if (inViewport) {
                label.style.left = `${x}px`;
                label.style.top = `${y}px`;
                label.style.opacity = '1';
                
                // 根据距离调整透明度
                const distance = this.camera.position.distanceTo(worldPosition);
                const maxDistance = 200;
                const minDistance = 20;
                
                if (distance > maxDistance) {
                    label.style.opacity = '0';
                } else if (distance > minDistance) {
                    const opacity = 1 - (distance - minDistance) / (maxDistance - minDistance);
                    label.style.opacity = opacity.toString();
                } else {
                    label.style.opacity = '1';
                }
                
                // 根据距离调整大小
                const scale = Math.max(0.7, Math.min(1.2, 50 / distance));
                label.style.transform = `translate(-50%, -100%) scale(${scale})`;
                
            } else {
                label.style.opacity = '0';
            }
        });
    }
    
    // 显示/隐藏标签
    setVisible(visible) {
        this.isVisible = visible;
        
        this.labels.forEach((labelInfo) => {
            labelInfo.visible = visible;
            if (visible) {
                labelInfo.element.classList.remove('hidden');
            } else {
                labelInfo.element.classList.add('hidden');
            }
        });
        
        if (this.labelContainer) {
            this.labelContainer.style.display = visible ? 'block' : 'none';
        }
    }
    
    // 高亮特定标签
    highlightLabel(planetName, highlight = true) {
        const labelInfo = this.labels.get(planetName);
        if (labelInfo) {
            if (highlight) {
                labelInfo.element.style.background = 'rgba(255, 215, 0, 0.2)';
                labelInfo.element.style.borderColor = '#FFD700';
                labelInfo.element.style.boxShadow = '0 0 15px rgba(255, 215, 0, 0.5)';
                labelInfo.element.style.transform = 'translate(-50%, -100%) scale(1.2)';
            } else {
                labelInfo.element.style.background = 'rgba(0, 0, 0, 0.8)';
                labelInfo.element.style.borderColor = 'rgba(255, 215, 0, 0.5)';
                labelInfo.element.style.boxShadow = 'none';
                labelInfo.element.style.transform = 'translate(-50%, -100%) scale(1)';
            }
        }
    }
    
    // 显示距离信息
    showDistanceInfo(planetName, show = true) {
        const labelInfo = this.labels.get(planetName);
        if (labelInfo) {
            const distanceLabel = labelInfo.element.querySelector('.distance-label');
            if (distanceLabel) {
                distanceLabel.style.display = show ? 'block' : 'none';
            }
        }
    }
    
    // 添加临时信息标签
    showTemporaryInfo(worldPosition, text, duration = 3000) {
        const tempLabel = document.createElement('div');
        tempLabel.className = 'planet-label temporary-info';
        tempLabel.textContent = text;
        tempLabel.style.background = 'rgba(255, 165, 0, 0.9)';
        tempLabel.style.color = '#000';
        tempLabel.style.fontWeight = 'bold';
        
        this.labelContainer.appendChild(tempLabel);
        
        // 转换位置
        const tempV = new THREE.Vector3();
        tempV.copy(worldPosition);
        tempV.project(this.camera);
        
        const x = (tempV.x * 0.5 + 0.5) * this.renderer.domElement.clientWidth;
        const y = (tempV.y * -0.5 + 0.5) * this.renderer.domElement.clientHeight;
        
        tempLabel.style.left = `${x}px`;
        tempLabel.style.top = `${y}px`;
        
        // 自动消失
        setTimeout(() => {
            tempLabel.remove();
        }, duration);
        
        return tempLabel;
    }
    
    // 清理资源
    dispose() {
        if (this.labelContainer) {
            this.labelContainer.remove();
        }
        this.labels.clear();
    }
}