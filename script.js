// ==================== VARIABILI GLOBALI ====================
let isEnvelopeOpen = false;
let canTriggerHearts = true;
let scratchPercentage = 0;

// ==================== ELEMENTI DOM ====================
const envelope = document.getElementById('envelope');
const seal = document.getElementById('seal');
const instruction = document.getElementById('instruction');
const scratchCanvas = document.getElementById('scratch-canvas');
const yesBtn = document.getElementById('yes-btn');
const noBtn = document.getElementById('no-btn');
let noClickCount = 0; // Conta i click sul bottone No
const heartsContainer = document.getElementById('hearts-container');
const scrollHint = document.getElementById('scroll-hint');

// ==================== INIZIALIZZAZIONE ====================
document.addEventListener('DOMContentLoaded', () => {
    initScratchCanvas();
    initTimelineObserver();
});

// ==================== APERTURA BUSTA ====================
seal.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!isEnvelopeOpen) {
        openEnvelope();
    }
});

envelope.addEventListener('click', () => {
    if (!isEnvelopeOpen) {
        openEnvelope();
    }
});

function openEnvelope() {
    isEnvelopeOpen = true;
    envelope.classList.add('open');
    instruction.textContent = 'Gratta per scoprire il messaggio! ✨';
    
    // Mostra il suggerimento di scroll dopo 2 secondi
    setTimeout(() => {
        scrollHint.classList.add('visible');
    }, 2000);
}

// ==================== CANVAS GRATTA E VINCI ====================
function initScratchCanvas() {
    const ctx = scratchCanvas.getContext('2d');
    const rect = scratchCanvas.parentElement.getBoundingClientRect();
    
    // Imposta dimensioni canvas
    scratchCanvas.width = rect.width || 280;
    scratchCanvas.height = rect.height || 180;
    
    // Disegna layer scuro da grattare
    drawScratchLayer(ctx);
    
    // Variabili per il disegno
    let isDrawing = false;
    let lastX = 0;
    let lastY = 0;
    
    // Event listeners mouse
    scratchCanvas.addEventListener('mousedown', (e) => {
        if (!isEnvelopeOpen) return;
        isDrawing = true;
        [lastX, lastY] = getPosition(e);
    });
    
    scratchCanvas.addEventListener('mousemove', (e) => {
        if (!isDrawing || !isEnvelopeOpen) return;
        scratch(e, ctx, lastX, lastY);
        [lastX, lastY] = getPosition(e);
    });
    
    scratchCanvas.addEventListener('mouseup', () => {
        isDrawing = false;
        checkScratchProgress(ctx);
    });
    
    scratchCanvas.addEventListener('mouseleave', () => {
        isDrawing = false;
    });
    
    // Event listeners touch (mobile)
    scratchCanvas.addEventListener('touchstart', (e) => {
        if (!isEnvelopeOpen) return;
        e.preventDefault();
        isDrawing = true;
        [lastX, lastY] = getPosition(e.touches[0]);
    });
    
    scratchCanvas.addEventListener('touchmove', (e) => {
        if (!isDrawing || !isEnvelopeOpen) return;
        e.preventDefault();
        scratch(e.touches[0], ctx, lastX, lastY);
        [lastX, lastY] = getPosition(e.touches[0]);
    });
    
    scratchCanvas.addEventListener('touchend', () => {
        isDrawing = false;
        checkScratchProgress(ctx);
    });
}

function drawScratchLayer(ctx) {
    // Gradiente scuro con pattern
    const gradient = ctx.createLinearGradient(0, 0, scratchCanvas.width, scratchCanvas.height);
    gradient.addColorStop(0, '#1a1a2e');
    gradient.addColorStop(0.5, '#16213e');
    gradient.addColorStop(1, '#0f0f1a');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, scratchCanvas.width, scratchCanvas.height);
    
    // Aggiungi testo "Gratta qui"
    ctx.fillStyle = 'rgba(255, 214, 224, 0.5)';
    ctx.font = '20px Dancing Script, cursive';
    ctx.textAlign = 'center';
    ctx.fillText('✨ Gratta qui ✨', scratchCanvas.width / 2, scratchCanvas.height / 2);
    
    // Aggiungi cuoricini decorativi
    ctx.font = '16px Arial';
    ctx.fillText('💕', 30, 30);
    ctx.fillText('💕', scratchCanvas.width - 30, 30);
    ctx.fillText('💕', 30, scratchCanvas.height - 20);
    ctx.fillText('💕', scratchCanvas.width - 30, scratchCanvas.height - 20);
}

