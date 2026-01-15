class ShootingGame {
    constructor() {
        this.score = 0;
        this.combo = 0;
        this.timeLeft = 60;
        this.isPlaying = false;
        this.isPaused = false;
        this.targets = [];
        this.missedTargets = 0;
        this.totalClicks = 0;
        this.successfulClicks = 0;
        
        this.gameArea = document.getElementById('gameArea');
        this.scoreElement = document.getElementById('score');
        this.comboElement = document.getElementById('combo');
        this.timerElement = document.getElementById('timer');
        this.gameOverlay = document.getElementById('gameOverlay');
        this.missedTargetsElement = document.getElementById('missedTargets');
        this.accuracyElement = document.getElementById('accuracy');
        
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.overlayStartBtn = document.getElementById('overlayStartBtn');
        this.burgerMenu = document.getElementById('burgerMenu');
        this.gameControls = document.getElementById('gameControls');
        
        this.timerInterval = null;
        this.spawnInterval = null;
        
        this.init();
    }
    
    init() {
        this.startBtn.addEventListener('click', () => {
            this.startGame();
            this.closeMenu();
        });
        this.pauseBtn.addEventListener('click', () => {
            this.togglePause();
            this.closeMenu();
        });
        this.resetBtn.addEventListener('click', () => {
            this.resetGame();
            this.closeMenu();
        });
        this.overlayStartBtn.addEventListener('click', () => {
            this.gameOverlay.classList.add('hidden');
            this.startGame();
        });
        
        this.burgerMenu.addEventListener('click', () => this.toggleMenu());
        
        this.gameArea.addEventListener('click', (e) => {
            if (e.target === this.gameArea && this.isPlaying) {
                this.handleMissClick(e);
            }
            this.closeMenu();
        });
    }
    
    toggleMenu() {
        this.burgerMenu.classList.toggle('active');
        this.gameControls.classList.toggle('open');
    }
    
    closeMenu() {
        this.burgerMenu.classList.remove('active');
        this.gameControls.classList.remove('open');
    }
    
    startGame() {
        if (this.isPlaying) return;
        
        this.isPlaying = true;
        this.isPaused = false;
        this.score = 0;
        this.combo = 0;
        this.timeLeft = 60;
        this.missedTargets = 0;
        this.totalClicks = 0;
        this.successfulClicks = 0;
        
        this.updateUI();
        this.clearTargets();
        
        this.startBtn.disabled = true;
        this.pauseBtn.disabled = false;
        
        this.startTimer();
        this.startSpawning();
    }
    
    togglePause() {
        if (!this.isPlaying) return;
        
        this.isPaused = !this.isPaused;
        this.pauseBtn.textContent = this.isPaused ? 'Reprendre' : 'Pause';
        
        if (this.isPaused) {
            clearInterval(this.timerInterval);
            clearInterval(this.spawnInterval);
            this.targets.forEach(target => target.pause());
        } else {
            this.startTimer();
            this.startSpawning();
            this.targets.forEach(target => target.resume());
        }
    }
    
    resetGame() {
        this.isPlaying = false;
        this.isPaused = false;
        
        clearInterval(this.timerInterval);
        clearInterval(this.spawnInterval);
        
        this.clearTargets();
        
        this.score = 0;
        this.combo = 0;
        this.timeLeft = 60;
        this.missedTargets = 0;
        this.totalClicks = 0;
        this.successfulClicks = 0;
        
        this.updateUI();
        
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        this.pauseBtn.textContent = 'Pause';
        
        this.gameOverlay.classList.remove('hidden');
    }
    
    startTimer() {
        this.timerInterval = setInterval(() => {
            if (!this.isPaused) {
                this.timeLeft--;
                this.timerElement.textContent = this.timeLeft;
                
                if (this.timeLeft <= 0) {
                    this.endGame();
                }
            }
        }, 1000);
    }
    
    startSpawning() {
        this.spawnInterval = setInterval(() => {
            if (!this.isPaused && this.isPlaying) {
                this.spawnTarget();
            }
        }, 1500);
        
        // Spawn initial targets
        setTimeout(() => {
            if (this.isPlaying && !this.isPaused) {
                this.spawnTarget();
            }
        }, 500);
    }
    
    spawnTarget() {
        const types = ['normal', 'normal', 'normal', 'bonus', 'malus'];
        const type = types[Math.floor(Math.random() * types.length)];
        
        const target = new Target(type, this);
        this.targets.push(target);
        this.gameArea.appendChild(target.element);
    }
    
    clearTargets() {
        this.targets.forEach(target => target.remove());
        this.targets = [];
        
        // Clear any remaining popups
        const popups = this.gameArea.querySelectorAll('.points-popup, .combo-indicator');
        popups.forEach(popup => popup.remove());
    }
    
    handleMissClick(e) {
        this.totalClicks++;
        this.combo = 0;
        this.updateUI();
        this.showPointsPopup(e.clientX, e.clientY, 'MISS!', 'negative');
    }
    
    handleTargetClick(target, points, isBonus = false) {
        this.totalClicks++;
        this.successfulClicks++;
        
        if (target.type === 'malus') {
            this.score = Math.max(0, this.score - points);
            this.combo = 0;
            this.showPointsPopup(target.x, target.y, `-${points}`, 'negative');
        } else {
            this.score += points;
            this.combo++;
            
            if (isBonus) {
                this.showPointsPopup(target.x, target.y, `+${points} BONUS!`, 'bonus');
            } else {
                this.showPointsPopup(target.x, target.y, `+${points}`, 'positive');
            }
            
            if (this.combo > 1) {
                this.showComboIndicator();
            }
        }
        
        this.updateUI();
    }
    
    handleTargetMissed(target) {
        this.missedTargets++;
        this.combo = 0;
        this.updateUI();
    }
    
    showPointsPopup(x, y, text, type) {
        const popup = document.createElement('div');
        popup.className = `points-popup ${type}`;
        popup.textContent = text;
        popup.style.left = `${x}px`;
        popup.style.top = `${y}px`;
        
        this.gameArea.appendChild(popup);
        
        setTimeout(() => {
            popup.remove();
        }, 1000);
    }
    
    showComboIndicator() {
        const existing = this.gameArea.querySelector('.combo-indicator');
        if (existing) {
            existing.remove();
        }
        
        const indicator = document.createElement('div');
        indicator.className = 'combo-indicator active';
        indicator.textContent = `COMBO x${this.combo}`;
        indicator.style.right = '20px';
        indicator.style.top = `${20 + (this.combo - 1) * 30}px`;
        
        this.gameArea.appendChild(indicator);
        
        setTimeout(() => {
            indicator.classList.remove('active');
            setTimeout(() => indicator.remove(), 300);
        }, 2000);
    }
    
    updateUI() {
        this.scoreElement.textContent = this.score;
        this.comboElement.textContent = this.combo;
        this.timerElement.textContent = this.timeLeft;
        this.missedTargetsElement.textContent = this.missedTargets;
        
        const accuracy = this.totalClicks > 0 ? 
            Math.round((this.successfulClicks / this.totalClicks) * 100) : 0;
        this.accuracyElement.textContent = `${accuracy}%`;
    }
    
    endGame() {
        this.isPlaying = false;
        
        clearInterval(this.timerInterval);
        clearInterval(this.spawnInterval);
        
        this.clearTargets();
        
        const overlayContent = this.gameOverlay.querySelector('.overlay-content');
        overlayContent.innerHTML = `
            <h1>Partie Terminée!</h1>
            <div class="final-score">
                <h2>Score Final: ${this.score}</h2>
                <p>Cibles Manquées: ${this.missedTargets}</p>
                <p>Précision: ${this.accuracyElement.textContent}</p>
                <p>Meilleur Combo: ${this.combo}</p>
            </div>
            <button id="playAgainBtn" class="btn btn-large">Jouer Encore</button>
        `;
        
        const playAgainBtn = document.getElementById('playAgainBtn');
        playAgainBtn.addEventListener('click', () => this.resetGame());
        
        this.gameOverlay.classList.remove('hidden');
        
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
    }
}

