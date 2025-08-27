/**
 * 教程引导系统
 * 为小学生提供互动式学习指导
 */
class TutorialSystem {
    constructor(solarSystem, controls) {
        this.solarSystem = solarSystem;
        this.controls = controls;
        this.currentStep = 0;
        this.isActive = false;
        this.tutorialOverlay = null;
        
        // 教程步骤定义
        this.tutorialSteps = [
            {
                title: "🌟 欢迎来到太阳系探索器！",
                content: "让我们一起开始探索神奇的太阳系吧！",
                target: null,
                action: null,
                position: "center"
            },
            {
                title: "☀️ 认识太阳",
                content: "这是太阳，太阳系的中心。它为地球提供光和热。点击太阳来了解更多！",
                target: "sun",
                action: "click",
                position: "bottom"
            },
            {
                title: "🖱️ 学会控制视角",
                content: "用鼠标拖拽来旋转视角，滚轮可以缩放远近。试试看！",
                target: "viewport",
                action: "drag",
                position: "top"
            },
            {
                title: "🪐 探索行星",
                content: "太阳周围有8大行星在运转。点击地球看看我们的家园！",
                target: "earth",
                action: "click",
                position: "right"
            },
            {
                title: "⏯️ 控制时间",
                content: "你可以控制行星运行的速度。点击播放按钮开始动画！",
                target: "#play-pause-btn",
                action: "click",
                position: "left"
            },
            {
                title: "⚡ 调节速度",
                content: "拖动时间速度滑块，观察行星运行得更快或更慢！",
                target: "#time-speed",
                action: "slide",
                position: "left"
            },
            {
                title: "👁️ 跟随行星",
                content: "先点击一个行星，然后选择'跟随模式'，相机会跟着行星移动！",
                target: "#follow-camera",
                action: "click",
                position: "left"
            },
            {
                title: "🎉 恭喜你！",
                content: "你已经学会了基本操作！现在可以自由探索太阳系了。祝你学习愉快！",
                target: null,
                action: null,
                position: "center"
            }
        ];
    }
    
    // 开始教程
    startTutorial() {
        if (this.isActive) return;
        
        this.isActive = true;
        this.currentStep = 0;
        this.createTutorialOverlay();
        this.showStep(0);
        
        // 暂停动画
        this.solarSystem.pause();
    }
    
    // 创建教程覆盖层
    createTutorialOverlay() {
        this.tutorialOverlay = document.createElement('div');
        this.tutorialOverlay.className = 'tutorial-overlay';
        document.body.appendChild(this.tutorialOverlay);
        
        // 添加样式
        const style = `
            .tutorial-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100vw;
                height: 100vh;
                pointer-events: none;
                z-index: 2000;
            }
            
            .tutorial-step {
                position: absolute;
                background: rgba(0, 20, 40, 0.95);
                border: 2px solid #FFD700;
                border-radius: 15px;
                padding: 20px;
                max-width: 300px;
                color: white;
                font-family: inherit;
                box-shadow: 0 10px 30px rgba(255, 215, 0, 0.3);
                pointer-events: auto;
                animation: tutorialFadeIn 0.5s ease-out;
            }
            
            .tutorial-step h3 {
                margin: 0 0 10px 0;
                color: #FFD700;
                font-size: 18px;
            }
            
            .tutorial-step p {
                margin: 0 0 20px 0;
                line-height: 1.6;
                font-size: 16px;
            }
            
            .tutorial-buttons {
                display: flex;
                gap: 10px;
                justify-content: flex-end;
            }
            
            .tutorial-btn {
                padding: 8px 16px;
                border: none;
                border-radius: 8px;
                font-size: 14px;
                cursor: pointer;
                font-weight: bold;
                transition: all 0.3s ease;
            }
            
            .tutorial-btn-primary {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
            }
            
            .tutorial-btn-primary:hover {
                transform: translateY(-2px);
                box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
            }
            
            .tutorial-btn-secondary {
                background: rgba(255, 255, 255, 0.2);
                color: white;
                border: 1px solid rgba(255, 255, 255, 0.3);
            }
            
            .tutorial-btn-secondary:hover {
                background: rgba(255, 255, 255, 0.3);
            }
            
            .tutorial-highlight {
                position: absolute;
                pointer-events: none;
                border: 3px solid #FFD700;
                border-radius: 50%;
                background: rgba(255, 215, 0, 0.1);
                animation: tutorialPulse 2s infinite;
            }
            
            .tutorial-progress {
                position: fixed;
                bottom: 20px;
                left: 50%;
                transform: translateX(-50%);
                background: rgba(0, 0, 0, 0.8);
                padding: 10px 20px;
                border-radius: 20px;
                color: #FFD700;
                font-size: 14px;
                pointer-events: auto;
            }
            
            @keyframes tutorialFadeIn {
                from { opacity: 0; transform: scale(0.8); }
                to { opacity: 1; transform: scale(1); }
            }
            
            @keyframes tutorialPulse {
                0% { transform: scale(1); opacity: 0.7; }
                50% { transform: scale(1.1); opacity: 1; }
                100% { transform: scale(1); opacity: 0.7; }
            }
        `;
        
        const styleSheet = document.createElement('style');
        styleSheet.textContent = style;
        document.head.appendChild(styleSheet);
    }
    