function getPosition(e) {
    const rect = scratchCanvas.getBoundingClientRect();
    return [
        (e.clientX - rect.left) * (scratchCanvas.width / rect.width),
        (e.clientY - rect.top) * (scratchCanvas.height / rect.height)
    ];
}

function scratch(e, ctx, lastX, lastY) {
    const [x, y] = getPosition(e);
    
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = 40;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(x, y);
    ctx.stroke();
}

function checkScratchProgress(ctx) {
    const imageData = ctx.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height);
    const pixels = imageData.data;
    let transparentPixels = 0;
    
    // Controlla ogni 4° pixel per performance
    for (let i = 3; i < pixels.length; i += 16) {
        if (pixels[i] === 0) {
            transparentPixels++;
        }
    }
    
    const totalPixels = pixels.length / 16;
    scratchPercentage = (transparentPixels / totalPixels) * 100;
    
    // Se grattato più del 40%, mostra i bottoni
    if (scratchPercentage > 40) {
        yesBtn.classList.add('visible');
        noBtn.classList.add('visible');
        instruction.classList.add('hidden');
        
        // Se grattato più del 70%, nascondi completamente il canvas
        if (scratchPercentage > 70) {
            scratchCanvas.style.opacity = '0';
            scratchCanvas.style.pointerEvents = 'none';
        }
    }
}

// ==================== BOTTONE NO (SCAPPA!) ====================
let noHasBeenClicked = false;
const card3d = document.getElementById('card3d');

// Primo click: cambia il messaggio
noBtn.addEventListener('click', (e) => {
    if (!noHasBeenClicked) {
        noHasBeenClicked = true;
        noBtn.textContent = 'Sei sicura? 😢';
    }
});

// Dopo il primo click, scappa al passaggio del mouse
noBtn.addEventListener('mouseenter', (e) => {
    if (!noHasBeenClicked) return; // Non fare nulla se non è stato ancora cliccato
    
    noClickCount++;
    
    // Il bottone scappa!
    noBtn.classList.add('escaping');
    
    // Usa il centro della viewport come riferimento (la carta è centrata)
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    
    // Dimensioni del bottone
    const btnWidth = 150;
    const btnHeight = 50;
    
    // Raggio di movimento (tra 80 e 180px dal centro)
    const minRadius = 80;
    const maxRadius = 180;
    
    // Genera una posizione random in un cerchio attorno al centro
    const angle = Math.random() * 2 * Math.PI; // Angolo random (0 - 360°)
    const distance = minRadius + Math.random() * (maxRadius - minRadius);
    
    let newX = centerX + Math.cos(angle) * distance - btnWidth / 2;
    let newY = centerY + Math.sin(angle) * distance - btnHeight / 2;
    
    // Clamp dentro la viewport
    newX = Math.max(20, Math.min(newX, window.innerWidth - btnWidth - 20));
    newY = Math.max(20, Math.min(newY, window.innerHeight - btnHeight - 20));
    
    noBtn.style.left = Math.round(newX) + 'px';
    noBtn.style.top = Math.round(newY) + 'px';
    
    // Cambia messaggio in modo divertente dopo qualche tentativo
    if (noClickCount === 2) {
        noBtn.textContent = 'Non puoi! 😜';
    } else if (noClickCount === 4) {
        noBtn.textContent = 'Arrenditi! 💕';
    } else if (noClickCount >= 6) {
        noBtn.textContent = 'Clicca Sì! 😍';
    }
});

// ==================== PIOGGIA DI CUORI ====================
const loveMessage = document.getElementById('love-message');

yesBtn.addEventListener('click', () => {
    if (canTriggerHearts) {
        // Nascondi il bottone No quando clicca Sì
        noBtn.style.display = 'none';
        
        // Mostra il messaggio d'amore
        loveMessage.classList.add('visible');
        
        triggerHeartsRain();
    }
});

