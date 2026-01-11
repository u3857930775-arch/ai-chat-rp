
import React, { useRef, useEffect } from 'react';
import { X } from './Icons';
import * as AudioEngine from './AudioEngine';

interface StarfieldRacerProps {
  onClose: () => void;
}

type PowerUpType = 'RAPID_FIRE' | 'SHIELD' | 'SPEED_BOOST';
interface PowerUp {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  type: PowerUpType;
}

const StarfieldRacer: React.FC<StarfieldRacerProps> = ({ onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const width = canvas.width = 300;
    const height = canvas.height = 400;

    let player = { x: width / 2 - 15, y: height - 50, width: 30, height: 20, speed: 4 };
    let bullets: { x: number, y: number, width: number, height: number, speed: number }[] = [];
    let aliens: { x: number, y: number, width: number, height: number, speed: number }[] = [];
    let powerUps: PowerUp[] = [];
    let score = 0;
    let wave = 1;
    let gameOver = false;
    
    // Power-up state
    let hasShield = false;
    let rapidFireTimeout: number | null = null;
    let speedBoostTimeout: number | null = null;
    let shotCooldown = 200; // ms
    let lastShotTime = 0;

    const POWER_UP_DURATION = 5000; // 5 seconds
    const POWER_UP_DROP_CHANCE = 0.2; // 20%
    
    function drawPlayer() {
        ctx!.fillStyle = '#00ffff';
        ctx!.beginPath();
        ctx!.moveTo(player.x + player.width / 2, player.y);
        ctx!.lineTo(player.x, player.y + player.height);
        ctx!.lineTo(player.x + player.width, player.y + player.height);
        ctx!.closePath();
        ctx!.fill();
        
        if (hasShield) {
            ctx!.strokeStyle = '#00ffff';
            ctx!.lineWidth = 2;
            ctx!.beginPath();
            ctx!.arc(player.x + player.width / 2, player.y + player.height / 2, player.width * 0.8, 0, Math.PI * 2);
            ctx!.stroke();
            ctx!.lineWidth = 1;
        }
    }

    function drawBullets() {
        ctx!.fillStyle = '#ff00ff';
        bullets.forEach(b => {
            ctx!.fillRect(b.x, b.y, b.width, b.height);
        });
    }

    function drawAliens() {
        ctx!.fillStyle = '#00ff00';
        aliens.forEach(a => {
            ctx!.beginPath();
            ctx!.moveTo(a.x + a.width / 2, a.y + a.height);
            ctx!.lineTo(a.x, a.y);
            ctx!.lineTo(a.x + a.width, a.y);
            ctx!.closePath();
            ctx!.fill();
        });
    }
    
    function drawPowerUps() {
        powerUps.forEach(p => {
            ctx!.font = '16px monospace';
            ctx!.textAlign = 'center';
            if (p.type === 'RAPID_FIRE') {
                ctx!.fillStyle = '#ff00ff'; // Magenta
                ctx!.fillText('R', p.x + p.width / 2, p.y + p.height - 4);
            } else if (p.type === 'SHIELD') {
                ctx!.fillStyle = '#00ffff'; // Cyan
                ctx!.fillText('S', p.x + p.width / 2, p.y + p.height - 4);
            } else if (p.type === 'SPEED_BOOST') {
                ctx!.fillStyle = '#ffff00'; // Yellow
                ctx!.fillText('>', p.x + p.width / 2, p.y + p.height - 4);
            }
            ctx!.strokeStyle = ctx!.fillStyle;
            ctx!.strokeRect(p.x, p.y, p.width, p.height);
            ctx!.textAlign = 'start';
        });
    }

    function spawnWave() {
        for (let i = 0; i < wave * 3; i++) {
            aliens.push({
                x: Math.random() * (width - 20),
                y: -30 * i - 30,
                width: 20,
                height: 20,
                speed: 1 + wave * 0.2,
            });
        }
        wave++;
    }

    function activatePowerUp(type: PowerUpType) {
        if (type === 'SHIELD') {
            hasShield = true;
        } else if (type === 'RAPID_FIRE') {
            if (rapidFireTimeout) clearTimeout(rapidFireTimeout);
            shotCooldown = 50; // faster shooting
            rapidFireTimeout = window.setTimeout(() => {
                shotCooldown = 200; // back to normal
            }, POWER_UP_DURATION);
        } else if (type === 'SPEED_BOOST') {
            if (speedBoostTimeout) clearTimeout(speedBoostTimeout);
            player.speed = 8; // faster movement
            speedBoostTimeout = window.setTimeout(() => {
                player.speed = 4; // back to normal
            }, POWER_UP_DURATION);
        }
    }

    function update() {
        // Update bullets
        bullets.forEach((b, i) => {
            b.y -= b.speed;
            if (b.y < 0) bullets.splice(i, 1);
        });

        // Update aliens
        aliens.forEach((a, i) => {
            a.y += a.speed;
            if (a.y > height) aliens.splice(i, 1);
        });
        
        // Update powerups
        powerUps.forEach((p, i) => {
            p.y += p.speed;
            if (p.y > height) {
                powerUps.splice(i, 1);
            }
            // Player collision with power-up
            if (player.x < p.x + p.width && player.x + player.width > p.x && player.y < p.y + p.height && player.y + player.height > p.y) {
                AudioEngine.playPowerUp();
                activatePowerUp(p.type);
                powerUps.splice(i, 1);
            }
        });
        
        // Spawn new wave if all aliens are gone
        if (aliens.length === 0) {
            spawnWave();
        }

        // Bullet-Alien Collision detection
        bullets.forEach((b, bi) => {
            aliens.forEach((a, ai) => {
                if (b.x < a.x + a.width && b.x + b.width > a.x && b.y < a.y + a.height && b.y + b.height > a.y) {
                    AudioEngine.playExplosion();
                    
                    if (Math.random() < POWER_UP_DROP_CHANCE) {
                        const powerUpTypes: PowerUpType[] = ['RAPID_FIRE', 'SHIELD', 'SPEED_BOOST'];
                        const type = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
                        powerUps.push({
                            x: a.x + a.width / 2 - 10,
                            y: a.y,
                            width: 20,
                            height: 20,
                            speed: 1.5,
                            type: type,
                        });
                    }
                    
                    bullets.splice(bi, 1);
                    aliens.splice(ai, 1);
                    score += 100;
                }
            });
        });
        
        // Alien-Player collision
        aliens.forEach((a, i) => {
            if (player.x < a.x + a.width && player.x + player.width > a.x && player.y < a.y + a.height && player.y + player.height > a.y) {
                if (hasShield) {
                    hasShield = false;
                    aliens.splice(i, 1);
                    AudioEngine.playExplosion();
                    score += 50;
                } else {
                    AudioEngine.playGameOver();
                    gameOver = true;
                }
            }
        });
    }
    
    function draw() {
        ctx!.clearRect(0, 0, width, height);
        drawPlayer();
        drawBullets();
        drawAliens();
        drawPowerUps();

        ctx!.fillStyle = '#ffffff';
        ctx!.font = '16px monospace';
        ctx!.fillText(`Score: ${score}`, 10, 20);
        ctx!.fillText(`Wave: ${wave -1}`, width - 80, 20);
    }
    
    function drawGameOver() {
        ctx!.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx!.fillRect(0, 0, width, height);
        ctx!.fillStyle = '#ff0000';
        ctx!.font = '30px monospace';
        ctx!.textAlign = 'center';
        ctx!.fillText('GAME OVER', width / 2, height / 2 - 20);
        ctx!.fillStyle = '#ffffff';
        ctx!.font = '16px monospace';
        ctx!.fillText(`Final Score: ${score}`, width / 2, height / 2 + 10);
        ctx!.fillText('Click to restart', width / 2, height / 2 + 40);
        ctx!.textAlign = 'start';
    }

    function loop() {
      if (!gameOver) {
          update();
          draw();
          animationFrameId = requestAnimationFrame(loop);
      } else {
          drawGameOver();
      }
    }
    
    function shoot() {
        const now = Date.now();
        if (!gameOver && now - lastShotTime > shotCooldown) {
            lastShotTime = now;
            AudioEngine.playLaser();
            bullets.push({ x: player.x + player.width / 2 - 2.5, y: player.y, width: 5, height: 10, speed: 7 });
        }
    }

    function resetGame() {
        player = { x: width / 2 - 15, y: height - 50, width: 30, height: 20, speed: 4 };
        bullets = [];
        aliens = [];
        powerUps = [];
        score = 0;
        wave = 1;
        hasShield = false;
        if (rapidFireTimeout) clearTimeout(rapidFireTimeout);
        if (speedBoostTimeout) clearTimeout(speedBoostTimeout);
        shotCooldown = 200;
        gameOver = false;
        loop();
    }

    const keydownHandler = (e: KeyboardEvent) => { if (e.code === 'Space') { e.preventDefault(); shoot(); } };
    const clickHandler = () => { if(gameOver) resetGame(); else shoot(); };
    const mouseMoveHandler = (e: MouseEvent) => {
        if (!gameOver) {
            const rect = canvas.getBoundingClientRect();
            let newX = e.clientX - rect.left - player.width / 2;
            if (newX < 0) newX = 0;
            if (newX > width - player.width) newX = width - player.width;
            player.x = newX;
        }
    };

    window.addEventListener('keydown', keydownHandler);
    canvas.addEventListener('click', clickHandler);
    canvas.addEventListener('mousemove', mouseMoveHandler);

    spawnWave();
    loop();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('keydown', keydownHandler);
      canvas.removeEventListener('click', clickHandler);
      canvas.removeEventListener('mousemove', mouseMoveHandler);
      if (rapidFireTimeout) clearTimeout(rapidFireTimeout);
      if (speedBoostTimeout) clearTimeout(speedBoostTimeout);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center backdrop-blur-sm">
      <div className="bg-gray-900 border border-purple-500/50 rounded-lg shadow-2xl p-4 relative">
        <h3 className="text-center text-lg font-bold mb-2">Galaxy Invaders</h3>
        <canvas ref={canvasRef} className="bg-black rounded-md cursor-crosshair" />
        <button onClick={onClose} className="absolute top-2 right-2 p-1 text-gray-400 hover:text-white">
            <X className="w-6 h-6"/>
        </button>
      </div>
    </div>
  );
};

export default StarfieldRacer;