    // 显示教程步骤
    showStep(stepIndex) {
        if (stepIndex >= this.tutorialSteps.length) {
            this.endTutorial();
            return;
        }
        
        const step = this.tutorialSteps[stepIndex];
        this.currentStep = stepIndex;
        
        // 清除之前的步骤
        this.clearCurrentStep();
        
        // 创建步骤元素
        const stepElement = document.createElement('div');
        stepElement.className = 'tutorial-step';
        
        stepElement.innerHTML = `
            <h3>${step.title}</h3>
            <p>${step.content}</p>
            <div class="tutorial-buttons">
                ${stepIndex > 0 ? '<button class="tutorial-btn tutorial-btn-secondary">上一步</button>' : ''}
                <button class="tutorial-btn tutorial-btn-primary">${stepIndex < this.tutorialSteps.length - 1 ? '下一步' : '完成'}</button>
            </div>
        `;
        
        // 定位步骤
        this.positionStep(stepElement, step);
        
        // 添加事件监听
        this.setupStepEvents(stepElement, step);
        
        // 高亮目标
        this.highlightTarget(step.target);
        
        // 更新进度
        this.updateProgress();
        
        this.tutorialOverlay.appendChild(stepElement);
        this.currentStepElement = stepElement;
    }
    
    // 定位教程步骤
    positionStep(stepElement, step) {
        this.tutorialOverlay.appendChild(stepElement);
        
        if (step.position === 'center') {
            stepElement.style.top = '50%';
            stepElement.style.left = '50%';
            stepElement.style.transform = 'translate(-50%, -50%)';
        } else if (step.target) {
            const targetElement = this.getTargetElement(step.target);
            if (targetElement) {
                const rect = targetElement.getBoundingClientRect();
                
                switch (step.position) {
                    case 'top':
                        stepElement.style.top = `${rect.top - stepElement.offsetHeight - 20}px`;
                        stepElement.style.left = `${rect.left + rect.width / 2 - stepElement.offsetWidth / 2}px`;
                        break;
                    case 'bottom':
                        stepElement.style.top = `${rect.bottom + 20}px`;
                        stepElement.style.left = `${rect.left + rect.width / 2 - stepElement.offsetWidth / 2}px`;
                        break;
                    case 'left':
                        stepElement.style.top = `${rect.top + rect.height / 2 - stepElement.offsetHeight / 2}px`;
                        stepElement.style.left = `${rect.left - stepElement.offsetWidth - 20}px`;
                        break;
                    case 'right':
                        stepElement.style.top = `${rect.top + rect.height / 2 - stepElement.offsetHeight / 2}px`;
                        stepElement.style.left = `${rect.right + 20}px`;
                        break;
                }
            }
        }
        
        // 确保在视窗内
        this.ensureInViewport(stepElement);
    }
    
    // 确保步骤在视窗内
    ensureInViewport(stepElement) {
        const rect = stepElement.getBoundingClientRect();
        const margin = 20;
        
        if (rect.left < margin) {
            stepElement.style.left = `${margin}px`;
        }
        if (rect.right > window.innerWidth - margin) {
            stepElement.style.left = `${window.innerWidth - rect.width - margin}px`;
        }
        if (rect.top < margin) {
            stepElement.style.top = `${margin}px`;
        }
        if (rect.bottom > window.innerHeight - margin) {
            stepElement.style.top = `${window.innerHeight - rect.height - margin}px`;
        }
    }
    
    // 获取目标元素
    getTargetElement(target) {
        if (!target) return null;
        
        if (target.startsWith('#')) {
            return document.querySelector(target);
        } else if (target === 'sun') {
            return this.solarSystem.renderer.domElement; // 使用3D容器作为代理
        } else if (target === 'viewport') {
            return this.solarSystem.renderer.domElement;
        } else {
            // 查找行星
            return this.solarSystem.renderer.domElement;
        }
    }
    