class Target {
    constructor(type, game) {
        this.type = type;
        this.game = game;
        this.size = 70;
        this.clicks = 0;
        this.maxClicks = type === 'normal' ? 4 + Math.floor(Math.random() * 2) : 1;
        this.points = this.calculatePoints();
        this.isPaused = false;
        this.isDestroyed = false;
        
        // Physique style Fruit Ninja
        this.gravity = 0.3 + Math.random() * 0.15;
        this.rotation = 0;
        this.rotationSpeed = (Math.random() - 0.5) * 15;
        
        // Position initiale en bas de l'écran
        const gameRect = this.game.gameArea.getBoundingClientRect();
        this.x = 50 + Math.random() * (gameRect.width - 100);
        this.y = gameRect.height + this.size;
        
        // Vélocité initiale - lancer vers le haut avec courbe
        const centerX = gameRect.width / 2;
        const distanceFromCenter = this.x - centerX;
        
        // Vélocité horizontale vers le centre (légèrement)
        this.vx = (Math.random() - 0.5) * 4 - distanceFromCenter * 0.01;
        
        // Vélocité verticale vers le haut (forte impulsion pour monter haut)
        this.vy = -(18 + Math.random() * 8);
        
        // Hauteur maximale cible
        this.peakY = 80 + Math.random() * (gameRect.height * 0.4);
        
        this.createElement();
        this.updatePosition();
        this.startPhysics();
    }
    
    calculatePoints() {
        switch (this.type) {
            case 'normal':
                return 5 + Math.floor(Math.random() * 6);
            case 'bonus':
                return 20 + Math.floor(Math.random() * 11);
            case 'malus':
                return 10 + Math.floor(Math.random() * 6);
            default:
                return 5;
        }
    }
    
