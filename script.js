// Gentle snowfall, kept light for smooth performance.
(() => {
  const canvas = document.getElementById('snow');
  const ctx = canvas.getContext('2d');
  let width, height, flakes = [];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = width * dpr; canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    flakes = Array.from({length: Math.min(95, Math.floor(width / 13))}, () => ({
      x: Math.random()*width, y: Math.random()*height,
      r: Math.random()*2.1+.45, speed: Math.random()*.7+.25,
      drift: (Math.random()-.5)*.45, alpha: Math.random()*.55+.18
    }));
  }
  function draw() {
    ctx.clearRect(0,0,width,height);
    for (const f of flakes) {
      ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,Math.PI*2);
      ctx.fillStyle = `rgba(245,239,226,${f.alpha})`; ctx.fill();
      f.y += f.speed; f.x += f.drift + Math.sin(f.y*.008)*.18;
      if(f.y > height+5){f.y=-5;f.x=Math.random()*width}
      if(f.x > width+5) f.x=-5;
      if(f.x < -5) f.x=width+5;
    }
    if(!reduced) requestAnimationFrame(draw);
  }
  resize(); draw();
  window.addEventListener('resize', resize);
  if(reduced) ctx.clearRect(0,0,width,height);
})();

// Reveal sections as they enter the viewport.
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}
  });
},{threshold:.12});
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Active chapter indicator.
const sections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...document.querySelectorAll('.nav-link')];
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
    }
  });
},{rootMargin:'-35% 0px -55% 0px'});
sections.forEach(section => sectionObserver.observe(section));

// Flip-to-reveal word cards.
document.querySelectorAll('.wish-card').forEach(card => {
  card.addEventListener('click', () => card.classList.toggle('flipped'));
});

// Mobile navigation.
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.textContent = open ? '×' : '☰';
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open'); menuButton.setAttribute('aria-expanded','false'); menuButton.textContent='☰';
}));

// Personal letter modal.
const modal = document.getElementById('letterModal');
const openLetter = document.getElementById('openLetter');
function closeModal(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.style.overflow=''}
openLetter.addEventListener('click', () => {
  modal.classList.add('open'); modal.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden';
});
modal.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', closeModal));
document.addEventListener('keydown', e => {if(e.key === 'Escape') closeModal()});

// Repeated celebration bursts: each tap launches a fresh set of fireworks.
(() => {
  const canvas = document.getElementById('celebrationCanvas');
  const ctx = canvas.getContext('2d');
  const button = document.getElementById('celebrateButton');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, dpr = 1, particles = [], animationId = 0, activeUntil = 0;
  const colors = ['#f4d99e','#d8b77b','#fff3d6','#9fc8df','#f7eee0','#c9a7d8'];
  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight;
    canvas.width = w*dpr; canvas.height = h*dpr; canvas.style.width = w+'px'; canvas.style.height = h+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function burst(x,y,power=1){
    const count = reduceMotion ? 18 : 76;
    for(let i=0;i<count;i++){
      const angle = Math.PI*2*i/count + Math.random()*.12;
      const speed = (1.5+Math.random()*4.7)*power;
      particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
        life:65+Math.random()*45,max:110,size:1.5+Math.random()*3.2,
        color:colors[Math.floor(Math.random()*colors.length)],
        spin:(Math.random()-.5)*.22,rotation:Math.random()*6.28,shape:Math.random()>.45?'rect':'dot'});
    }
    // A few rising comet trails before the next sparkle burst.
    if(!reduceMotion){
      for(let j=0;j<3;j++){
        const sx=x+(Math.random()-.5)*150;
        particles.push({x:sx,y:y+70,vx:(Math.random()-.5)*1.2,vy:-3.5-Math.random()*2,
          life:38,max:38,size:3,color:colors[Math.floor(Math.random()*colors.length)],
          trail:true,spin:0,rotation:0});
      }
    }
    if(!animationId) animate();
  }
  function animate(){
    ctx.clearRect(0,0,w,h);
    particles = particles.filter(p=>p.life>0);
    for(const p of particles){
      p.x+=p.vx; p.y+=p.vy; p.vy+=p.trail?.035:.055; p.vx*=.992; p.life--;
      p.rotation+=p.spin;
      const alpha=Math.max(0,p.life/p.max);
      ctx.globalAlpha=alpha;
      ctx.fillStyle=p.color; ctx.shadowBlur=p.trail?16:9; ctx.shadowColor=p.color;
      if(p.trail){ctx.beginPath();ctx.arc(p.x,p.y,p.size*alpha,0,Math.PI*2);ctx.fill();}
      else if(p.shape==='rect'){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rotation);ctx.fillRect(-p.size/2,-p.size/2,p.size,p.size*1.8);ctx.restore();}
      else{ctx.beginPath();ctx.arc(p.x,p.y,p.size*alpha,0,Math.PI*2);ctx.fill();}
    }
    ctx.globalAlpha=1;ctx.shadowBlur=0;
    if(particles.length){animationId=requestAnimationFrame(animate)}
    else{cancelAnimationFrame(animationId);animationId=0;ctx.clearRect(0,0,w,h)}
  }
  function celebrate(){
    const x=w*(.2+Math.random()*.6), y=h*(.18+Math.random()*.43);
    burst(x,y,1);
    if(!reduceMotion){
      setTimeout(()=>burst(w*(.18+Math.random()*.22),h*(.2+Math.random()*.25),.82),180);
      setTimeout(()=>burst(w*(.62+Math.random()*.2),h*(.18+Math.random()*.28),.9),380);
      setTimeout(()=>burst(w*(.3+Math.random()*.4),h*(.12+Math.random()*.25),.72),650);
    }
    button.classList.remove('is-celebrating'); void button.offsetWidth; button.classList.add('is-celebrating');
    button.innerHTML='<span class="celebrate-icon">✧</span> ONE MORE WISH! <span class="celebrate-arrow">✦</span>';
    clearTimeout(activeUntil);
    activeUntil=setTimeout(()=>{button.innerHTML='<span class="celebrate-icon">✦</span> CELEBRATE 2027 <span class="celebrate-arrow">↗</span>'},2200);
  }
  button.addEventListener('click',celebrate);
  resize(); window.addEventListener('resize',resize);
})();