    // 高亮目标
    highlightTarget(target) {
        this.clearHighlight();
        
        if (!target) return;
        
        const targetElement = this.getTargetElement(target);
        if (!targetElement) return;
        
        const rect = targetElement.getBoundingClientRect();
        const highlight = document.createElement('div');
        highlight.className = 'tutorial-highlight';
        
        const size = Math.max(rect.width, rect.height) + 40;
        highlight.style.width = `${size}px`;
        highlight.style.height = `${size}px`;
        highlight.style.top = `${rect.top + rect.height / 2 - size / 2}px`;
        highlight.style.left = `${rect.left + rect.width / 2 - size / 2}px`;
        
        this.tutorialOverlay.appendChild(highlight);
        this.currentHighlight = highlight;
    }
    
    // 设置步骤事件
    setupStepEvents(stepElement, step) {
        const buttons = stepElement.querySelectorAll('.tutorial-btn');
        
        buttons.forEach(button => {
            button.addEventListener('click', (e) => {
                if (button.textContent === '上一步') {
                    this.showStep(this.currentStep - 1);
                } else {
                    // 检查是否需要等待用户操作
                    if (step.action && !this.isActionCompleted(step)) {
                        this.waitForAction(step);
                    } else {
                        this.showStep(this.currentStep + 1);
                    }
                }
            });
        });
    }
    
    // 检查操作是否完成
    isActionCompleted(step) {
        // 这里可以添加具体的检查逻辑
        return false;
    }
    
    // 等待用户操作
    waitForAction(step) {
        const instruction = document.createElement('div');
        instruction.style.cssText = `
            position: fixed;
            bottom: 100px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(255, 215, 0, 0.9);
            color: #000;
            padding: 10px 20px;
            border-radius: 20px;
            font-weight: bold;
            z-index: 2001;
        `;
        instruction.textContent = this.getActionInstruction(step);
        document.body.appendChild(instruction);
        
        // 3秒后自动进入下一步
        setTimeout(() => {
            instruction.remove();
            this.showStep(this.currentStep + 1);
        }, 3000);
    }
    
    getActionInstruction(step) {
        switch (step.action) {
            case 'click': return '请点击高亮的目标';
            case 'drag': return '请拖拽鼠标旋转视角';
            case 'slide': return '请拖动滑块';
            default: return '请按提示操作';
        }
    }
    
    // 更新进度
    updateProgress() {
        let progressElement = document.querySelector('.tutorial-progress');
        if (!progressElement) {
            progressElement = document.createElement('div');
            progressElement.className = 'tutorial-progress';
            this.tutorialOverlay.appendChild(progressElement);
        }
        
        progressElement.textContent = `教程进度: ${this.currentStep + 1} / ${this.tutorialSteps.length}`;
    }
    
    // 清除当前步骤
    clearCurrentStep() {
        if (this.currentStepElement) {
            this.currentStepElement.remove();
            this.currentStepElement = null;
        }
        this.clearHighlight();
    }
    
    // 清除高亮
    clearHighlight() {
        if (this.currentHighlight) {
            this.currentHighlight.remove();
            this.currentHighlight = null;
        }
    }
    
    // 结束教程
    endTutorial() {
        this.isActive = false;
        
        if (this.tutorialOverlay) {
            this.tutorialOverlay.remove();
            this.tutorialOverlay = null;
        }
        
        // 恢复动画
        this.solarSystem.play();
        
        // 显示完成消息
        this.showCompletionMessage();
    }
    
    // 显示完成消息
    showCompletionMessage() {
        const message = document.createElement('div');
        message.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 20, 40, 0.95);
            border: 2px solid #FFD700;
            border-radius: 15px;
            padding: 30px;
            text-align: center;
            color: white;
            z-index: 2001;
            max-width: 400px;
        `;
        
        message.innerHTML = `
            <h2 style="color: #FFD700; margin-bottom: 15px;">🎉 恭喜你！</h2>
            <p style="margin-bottom: 20px;">你已经完成了太阳系探索器的教程！</p>
            <p style="margin-bottom: 20px;">现在你可以自由探索这个神奇的太阳系了！</p>
            <button onclick="this.parentElement.remove()" style="
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 8px;
                cursor: pointer;
                font-weight: bold;
            ">开始探索</button>
        `;
        
        document.body.appendChild(message);
        
        setTimeout(() => {
            if (message.parentElement) {
                message.remove();
            }
        }, 10000);
    }
    
    // 跳过教程
    skipTutorial() {
        this.endTutorial();
    }
}