function triggerHeartsRain() {
    canTriggerHearts = false;
    
    // Genera 60 cuori
    const heartEmojis = ['❤️', '💕', '💖', '💗', '💓', '💘', '💝', '🩷', '🩵'];
    
    for (let i = 0; i < 60; i++) {
        setTimeout(() => {
            createFallingHeart(heartEmojis);
        }, i * 100); // Staggered creation
    }
    
    // Timeout di 10 secondi per la pioggia
    setTimeout(() => {
        // Rimuovi tutti i cuori rimasti
        const hearts = document.querySelectorAll('.falling-heart');
        hearts.forEach(heart => {
            heart.style.opacity = '0';
            setTimeout(() => heart.remove(), 500);
        });
    }, 10000);
    
    // Cooldown di 15 secondi prima che si possa riattivare
    setTimeout(() => {
        canTriggerHearts = true;
    }, 15000);
}

function createFallingHeart(heartEmojis) {
    const heart = document.createElement('div');
    heart.className = 'falling-heart';
    heart.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
    
    // Posizione orizzontale casuale
    heart.style.left = Math.random() * 100 + 'vw';
    
    // Dimensione casuale
    const size = Math.random() * 20 + 15;
    heart.style.fontSize = size + 'px';
    
    // Durata caduta casuale
    const duration = Math.random() * 3 + 4;
    heart.style.animationDuration = duration + 's';
    
    // Delay casuale
    heart.style.animationDelay = Math.random() * 0.5 + 's';
    
    heartsContainer.appendChild(heart);
    
    // Rimuovi dopo l'animazione
    setTimeout(() => {
        heart.remove();
    }, (duration + 1) * 1000);
}

// ==================== TIMELINE SCROLL ANIMATION ====================
function initTimelineObserver() {
    const timelineItems = document.querySelectorAll('.timeline-item');
    
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.2
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);
    
    timelineItems.forEach(item => {
        observer.observe(item);
    });
}

// ==================== RESIZE HANDLER ====================
window.addEventListener('resize', () => {
    // Ridisegna il canvas se necessario
    if (scratchCanvas && scratchPercentage < 40) {
        const ctx = scratchCanvas.getContext('2d');
        const rect = scratchCanvas.parentElement.getBoundingClientRect();
        scratchCanvas.width = rect.width || 280;
        scratchCanvas.height = rect.height || 180;
        drawScratchLayer(ctx);
    }
});

// ==================== EASTER EGG: Konami Code ====================
let konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let konamiIndex = 0;

document.addEventListener('keydown', (e) => {
    if (e.key === konamiCode[konamiIndex]) {
        konamiIndex++;
        if (konamiIndex === konamiCode.length) {
            // Easter egg: super pioggia di cuori!
            for (let i = 0; i < 100; i++) {
                setTimeout(() => {
                    createFallingHeart(['❤️', '💕', '💖', '💗', '💓', '💘', '💝', '🩷', '🩵']);
                }, i * 50);
            }
            konamiIndex = 0;
        }
    } else {
        konamiIndex = 0;
    }
});

// ==================== SEZIONE SORPRESA - ALBERO DELL'AMORE ====================
const surpriseBtn = document.getElementById('surprise-btn');
const surpriseContent = document.getElementById('surprise-content');
const trunk = document.getElementById('trunk');
const branches = document.querySelectorAll('.branch');
const heartsLeavesContainer = document.getElementById('hearts-leaves');

// Data di inizio relazione: 26 Marzo 2024
const startDate = new Date('2024-03-26T00:00:00');

