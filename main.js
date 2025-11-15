/* ==============================
   INSUREDGE MAIN SCRIPT
   ============================== */

// --- Selectors ---
const navLogin = document.getElementById("navLogin");
const navSignIn = document.getElementById("navSignIn");
const popupCreate = document.getElementById("popupCreate");
const popupSignIn = document.getElementById("popupSignIn");
const popupVerify = document.getElementById("popupVerify");
const popupSuccess = document.getElementById("popupSuccess");
const btnContinue = document.getElementById("btnContinue");
const btnSignIn = document.getElementById("btnSignIn");
const btnGetOtp = document.getElementById("btnGetOtp");
const btnVerifyOtp = document.getElementById("btnVerifyOtp");
const getStarted = document.getElementById("getStarted");
const openSignIn = document.getElementById("openSignIn");
const backToCreate = document.getElementById("backToCreate");
const toast = document.getElementById("toast");
const tagline = document.getElementById("tagline");

let generatedOTP = "";
let otpInputs = [];

// --- Utility functions ---
function show(el) {
  el.style.display = "flex";
  setTimeout(() => el.classList.add("show"), 10);
}
function hide(el) {
  el.classList.remove("show");
  setTimeout(() => (el.style.display = "none"), 300);
}
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}

// --- Typing effect for tagline ---
const text = 'InsurEdge – “Your Edge in Digital Insurance”';
let idx = 0;
function typeEffect() {
  if (idx < text.length) {
    tagline.textContent += text.charAt(idx);
    idx++;
    setTimeout(typeEffect, 70);
  }
}
window.addEventListener("load", typeEffect);

// --- Bubble Background Animation ---
const canvas = document.getElementById("bubble-canvas");
const ctx = canvas.getContext("2d");
let bubbles = [];
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function createBubble() {
  return {
    x: Math.random() * canvas.width,
    y: canvas.height + 20,
    r: Math.random() * 6 + 2,
    s: Math.random() * 1 + 0.5,
    o: Math.random() * 0.5 + 0.3,
  };
}
function animateBubbles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  bubbles.forEach((b, i) => {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(0, 255, 157, ${b.o})`;
    ctx.fill();
    b.y -= b.s;
    if (b.y < -10) bubbles[i] = createBubble();
  });
  requestAnimationFrame(animateBubbles);
}
for (let i = 0; i < 80; i++) bubbles.push(createBubble());
animateBubbles();

// --- Eye toggle for passwords ---
const eyeSignup = document.getElementById("eyeSignup");
const eyeSignIn = document.getElementById("eyeSignIn");
const signupPass = document.getElementById("signupPass");
const signinPass = document.getElementById("signinPass");

function toggleEye(eye, input) {
  eye.addEventListener("click", () => {
    if (input.type === "password") {
      input.type = "text";
      eye.textContent = "🙈";
    } else {
      input.type = "password";
      eye.textContent = "👁️";
    }
  });
}
toggleEye(eyeSignup, signupPass);
toggleEye(eyeSignIn, signinPass);

// --- Popup Flow ---
// Get Started button → open Create Account
getStarted.addEventListener("click", () => show(popupCreate));
navLogin.addEventListener("click", () => show(popupCreate));
navSignIn.addEventListener("click", () => show(popupSignIn));

// Switch between popups
openSignIn.addEventListener("click", () => {
  hide(popupCreate);
  setTimeout(() => show(popupSignIn), 300);
});
backToCreate.addEventListener("click", () => {
  hide(popupSignIn);
  setTimeout(() => show(popupCreate), 300);
});

// Continue → Verify popup
btnContinue.addEventListener("click", () => {
  const email = document.getElementById("signupEmail").value.trim();
  const phone = document.getElementById("signupPhone").value.trim();
  const pass = document.getElementById("signupPass").value.trim();
  if (!email || !phone || !pass) {
    showToast("Please fill all details.");
    return;
  }
  hide(popupCreate);
  setTimeout(() => show(popupVerify), 300);
});

// Sign in → success simulation
btnSignIn.addEventListener("click", () => {
  const user = document.getElementById("signinUser").value.trim();
  const pass = signinPass.value.trim();
  if (!user || !pass) {
    showToast("Enter both credentials.");
    return;
  }
  showToast("Signing in...");
  setTimeout(() => {
    hide(popupSignIn);
    show(popupSuccess);
    setTimeout(() => {
      hide(popupSuccess);
      window.location.href = "policies.html";
    }, 1500);
  }, 1000);
});

// --- OTP Simulation ---
btnGetOtp.addEventListener("click", () => {
  generatedOTP = Math.floor(100000 + Math.random() * 900000).toString();
  showToast("OTP sent (simulated): " + generatedOTP);
});

otpInputs = Array.from(document.querySelectorAll(".otp"));
otpInputs.forEach((input, idx) => {
  input.addEventListener("input", (e) => {
    if (e.target.value.length === 1 && idx < otpInputs.length - 1) {
      otpInputs[idx + 1].focus();
    }
  });
});

// Verify OTP → success
btnVerifyOtp.addEventListener("click", () => {
  const entered = otpInputs.map((i) => i.value).join("");
  if (!generatedOTP) {
    showToast('Please click "Get OTP" first (simulated).');
    return;
  }
  if (entered.length !== 6) {
    showToast("Enter the 6-digit OTP.");
    return;
  }
  if (entered === generatedOTP) {
    hide(popupVerify);
    show(popupSuccess);
    generatedOTP = "";
    setTimeout(() => {
      hide(popupSuccess);
      window.location.href = "policies.html";
    }, 1700);
  } else {
    showToast("Incorrect OTP. Try again.");
  }
});
