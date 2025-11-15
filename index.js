/**********************
 * Bubble Background Animation
 **********************/
(function(){
  const canvas = document.getElementById('bubble-canvas');
  const ctx = canvas.getContext('2d', { alpha: true });
  let W = canvas.width = innerWidth;
  let H = canvas.height = innerHeight;

  const colors = ['#00d4ff','#7b61ff','#00b4d8','#00ff9d','#ffd884'];
  let bubbles = Array.from({length: 40}, (_,i)=>({
    x: Math.random()*W,
    y: Math.random()*H,
    r: Math.random()*40+10,
    s: Math.random()*0.7+0.3,
    c: colors[i % colors.length]
  }));

  function draw(){
    ctx.clearRect(0,0,W,H);
    for(const b of bubbles){
      ctx.beginPath();
      ctx.fillStyle = b.c + '33';
      ctx.arc(b.x,b.y,b.r,0,Math.PI*2);
      ctx.fill();
      b.y -= b.s;
      if(b.y < -50) b.y = H + 50;
    }
    requestAnimationFrame(draw);
  }
  draw();

  window.addEventListener('resize', ()=>{
    W = canvas.width = innerWidth;
    H = canvas.height = innerHeight;
  });
})();

/**********************
 * Typing Animation
 **********************/
(function(){
  const el = document.getElementById('tagline');
  const text = 'InsurEdge – “Your Edge in Digital Insurance”';
  let i = 0;
  function type(){
    if(i < text.length){
      el.textContent += text.charAt(i);
      el.classList.add('typing-cursor');
      i++;
      setTimeout(type, 65);
    } else el.classList.remove('typing-cursor');
  }
  type();
})();

/**********************
 * Login, OTP & Redirect Logic
 **********************/
(function(){
  const $ = id => document.getElementById(id);
  const popupCreate = $('popupCreate'),
        popupSignIn = $('popupSignIn'),
        popupVerify = $('popupVerify'),
        popupSuccess = $('popupSuccess'),
        toast = $('toast');
  const show = el => el.style.display = 'flex';
  const hide = el => el.style.display = 'none';

  // Hide all popups initially
  [popupCreate,popupSignIn,popupVerify,popupSuccess].forEach(hide);
  toast.style.display = 'none';

  // Open login/signin
  $('navLogin').onclick = () => show(popupCreate);
  $('navSignIn').onclick = () => show(popupSignIn);
  $('getStarted').onclick = () => show(popupCreate);

  // Popup navigation
  $('openSignIn').onclick = ()=>{ hide(popupCreate); show(popupSignIn); };
  $('backToCreate').onclick = ()=>{ hide(popupSignIn); show(popupCreate); };

  // Password eye toggle
  function toggleEye(inputId, eyeId){
    const inp = $(inputId), eye = $(eyeId);
    if(!inp || !eye) return;
    eye.addEventListener('click', ()=>{
      if(inp.type === 'password'){ inp.type='text'; eye.textContent='🙈'; }
      else { inp.type='password'; eye.textContent='👁️'; }
    });
  }
  toggleEye('signupPass','eyeSignup');
  toggleEye('signinPass','eyeSignIn');

  // Continue button → open OTP verification
  $('btnContinue').onclick = ()=>{
    hide(popupCreate);
    document.querySelectorAll('#otpRow .otp').forEach(i=>i.value='');
    show(popupVerify);
  };

  // OTP simulation
  let generatedOTP = '';
  $('btnGetOtp').onclick = ()=>{
    generatedOTP = String(Math.floor(100000 + Math.random()*900000));
    showToast('Simulated OTP: ' + generatedOTP, 4000);
  };

  $('btnVerifyOtp').onclick = ()=>{
    const entered = Array.from(document.querySelectorAll('#otpRow .otp')).map(i=>i.value).join('');
    if(!generatedOTP) return showToast('Please click "Get OTP" first.');
    if(entered === generatedOTP){
      hide(popupVerify);
      show(popupSuccess);
      setTimeout(()=>{
        hide(popupSuccess);
        window.location.href = 'policies.html';
      },1700);
    } else showToast('Incorrect OTP. Try again.');
  };

  // Toast message
  function showToast(msg, time=2500){
    toast.textContent = msg;
    toast.style.display = 'block';
    toast.style.opacity = '1';
    setTimeout(()=>{
      toast.style.transition='opacity 400ms';
      toast.style.opacity='0';
      setTimeout(()=>{
        toast.style.display='none';
        toast.style.transition='';
      },420);
    }, time);
  }

  // Reveal animation for sections
  const observer = new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting) entry.target.classList.add('visible');
    });
  },{threshold:0.18});
  document.querySelectorAll('.hero-content, .logo-wrapper, #about, footer')
    .forEach(el=>observer.observe(el));
})();
