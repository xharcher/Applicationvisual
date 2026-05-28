class NumberTowerGame {
    constructor() {
        this.player = {
            hp: 100,
            maxHp: 100,
            gold: 0,
            hasScroll: false
        };
        
        this.gameState = {
            currentFloor: 1,
            currentEnemyIndex: 0,
            isBattleActive: false,
            currentQuestion: null,
            enemiesDefeated: 0
        };
        
        this.maxFloors = 5;
        this.enemiesPerFloor = 3;
        
        this.enemies = [
            { name: '加法小怪兽', icon: '👹', hp: 30 },
            { name: '减法小精灵', icon: '👻', hp: 35 },
            { name: '乘法小魔王', icon: '👺', hp: 40 },
            { name: '除法小恶魔', icon: '😈', hp: 45 },
            { name: '混合运算怪', icon: '👿', hp: 50 }
        ];
        
        this.currentEnemy = null;
        this.enemyCurrentHp = 0;
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.updateStatus();
        this.spawnEnemy();
    }
    
    bindEvents() {
        document.getElementById('start-btn').addEventListener('click', () => this.startBattle());
        document.getElementById('submit-btn').addEventListener('click', () => this.checkAnswer());
        document.getElementById('next-floor-btn').addEventListener('click', () => this.nextFloor());
        document.getElementById('shop-btn').addEventListener('click', () => this.openShop());
        document.getElementById('close-shop').addEventListener('click', () => this.closeShop());
        document.getElementById('restart-btn').addEventListener('click', () => this.restartGame());
        
        document.getElementById('answer-input').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.checkAnswer();
            }
        });
        
        document.querySelectorAll('.buy-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.buyItem(e.target.dataset.item));
        });
    }
    
    startBattle() {
        if (this.gameState.isBattleActive) return;
        
        this.gameState.isBattleActive = true;
        document.getElementById('start-btn').disabled = true;
        document.getElementById('next-floor-btn').disabled = true;
        document.getElementById('answer-input').disabled = false;
        document.getElementById('submit-btn').disabled = false;
        
        this.generateQuestion();
        this.focusInput();
    }
    
    generateQuestion() {
        const operators = ['+', '-', '×', '÷'];
        const operatorWeights = [3, 3, 2, 2];
        const totalWeight = operatorWeights.reduce((a, b) => a + b, 0);
        
        let random = Math.random() * totalWeight;
        let operatorIndex = 0;
        for (let i = 0; i < operatorWeights.length; i++) {
            random -= operatorWeights[i];
            if (random <= 0) {
                operatorIndex = i;
                break;
            }
        }
        
        const operator = operators[operatorIndex];
        let num1, num2, answer;
        
        switch (operator) {
            case '+':
                num1 = Math.floor(Math.random() * 900) + 100;
                num2 = Math.floor(Math.random() * 900) + 100;
                answer = num1 + num2;
                break;
            case '-':
                num1 = Math.floor(Math.random() * 900) + 100;
                num2 = Math.floor(Math.random() * num1) + 1;
                answer = num1 - num2;
                break;
            case '×':
                const multiplyNums = [0.5, 1.5, 2, 2.5];
                num2 = multiplyNums[Math.floor(Math.random() * multiplyNums.length)];
                num1 = Math.floor(Math.random() * 36) + 4;
                answer = num1 * num2;
                break;
            case '÷':
                const divideNums = [0.5, 1.5, 2, 2.5];
                num2 = divideNums[Math.floor(Math.random() * divideNums.length)];
                answer = Math.floor(Math.random() * 36) + 4;
                num1 = answer * num2;
                break;
        }
        
        this.gameState.currentQuestion = {
            num1: num1,
            num2: num2,
            operator: operator,
            answer: answer
        };
        
        document.getElementById('question').textContent = `${num1} ${operator} ${num2} = ?`;
        document.getElementById('answer-input').value = '';
    }
    
    checkAnswer() {
        const userAnswer = parseFloat(document.getElementById('answer-input').value);
        
        if (isNaN(userAnswer)) {
            this.showMessage('请输入数字！');
            return;
        }
        
        const correct = this.gameState.currentQuestion.answer === userAnswer;
        
        if (this.player.hasScroll || correct) {
            this.onCorrectAnswer();
        } else {
            this.onWrongAnswer();
        }
    }
    
    onCorrectAnswer() {
        this.showMessage('✅ 答对了！');
        
        const damage = this.calculateDamage();
        this.enemyCurrentHp -= damage;
        
        if (this.player.hasScroll) {
            this.player.hasScroll = false;
            this.showMessage('⚔️ 智慧卷轴生效！');
        }
        
        this.updateEnemyHp();
        
        if (this.enemyCurrentHp <= 0) {
            this.defeatEnemy();
        } else {
            setTimeout(() => this.generateQuestion(), 1000);
        }
        
        this.focusInput();
    }
    
    onWrongAnswer() {
        this.showMessage('❌ 答错了！');
        
        const damage = Math.floor(Math.random() * 10) + 10;
        this.player.hp -= damage;
        
        this.updatePlayerHp();
        this.updateStatus();
        
        if (this.player.hp <= 0) {
            this.gameOver(false);
        } else {
            setTimeout(() => this.generateQuestion(), 1000);
        }
        
        this.focusInput();
    }
    
    calculateDamage() {
        const baseDamage = 20;
        const floorBonus = this.gameState.currentFloor * 5;
        return baseDamage + floorBonus;
    }
    
    defeatEnemy() {
        this.showMessage('🎉 击败敌人！');
        
        const goldReward = this.gameState.currentFloor * 10 + Math.floor(Math.random() * 10);
        this.player.gold += goldReward;
        
        this.gameState.enemiesDefeated++;
        
        this.updateStatus();
        
        setTimeout(() => {
            if (this.gameState.currentEnemyIndex >= this.enemiesPerFloor - 1) {
                this.floorComplete();
            } else {
                this.nextEnemy();
            }
        }, 1500);
    }
    
    nextEnemy() {
        this.gameState.currentEnemyIndex++;
        this.spawnEnemy();
        
        document.getElementById('answer-input').disabled = true;
        document.getElementById('submit-btn').disabled = true;
        document.getElementById('start-btn').disabled = false;
        
        this.gameState.isBattleActive = false;
    }
    
    floorComplete() {
        this.showMessage(`🏆 第${this.gameState.currentFloor}层完成！`);
        
        document.getElementById('answer-input').disabled = true;
        document.getElementById('submit-btn').disabled = true;
        document.getElementById('start-btn').disabled = true;
        
        if (this.gameState.currentFloor >= this.maxFloors) {
            setTimeout(() => this.gameOver(true), 1500);
        } else {
            setTimeout(() => {
                document.getElementById('next-floor-btn').disabled = false;
            }, 1500);
        }
    }
    
    nextFloor() {
        this.gameState.currentFloor++;
        this.gameState.currentEnemyIndex = 0;
        
        document.getElementById('next-floor-btn').disabled = true;
        
        this.spawnEnemy();
        this.updateStatus();
        
        document.getElementById('start-btn').disabled = false;
    }
    
    spawnEnemy() {
        const enemyIndex = Math.min(this.gameState.currentFloor - 1, this.enemies.length - 1);
        this.currentEnemy = this.enemies[enemyIndex];
        
        const hpMultiplier = 1 + (this.gameState.currentEnemyIndex * 0.2);
        this.enemyCurrentHp = Math.floor(this.currentEnemy.hp * hpMultiplier);
        
        document.getElementById('enemy-name').textContent = this.currentEnemy.name;
        document.getElementById('enemy-hp').style.width = '100%';
        
        const enemyIcon = document.querySelector('.enemy-icon');
        enemyIcon.textContent = this.currentEnemy.icon;
    }
    
    updateEnemyHp() {
        const maxHp = this.currentEnemy.hp;
        const percentage = Math.max(0, (this.enemyCurrentHp / maxHp) * 100);
        document.getElementById('enemy-hp').style.width = `${percentage}%`;
    }
    
    updatePlayerHp() {
        const percentage = (this.player.hp / this.player.maxHp) * 100;
        document.getElementById('player-hp').style.width = `${percentage}%`;
    }
    
    updateStatus() {
        document.querySelector('.value.life').textContent = `❤️ ${this.player.hp}`;
        document.querySelector('.value.gold').textContent = `💰 ${this.player.gold}`;
        document.querySelector('.value.floor').textContent = `🏰 第 ${this.gameState.currentFloor} 层`;
    }
    
    openShop() {
        document.getElementById('shop-modal').classList.add('show');
        this.updateShopButtons();
    }
    
    closeShop() {
        document.getElementById('shop-modal').classList.remove('show');
    }
    
    updateShopButtons() {
        document.querySelector('[data-item="potion"]').disabled = this.player.gold < 20;
        document.querySelector('[data-item="scroll"]').disabled = this.player.gold < 30;
    }
    
    buyItem(item) {
        switch (item) {
            case 'potion':
                if (this.player.gold >= 20) {
                    this.player.gold -= 20;
                    this.player.hp = Math.min(this.player.hp + 50, this.player.maxHp);
                    this.showMessage('❤️ 使用生命药水！');
                    this.updateStatus();
                    this.updatePlayerHp();
                    this.updateShopButtons();
                }
                break;
            case 'scroll':
                if (this.player.gold >= 30) {
                    this.player.gold -= 30;
                    this.player.hasScroll = true;
                    this.showMessage('⚔️ 获得智慧卷轴！');
                    this.updateStatus();
                    this.updateShopButtons();
                }
                break;
        }
    }
    
    gameOver(win) {
        const modal = document.getElementById('result-modal');
        const title = document.getElementById('result-title');
        const message = document.getElementById('result-message');
        
        if (win) {
            title.textContent = '🎉 恭喜通关！';
            message.textContent = `你成功征服了数字魔塔！\n最终金币: ${this.player.gold}`;
        } else {
            title.textContent = '💀 游戏结束';
            message.textContent = '勇者倒下了，再试一次吧！';
        }
        
        modal.classList.add('show');
    }
    
    restartGame() {
        document.getElementById('result-modal').classList.remove('show');
        
        this.player = {
            hp: 100,
            maxHp: 100,
            gold: 0,
            hasScroll: false
        };
        
        this.gameState = {
            currentFloor: 1,
            currentEnemyIndex: 0,
            isBattleActive: false,
            currentQuestion: null,
            enemiesDefeated: 0
        };
        
        document.getElementById('question').textContent = '点击开始战斗！';
        document.getElementById('answer-input').value = '';
        document.getElementById('answer-input').disabled = true;
        document.getElementById('submit-btn').disabled = true;
        document.getElementById('start-btn').disabled = false;
        document.getElementById('next-floor-btn').disabled = true;
        
        this.updateStatus();
        this.updatePlayerHp();
        this.spawnEnemy();
    }
    
    showMessage(text) {
        const messageBox = document.getElementById('message-box');
        messageBox.textContent = text;
        messageBox.classList.add('show');
        
        setTimeout(() => {
            messageBox.classList.remove('show');
        }, 1500);
    }
    
    focusInput() {
        setTimeout(() => {
            document.getElementById('answer-input').focus();
        }, 100);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new NumberTowerGame();
});