    createElement() {
        this.element = document.createElement('div');
        this.element.className = `target ${this.type}`;
        
        const icons = {
            normal: '🦄',
            bonus: '⭐',
            malus: '💀'
        };
        
        this.icon = icons[this.type];
        this.element.innerHTML = `<span class="target-icon">${this.icon}</span>`;
        
        if (this.type === 'normal') {
            this.element.innerHTML += `<span class="click-counter">${this.clicks}/${this.maxClicks}</span>`;
        }
        
        this.element.style.width = `${this.size}px`;
        this.element.style.height = `${this.size}px`;
        
        this.element.addEventListener('click', (e) => {
            e.stopPropagation();
            this.handleClick(e);
        });
    }
    
    updatePosition() {
        this.element.style.left = `${this.x}px`;
        this.element.style.top = `${this.y}px`;
        this.element.style.transform = `rotate(${this.rotation}deg)`;
    }
    
    startPhysics() {
        this.physicsInterval = setInterval(() => {
            if (this.isPaused || this.isDestroyed) return;
            
            // Appliquer la gravité
            this.vy += this.gravity;
            
            // Mettre à jour la position
            this.x += this.vx;
            this.y += this.vy;
            
            // Rotation
            this.rotation += this.rotationSpeed;
            
            // Mettre à jour l'affichage
            this.updatePosition();
            
            // Vérifier si la cible est sortie de l'écran (en bas)
            const gameRect = this.game.gameArea.getBoundingClientRect();
            if (this.y > gameRect.height + this.size * 2) {
                this.handleMissed();
            }
        }, 16); // ~60 FPS
    }
    
    handleClick(e) {
        if (this.isPaused || this.isDestroyed) return;
        
        this.clicks++;
        
        if (this.type === 'normal') {
            // Boost vers le haut quand on clique (maintenir en l'air)
            this.vy = -(6 + Math.random() * 3);
            this.rotationSpeed = (Math.random() - 0.5) * 20;
            
            // Effet visuel de boost
            this.element.classList.add('boosted');
            setTimeout(() => this.element.classList.remove('boosted'), 200);
            
            // Mettre à jour le compteur
            const counter = this.element.querySelector('.click-counter');
            if (counter) {
                counter.textContent = `${this.clicks}/${this.maxClicks}`;
            }
            
            // Points pour chaque clic
            this.game.handleTargetClick(this, this.points, false);
            
            if (this.clicks >= this.maxClicks) {
                this.explode(true);
            }
        } else {
            this.explode(true);
        }
    }
    
    handleMissed() {
        if (this.isDestroyed) return;
        this.isDestroyed = true;
        this.game.handleTargetMissed(this);
        this.remove();
    }
    
    explode(successful = false) {
        if (this.isDestroyed) return;
        this.isDestroyed = true;
        
        this.element.classList.add('exploding');
        
        if (successful) {
            let points = this.points;
            
            if (this.type === 'normal' && this.clicks >= this.maxClicks) {
                points = 10; // Bonus d'explosion final (points déjà donnés par clics)
                this.game.showPointsPopup(this.x, this.y, `+${points} EXPLOSION!`, 'bonus');
                this.game.score += points;
                this.game.updateUI();
            } else if (this.type !== 'normal') {
                this.game.handleTargetClick(this, points, this.type === 'bonus');
            }
        }
        
        // Créer des particules d'explosion
        this.createExplosionParticles();
        
        setTimeout(() => {
            this.remove();
        }, 400);
    }
    
    createExplosionParticles() {
        const colors = {
            normal: ['#4CAF50', '#8BC34A', '#CDDC39'],
            bonus: ['#FFD700', '#FFA500', '#FFEB3B'],
            malus: ['#f44336', '#E91E63', '#FF5722']
        };
        
        const particleColors = colors[this.type];
        
        for (let i = 0; i < 8; i++) {
            const particle = document.createElement('div');
            particle.className = 'explosion-particle';
            particle.style.left = `${this.x + this.size / 2}px`;
            particle.style.top = `${this.y + this.size / 2}px`;
            particle.style.backgroundColor = particleColors[Math.floor(Math.random() * particleColors.length)];
            
            const angle = (i / 8) * Math.PI * 2;
            const velocity = 50 + Math.random() * 50;
            const tx = Math.cos(angle) * velocity;
            const ty = Math.sin(angle) * velocity;
            
            particle.style.setProperty('--tx', `${tx}px`);
            particle.style.setProperty('--ty', `${ty}px`);
            
            this.game.gameArea.appendChild(particle);
            
            setTimeout(() => particle.remove(), 600);
        }
    }
    
    pause() {
        this.isPaused = true;
    }
    
    resume() {
        this.isPaused = false;
    }
    
    remove() {
        clearInterval(this.physicsInterval);
        
        if (this.element && this.element.parentNode) {
            this.element.remove();
        }
        
        const index = this.game.targets.indexOf(this);
        if (index > -1) {
            this.game.targets.splice(index, 1);
        }
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ShootingGame();
});
