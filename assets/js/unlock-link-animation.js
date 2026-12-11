
    // --- ANIMASI BACKGROUND ASLI ---
    const canvas = document.getElementById('constellationCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];

    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    window.onresize = resize; resize();

    function animate() {
        ctx.fillStyle = 'rgba(242, 242, 247, 0.25)'; 
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        if(particles.length < 150) {
            let side = Math.floor(Math.random() * 4);
            let x, y, vx, vy;
            if(side === 0) { x = Math.random()*canvas.width; y = -20; vx = (Math.random()-0.5)*12; vy = Math.random()*10+5; }
            else if(side === 1) { x = Math.random()*canvas.width; y = canvas.height+20; vx = (Math.random()-0.5)*12; vy = -Math.random()*10-5; }
            else if(side === 2) { x = -20; y = Math.random()*canvas.height; vx = Math.random()*10+5; vy = (Math.random()-0.5)*12; }
            else { x = canvas.width+20; y = Math.random()*canvas.height; vx = -Math.random()*10-5; vy = (Math.random()-0.5)*12; }
            particles.push({ x, y, px: x, py: y, vx, vy, size: Math.random()*2+1, color: `hsl(${Math.random()*360}, 70%, 65%)` });
        }
        particles.forEach((p, i) => {
            p.px = p.x; p.py = p.y;
            p.x += p.vx; p.y += p.vy;
            ctx.beginPath();
            ctx.strokeStyle = p.color;
            ctx.lineWidth = p.size;
            ctx.lineCap = 'round';
            ctx.moveTo(p.px, p.py);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
            if(p.x < -100 || p.x > canvas.width+100 || p.y < -100 || p.y > canvas.height+100) particles.splice(i, 1);
        });
        requestAnimationFrame(animate);
    }
    animate();

