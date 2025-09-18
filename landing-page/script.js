class Coin {
    constructor(id, x, y, vx, vy, size = 120) {
        this.id = id;
        this.x = x;
        this.y = y;
        this.vx = vx; // velocity x
        this.vy = vy; // velocity y
        this.size = size;
        this.radius = size / 2;
        this.element = document.querySelector(`.coin-${id}`);
        this.rotation = 0;
        this.rotationSpeed = (Math.random() - 0.5) * 10; // Random rotation speed
        
        // Set initial position
        this.updatePosition();
    }
    
    update() {
        // Update position
        this.x += this.vx;
        this.y += this.vy;
        
        // Update rotation
        this.rotation += this.rotationSpeed;
        
        // Bounce off walls
        if (this.x <= this.radius || this.x >= window.innerWidth - this.radius) {
            this.vx = -this.vx;
            this.x = Math.max(this.radius, Math.min(window.innerWidth - this.radius, this.x));
        }
        
        if (this.y <= this.radius || this.y >= window.innerHeight - this.radius) {
            this.vy = -this.vy;
            this.y = Math.max(this.radius, Math.min(window.innerHeight - this.radius, this.y));
        }
        
        this.updatePosition();
    }
    
    updatePosition() {
        if (this.element) {
            this.element.style.left = `${this.x - this.radius}px`;
            this.element.style.top = `${this.y - this.radius}px`;
            this.element.style.transform = `rotate(${this.rotation}deg)`;
        }
    }
    
    // Check collision with another coin
    checkCollision(otherCoin) {
        const dx = this.x - otherCoin.x;
        const dy = this.y - otherCoin.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const minDistance = this.radius + otherCoin.radius;
        
        if (distance < minDistance) {
            // Collision detected - calculate new velocities
            const angle = Math.atan2(dy, dx);
            const sin = Math.sin(angle);
            const cos = Math.cos(angle);
            
            // Rotate velocities
            const vx1 = this.vx * cos + this.vy * sin;
            const vy1 = this.vy * cos - this.vx * sin;
            const vx2 = otherCoin.vx * cos + otherCoin.vy * sin;
            const vy2 = otherCoin.vy * cos - otherCoin.vx * sin;
            
            // Swap velocities (elastic collision)
            const finalVx1 = vx2;
            const finalVx2 = vx1;
            
            // Rotate back
            this.vx = finalVx1 * cos - vy1 * sin;
            this.vy = vy1 * cos + finalVx1 * sin;
            otherCoin.vx = finalVx2 * cos - vy2 * sin;
            otherCoin.vy = vy2 * cos + finalVx2 * sin;
            
            // Separate coins to prevent overlap
            const overlap = minDistance - distance;
            const separationX = (dx / distance) * overlap * 0.5;
            const separationY = (dy / distance) * overlap * 0.5;
            
            this.x += separationX;
            this.y += separationY;
            otherCoin.x -= separationX;
            otherCoin.y -= separationY;
        }
    }
}

class CoinAnimation {
    constructor() {
        this.coins = [];
        this.init();
        this.animate();
        
        // Handle window resize
        window.addEventListener('resize', () => this.handleResize());
    }
    
    init() {
        // Create 5 coins with random positions and velocities
        for (let i = 1; i <= 5; i++) {
            const size = window.innerWidth < 768 ? 80 : (window.innerWidth < 480 ? 60 : 120);
            const x = Math.random() * (window.innerWidth - size) + size/2;
            const y = Math.random() * (window.innerHeight - size) + size/2;
            const vx = (Math.random() - 0.5) * 4; // Random velocity between -2 and 2
            const vy = (Math.random() - 0.5) * 4;
            
            this.coins.push(new Coin(i, x, y, vx, vy, size));
        }
    }
    
    animate() {
        // Update all coins
        this.coins.forEach(coin => coin.update());
        
        // Check collisions between all pairs of coins
        for (let i = 0; i < this.coins.length; i++) {
            for (let j = i + 1; j < this.coins.length; j++) {
                this.coins[i].checkCollision(this.coins[j]);
            }
        }
        
        requestAnimationFrame(() => this.animate());
    }
    
    handleResize() {
        // Update coin sizes and positions on resize
        this.coins.forEach(coin => {
            const newSize = window.innerWidth < 768 ? 80 : (window.innerWidth < 480 ? 60 : 120);
            coin.size = newSize;
            coin.radius = newSize / 2;
            
            // Keep coins within bounds
            coin.x = Math.max(coin.radius, Math.min(window.innerWidth - coin.radius, coin.x));
            coin.y = Math.max(coin.radius, Math.min(window.innerHeight - coin.radius, coin.y));
            
            coin.updatePosition();
        });
    }
}

// Info Modal functionality
class InfoModal {
    constructor() {
        this.modal = null;
        this.createModal();
        this.bindEvents();
    }
    
    createModal() {
        // Create modal HTML
        const modalHTML = `
            <div id="info-modal" class="modal-overlay">
                <div class="modal-content">
                    <button class="modal-close">&times;</button>
                    <h2>What is $FlipCoin?</h2>
                    <div class="modal-body">
                        <p><strong>$FlipCoin</strong> is a player-vs-player meme coin battle platform built around a simple concept: holders of $FLIP tokens can challenge each other to coin flip duels where the winner takes the loser's staked tokens.</p>
                        
                        <h3>🎯 Core Concept</h3>
                        <div class="flow-steps">
                            <div class="step">1. Players buy $FLIP tokens on Pump.fun</div>
                            <div class="step">2. Two players with $FLIP tokens get matched</div>
                            <div class="step">3. Both players stake an agreed amount of tokens</div>
                            <div class="step">4. Each player chooses heads or tails</div>
                            <div class="step">5. A literal coin flip determines the winner</div>
                            <div class="step">6. Winner receives all staked tokens</div>
                        </div>
                        
                        <h3>🎮 Key Differences</h3>
                        <p>Unlike casino games with house edges, $FlipCoin is pure player-vs-player competition. The platform doesn't take a cut from battles, making it a "put your money where your mouth is" movement.</p>
                        
                        <div class="warning-box">
                            <h4>⚠️ Important Risks</h4>
                            <ul>
                                <li>Financial loss: Players can lose their entire staked amount</li>
                                <li>Addiction potential: Quick, high-stakes nature</li>
                                <li>Regulatory uncertainty: Evolving legal landscapes</li>
                                <li>Technical risks: Smart contract bugs, platform failures</li>
                            </ul>
                        </div>
                        
                        <div class="platform-info">
                            <h3>🚀 Built with Pump.fun</h3>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        this.modal = document.getElementById('info-modal');
    }
    
    bindEvents() {
        const infoButton = document.getElementById('info-button');
        const modal = this.modal;
        const closeButton = modal.querySelector('.modal-close');
        
        // Open modal
        infoButton.addEventListener('click', () => {
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
        
        // Close modal
        closeButton.addEventListener('click', () => this.closeModal());
        
        // Close on overlay click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeModal();
            }
        });
        
        // Close on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.style.display === 'flex') {
                this.closeModal();
            }
        });
    }
    
    closeModal() {
        this.modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Start coin animation
    new CoinAnimation();
    
    // Initialize info modal
    new InfoModal();
});