// Posizioni per i cuori/foglie sull'albero - DISTRIBUITI LUNGO TUTTA LA LUNGHEZZA DEI RAMI
const heartPositions = [
    // =====================================================
    // RAMO 1 (sinistra basso): M300,500 Q240,460 160,440
    // Dal tronco (300,500) fino alla punta (160,440)
    // =====================================================
    { x: 295, y: 498, size: 12, color: '#ff6b7a', delay: 6.5 },   // vicino tronco
    { x: 280, y: 490, size: 14, color: '#e63946', delay: 6.55 },
    { x: 265, y: 482, size: 16, color: '#ffd6e0', delay: 6.6 },
    { x: 250, y: 475, size: 15, color: '#c1121f', delay: 6.65 },
    { x: 235, y: 468, size: 18, color: '#ff6b7a', delay: 6.7 },
    { x: 220, y: 462, size: 14, color: '#e63946', delay: 6.75 },
    { x: 205, y: 456, size: 16, color: '#ffd6e0', delay: 6.8 },
    { x: 190, y: 450, size: 20, color: '#c1121f', delay: 6.85 },
    { x: 175, y: 445, size: 15, color: '#ff6b7a', delay: 6.9 },
    { x: 160, y: 440, size: 22, color: '#e63946', delay: 6.95 },  // punta
    
    // =====================================================
    // RAMO 2 (destra basso): M300,500 Q360,460 440,440
    // Dal tronco (300,500) fino alla punta (440,440)
    // =====================================================
    { x: 305, y: 498, size: 12, color: '#ff6b7a', delay: 7.0 },
    { x: 320, y: 490, size: 14, color: '#e63946', delay: 7.05 },
    { x: 335, y: 482, size: 16, color: '#ffd6e0', delay: 7.1 },
    { x: 350, y: 475, size: 15, color: '#c1121f', delay: 7.15 },
    { x: 365, y: 468, size: 18, color: '#ff6b7a', delay: 7.2 },
    { x: 380, y: 462, size: 14, color: '#e63946', delay: 7.25 },
    { x: 395, y: 456, size: 16, color: '#ffd6e0', delay: 7.3 },
    { x: 410, y: 450, size: 20, color: '#c1121f', delay: 7.35 },
    { x: 425, y: 445, size: 15, color: '#ff6b7a', delay: 7.4 },
    { x: 440, y: 440, size: 22, color: '#e63946', delay: 7.45 },
    
    // =====================================================
    // RAMO 3 (sub-ramo sinistra): M200,460 Q170,430 130,420
    // =====================================================
    { x: 200, y: 460, size: 10, color: '#ffd6e0', delay: 7.5 },
    { x: 185, y: 450, size: 12, color: '#ff6b7a', delay: 7.55 },
    { x: 170, y: 440, size: 14, color: '#e63946', delay: 7.6 },
    { x: 155, y: 432, size: 12, color: '#c1121f', delay: 7.65 },
    { x: 140, y: 425, size: 16, color: '#ffd6e0', delay: 7.7 },
    { x: 130, y: 420, size: 18, color: '#e63946', delay: 7.75 },
    
    // =====================================================
    // RAMO 4 (sub-ramo destra): M400,460 Q430,430 470,420
    // =====================================================
    { x: 400, y: 460, size: 10, color: '#ffd6e0', delay: 7.8 },
    { x: 415, y: 450, size: 12, color: '#ff6b7a', delay: 7.85 },
    { x: 430, y: 440, size: 14, color: '#e63946', delay: 7.9 },
    { x: 445, y: 432, size: 12, color: '#c1121f', delay: 7.95 },
    { x: 460, y: 425, size: 16, color: '#ffd6e0', delay: 8.0 },
    { x: 470, y: 420, size: 18, color: '#e63946', delay: 8.05 },
    
    // =====================================================
    // RAMO 5 (sinistra medio-basso): M300,420 Q220,370 120,350
    // =====================================================
    { x: 295, y: 418, size: 12, color: '#ff6b7a', delay: 8.1 },
    { x: 275, y: 408, size: 14, color: '#e63946', delay: 8.15 },
    { x: 255, y: 398, size: 16, color: '#ffd6e0', delay: 8.2 },
    { x: 235, y: 388, size: 15, color: '#c1121f', delay: 8.25 },
    { x: 215, y: 378, size: 18, color: '#ff6b7a', delay: 8.3 },
    { x: 195, y: 370, size: 14, color: '#e63946', delay: 8.35 },
    { x: 175, y: 365, size: 16, color: '#ffd6e0', delay: 8.4 },
    { x: 155, y: 360, size: 20, color: '#c1121f', delay: 8.45 },
    { x: 135, y: 355, size: 15, color: '#ff6b7a', delay: 8.5 },
    { x: 120, y: 350, size: 22, color: '#e63946', delay: 8.55 },
    
    // =====================================================
    // RAMO 6 (destra medio-basso): M300,420 Q380,370 480,350
    // =====================================================
    { x: 305, y: 418, size: 12, color: '#ff6b7a', delay: 8.6 },
    { x: 325, y: 408, size: 14, color: '#e63946', delay: 8.65 },
    { x: 345, y: 398, size: 16, color: '#ffd6e0', delay: 8.7 },
    { x: 365, y: 388, size: 15, color: '#c1121f', delay: 8.75 },
    { x: 385, y: 378, size: 18, color: '#ff6b7a', delay: 8.8 },
    { x: 405, y: 370, size: 14, color: '#e63946', delay: 8.85 },
    { x: 425, y: 365, size: 16, color: '#ffd6e0', delay: 8.9 },
    { x: 445, y: 360, size: 20, color: '#c1121f', delay: 8.95 },
    { x: 465, y: 355, size: 15, color: '#ff6b7a', delay: 9.0 },
    { x: 480, y: 350, size: 22, color: '#e63946', delay: 9.05 },
    
    // =====================================================
    // RAMO 7 (sub-ramo sinistra): M180,380 Q150,350 100,330
    // =====================================================
    { x: 180, y: 380, size: 10, color: '#ffd6e0', delay: 9.1 },
    { x: 165, y: 368, size: 12, color: '#ff6b7a', delay: 9.15 },
    { x: 150, y: 356, size: 14, color: '#e63946', delay: 9.2 },
    { x: 135, y: 346, size: 12, color: '#c1121f', delay: 9.25 },
    { x: 118, y: 338, size: 16, color: '#ffd6e0', delay: 9.3 },
    { x: 100, y: 330, size: 18, color: '#e63946', delay: 9.35 },
    
    // =====================================================
    // RAMO 8 (sub-ramo destra): M420,380 Q450,350 500,330
    // =====================================================
    { x: 420, y: 380, size: 10, color: '#ffd6e0', delay: 9.4 },
    { x: 435, y: 368, size: 12, color: '#ff6b7a', delay: 9.45 },
    { x: 450, y: 356, size: 14, color: '#e63946', delay: 9.5 },
    { x: 465, y: 346, size: 12, color: '#c1121f', delay: 9.55 },
    { x: 482, y: 338, size: 16, color: '#ffd6e0', delay: 9.6 },
    { x: 500, y: 330, size: 18, color: '#e63946', delay: 9.65 },
    
    // =====================================================
    // RAMO 9 (sinistra medio): M300,350 Q200,290 100,260
    // =====================================================
    { x: 295, y: 348, size: 12, color: '#ff6b7a', delay: 9.7 },
    { x: 270, y: 335, size: 14, color: '#e63946', delay: 9.75 },
    { x: 245, y: 322, size: 16, color: '#ffd6e0', delay: 9.8 },
    { x: 220, y: 308, size: 15, color: '#c1121f', delay: 9.85 },
    { x: 195, y: 296, size: 18, color: '#ff6b7a', delay: 9.9 },
    { x: 170, y: 285, size: 14, color: '#e63946', delay: 9.95 },
    { x: 145, y: 276, size: 16, color: '#ffd6e0', delay: 10.0 },
    { x: 120, y: 268, size: 20, color: '#c1121f', delay: 10.05 },
    { x: 100, y: 260, size: 22, color: '#e63946', delay: 10.1 },
    
    // =====================================================
    // RAMO 10 (destra medio): M300,350 Q400,290 500,260
    // =====================================================
    { x: 305, y: 348, size: 12, color: '#ff6b7a', delay: 10.15 },
    { x: 330, y: 335, size: 14, color: '#e63946', delay: 10.2 },
    { x: 355, y: 322, size: 16, color: '#ffd6e0', delay: 10.25 },
    { x: 380, y: 308, size: 15, color: '#c1121f', delay: 10.3 },
    { x: 405, y: 296, size: 18, color: '#ff6b7a', delay: 10.35 },
    { x: 430, y: 285, size: 14, color: '#e63946', delay: 10.4 },
    { x: 455, y: 276, size: 16, color: '#ffd6e0', delay: 10.45 },
    { x: 480, y: 268, size: 20, color: '#c1121f', delay: 10.5 },
    { x: 500, y: 260, size: 22, color: '#e63946', delay: 10.55 },
    
    // =====================================================
    // RAMO 11 (sub-ramo sinistra): M160,300 Q130,270 80,250
    // =====================================================
    { x: 160, y: 300, size: 10, color: '#ffd6e0', delay: 10.6 },
    { x: 145, y: 288, size: 12, color: '#ff6b7a', delay: 10.65 },
    { x: 130, y: 276, size: 14, color: '#e63946', delay: 10.7 },
    { x: 115, y: 266, size: 12, color: '#c1121f', delay: 10.75 },
    { x: 98, y: 258, size: 16, color: '#ffd6e0', delay: 10.8 },
    { x: 80, y: 250, size: 18, color: '#e63946', delay: 10.85 },
    
    // =====================================================
    // RAMO 12 (sub-ramo destra): M440,300 Q470,270 520,250
    // =====================================================
    { x: 440, y: 300, size: 10, color: '#ffd6e0', delay: 10.9 },
    { x: 455, y: 288, size: 12, color: '#ff6b7a', delay: 10.95 },
    { x: 470, y: 276, size: 14, color: '#e63946', delay: 11.0 },
    { x: 485, y: 266, size: 12, color: '#c1121f', delay: 11.05 },
    { x: 502, y: 258, size: 16, color: '#ffd6e0', delay: 11.1 },
    { x: 520, y: 250, size: 18, color: '#e63946', delay: 11.15 },
    
    // =====================================================
    // RAMO 13 (sinistra medio-alto): M300,290 Q230,240 140,200
    // =====================================================
    { x: 295, y: 288, size: 12, color: '#ff6b7a', delay: 11.2 },
    { x: 275, y: 275, size: 14, color: '#e63946', delay: 11.25 },
    { x: 255, y: 262, size: 16, color: '#ffd6e0', delay: 11.3 },
    { x: 235, y: 250, size: 15, color: '#c1121f', delay: 11.35 },
    { x: 215, y: 238, size: 18, color: '#ff6b7a', delay: 11.4 },
    { x: 195, y: 226, size: 14, color: '#e63946', delay: 11.45 },
    { x: 175, y: 216, size: 16, color: '#ffd6e0', delay: 11.5 },
    { x: 155, y: 208, size: 18, color: '#c1121f', delay: 11.55 },
    { x: 140, y: 200, size: 20, color: '#e63946', delay: 11.6 },
    
    // =====================================================
    // RAMO 14 (destra medio-alto): M300,290 Q370,240 460,200
    // =====================================================
    { x: 305, y: 288, size: 12, color: '#ff6b7a', delay: 11.65 },
    { x: 325, y: 275, size: 14, color: '#e63946', delay: 11.7 },
    { x: 345, y: 262, size: 16, color: '#ffd6e0', delay: 11.75 },
    { x: 365, y: 250, size: 15, color: '#c1121f', delay: 11.8 },
    { x: 385, y: 238, size: 18, color: '#ff6b7a', delay: 11.85 },
    { x: 405, y: 226, size: 14, color: '#e63946', delay: 11.9 },
    { x: 425, y: 216, size: 16, color: '#ffd6e0', delay: 11.95 },
    { x: 445, y: 208, size: 18, color: '#c1121f', delay: 12.0 },
    { x: 460, y: 200, size: 20, color: '#e63946', delay: 12.05 },
    
    // =====================================================
    // RAMO 15 (sub-ramo sinistra alto): M200,230 Q170,200 120,180
    // =====================================================
    { x: 200, y: 230, size: 10, color: '#ffd6e0', delay: 12.1 },
    { x: 185, y: 218, size: 12, color: '#ff6b7a', delay: 12.15 },
    { x: 170, y: 206, size: 14, color: '#e63946', delay: 12.2 },
    { x: 155, y: 196, size: 12, color: '#c1121f', delay: 12.25 },
    { x: 138, y: 188, size: 16, color: '#ffd6e0', delay: 12.3 },
    { x: 120, y: 180, size: 18, color: '#e63946', delay: 12.35 },
    
    // =====================================================
    // RAMO 16 (sub-ramo destra alto): M400,230 Q430,200 480,180
    // =====================================================
    { x: 400, y: 230, size: 10, color: '#ffd6e0', delay: 12.4 },
    { x: 415, y: 218, size: 12, color: '#ff6b7a', delay: 12.45 },
    { x: 430, y: 206, size: 14, color: '#e63946', delay: 12.5 },
    { x: 445, y: 196, size: 12, color: '#c1121f', delay: 12.55 },
    { x: 462, y: 188, size: 16, color: '#ffd6e0', delay: 12.6 },
    { x: 480, y: 180, size: 18, color: '#e63946', delay: 12.65 },
    
    // =====================================================
    // RAMO 17 (sinistra alto): M300,240 Q250,190 180,150
    // =====================================================
    { x: 295, y: 238, size: 12, color: '#ff6b7a', delay: 12.7 },
    { x: 280, y: 225, size: 14, color: '#e63946', delay: 12.75 },
    { x: 265, y: 212, size: 16, color: '#ffd6e0', delay: 12.8 },
    { x: 250, y: 200, size: 15, color: '#c1121f', delay: 12.85 },
    { x: 235, y: 188, size: 18, color: '#ff6b7a', delay: 12.9 },
    { x: 220, y: 176, size: 14, color: '#e63946', delay: 12.95 },
    { x: 205, y: 166, size: 16, color: '#ffd6e0', delay: 13.0 },
    { x: 190, y: 158, size: 18, color: '#c1121f', delay: 13.05 },
    { x: 180, y: 150, size: 20, color: '#e63946', delay: 13.1 },
    
    // =====================================================
    // RAMO 18 (destra alto): M300,240 Q350,190 420,150
    // =====================================================
    { x: 305, y: 238, size: 12, color: '#ff6b7a', delay: 13.15 },
    { x: 320, y: 225, size: 14, color: '#e63946', delay: 13.2 },
    { x: 335, y: 212, size: 16, color: '#ffd6e0', delay: 13.25 },
    { x: 350, y: 200, size: 15, color: '#c1121f', delay: 13.3 },
    { x: 365, y: 188, size: 18, color: '#ff6b7a', delay: 13.35 },
    { x: 380, y: 176, size: 14, color: '#e63946', delay: 13.4 },
    { x: 395, y: 166, size: 16, color: '#ffd6e0', delay: 13.45 },
    { x: 410, y: 158, size: 18, color: '#c1121f', delay: 13.5 },
    { x: 420, y: 150, size: 20, color: '#e63946', delay: 13.55 },
    
    // =====================================================
    // RAMO 19 (centrale cima): M300,220 Q300,160 300,100
    // =====================================================
    { x: 298, y: 218, size: 12, color: '#ff6b7a', delay: 13.6 },
    { x: 302, y: 200, size: 14, color: '#e63946', delay: 13.65 },
    { x: 298, y: 180, size: 16, color: '#ffd6e0', delay: 13.7 },
    { x: 302, y: 160, size: 15, color: '#c1121f', delay: 13.75 },
    { x: 298, y: 140, size: 18, color: '#ff6b7a', delay: 13.8 },
    { x: 302, y: 120, size: 20, color: '#e63946', delay: 13.85 },
    { x: 300, y: 100, size: 24, color: '#e63946', delay: 13.9 },
    
    // =====================================================
    // RAMO 20 (sinistra cima): M300,150 Q270,120 230,90
    // =====================================================
    { x: 295, y: 148, size: 10, color: '#ffd6e0', delay: 13.95 },
    { x: 280, y: 135, size: 12, color: '#ff6b7a', delay: 14.0 },
    { x: 265, y: 122, size: 14, color: '#e63946', delay: 14.05 },
    { x: 250, y: 110, size: 13, color: '#c1121f', delay: 14.1 },
    { x: 240, y: 100, size: 16, color: '#ffd6e0', delay: 14.15 },
    { x: 230, y: 90, size: 18, color: '#e63946', delay: 14.2 },
    
    // =====================================================
    // RAMO 21 (destra cima): M300,150 Q330,120 370,90
    // =====================================================
    { x: 305, y: 148, size: 10, color: '#ffd6e0', delay: 14.25 },
    { x: 320, y: 135, size: 12, color: '#ff6b7a', delay: 14.3 },
    { x: 335, y: 122, size: 14, color: '#e63946', delay: 14.35 },
    { x: 350, y: 110, size: 13, color: '#c1121f', delay: 14.4 },
    { x: 360, y: 100, size: 16, color: '#ffd6e0', delay: 14.45 },
    { x: 370, y: 90, size: 18, color: '#e63946', delay: 14.5 },
    
    // =====================================================
    // CUORI AGGIUNTIVI SOPRA I RAMI (decorativi)
    // =====================================================
    // Cima dell'albero
    { x: 300, y: 55, size: 26, color: '#e63946', delay: 14.55 },
    { x: 285, y: 70, size: 14, color: '#ffd6e0', delay: 14.6 },
    { x: 315, y: 70, size: 14, color: '#ffd6e0', delay: 14.65 },
    { x: 270, y: 80, size: 12, color: '#ff6b7a', delay: 14.7 },
    { x: 330, y: 80, size: 12, color: '#ff6b7a', delay: 14.75 },
    { x: 330, y: 65, size: 12, color: '#ff6b7a', delay: 15.7 },
    { x: 300, y: 70, size: 10, color: '#c1121f', delay: 15.75 },
];

