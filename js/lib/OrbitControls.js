/**
 * 简化版OrbitControls - 如果CDN加载失败时使用
 */
class SimpleOrbitControls {
    constructor(object, domElement) {
        this.object = object;
        this.domElement = domElement;
        
        // 设置
        this.enabled = true;
        this.enableDamping = true;
        this.dampingFactor = 0.05;
        this.enableZoom = true;
        this.enablePan = true;
        this.enableRotate = true;
        this.minDistance = 0;
        this.maxDistance = Infinity;
        this.maxPolarAngle = Math.PI;
        
        // 内部状态
        this.spherical = {
            radius: 1,
            phi: Math.PI / 2,
            theta: 0
        };
        this.target = new THREE.Vector3();
        
        // 鼠标状态
        this.mouseState = {
            isDown: false,
            lastX: 0,
            lastY: 0
        };
        
        this.bindEvents();
        this.update();
    }
    
    bindEvents() {
        this.domElement.addEventListener('mousedown', (e) => this.onMouseDown(e));
        this.domElement.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.domElement.addEventListener('mouseup', (e) => this.onMouseUp(e));
        this.domElement.addEventListener('wheel', (e) => this.onMouseWheel(e));
        this.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    
    onMouseDown(event) {
        if (!this.enabled) return;
        
        this.mouseState.isDown = true;
        this.mouseState.lastX = event.clientX;
        this.mouseState.lastY = event.clientY;
    }
    
    onMouseMove(event) {
        if (!this.enabled || !this.mouseState.isDown) return;
        
        const deltaX = event.clientX - this.mouseState.lastX;
        const deltaY = event.clientY - this.mouseState.lastY;
        
        if (this.enableRotate) {
            this.spherical.theta -= deltaX * 0.01;
            this.spherical.phi += deltaY * 0.01;
            this.spherical.phi = Math.max(0.1, Math.min(Math.PI - 0.1, this.spherical.phi));
        }
        
        this.mouseState.lastX = event.clientX;
        this.mouseState.lastY = event.clientY;
    }
    
    onMouseUp(event) {
        this.mouseState.isDown = false;
    }
    
    onMouseWheel(event) {
        if (!this.enabled || !this.enableZoom) return;
        
        event.preventDefault();
        
        const scale = event.deltaY > 0 ? 1.1 : 0.9;
        this.spherical.radius *= scale;
        this.spherical.radius = Math.max(this.minDistance, Math.min(this.maxDistance, this.spherical.radius));
    }
    
    update() {
        if (!this.enabled) return;
        
        // 计算相机位置
        const x = this.spherical.radius * Math.sin(this.spherical.phi) * Math.cos(this.spherical.theta);
        const y = this.spherical.radius * Math.cos(this.spherical.phi);
        const z = this.spherical.radius * Math.sin(this.spherical.phi) * Math.sin(this.spherical.theta);
        
        this.object.position.set(
            this.target.x + x,
            this.target.y + y,
            this.target.z + z
        );
        
        this.object.lookAt(this.target);
        
        return true;
    }
    
    dispose() {
        this.domElement.removeEventListener('mousedown', this.onMouseDown);
        this.domElement.removeEventListener('mousemove', this.onMouseMove);
        this.domElement.removeEventListener('mouseup', this.onMouseUp);
        this.domElement.removeEventListener('wheel', this.onMouseWheel);
    }
}

// 如果THREE.OrbitControls不存在，使用简化版本
if (typeof THREE !== 'undefined' && !THREE.OrbitControls) {
    THREE.OrbitControls = SimpleOrbitControls;
}