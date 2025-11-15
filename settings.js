/* settings.js
   - Stores settings in localStorage under key 'insuredge_settings'
   - Simulated OTPs (visible) for email/phone/password/2FA
   - Language translations for settings page
   - Personalization: theme(light/dark), accent, font size — applied immediately
   - Exposes applyInsurEdgeSettings() globally so other pages can call it on load
*/

(() => {
  const LS_KEY = 'insuredge_settings';
  const defaults = {
    email: '',
    phone: '',
    password: '',
    twofa: false,
    privacy: {
      policyData: false,
      personalize: true,
      emailNotif: true,
      smsNotif: false
    },
    theme: 'dark',       // 'dark' or 'light'
    accent: '#00b4d8',
    fontSize: 16,
    lang: 'en'
  };

  // simple i18n map for settings page (extendable)
  const I18N = {
    en: {
      title: '⚙️ Settings',
      desc: 'Manage security, privacy, 2FA and language preferences.',
      changeEmail: 'Change Email',
      changePhone: 'Change Phone',
      changePass: 'Change Password',
      twofa: 'Two-Factor Authentication (2FA)',
      twofaDesc: 'Enable OTP-based 2FA for extra security (simulated).',
      privacy: 'Privacy',
      personalization: 'Personalization',
      language: 'Language',
      theme: 'Theme',
      fontSize: 'Font Size',
      accent: 'Accent',
      saveSettings: 'Save Settings',
      getOtp: 'Get OTP',
      verifyUpdate: 'Verify & Update',
      allowPolicyData: 'Allow support to view my policy data',
      allowPersonalize: 'Allow personalization (use my data)',
      allowEmail: 'Allow email notifications',
      allowSMS: 'Allow SMS notifications',
    },
    hi: {
      title: '⚙️ सेटिंग्स',
      desc: 'सुरक्षा, गोपनीयता, 2FA और भाषा वरीयताएँ प्रबंधित करें।',
      changeEmail: 'ईमेल बदलें',
      changePhone: 'फोन बदलें',
      changePass: 'पासवर्ड बदलें',
      twofa: 'दो-कारक प्रमाणीकरण (2FA)',
      twofaDesc: 'अतिरिक्त सुरक्षा के लिए OTP-आधारित 2FA सक्षम करें (सिम्युलेटेड)।',
      privacy: 'गोपनीयता',
      personalization: 'व्यक्तिकरण',
      language: 'भाषा',
      theme: 'थीम',
      fontSize: 'फ़ॉन्ट आकार',
      accent: 'रंग टोन',
      saveSettings: 'सेटिंग्स सहेजें',
      getOtp: 'OTP प्राप्त करें',
      verifyUpdate: 'सत्यापित करें और अपडेट करें',
      allowPolicyData: 'समर्थन को मेरी पॉलिसी डेटा देखने दें',
      allowPersonalize: 'निजीकरण की अनुमति दें (मेरा डेटा उपयोग करें)',
      allowEmail: 'ईमेल सूचनाओं की अनुमति दें',
      allowSMS: 'SMS सूचनाओं की अनुमति दें',
    },
    bn: {
      title: '⚙️ সেটিংস',
      desc: 'নিরাপত্তা, গোপনীয়তা, 2FA এবং ভাষার পছন্দ পরিচালনা করুন।',
      changeEmail: 'ইমেল পরিবর্তন',
      changePhone: 'ফোন পরিবর্তন',
      changePass: 'পাসওয়ার্ড পরিবর্তন',
      twofa: 'দুই-কারক প্রমাণীকরণ (2FA)',
      twofaDesc: 'অতিরিক্ত সুরক্ষার জন্য OTP-ভিত্তিক 2FA সক্রিয় করুন (নকল)।',
      privacy: 'গোপনীয়তা',
      personalization: 'ব্যক্তিগতকরণ',
      language: 'ভাষা',
      theme: 'থিম',
      fontSize: 'ফন্ট সাইজ',
      accent: 'অ্যাকসেন্ট',
      saveSettings: 'সেটিংস সংরক্ষণ করুন',
      getOtp: 'OTP পান',
      verifyUpdate: 'যাচাই করে আপডেট করুন',
      allowPolicyData: 'সমর্থনকে আমার পলিসি ডেটা দেখার অনুমতি দিন',
      allowPersonalize: 'ব্যক্তিগতকরণের অনুমতি দিন (আমার ডেটা ব্যবহার)',
      allowEmail: 'ইমেল বিজ্ঞপ্তি অনুমতি দিন',
      allowSMS: 'এসএমএস বিজ্ঞপ্তি অনুমতি দিন',
    },
    ta: {
      title: '⚙️ அமைப்புகள்',
      desc: 'பாதுகாப்பு, தனியுரிமை, 2FA மற்றும் மொழி முன்னுரிமைகள் நிர்வகிக்கவும்.',
      changeEmail: 'முகவரி மாற்று',
      changePhone: 'தொலைபேசி மாற்று',
      changePass: 'கடவுச்சொல்லை மாற்று',
      twofa: 'இரட்டை-தர கட்டுப்பாடு (2FA)',
      twofaDesc: 'கூடுதல் பாதுகாப்பிற்கு OTP-அடிப்படையிலான 2FA ஐச் செயல்படுத்தவும் (நகல்).',
      privacy: 'தனியுரிமை',
      personalization: 'தனிப்பயனாக்கம்',
      language: 'மொழி',
      theme: 'தீம்',
      fontSize: 'எழுத்து அளவு',
      accent: 'அசன்',
      saveSettings: 'அமைப்புகள் சேமிக்கவும்',
      getOtp: 'OTP பெறுக',
      verifyUpdate: 'சரிபார்க்கவும் & புதுப்பிக்கவும்',
      allowPolicyData: 'என் கொள்கை தரவை ஆதரவு பார்க்க அனுமதி',
      allowPersonalize: 'தனிப்பயனாக்க அனுமதி (என் தரவுகளைப் பயன்படுத்தவும்)',
      allowEmail: 'மின்னஞ்சல் அறிவிப்புகளை அனுமதிக்கவும்',
      allowSMS: 'SMS அறிவிப்புகளை அனுமதிக்கவும்',
    },
    te: {
      title: '⚙️ సెట్టింగ్‌లు',
      desc: 'భద్రత, గోప్యత, 2FA మరియు భాషా ప్రాధాన్యతలను నిర్వహించండి.',
      changeEmail: 'ఇమెయిల్ మార్చండి',
      changePhone: 'ఫోన్ మార్చండి',
      changePass: 'పాస్వర్డ్ మార్చండి',
      twofa: 'రెండు-కారణ ప్రమాణీకరణ (2FA)',
      twofaDesc: 'అదనపు భద్రత కోసం OTP-ఆధారిత 2FAని ఎనేబుల్ చేయండి (నకిలీ).',
      privacy: 'గోప్యత',
      personalization: 'పర్సనలైజేషన్',
      language: 'భాష',
      theme: 'థీమ్',
      fontSize: 'ఫాంట్ పరిమాణం',
      accent: 'యాసెంట్',
      saveSettings: 'సెట్టింగ్‌లను సేవ్ చేయండి',
      getOtp: 'OTP పొందండి',
      verifyUpdate: 'సరిపోల్చి అప్డేట్ చేయండి',
      allowPolicyData: 'సపోర్ట్ నా పాలసీ డేటాను చూడటానికి అనుమతించండి',
      allowPersonalize: 'పర్సనలైజేషన్ అనుమతించండి (నా డేటాను ఉపయోగించండి)',
      allowEmail: 'ఇమెయిల్ నోటిఫికేషన్లను అనుమతించండి',
      allowSMS: 'SMS నోటిఫికేషన్లను అనుమతించండి',
    },
    mr: {
      title: '⚙️ सेटिंग्ज',
      desc: 'सुरक्षा, गोपनीयता, 2FA आणि भाषा प्राधान्ये व्यवस्थापित करा.',
      changeEmail: 'ईमेल बदल',
      changePhone: 'फोन बदल',
      changePass: 'पासवर्ड बदला',
      twofa: 'दुहेरी-घटक प्रमाणीकरण (2FA)',
      twofaDesc: 'अतिरिक्त सुरक्षा साठी OTP-आधारित 2FA सक्षम करा (नकली).',
      privacy: 'गोपनीयता',
      personalization: 'वैयक्तिकरण',
      language: 'भाषा',
      theme: 'थीम',
      fontSize: 'फॉन्ट आकार',
      accent: 'अॅक्सेंट',
      saveSettings: 'सेटिंग्ज जतन करा',
      getOtp: 'OTP मिळवा',
      verifyUpdate: 'सत्यापित करून अपडेट करा',
      allowPolicyData: 'सपोर्टला माझी पॉलिसी डेटा पाहण्याची परवानगी द्या',
      allowPersonalize: 'वैयक्तिकरणाची परवानगी द्या (माझा डेटा वापरा)',
      allowEmail: 'इमेल अधिसूचना परवानगी द्या',
      allowSMS: 'SMS अधिसूचना परवानगी द्या',
    }
  };

  // helpers
  const $ = id => document.getElementById(id);
  const toastEl = $('toast');
  function toast(msg, t = 2200) {
    toastEl.textContent = msg; toastEl.style.display = 'block'; toastEl.style.opacity = '1';
    setTimeout(()=> { toastEl.style.opacity = '0'; setTimeout(()=> toastEl.style.display = 'none', 300); }, t);
  }

  // load / save
  function load() {
    try {
      return Object.assign({}, defaults, JSON.parse(localStorage.getItem(LS_KEY) || '{}'));
    } catch (e) { return Object.assign({}, defaults); }
  }
  function save(s) { localStorage.setItem(LS_KEY, JSON.stringify(s)); }

  let settings = load();

  // OTP store (volatile)
  const otpStore = {};

  // UI element refs
  const els = {
    currentEmail: $('currentEmail'), currentPhone: $('currentPhone'),
    emailInput: $('emailInput'), btnSendEmailOtp: $('btnSendEmailOtp'), emailOtpVisible: $('emailOtpVisible'), emailOtp: $('emailOtp'), btnVerifyEmail: $('btnVerifyEmail'), emailStatus: $('emailStatus'),
    phoneInput: $('phoneInput'), btnSendPhoneOtp: $('btnSendPhoneOtp'), phoneOtpVisible: $('phoneOtpVisible'), phoneOtp: $('phoneOtp'), btnVerifyPhone: $('btnVerifyPhone'), phoneStatus: $('phoneStatus'),
    curPass: $('curPass'), newPass: $('newPass'), btnSendPassOtp: $('btnSendPassOtp'), passOtpVisible: $('passOtpVisible'), passOtp: $('passOtp'), btnVerifyPass: $('btnVerifyPass'), passStatus: $('passStatus'),
    toggle2fa: $('toggle2fa'), twoFaState: $('twoFaState'), twoFaPanel: $('twoFaPanel'), twoFaOtpVisible: $('twoFaOtpVisible'), twoFaOtp: $('twoFaOtp'), btnVerifyTwoFa: $('btnVerifyTwoFa'), twoFaStatus: $('twoFaStatus'),
    privacyPolicyData: $('privacyPolicyData'), privacyPersonalize: $('privacyPersonalize'), privacyEmail: $('privacyEmail'), privacySms: $('privacySms'),
    themeLight: $('themeLight'), themeDark: $('themeDark'), swatches: document.querySelectorAll('.swatch'), fontSize: $('fontSize'),
    langSelect: $('langSelect'), langStatus: $('langStatus'),
    saveSettingsBtn: $('saveSettingsBtn'),
    headerTitle: $('hdrTitle'), headerDesc: $('hdrDesc'),
    labels: {
      lblChangeEmail: $('lblChangeEmail'),
      lblChangePhone: $('lblChangePhone'),
      lblChangePass: $('lblChangePass'),
      lbl2fa: $('lbl2fa'), lbl2faDesc: $('lbl2faDesc'),
      lblPrivacy: $('lblPrivacy'), lblPersonal: $('lblPersonal'), lblLanguage: $('lblLanguage'),
      lblTheme: $('lblTheme'), lblFont: $('lblFont'), lblFontDesc: $('lblFontDesc'),
      lblAccent: $('lblAccent'),
      lblPrivacyPolicy: $('lblPrivacyPolicy'), lblPrivacyPersonalize: $('lblPrivacyPersonalize'),
      lblPrivacyEmail: $('lblPrivacyEmail'), lblPrivacySms: $('lblPrivacySms')
    }
  };

  // apply personalization to CSS variables & font size
  function applyPersonalization(cfg) {
    document.documentElement.style.setProperty('--accent', cfg.accent);
    document.documentElement.style.setProperty('--accent-2', cfg.accent);
    document.body.style.fontSize = (cfg.fontSize || 16) + 'px';
    if(cfg.theme === 'light') document.body.classList.add('light-mode'); else document.body.classList.remove('light-mode');
  }

  // render UI from settings
  function render() {
    settings = load();
    els.currentEmail.textContent = settings.email || 'not set';
    els.currentPhone.textContent = settings.phone || 'not set';
    els.toggle2fa.checked = !!settings.twofa;
    els.twoFaState.textContent = settings.twofa ? '2FA is on' : '2FA is off';
    els.privacyPolicyData.checked = !!settings.privacy.policyData;
    els.privacyPersonalize.checked = !!settings.privacy.personalize;
    els.privacyEmail.checked = !!settings.privacy.emailNotif;
    els.privacySms.checked = !!settings.privacy.smsNotif;
    els.fontSize.value = settings.fontSize || 16;
    els.langSelect.value = settings.lang || 'en';
    applyPersonalization(settings);
    translate(settings.lang);
  }

  // translations (simple)
  function translate(lang) {
    const t = I18N[lang] || I18N.en;
    // header
    els.headerTitle.textContent = t.title;
    els.headerDesc.textContent = t.desc;
    // labels
    els.labels.lblChangeEmail.textContent = t.changeEmail;
    els.labels.lblChangePhone.textContent = t.changePhone;
    els.labels.lblChangePass.textContent = t.changePass;
    els.labels.lbl2fa.textContent = t.twofa;
    els.labels.lbl2faDesc.textContent = t.twofaDesc;
    els.labels.lblPrivacy.textContent = t.privacy;
    els.labels.lblPersonal.textContent = t.personalization;
    els.labels.lblLanguage.textContent = t.language;
    els.labels.lblTheme.textContent = t.theme;
    els.labels.lblFont.textContent = t.fontSize;
    els.labels.lblFontDesc.textContent = '';
    els.labels.lblAccent.textContent = t.accent;
    // privacy toggles text
    els.labels.lblPrivacyPolicy.textContent = t.allowPolicyData;
    els.labels.lblPrivacyPersonalize.textContent = t.allowPersonalize;
    els.labels.lblPrivacyEmail.textContent = t.allowEmail;
    els.labels.lblPrivacySms.textContent = t.allowSMS;
    // buttons & helpers
    els.saveSettingsBtn.textContent = t.saveSettings;
    // OTP buttons text (small)
    els.btnSendEmailOtp.textContent = t.getOtp;
    els.btnVerifyEmail.textContent = t.verifyUpdate;
    els.btnSendPhoneOtp.textContent = t.getOtp;
    els.btnVerifyPhone.textContent = t.verifyUpdate;
    els.btnSendPassOtp.textContent = t.getOtp;
    els.btnVerifyPass.textContent = t.verifyUpdate;
    els.btnVerifyTwoFa.textContent = t.verifyUpdate;
  }

  // OTP generation
  function genOtp() { return String(Math.floor(100000 + Math.random() * 900000)); }

  // Email flow
  els.btnSendEmailOtp.addEventListener('click', () => {
    const mail = els.emailInput.value.trim();
    if(!mail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)){ toast('Enter valid email'); return; }
    const code = genOtp(); otpStore.email = code;
    els.emailOtpVisible.textContent = 'Simulated OTP: ' + code; els.emailOtpVisible.classList.remove('hidden');
    toast('OTP generated (visible) — paste into OTP field to confirm.');
  });
  els.btnVerifyEmail.addEventListener('click', () => {
    const entered = els.emailOtp.value.trim();
    if(!entered) { toast('Enter OTP'); return; }
    if(entered === otpStore.email) {
      settings.email = els.emailInput.value.trim(); save(settings); render();
      delete otpStore.email; els.emailOtp.value=''; els.emailInput.value=''; els.emailStatus.textContent = 'Email updated';
      els.emailOtpVisible.classList.add('hidden'); toast('Email updated');
    } else { els.emailStatus.textContent = 'Invalid OTP'; toast('Invalid OTP'); }
  });

  // Phone flow
  els.btnSendPhoneOtp.addEventListener('click', () => {
    const ph = els.phoneInput.value.trim();
    if(!ph || ph.length < 7) { toast('Enter valid phone'); return; }
    const code = genOtp(); otpStore.phone = code;
    els.phoneOtpVisible.textContent = 'Simulated OTP: ' + code; els.phoneOtpVisible.classList.remove('hidden');
    toast('OTP generated (visible).');
  });
  els.btnVerifyPhone.addEventListener('click', () => {
    const entered = els.phoneOtp.value.trim();
    if(!entered) { toast('Enter OTP'); return; }
    if(entered === otpStore.phone) {
      settings.phone = els.phoneInput.value.trim(); save(settings); render();
      delete otpStore.phone; els.phoneOtp.value=''; els.phoneInput.value=''; els.phoneStatus.textContent='Phone updated';
      els.phoneOtpVisible.classList.add('hidden'); toast('Phone updated');
    } else { els.phoneStatus.textContent='Invalid OTP'; toast('Invalid OTP'); }
  });

  // Password flow
  els.btnSendPassOtp.addEventListener('click', () => {
    const newP = els.newPass.value.trim();
    if(!newP || newP.length < 6){ toast('Choose a new password (6+ chars)'); return; }
    // If existing password set, check current (demo)
    if(settings.password && els.curPass.value.trim() !== settings.password){
      toast('Current password does not match (demo)');
      return;
    }
    const code = genOtp(); otpStore.pass = code;
    els.passOtpVisible.textContent = 'Simulated OTP: ' + code; els.passOtpVisible.classList.remove('hidden');
    toast('OTP generated (visible).');
  });
  els.btnVerifyPass.addEventListener('click', () => {
    const entered = els.passOtp.value.trim();
    if(!entered) { toast('Enter OTP'); return; }
    if(entered === otpStore.pass) {
      settings.password = els.newPass.value.trim(); save(settings); render();
      delete otpStore.pass; els.passOtp.value=''; els.newPass.value=''; els.curPass.value='';
      els.passStatus.textContent = 'Password updated (demo).'; els.passOtpVisible.classList.add('hidden'); toast('Password updated');
    } else { els.passStatus.textContent='Invalid OTP'; toast('Invalid OTP'); }
  });

  // 2FA flow (Option A)
  els.toggle2fa.addEventListener('change', () => {
    if(els.toggle2fa.checked) {
      // require phone
      if(!settings.phone) { toast('Set phone first to enable 2FA'); els.toggle2fa.checked = false; return; }
      otpStore.twofa = genOtp(); els.twoFaOtpVisible.textContent = 'Simulated OTP: ' + otpStore.twofa; els.twoFaPanel.classList.remove('hidden');
      els.twoFaStatus.textContent = 'Enter OTP to confirm enabling 2FA';
      toast('OTP generated for enabling 2FA (visible).');
    } else {
      otpStore.twofa_off = genOtp(); els.twoFaOtpVisible.textContent = 'Simulated OTP (disable): ' + otpStore.twofa_off; els.twoFaPanel.classList.remove('hidden');
      els.twoFaStatus.textContent = 'Enter OTP to confirm disabling 2FA';
      toast('OTP generated for disabling 2FA (visible).');
    }
  });
  els.btnVerifyTwoFa.addEventListener('click', () => {
    const entered = els.twoFaOtp.value.trim();
    if(els.toggle2fa.checked) {
      if(entered === otpStore.twofa) {
        settings.twofa = true; save(settings); render();
        delete otpStore.twofa; els.twoFaOtp.value=''; els.twoFaPanel.classList.add('hidden'); els.twoFaStatus.textContent='2FA enabled';
        toast('2FA enabled');
      } else { els.twoFaStatus.textContent='Invalid OTP'; toast('Invalid OTP'); }
    } else {
      if(entered === otpStore.twofa_off) {
        settings.twofa = false; save(settings); render();
        delete otpStore.twofa_off; els.twoFaOtp.value=''; els.twoFaPanel.classList.add('hidden'); els.twoFaStatus.textContent='2FA disabled';
        toast('2FA disabled');
      } else { els.twoFaStatus.textContent='Invalid OTP'; toast('Invalid OTP'); }
    }
  });

  // privacy toggles
  els.privacyPolicyData.addEventListener('change', ()=> { settings.privacy.policyData = els.privacyPolicyData.checked; save(settings); });
  els.privacyPersonalize.addEventListener('change', ()=> { settings.privacy.personalize = els.privacyPersonalize.checked; save(settings); });
  els.privacyEmail.addEventListener('change', ()=> { settings.privacy.emailNotif = els.privacyEmail.checked; save(settings); });
  els.privacySms.addEventListener('change', ()=> { settings.privacy.smsNotif = els.privacySms.checked; save(settings); });

  // theme & personalization
  els.themeLight.addEventListener('click', ()=> { settings.theme='light'; save(settings); applyPersonalization(settings); toast('Light theme selected'); });
  els.themeDark.addEventListener('click', ()=> { settings.theme='dark'; save(settings); applyPersonalization(settings); toast('Dark theme selected'); });
  els.swatches.forEach(s => s.addEventListener('click', ()=> {
    settings.accent = s.dataset.color; save(settings); applyPersonalization(settings); toast('Accent color updated');
  }));
  els.fontSize.addEventListener('change', ()=> { settings.fontSize = parseInt(els.fontSize.value); save(settings); applyPersonalization(settings); });

  // language
  els.langSelect.addEventListener('change', ()=> {
    settings.lang = els.langSelect.value; save(settings);
    translate(settings.lang);
    toast('Language updated');
  });

  // Save settings button (explicit)
  els.saveSettingsBtn.addEventListener('click', ()=> {
    save(settings); applyPersonalization(settings); toast('Settings saved');
  });

  // Expose function so other pages can apply saved settings on load
  window.applyInsurEdgeSettings = function(){
    try {
      const s = Object.assign({}, defaults, JSON.parse(localStorage.getItem(LS_KEY) || '{}'));
      applyPersonalization(s);
      // also return the settings object
      return s;
    } catch(e) { applyPersonalization(defaults); return defaults; }
  };

  // initial render
  render();
})();