// Click sul bottone sorpresa
if (surpriseBtn) {
    surpriseBtn.addEventListener('click', () => {
        // Nascondi bottone
        surpriseBtn.classList.add('hidden');
        
        // Mostra contenuto
        surpriseContent.classList.add('visible');
        
        // Scrolla verso il basso per mostrare l'albero completo
        setTimeout(() => {
            const surpriseSection = document.getElementById('surprise');
            if (surpriseSection) {
                surpriseSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }, 100);
        
        // Avvia timer
        startLoveTimer();
        
        // Avvia animazione albero
        setTimeout(() => {
            growTree();
        }, 500);
    });
}

// Funzione per far crescere l'albero
function growTree() {
    // 1. Anima il tronco
    trunk.classList.add('animate');
    
    // 2. Anima i rami (con delay)
    setTimeout(() => {
        branches.forEach(branch => {
            branch.classList.add('animate');
        });
    }, 100);
    
    // 3. Genera i cuori/foglie
    heartPositions.forEach((heart, index) => {
        setTimeout(() => {
            createHeartLeaf(heart);
        }, heart.delay * 1000);
    });
}

// Funzione per creare un cuore/foglia
function createHeartLeaf(heart) {
    const svgNS = "http://www.w3.org/2000/svg";
    
    // Crea gruppo per il cuore
    const g = document.createElementNS(svgNS, 'g');
    g.classList.add('heart-leaf');
    g.style.animationDelay = `${Math.random() * 2}s`;
    
    // Path del cuore
    const path = document.createElementNS(svgNS, 'path');
    const size = heart.size;
    const x = heart.x;
    const y = heart.y;
    
    // Cuore SVG path (centrato su x,y)
    const heartPath = `M ${x},${y + size * 0.3} 
                       C ${x},${y - size * 0.1} ${x - size * 0.5},${y - size * 0.3} ${x - size * 0.5},${y} 
                       C ${x - size * 0.5},${y + size * 0.3} ${x},${y + size * 0.5} ${x},${y + size * 0.7} 
                       C ${x},${y + size * 0.5} ${x + size * 0.5},${y + size * 0.3} ${x + size * 0.5},${y} 
                       C ${x + size * 0.5},${y - size * 0.3} ${x},${y - size * 0.1} ${x},${y + size * 0.3} Z`;
    
    path.setAttribute('d', heartPath);
    path.setAttribute('fill', heart.color);
    path.setAttribute('filter', 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))');
    
    g.appendChild(path);
    heartsLeavesContainer.appendChild(g);
    
    // Avvia animazione
    setTimeout(() => {
        g.classList.add('animate');
    }, 50);
}

