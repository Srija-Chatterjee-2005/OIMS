/* notifications.js
   - All client-side, no backend
   - Stores notifications in localStorage under 'insuredge_notifications'
   - Supports filtering by category and time, mark read, delete, clear read, seed demo
*/

(function(){
  const LS_KEY = 'insuredge_notifications';

  // helper - load and save
  function load() {
    try {
      return JSON.parse(localStorage.getItem(LS_KEY) || '[]');
    } catch(e) { return []; }
  }
  function save(arr) { localStorage.setItem(LS_KEY, JSON.stringify(arr)); }

  // DOM refs
  const feed = document.getElementById('feedList');
  const noItems = document.getElementById('noItems');
  const unreadCountEl = document.getElementById('unreadCount');
  const totalCountEl = document.getElementById('totalCount');
  const badgeEl = document.getElementById('notifBadge');
  const categoryFilter = document.getElementById('categoryFilter');
  const timeFilter = document.getElementById('timeFilter');
  const btnMarkAllRead = document.getElementById('btnMarkAllRead');
  const btnClearRead = document.getElementById('btnClearRead');
  const seedBtn = document.getElementById('seedBtn');
  const simulateIncoming = document.getElementById('simulateIncoming');

  // utilities
  function nowISO(){ return new Date().toISOString(); }
  function daysAgo(n){ const d = new Date(); d.setDate(d.getDate()-n); return d.toISOString(); }
  function formatTime(iso){
    const d = new Date(iso);
    return d.toLocaleString(undefined, {dateStyle:'medium', timeStyle:'short'});
  }

  // Add a notification
  function addNotification({category='system',title='',message='',status='',meta='',data=null, timestamp=null, unread=true}) {
    const arr = load();
    const id = 'N'+Math.floor(Math.random()*1e9);
    const item = {
      id, category, title, message, status, meta, data, timestamp: timestamp || nowISO(), unread: !!unread
    };
    arr.unshift(item); // newest first
    save(arr);
    render();
    return item;
  }

  // Delete by id
  function deleteNotification(id) {
    let arr = load();
    arr = arr.filter(i => i.id !== id);
    save(arr);
    render();
  }

  // mark read/unread
  function setRead(id, val=true) {
    const arr = load();
    for (let i of arr) if (i.id === id) i.unread = !(!val);
    save(arr); render();
  }

  // mark all read
  function markAllRead(){
    const arr = load().map(i => ({...i, unread:false}));
    save(arr); render();
  }

  // clear read (remove read)
  function clearRead(){
    let arr = load().filter(i => i.unread);
    save(arr); render();
  }

  // filters
  function applyFilters(list){
    const cat = categoryFilter.value;
    const t = timeFilter.value;
    let filtered = list.slice();

    if(cat !== 'all') filtered = filtered.filter(i => i.category === cat);
    if(t !== 'all') {
      const now = new Date();
      if(t === 'today'){
        filtered = filtered.filter(i => new Date(i.timestamp).toDateString() === now.toDateString());
      } else if(t === 'week'){
        const weekAgo = new Date(); weekAgo.setDate(now.getDate() - 7);
        filtered = filtered.filter(i => new Date(i.timestamp) >= weekAgo);
      } else if(t === 'month'){
        const monthAgo = new Date(); monthAgo.setMonth(now.getMonth() - 1);
        filtered = filtered.filter(i => new Date(i.timestamp) >= monthAgo);
      }
    }
    return filtered;
  }

  // status color map
  const statusClass = {
    approved: 'status-approved',
    pending: 'status-pending',
    validated: 'status-validated',
    rejected: 'status-rejected'
  };

  // rendering
  function render(){
    const list = load();
    const filtered = applyFilters(list);

    // counts
    const unread = list.filter(i => i.unread).length;
    unreadCountEl.textContent = unread;
    totalCountEl.textContent = list.length;
    if(unread>0){ badgeEl.classList.remove('hidden'); badgeEl.textContent = unread; } else badgeEl.classList.add('hidden');

    // feed
    feed.innerHTML = '';
    if(filtered.length === 0){
      noItems.style.display = 'block';
    } else {
      noItems.style.display = 'none';
      for(const item of filtered){
        const card = document.createElement('div');
        card.className = 'notif-card';
        card.setAttribute('data-id', item.id);

        const leftCol = document.createElement('div');
        leftCol.className = 'notif-left';
        // color by category or status
        if(item.status && statusClass[item.status]) leftCol.classList.add(statusClass[item.status]);
        else {
          const map = { policy:'#00b4d8', claim:'#7b61ff', payment:'#00ff9d', support:'#ffd884', security:'#ff6b6b', system:'#48cae4' };
          leftCol.style.background = map[item.category] || 'linear-gradient(90deg,#00b4d8,#48cae4)';
        }

        const main = document.createElement('div'); main.className = 'notif-main';
        const title = document.createElement('div'); title.className = 'notif-title';
        title.textContent = item.title + (item.unread ? ' •' : '');
        const meta = document.createElement('div'); meta.className = 'notif-meta';
        meta.innerHTML = `<span class="muted">${item.category.toUpperCase()}</span> <span class="muted">•</span> <span class="muted">${formatTime(item.timestamp)}</span> ${ item.meta ? `<span class="muted">• ${item.meta}</span>` : '' }`;

        const desc = document.createElement('div'); desc.className = 'notif-desc';
        desc.textContent = item.message;

        main.appendChild(title); main.appendChild(meta); main.appendChild(desc);

        const actions = document.createElement('div'); actions.className = 'notif-actions';
        const btnOpen = document.createElement('button'); btnOpen.className='action-btn'; btnOpen.textContent = 'Open';
        const btnRead = document.createElement('button'); btnRead.className='action-btn'; btnRead.textContent = item.unread? 'Mark Read':'Mark Unread';
        const btnDelete = document.createElement('button'); btnDelete.className='action-btn'; btnDelete.textContent='Delete';

        // event handlers
        btnOpen.addEventListener('click', ()=> {
          toggleExpand(card, item);
          if(item.unread) { setRead(item.id, true); }
        });
        btnRead.addEventListener('click', ()=> {
          setRead(item.id, !item.unread);
        });
        btnDelete.addEventListener('click', ()=> {
          if(confirm('Delete this notification?')) deleteNotification(item.id);
        });

        actions.appendChild(btnOpen); actions.appendChild(btnRead); actions.appendChild(btnDelete);

        card.appendChild(leftCol); card.appendChild(main); card.appendChild(actions);
        feed.appendChild(card);
      }
    }
  }

  // expand to show full details (modal-less)
  function toggleExpand(card, item){
    // if already expanded, collapse
    const expanded = card.querySelector('.expanded');
    if(expanded){ expanded.remove(); return; }

    const box = document.createElement('div'); box.className = 'expanded';
    box.style.marginTop = '12px';
    box.style.paddingTop = '12px';
    box.style.borderTop = '1px dashed rgba(255,255,255,0.04)';
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:center">
        <div style="font-weight:700">${item.title}</div>
        <div class="muted">${formatTime(item.timestamp)}</div>
      </div>
      <div class="muted" style="margin-top:8px">${item.message}</div>
      ${ item.data ? `<pre style="margin-top:10px;background:rgba(0,0,0,0.45);padding:10px;border-radius:8px;color:#e6fbff;overflow:auto">${JSON.stringify(item.data,null,2)}</pre>` : '' }
      <div style="display:flex;gap:8px;margin-top:10px">
        <button class="btn small" onclick="window.location.href='policies.html'">Go to Policies</button>
        <button class="btn small" onclick="window.location.href='claims.html'">Go to Claims</button>
      </div>
    `;
    card.appendChild(box);
  }

  // demo seeds (matching your SRS types)
  function seedDemo(){
    addNotification({category:'policy', title:'Policy Purchased', message:'Your Health Insurance policy P-204 purchased successfully. Receipt available.', status:'validated', meta:'Policy P-204', data:{policyId:'P-204'}});
    addNotification({category:'claim', title:'Claim Submitted', message:'Claim C-101 has been registered. Please provide missing documents if requested.', status:'pending', meta:'Claim C-101', data:{claimId:'C-101', amount:'₹40,000'}});
    addNotification({category:'payment', title:'Payment Failed', message:'Premium payment of ₹2,500 failed for Policy P-204. Please retry.', status:'rejected', meta:'Payment ID T-778'});
    addNotification({category:'support', title:'Ticket Created', message:'Ticket T-302 created. Support will respond within 24 hours.', meta:'Ticket T-302'});
    addNotification({category:'security', title:'Email Updated', message:'Your email was updated successfully via OTP.', status:'validated'});
    addNotification({category:'system', title:'Maintenance Notice', message:'Scheduled maintenance on 20 Nov 2025 between 02:00-03:00 IST.'});
  }

  // simulate incoming notification every 6s (demo)
  let simInterval = null;
  function startSimulate(){
    if(simInterval) { clearInterval(simInterval); simInterval = null; toast('Simulation stopped'); return; }
    simInterval = setInterval(()=> {
      const types = ['policy','claim','payment','support','system','security'];
      const pick = types[Math.floor(Math.random()*types.length)];
      addNotification({category:pick, title: `Auto ${pick} alert`, message: `Auto-generated ${pick} notification at ${new Date().toLocaleTimeString()}`, meta: ''});
    }, 6000);
    toast('Simulation started (every 6s)');
  }

  // toast helper
  const toastEl = document.getElementById('toast');
  function toast(msg, t=1800){
    toastEl.textContent = msg; toastEl.style.display='block'; toastEl.style.opacity='1';
    setTimeout(()=> { toastEl.style.opacity='0'; setTimeout(()=> toastEl.style.display='none', 300); }, t);
  }

  // events
  categoryFilter.addEventListener('change', render);
  timeFilter.addEventListener('change', render);
  btnMarkAllRead.addEventListener('click', ()=>{ markAllRead(); toast('All marked read'); });
  btnClearRead.addEventListener('click', ()=>{ if(confirm('Clear all read notifications?')) { clearRead(); toast('Cleared read notifications'); }});
  seedBtn.addEventListener('click', ()=>{ seedDemo(); toast('Demo notifications created'); });
  simulateIncoming.addEventListener('click', ()=>{ startSimulate(); });

  // chips quick filters
  document.querySelectorAll('.chip').forEach(ch => ch.addEventListener('click', (e)=>{
    categoryFilter.value = ch.dataset.cat; render();
  }));

  // initial seed if empty
  if(load().length === 0) seedDemo();

  // initial render
  render();

  // expose small API
  window.insuredgeNotifications = {
    add: addNotification,
    delete: deleteNotification,
    markRead: setRead,
    list: load
  };

})();