// ==================== TIMER DELL'AMORE ====================
function startLoveTimer() {
    updateLoveTimer();
    setInterval(updateLoveTimer, 1000);
}

function updateLoveTimer() {
    const now = new Date();
    const diff = now - startDate;
    
    // Calcola anni, mesi, giorni, ore, minuti, secondi
    let years = now.getFullYear() - startDate.getFullYear();
    let months = now.getMonth() - startDate.getMonth();
    let days = now.getDate() - startDate.getDate();
    let hours = now.getHours() - startDate.getHours();
    let minutes = now.getMinutes() - startDate.getMinutes();
    let seconds = now.getSeconds() - startDate.getSeconds();
    
    // Aggiusta valori negativi
    if (seconds < 0) {
        seconds += 60;
        minutes--;
    }
    if (minutes < 0) {
        minutes += 60;
        hours--;
    }
    if (hours < 0) {
        hours += 24;
        days--;
    }
    if (days < 0) {
        const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        days += prevMonth.getDate();
        months--;
    }
    if (months < 0) {
        months += 12;
        years--;
    }
    
    // Aggiorna DOM
    document.getElementById('timer-years').textContent = years;
    document.getElementById('timer-months').textContent = months;
    document.getElementById('timer-days').textContent = days;
    document.getElementById('timer-hours').textContent = hours;
    document.getElementById('timer-minutes').textContent = minutes;
    document.getElementById('timer-seconds').textContent = seconds;
}
