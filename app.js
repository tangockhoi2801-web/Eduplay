/* Eduplay frontend demo. C++ progression/economy rules run through WebAssembly. */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const STORE_KEY = 'eduplay-demo-v1';
const currencyAsset = { coin: 'assets/coin.svg', diamond: 'assets/diamond.svg' };

const SUBJECTS = [
  { id: 'math', name: 'Toán học', short: 'MATH', icon: '📐', color: '#7969dc', chapters: ['Đại số', 'Giải tích', 'Hình học', 'Xác suất & thống kê'], topics: ['Hàm số & đồ thị', 'Đạo hàm', 'Vector không gian', 'Biến cố và xác suất'] },
  { id: 'physics', name: 'Vật lí', short: 'PHYSICS', icon: '⚡', color: '#4d9dd2', chapters: ['Nhiệt học', 'Điện học', 'Quang học', 'Vật lí hiện đại'], topics: ['Cấu trúc chất', 'Dòng điện', 'Sóng ánh sáng', 'Lượng tử ánh sáng'] },
  { id: 'chemistry', name: 'Hóa học', short: 'CHEMISTRY', icon: '🧪', color: '#54ad8e', chapters: ['Cấu tạo chất', 'Phản ứng hóa học', 'Hóa hữu cơ', 'Điện hóa học'], topics: ['Nguyên tử & liên kết', 'Tốc độ phản ứng', 'Dẫn xuất hydrocarbon', 'Pin điện hóa'] }
];

const ITEMS = [
  {id:'cape-dawn',name:'Áo choàng bình minh',desc:'Tấm áo nhẹ mang sắc màu của ngày mới.',category:'Outfits',rarity:'Rare',price:65,currency:'coin',art:'🧥'},
  {id:'hoodie-cloud',name:'Hoodie mây trắng',desc:'Phong cách thoải mái cho mọi hành trình.',category:'Outfits',rarity:'Common',price:38,currency:'coin',art:'🥼'},
  {id:'moon-crown',name:'Vương miện ánh trăng',desc:'Phụ kiện phát sáng trong đêm.',category:'Accessories',rarity:'Epic',price:1,currency:'diamond',art:'👑'},
  {id:'star-glasses',name:'Kính sao băng',desc:'Một chút tinh nghịch của nhà thám hiểm.',category:'Accessories',rarity:'Rare',price:55,currency:'coin',art:'🥽'},
  {id:'silver-hair',name:'Tóc bạc ngân hà',desc:'Mái tóc của người du hành vũ trụ.',category:'Hair & Appearance',rarity:'Epic',price:2,currency:'diamond',art:'💇'},
  {id:'aurora-aura',name:'Hào quang cực quang',desc:'Hiệu ứng ánh sáng quanh nhân vật.',category:'Effects',rarity:'Legendary',price:4,currency:'diamond',art:'✨'},
  {id:'forest-home',name:'Khu rừng mộng mơ',desc:'Phông nền hồ sơ xanh dịu mắt.',category:'Backgrounds',rarity:'Rare',price:80,currency:'coin',art:'🌲'},
  {id:'pixel-frame',name:'Khung pixel cổ điển',desc:'Khung đại diện theo phong cách 8-bit.',category:'Character Frames',rarity:'Common',price:30,currency:'coin',art:'🖼️'},
  {id:'fox-companion',name:'Bạn đồng hành cáo tuyết',desc:'Một người bạn nhỏ trong chuyến phiêu lưu.',category:'Special Items',rarity:'Epic',price:3,currency:'diamond',art:'🦊'},
  {id:'scholar-hat',name:'Mũ học giả',desc:'Biểu tượng của sự tò mò và kiên trì.',category:'Accessories',rarity:'Common',price:42,currency:'coin',art:'🎓'},
  {id:'emerald-boots',name:'Ủng lục bảo',desc:'Sẵn sàng khám phá mọi vùng đất.',category:'Outfits',rarity:'Rare',price:72,currency:'coin',art:'🥾'},
  {id:'focus-spark',name:'Tia sáng tập trung',desc:'Hiệu ứng trang trí dành cho người bền bỉ.',category:'Effects',rarity:'Epic',price:2,currency:'diamond',art:'💫'}
];
const QUESTS = [
  {id:'q1',type:'Daily Quest',icon:'🧭',title:'Bước chân đầu tiên',desc:'Khám phá một màn chơi bất kỳ.',progress:1,target:1,xp:40,coin:25,done:true,claimed:false},
  {id:'q2',type:'Daily Quest',icon:'📚',title:'Nhà thám hiểm tri thức',desc:'Dành thời gian cho một môn học.',progress:1,target:2,xp:55,coin:35,done:false,claimed:false},
  {id:'q3',type:'Weekly Quest',icon:'🔥',title:'Giữ lửa đam mê',desc:'Duy trì chuỗi học tập trong 5 ngày.',progress:4,target:5,xp:120,coin:80,done:false,claimed:false},
  {id:'q4',type:'Learning Quest',icon:'🧪',title:'Nhà khoa học tập sự',desc:'Khám phá khu vực Hóa học.',progress:0,target:1,xp:70,coin:45,done:false,claimed:false},
  {id:'q5',type:'Achievement Quest',icon:'🏅',title:'Chuỗi hoàn hảo',desc:'Đạt streak 10 lần liên tiếp.',progress:4,target:10,xp:200,coin:100,done:false,claimed:false},
  {id:'q6',type:'Weekly Quest',icon:'🤝',title:'Đồng đội khám phá',desc:'Tham gia một phòng chơi mô phỏng.',progress:0,target:1,xp:65,coin:40,done:false,claimed:false}
];

const defaultState = () => ({
  player: { name:'Nova', level:6, totalExp:1280, coin:113, diamond:2, streak:4, completedLevels:5, totalStudyMinutes:640, sessions:38 },
  subject:'math', selectedLevel:6, owned:['hoodie-cloud','pixel-frame'], equipped:{outfit:'hoodie-cloud',frame:'pixel-frame'},
  rooms:[], room:null, ready:false,
  quests:QUESTS.map(q=>({...q})),
  settings:{sound:true,effects:true,notifications:false,language:'Tiếng Việt',theme:'Sáng'},
  dailyMinutes:[22,35,18,48,31,54,26], lastRewardAt:null
});
let state = loadState();
let currentPage = location.hash.replace('#','') || 'lobby';
let activeCategory = 'All';
let activeQuestType = 'All';
let selectedItemId = null;
let wasm = null;
let characterDataUrl = '';

function loadState(){
  try { const saved=JSON.parse(localStorage.getItem(STORE_KEY)); return saved ? {...defaultState(),...saved,player:{...defaultState().player,...saved.player},settings:{...defaultState().settings,...saved.settings}} : defaultState(); }
  catch { return defaultState(); }
}
function save(){ localStorage.setItem(STORE_KEY,JSON.stringify(state)); }
function esc(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function moneyIcon(currency){return `<img src="${currencyAsset[currency]}" alt="${currency==='coin'?'Coin':'Diamond'}">`;}
function expLevel(){return wasm?wasm.eduplay_player_level(state.player.totalExp):Math.max(1,Math.floor(state.player.totalExp/150)+1);}
function expPct(){return wasm?wasm.eduplay_exp_progress(state.player.totalExp):state.player.totalExp%150/150*100;}
function expNeed(){const level=expLevel();return 100+(level-1)*50;}
function levelAllowed(n){return wasm?!!wasm.eduplay_can_enter_level(state.player.completedLevels,n):n<=state.player.completedLevels+1;}
function spend(currency,amount){const key=currency==='coin'?'coin':'diamond';const next=wasm?wasm.eduplay_spend(state.player[key],amount):(state.player[key]>=amount?state.player[key]-amount:-1);if(next<0)return false;state.player[key]=next;return true;}
function reward(currency,amount){const key=currency==='coin'?'coin':'diamond';state.player[key]=wasm?wasm.eduplay_reward(state.player[key],amount):state.player[key]+amount;}
function addExp(amount){const before=expLevel();state.player.totalExp+=amount;const after=expLevel();if(after>before){toast(`Lên cấp! Bạn đã đạt cấp ${after}.`,'gold');reward('coin',25*(after-before));}}
function toast(message,type='success'){const el=document.createElement('div');el.className=`toast ${type}`;el.textContent=message;$('#toastStack').append(el);setTimeout(()=>el.remove(),3100);}
function openModal(html){$('#modalBody').innerHTML=html;$('#modalBackdrop').hidden=false;}
function closeModal(){$('#modalBackdrop').hidden=true;$('#modalBody').innerHTML='';}
function setPage(page){const valid=['lobby','levels','multiplayer','shop','inventory','quests','dashboard','profile','settings','preparation'];currentPage=valid.includes(page)?page:'lobby';location.hash=currentPage;render();$$('.nav-item[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===currentPage));$('#sidebar').classList.remove('open');window.scrollTo({top:0,behavior:'smooth'});}
function pageHeading(kicker,title,desc,action=''){return `<div class="page-heading"><div><div class="eyebrow">${kicker}</div><h1>${title}</h1><p>${desc}</p></div>${action}</div>`;}
function statCard(icon,color,label,value,foot){return `<div class="card stat-card"><div class="stat-icon ${color}">${icon}</div><div><div class="stat-meta">${label}</div><div class="stat-value">${value}</div><div class="stat-foot">${foot}</div></div></div>`;}
function levelData(subject){const s=SUBJECTS.find(x=>x.id===subject)||SUBJECTS[0];return Array.from({length:12},(_,i)=>({n:i+1,title:s.topics[i%4],chapter:s.chapters[Math.floor(i/3)],difficulty:i<3?'Dễ':i<8?'Trung bình':'Thử thách',minutes:8+(i%4)*3,reward:20+i*5,status:i<state.player.completedLevels?'completed':levelAllowed(i+1)?'available':'locked'}));}

function renderLobby(){
  const p=state.player,level=expLevel(),pct=expPct();
  const activeQuests=state.quests.filter(q=>!q.claimed).slice(0,3);
  return `${pageHeading('YOUR ADVENTURE STARTS HERE','Chào mừng trở lại, ${esc(p.name)}!','Mỗi ngày một thử thách nhỏ. Mỗi thử thách là một bước tiến lớn.','<button class="btn btn-primary" data-page="levels">Khám phá bản đồ <span>↗</span></button>')}
    <div class="stats-grid">
      ${statCard('✦','purple','PLAYER LEVEL',`Lv. ${level}`,`${p.totalExp.toLocaleString('vi-VN')} EXP đã tích lũy`)}
      ${statCard('◈','gold','COIN BALANCE',p.coin.toLocaleString('vi-VN'),'Sẵn sàng đổi vật phẩm')}
      ${statCard('◆','blue','DIAMOND',p.diamond,'Tài nguyên cao cấp')}
      ${statCard('🔥','green','DAILY STREAK',`${p.streak} ngày`,'Tiếp tục giữ nhịp học tập')}
    </div>
    <div class="lobby-grid">
      <section class="card welcome-card"><div class="welcome-orb"></div><span class="welcome-tag">✦ SEASON 01 · THE KNOWLEDGE ISLAND</span><div class="welcome-text"><h2>Tri thức là cuộc<br>phiêu lưu của bạn.</h2><p>Khám phá vùng đất mới, hoàn thành thử thách và nâng cấp nhân vật qua từng chặng đường.</p><button class="btn" data-page="levels">BẮT ĐẦU HÀNH TRÌNH <span>→</span></button></div><img class="hero-character" src="assets/character.webp" alt="Nhân vật pixel của người chơi"><span class="hero-spark">✧</span><span class="hero-orb"></span></section>
      <section class="card level-card"><div class="level-top"><span class="eyebrow">PLAYER PROGRESSION</span><span class="level-badge">LEVEL ${level}</span></div><img class="mini-avatar" src="assets/character.webp" alt=""><h3>${p.totalExp.toLocaleString('vi-VN')} <small style="font-size:10px;color:#a2a5b6">EXP tổng</small></h3><p>Hành trình lên cấp tiếp theo</p><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div><div class="progress-caption"><span>${Math.round(pct)}% hoàn thành</span><span>${Math.max(0,Math.ceil(expNeed()*((100-pct)/100)))} EXP còn lại</span></div><div class="level-bottom"><div><strong>${p.completedLevels} màn đã vượt</strong><div class="stat-foot">Tiến độ được lưu trên thiết bị</div></div><button class="btn btn-soft" data-page="profile">Hồ sơ →</button></div></section>
    </div>
    <div class="section-head"><div><h2 class="section-title">Điểm đến của bạn</h2><p class="section-sub">Chọn một khu vực để tiếp tục khám phá.</p></div></div>
    <div class="feature-grid">
      <button class="feature-tile" data-page="levels"><span class="feature-icon" style="background:#f0edff">🗺️</span><span><strong>Explore Levels</strong><small>Chinh phục từng vùng đất</small></span></button>
      <button class="feature-tile" data-page="multiplayer"><span class="feature-icon" style="background:#eaf5ff">⚔️</span><span><strong>Multiplayer</strong><small>Thử sức cùng đồng đội</small></span></button>
      <button class="feature-tile" data-page="shop"><span class="feature-icon" style="background:#fff4e3">🛍️</span><span><strong>Item Shop</strong><small>Nâng cấp phong cách</small></span></button>
      <button class="feature-tile" data-page="inventory"><span class="feature-icon" style="background:#eaf8f2">🎒</span><span><strong>Inventory</strong><small>Quản lý vật phẩm</small></span></button>
    </div>
    <div class="bottom-grid"><section class="card panel"><div class="section-head"><div><h2 class="section-title">Nhiệm vụ đang thực hiện</h2><p class="section-sub">Hoàn thành nhiệm vụ để nhận phần thưởng.</p></div><button class="link-btn" data-page="quests">Tất cả nhiệm vụ →</button></div><div class="quest-list">${activeQuests.map(q=>`<div class="quest-row"><span class="quest-symbol">${q.icon}</span><div class="quest-info"><strong>${esc(q.title)}</strong><small>${q.progress}/${q.target} · ${esc(q.type)}</small><div class="quest-mini-track"><span style="width:${Math.min(100,q.progress/q.target*100)}%"></span></div></div><span class="quest-reward">+${q.coin} ◈</span></div>`).join('')}</div></section>
      <section class="recommend-card"><span class="recommend-chip">✦ GỢI Ý HỌC TẬP</span><h3>Tiếp tục hành trình<br>Giải tích cùng Toán học</h3><p>Dựa trên tiến độ demo của bạn, khu vực Đạo hàm là điểm đến phù hợp để tiếp tục luyện tập.</p><button class="btn btn-soft" data-action="open-recommendation">Xem gợi ý <span>→</span></button><span class="recommend-art">📐</span></section></div>`;
}

function renderLevels(){
  const s=SUBJECTS.find(x=>x.id===state.subject)||SUBJECTS[0],levels=levelData(s.id),selected=levels.find(l=>l.n===state.selectedLevel)||levels[0];
  return `${pageHeading('WORLD MAP','Bản đồ tri thức','Chọn môn học, khám phá từng khu vực và mở khóa thử thách tiếp theo.')}
    <div class="subject-tabs">${SUBJECTS.map(x=>`<button class="subject-tab ${x.id===s.id?'active':''}" data-subject="${x.id}">${x.icon} &nbsp;${x.name}</button>`).join('')}</div>
    <div class="map-layout"><section class="card map-panel"><div class="map-heading"><div><h2 class="section-title">${s.icon} ${s.name} · ${s.chapters[Math.min(3,Math.floor((state.selectedLevel-1)/3))]}</h2><p class="section-sub">Chạm vào một điểm trên bản đồ để xem thông tin.</p></div><span class="level-badge">${state.player.completedLevels}/12 CLEARED</span></div><div class="map-path"><div class="map-nodes">${levels.map(l=>`<button class="level-node ${l.status} ${l.n===selected.n?'selected':''}" data-level="${l.n}" aria-label="Level ${l.n}"><span class="node-orb">${l.status==='locked'?'🔒':l.status==='completed'?'✓':l.n}</span><small>LEVEL ${String(l.n).padStart(2,'0')}</small><span class="node-state">${l.status==='completed'?'COMPLETED':l.status==='locked'?'LOCKED':'READY'}</span></button>`).join('')}</div></div></section>
      <aside class="map-sidebar"><section class="card map-info"><div class="map-info-visual">${s.icon}</div><div class="eyebrow">LEVEL ${String(selected.n).padStart(2,'0')} · ${selected.status.toUpperCase()}</div><h3>${esc(selected.title)}</h3><p>${selected.status==='locked'?'Hoàn thành các màn trước để mở khóa khu vực này.':'Một chặng khám phá trong khu vực '+esc(selected.chapter)+'. Chuẩn bị cho thử thách tiếp theo.'}</p><div class="map-info-meta"><div><small>ĐỘ KHÓ</small><strong>${selected.difficulty}</strong></div><div><small>THỜI GIAN</small><strong>${selected.minutes} phút</strong></div><div><small>PHẦN THƯỞNG</small><strong>+${selected.reward} EXP</strong></div><div><small>KỶ LỤC</small><strong>${selected.status==='completed'?'Đã hoàn thành':'Chưa có'}</strong></div></div><button class="btn btn-primary" style="width:100%" data-action="start-level" data-level="${selected.n}" ${selected.status==='locked'?'disabled':''}>${selected.status==='completed'?'CHƠI LẠI':'START LEVEL'} →</button></section><section class="card map-legend"><h3 class="section-title">Trạng thái bản đồ</h3><div class="legend-item"><span class="legend-dot"></span> Đã hoàn thành</div><div class="legend-item"><span class="legend-dot available"></span> Đã mở khóa</div><div class="legend-item"><span class="legend-dot locked"></span> Chưa mở khóa</div></section></aside></div>`;
}

function renderShop(){
  const categories=['All','Outfits','Accessories','Hair & Appearance','Effects','Backgrounds','Character Frames','Special Items'];
  const shown=ITEMS.filter(item=>(activeCategory==='All'||item.category===activeCategory));
  return `${pageHeading('THE MARKETPLACE','Cửa hàng vật phẩm','Sưu tầm vật phẩm, tùy chỉnh diện mạo và tạo dấu ấn riêng cho nhân vật.')}
    <div class="shop-toolbar"><div class="filter-pills">${categories.map(c=>`<button class="filter-pill ${c===activeCategory?'active':''}" data-category="${esc(c)}">${c==='All'?'Tất cả':esc(c)}</button>`).join('')}</div><div style="display:flex;gap:8px"><span class="currency-pill coin-pill">${moneyIcon('coin')} ${state.player.coin}</span><span class="currency-pill gem-pill">${moneyIcon('diamond')} ${state.player.diamond}</span></div></div>
    <div class="shop-grid">${shown.map(item=>{const owned=state.owned.includes(item.id);return `<article class="card shop-item"><div class="item-art"><span class="rarity ${item.rarity.toLowerCase()}">${item.rarity.toUpperCase()}</span>${owned?'<span class="owned-label">OWNED</span>':''}<span>${item.art}</span></div><div class="item-name">${esc(item.name)}</div><div class="item-desc">${esc(item.desc)}</div><div class="item-bottom"><span class="item-price">${moneyIcon(item.currency)} ${item.price}</span><button class="buy-btn ${owned?'owned':''}" data-item="${item.id}">${owned?'Chi tiết':'Xem vật phẩm'}</button></div></article>`;}).join('')}</div>`;
}

function renderInventory(){
  const owned=ITEMS.filter(i=>state.owned.includes(i.id));
  const equipped=Object.values(state.equipped).filter(Boolean).length;
  return `${pageHeading('YOUR COLLECTION','Nhân vật & kho đồ','Trang bị vật phẩm đã sở hữu để cập nhật diện mạo nhân vật.')}
    <div class="inventory-layout"><section class="card character-card"><div class="character-stage"><img src="assets/character.webp" alt="Nhân vật Eduplay"></div><h3>${esc(state.player.name)}</h3><p>Pixel adventurer · Level ${expLevel()}</p><div class="character-stat"><span>Vật phẩm đang trang bị</span><strong>${equipped}</strong></div><div class="character-stat"><span>Kho đồ</span><strong>${owned.length} items</strong></div></section>
      <section class="card inventory-main"><div class="section-head"><div><h2 class="section-title">Inventory</h2><p class="section-sub">Các vật phẩm bạn đã sở hữu.</p></div><span class="level-badge">${owned.length} ITEMS</span></div><div class="equipped-list">${owned.filter(i=>Object.values(state.equipped).includes(i.id)).map(i=>`<span class="equipped-chip">✓ ${esc(i.name)}</span>`).join('')||'<span class="section-sub">Chưa có vật phẩm nào được trang bị.</span>'}</div>${owned.length?`<div class="shop-grid">${owned.map(item=>`<article class="card shop-item"><div class="item-art"><span>${item.art}</span></div><div class="item-name">${esc(item.name)}</div><div class="item-desc">${esc(item.category)} · ${item.rarity}</div><div class="item-bottom"><span class="item-price">${Object.values(state.equipped).includes(item.id)?'<span style="color:#51a98b">Đang dùng</span>':'<span>Đã sở hữu</span>'}</span><button class="buy-btn" data-inventory-item="${item.id}">${Object.values(state.equipped).includes(item.id)?'Tháo':'Trang bị'}</button></div></article>`).join('')}</div>`:'<div class="empty-inventory">🎒<p>Kho đồ của bạn đang trống. Ghé cửa hàng để tìm vật phẩm đầu tiên.</p><button class="btn btn-primary" data-page="shop">Đến cửa hàng</button></div>'}</section></div>`;
}

function renderMultiplayer(){
  if(state.room){return renderWaitingRoom();}
  const publicRooms=[{code:'EDU204',name:'Toán học · Đấu trường',subject:'Toán học',players:2,max:4,mode:'Race'}, {code:'LAB315',name:'Khoa học · Khám phá',subject:'Vật lí',players:3,max:4,mode:'Co-op'}, {code:'CHEM88',name:'Phòng thí nghiệm',subject:'Hóa học',players:1,max:6,mode:'Race'}];
  return `${pageHeading('PLAY TOGETHER','Multiplayer Arena','Kết nối cùng người chơi khác trong các phòng mô phỏng. Chưa kết nối người chơi thật.')}
    <div class="mode-grid"><button class="mode-card" data-action="quick-match"><span class="mode-icon">⚡</span><strong>Quick Match</strong><p>Tìm nhanh một phòng demo phù hợp.</p></button><button class="mode-card" data-action="create-room"><span class="mode-icon">＋</span><strong>Create Room</strong><p>Tạo phòng riêng và mời bạn bè.</p></button><button class="mode-card" data-action="join-room"><span class="mode-icon">⌁</span><strong>Join Room</strong><p>Nhập mã để tham gia phòng.</p></button><button class="mode-card" data-action="public-rooms"><span class="mode-icon">🌐</span><strong>Public Rooms</strong><p>Khám phá các phòng đang mở.</p></button></div>
    <div class="room-layout"><section class="card room-panel"><div class="section-head"><div><h2 class="section-title">Phòng công khai</h2><p class="section-sub">Danh sách phòng mẫu để thử giao diện.</p></div><span class="level-badge">DEMO DATA</span></div><div class="room-list">${publicRooms.map(r=>`<div class="room-row"><span class="room-emblem">${r.subject==='Toán học'?'📐':r.subject==='Vật lí'?'⚡':'🧪'}</span><div class="room-row-main"><strong>${r.name}</strong><small>${r.subject} · ${r.mode} · Mã ${r.code}</small></div><span class="room-capacity">${r.players}/${r.max}</span><button class="btn btn-soft" data-join="${r.code}">Tham gia</button></div>`).join('')}</div></section><aside class="card panel"><div class="eyebrow">HOW IT WORKS</div><h2 class="section-title" style="margin-top:8px">Chơi cùng nhau</h2><p class="section-sub" style="line-height:1.7">Tạo phòng, chia sẻ mã và sẵn sàng trước khi bắt đầu. Các thành viên khác trong phòng hiện là người chơi mô phỏng.</p><div style="font-size:30px;margin:20px 0 8px">🧑‍🤝‍🧑</div><div class="section-sub">Multiplayer realtime sẽ được tích hợp ở giai đoạn backend.</div></aside></div>`;
}
function renderWaitingRoom(){const r=state.room;const players=r.players||[];return `${pageHeading('MULTIPLAYER / WAITING ROOM',esc(r.name),'Chờ các thành viên sẵn sàng trước khi bắt đầu.')}
  <section class="card waiting-room"><div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><div class="eyebrow">ROOM CODE</div><div class="room-code">${esc(r.code)} <button class="link-btn" data-action="copy-room">COPY</button></div></div><div><span class="level-badge">${players.length}/${r.maxPlayers} PLAYERS</span></div></div><div class="player-slots">${Array.from({length:r.maxPlayers},(_,i)=>{const p=players[i];return `<div class="player-slot ${p?'joined':''}"><div><div class="slot-avatar">${p?.avatar||'＋'}</div><strong>${p?esc(p.name):'Waiting...'}</strong><small>${p?(p.isMe?'Bạn': 'Người chơi demo'):'Chờ người chơi'}</small>${p?`<div class="ready-state">${p.ready?'● READY':'○ NOT READY'}</div>`:''}</div></div>`;}).join('')}</div><div style="display:flex;justify-content:space-between;align-items:center;gap:9px;flex-wrap:wrap"><button class="btn btn-outline" data-action="leave-room">← Rời phòng</button><div style="display:flex;gap:8px"><button class="btn ${state.ready?'btn-gold':'btn-soft'}" data-action="toggle-ready">${state.ready?'✓ ĐÃ SẴN SÀNG':'TÔI ĐÃ SẴN SÀNG'}</button>${r.isHost?'<button class="btn btn-primary" data-action="start-room">Bắt đầu →</button>':''}</div></div></section>`;}

function renderQuests(){const quests=state.quests.filter(q=>activeQuestType==='All'||q.type===activeQuestType);const types=['All','Daily Quest','Weekly Quest','Achievement Quest','Learning Quest'];return `${pageHeading('QUEST BOARD','Bảng nhiệm vụ','Hoàn thành các mục tiêu nhỏ để nhận EXP và tài nguyên.','<button class="btn btn-gold" data-action="streak-demo">🔥 Demo streak +1</button>')}
  <div class="quest-categories">${types.map(t=>`<button class="filter-pill ${activeQuestType===t?'active':''}" data-quest-type="${t}">${t==='All'?'Tất cả':t}</button>`).join('')}</div><div class="quest-board">${quests.map(q=>`<article class="card quest-card"><div class="quest-symbol">${q.icon}</div><div class="quest-card-main"><span class="eyebrow">${q.type.toUpperCase()}</span><strong>${esc(q.title)}</strong><p>${esc(q.desc)}</p><div class="quest-mini-track"><span style="width:${Math.min(100,q.progress/q.target*100)}%"></span></div><div class="quest-card-footer"><span class="quest-reward">+${q.xp} EXP · +${q.coin} COIN</span>${q.claimed?'<span class="owned-label">CLAIMED</span>':q.done?`<button class="btn btn-gold" data-claim="${q.id}">Nhận thưởng</button>`:`<span class="section-sub">${q.progress}/${q.target}</span>`}</div></div></article>`).join('')}</div>`;}

function renderDashboard(){const avg=Math.round(state.dailyMinutes.reduce((a,b)=>a+b,0)/state.dailyMinutes.length);const subjects=[{name:'Toán học',pct:72,done:9,icon:'📐',skills:['Đại số','Đạo hàm'],weak:['Hình học']},{name:'Vật lí',pct:54,done:6,icon:'⚡',skills:['Nhiệt học'],weak:['Điện học']},{name:'Hóa học',pct:38,done:4,icon:'🧪',skills:['Cấu tạo chất'],weak:['Điện hóa'] }];return `${pageHeading('LEARNING INSIGHTS','Learning Dashboard','Theo dõi nhịp học tập và tiến độ khám phá của bạn. Dữ liệu trong trang này là mô phỏng.')}
  <div class="stats-grid">${statCard('◷','purple','THỜI GIAN HỌC',`${Math.floor(state.player.totalStudyMinutes/60)}h ${state.player.totalStudyMinutes%60}m`,'Tổng thời gian mô phỏng')}${statCard('✓','green','LEVEL HOÀN THÀNH',state.player.completedLevels,'Trên toàn bộ môn học')}${statCard('🔥','gold','STREAK HIỆN TẠI',`${state.player.streak} ngày`,'Ngày học liên tiếp')}${statCard('✦','blue','TỔNG EXP',state.player.totalExp.toLocaleString('vi-VN'),'Từ nhiệm vụ và màn chơi')}</div>
  <div class="dashboard-grid"><section class="card chart-card"><div class="section-head"><div><h2 class="section-title">Thời gian học theo ngày</h2><p class="section-sub">7 ngày gần nhất · trung bình ${avg} phút/ngày</p></div><span class="level-badge">MINUTES</span></div><div class="bars">${state.dailyMinutes.map((v,i)=>`<div class="bar-group"><div class="bar" style="height:${Math.max(6,v/60*100)}%" title="${v} phút"></div><span class="bar-label">${['T2','T3','T4','T5','T6','T7','CN'][i]}</span></div>`).join('')}</div></section>
  <section class="card chart-card"><div class="section-head"><div><h2 class="section-title">Tiến độ theo môn</h2><p class="section-sub">Mức độ hoàn thành minh họa</p></div></div><div class="subject-progress">${subjects.map(s=>`<div class="subject-progress-row"><strong>${s.icon} ${s.name}</strong><div class="progress-track"><div class="progress-fill" style="width:${s.pct}%"></div></div><span>${s.pct}%</span></div>`).join('')}</div></section>
  ${subjects.map(s=>`<section class="card chart-card"><div class="section-head"><div><h2 class="section-title">${s.icon} ${s.name}</h2><p class="section-sub">${s.done} level hoàn thành</p></div><span class="level-badge">${s.pct}%</span></div><div class="skill-tags">${s.skills.map(x=>`<span class="skill-tag">✓ ${x}</span>`).join('')}${s.weak.map(x=>`<span class="skill-tag weak">↗ ${x}</span>`).join('')}</div></section>`).join('')}</div>
  <div style="display:flex;justify-content:flex-end;margin-top:16px"><button class="btn btn-outline" data-action="simulate-study">+ Mô phỏng một phiên học</button></div>`;}

function renderProfile(){const p=state.player;const achievements=[['🌱','First Mission','Hoàn thành màn chơi đầu tiên'],['🔥','Consistent Learner','Duy trì streak 3 ngày'],['📐','Math Explorer','Khám phá khu vực Toán'],['🧠','Curious Mind','Tích lũy 1.000 EXP'],['⚡','Perfect Streak','Đạt chuỗi 10'],['🏆','Level Hunter','Hoàn thành 5 màn']];return `${pageHeading('PLAYER IDENTITY','Hồ sơ người chơi','Những dấu mốc ghi lại hành trình học tập của bạn.')}
  <section class="card profile-hero"><div class="profile-avatar"><img src="assets/character.webp" alt="Avatar"></div><div><div class="eyebrow" style="color:#c4bee9">PLAYER · EDU-001</div><h2>${esc(p.name)}</h2><p>Knowledge explorer · Tham gia thế giới Eduplay</p><div class="profile-pills"><span>LEVEL ${expLevel()}</span><span>${p.totalExp.toLocaleString('vi-VN')} EXP</span><span>${p.streak} DAY STREAK</span></div></div></section>
  <div class="stats-grid">${statCard('🗺️','purple','MÀN ĐÃ HOÀN THÀNH',p.completedLevels,'Các khu vực đã vượt qua')}${statCard('◷','blue','THỜI GIAN HỌC',`${Math.floor(p.totalStudyMinutes/60)} giờ`,'Tổng thời lượng học')}${statCard('🎒','green','VẬT PHẨM SỞ HỮU',state.owned.length,'Trong kho đồ')}${statCard('🏅','gold','THÀNH TÍCH',3,'Huy hiệu đã mở khóa')}</div>
  <section class="card panel"><div class="section-head"><div><h2 class="section-title">Achievements</h2><p class="section-sub">Các huy hiệu đang được mô phỏng.</p></div><span class="level-badge">3 / 6 UNLOCKED</span></div><div class="achievement-grid">${achievements.map((a,i)=>`<div class="card achievement" style="box-shadow:none;background:${i<3?'#fff':'#fafafd'};opacity:${i<3?1:.56}"><div class="achievement-icon">${a[0]}</div><strong>${a[1]}</strong><small>${a[2]}</small></div>`).join('')}</div></section>`;}

function renderSettings(){return `${pageHeading('PREFERENCES','Cài đặt','Tùy chỉnh trải nghiệm Eduplay trên thiết bị của bạn.')}
  <div class="settings-grid"><section class="card panel"><h2 class="section-title">Trải nghiệm</h2>${[['sound','Âm thanh','Âm thanh giao diện và phản hồi'],['effects','Hiệu ứng','Animation và hiệu ứng chuyển động'],['notifications','Thông báo','Nhắc nhở nhiệm vụ hằng ngày']].map(([id,label,desc])=>`<div class="setting-row"><div><strong>${label}</strong><small>${desc}</small></div><button class="switch ${state.settings[id]?'on':''}" data-setting="${id}" aria-label="Toggle ${label}"></button></div>`).join('')}</section>
  <section class="card panel"><h2 class="section-title">Ngôn ngữ & giao diện</h2><div class="setting-row"><div><strong>Ngôn ngữ</strong><small>Ngôn ngữ hiển thị của nền tảng</small></div><select class="settings-select" data-setting-select="language"><option ${state.settings.language==='Tiếng Việt'?'selected':''}>Tiếng Việt</option><option ${state.settings.language==='English'?'selected':''}>English</option></select></div><div class="setting-row"><div><strong>Giao diện</strong><small>Chế độ sáng / tối</small></div><select class="settings-select" data-setting-select="theme"><option ${state.settings.theme==='Sáng'?'selected':''}>Sáng</option><option ${state.settings.theme==='Tối'?'selected':''}>Tối</option></select></div></section>
  <section class="card panel"><h2 class="section-title">Dữ liệu demo</h2><p class="section-sub" style="line-height:1.7">Tiến độ hiện tại được lưu ở localStorage của trình duyệt này. Thao tác reset sẽ đưa tài nguyên, nhân vật và nhiệm vụ về dữ liệu ban đầu.</p><button class="btn btn-danger" style="margin-top:17px" data-action="reset-data">↺ Reset demo data</button></section>
  <section class="card panel"><h2 class="section-title">Thông tin phiên bản</h2><div class="setting-row"><div><strong>Eduplay Frontend</strong><small>Pixel RPG · Learning prototype</small></div><span class="level-badge">v0.1.0</span></div><div class="setting-row"><div><strong>Game Core</strong><small>C++ compiled to WebAssembly</small></div><span class="ready-state">● ACTIVE</span></div><div class="setting-row"><div><strong>Multiplayer</strong><small>Local mock simulation</small></div><span class="section-sub">NOT REALTIME</span></div></section></div>`;}

function renderPreparation(){return `${pageHeading('LEVEL GATE','Sẵn sàng vào màn chơi?','Khu vực này là giao diện chuẩn bị. Nội dung câu hỏi sẽ được bổ sung ở giai đoạn tiếp theo.')}
  <section class="card placeholder"><div><div class="placeholder-art">🧩</div><h2>Adventure is loading...</h2><p>Giao diện màn chơi đã được đặt chỗ. Hiện tại chưa có ngân hàng câu hỏi, hệ thống chấm điểm hoặc dữ liệu học tập thực tế.</p><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:18px"><button class="btn btn-primary" data-action="demo-complete-level">Mô phỏng hoàn thành màn</button><button class="btn btn-outline" data-page="levels">Quay lại bản đồ</button></div></div></section>`;}

function render(){
  const map={lobby:renderLobby,levels:renderLevels,multiplayer:renderMultiplayer,shop:renderShop,inventory:renderInventory,quests:renderQuests,dashboard:renderDashboard,profile:renderProfile,settings:renderSettings,preparation:renderPreparation};
  $('#pageContent').innerHTML=(map[currentPage]||renderLobby)();
  applyCharacterAsset();
  $('#currentSection').textContent=currentPage.toUpperCase().replace('DASHBOARD','LEARNING STATS').replace('PREPARATION','GAME PREPARATION');
  $('#coinBalance').textContent=state.player.coin.toLocaleString('vi-VN');$('#diamondBalance').textContent=state.player.diamond.toLocaleString('vi-VN');$('#topStreak').textContent=state.player.streak;$('#sideStreak').textContent=state.player.streak;
  $$('.nav-item[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===currentPage));
}

function itemCategorySlot(item){if(item.category==='Outfits')return 'outfit';if(item.category==='Accessories'||item.category==='Hair & Appearance')return 'accessory';if(item.category==='Effects')return 'effect';if(item.category==='Backgrounds')return 'background';if(item.category==='Character Frames')return 'frame';return 'special';}
function showItem(id){const item=ITEMS.find(i=>i.id===id);if(!item)return;const owned=state.owned.includes(id);selectedItemId=id;openModal(`<div class="eyebrow">${item.rarity.toUpperCase()} · ${esc(item.category)}</div><h2 id="modalTitle">${esc(item.name)}</h2><div class="modal-item-art">${item.art}</div><p>${esc(item.desc)}</p><div class="item-bottom" style="margin-top:16px"><span class="item-price">${moneyIcon(item.currency)} ${item.price} ${item.currency.toUpperCase()}</span><span class="section-sub">${owned?'Đã có trong kho đồ':'Vật phẩm chưa sở hữu'}</span></div><div class="modal-actions"><button class="btn btn-outline" data-action="close-modal">Đóng</button>${owned?`<button class="btn btn-primary" data-action="go-inventory">Mở kho đồ</button>`:`<button class="btn btn-primary" data-action="buy-item" data-id="${item.id}">Mua vật phẩm</button>`}</div>`);}
function buyItem(id){const item=ITEMS.find(i=>i.id===id);if(!item)return;if(state.owned.includes(id)){toast('Bạn đã sở hữu vật phẩm này.','error');return;}if(!spend(item.currency,item.price)){toast(`Không đủ ${item.currency==='coin'?'coin':'kim cương'} để mua vật phẩm.`,'error');return;}state.owned.push(id);save();toast(`Đã mua ${item.name}!`,'gold');closeModal();render();}
function equipItem(id){const item=ITEMS.find(i=>i.id===id);if(!item||!state.owned.includes(id))return;const slot=itemCategorySlot(item);if(state.equipped[slot]===id){delete state.equipped[slot];toast('Đã tháo vật phẩm.');}else{state.equipped[slot]=id;toast(`Đã trang bị ${item.name}.`);}save();render();}
function createRoom(){openModal(`<h2 id="modalTitle">Tạo phòng mới</h2><p>Cấu hình phòng chơi mô phỏng. Phòng sẽ chỉ tồn tại trong trình duyệt này.</p><form class="modal-form" id="createRoomForm"><label class="field-label">Tên phòng<input name="roomName" maxlength="32" placeholder="Ví dụ: Team Toán 12" required></label><label class="field-label">Môn học<select name="subject"><option>Toán học</option><option>Vật lí</option><option>Hóa học</option></select></label><label class="field-label">Chế độ chơi<select name="mode"><option>Race</option><option>Co-op</option><option>Practice</option></select></label><label class="field-label">Số người tối đa<select name="maxPlayers"><option value="2">2 người</option><option value="4" selected>4 người</option><option value="6">6 người</option></select></label><label class="field-label">Loại phòng<select name="privacy"><option value="public">Công khai</option><option value="private">Riêng tư</option></select></label><div class="modal-actions"><button type="button" class="btn btn-outline" data-action="close-modal">Hủy</button><button class="btn btn-primary" type="submit">Tạo phòng</button></div></form>`);}
function makeRoom(name,subject,mode,maxPlayers,privacy='public',code=null){const room={code:code||Math.random().toString(36).slice(2,8).toUpperCase(),name,subject,mode,maxPlayers:Number(maxPlayers),privacy,isHost:true,players:[{name:state.player.name,avatar:'🧑‍🚀',ready:false,isMe:true}]};state.room=room;state.ready=false;save();closeModal();setPage('multiplayer');}
function joinRoom(code){const clean=String(code||'').trim().toUpperCase();if(!/^[A-Z0-9]{4,8}$/.test(clean)){toast('Mã phòng cần có 4–8 ký tự chữ hoặc số.','error');return;}const preset={EDU204:{name:'Toán học · Đấu trường',subject:'Toán học',max:4,mode:'Race'},LAB315:{name:'Khoa học · Khám phá',subject:'Vật lí',max:4,mode:'Co-op'},CHEM88:{name:'Phòng thí nghiệm',subject:'Hóa học',max:6,mode:'Race'}};const data=preset[clean];if(!data){toast('Không tìm thấy phòng demo với mã này.','error');return;}state.room={code:clean,...data,isHost:false,privacy:'public',players:[{name:'Mochi',avatar:'🐱',ready:true},{name:state.player.name,avatar:'🧑‍🚀',ready:false,isMe:true}]};state.ready=false;save();closeModal();setPage('multiplayer');}
function claimQuest(id){const q=state.quests.find(x=>x.id===id);if(!q||!q.done||q.claimed)return;q.claimed=true;addExp(q.xp);reward('coin',q.coin);save();toast(`Đã nhận +${q.xp} EXP và +${q.coin} coin!`,'gold');render();}
function simulateStreak(){state.player.streak+=1;const bonus=wasm?wasm.eduplay_streak_bonus(state.player.streak):state.player.streak>=20?100:state.player.streak>=10?45:state.player.streak>=5?20:state.player.streak>=3?10:0;addExp(5);if(bonus)reward('coin',bonus);const q=state.quests.find(q=>q.id==='q5');if(q){q.progress=Math.min(q.target,state.player.streak);q.done=q.progress>=q.target;}state.dailyMinutes[6]=Math.min(90,state.dailyMinutes[6]+5);save();render();toast(bonus?`Streak ${state.player.streak}! Thưởng mốc +${bonus} coin.`:`Streak tăng lên ${state.player.streak}!`,'gold');}
function completeLevel(){state.player.completedLevels=Math.max(state.player.completedLevels,Number(state.selectedLevel));addExp(45);reward('coin',25);state.player.totalStudyMinutes+=12;const q=state.quests.find(q=>q.id==='q1');if(q){q.progress=1;q.done=true;}save();setPage('levels');toast('Đã ghi nhận màn chơi demo hoàn thành!','gold');}

// Delegated UI interactions.
document.addEventListener('click',e=>{
  const page=e.target.closest('[data-page]');if(page){e.preventDefault();setPage(page.dataset.page);return;}
  const subject=e.target.closest('[data-subject]');if(subject){state.subject=subject.dataset.subject;state.selectedLevel=1;save();render();return;}
  const level=e.target.closest('[data-level]');if(level&&!level.closest('[data-action]')){state.selectedLevel=Number(level.dataset.level);render();return;}
  const category=e.target.closest('[data-category]');if(category){activeCategory=category.dataset.category;render();return;}
  const qtype=e.target.closest('[data-quest-type]');if(qtype){activeQuestType=qtype.dataset.questType;render();return;}
  const item=e.target.closest('[data-item]');if(item){showItem(item.dataset.item);return;}
  const inv=e.target.closest('[data-inventory-item]');if(inv){equipItem(inv.dataset.inventoryItem);return;}
  const claim=e.target.closest('[data-claim]');if(claim){claimQuest(claim.dataset.claim);return;}
  const join=e.target.closest('[data-join]');if(join){joinRoom(join.dataset.join);return;}
  const setting=e.target.closest('[data-setting]');if(setting){state.settings[setting.dataset.setting]=!state.settings[setting.dataset.setting];save();render();return;}
  const action=e.target.closest('[data-action]');if(!action)return;
  switch(action.dataset.action){
    case 'close-modal':closeModal();break;
    case 'buy-item':buyItem(action.dataset.id);break;
    case 'go-inventory':closeModal();setPage('inventory');break;
    case 'earn-coins':reward('coin',10);save();render();toast('Bạn nhận được +10 coin demo.','gold');break;
    case 'streak-demo':simulateStreak();break;
    case 'start-level':state.selectedLevel=Number(action.dataset.level);setPage('preparation');break;
    case 'create-room':createRoom();break;
    case 'join-room':openModal(`<h2 id="modalTitle">Tham gia phòng</h2><p>Nhập mã phòng demo gồm 4–8 ký tự.</p><form class="modal-form" id="joinRoomForm"><label class="field-label">Mã phòng<input name="roomCode" placeholder="VD: EDU204" maxlength="8" required autocomplete="off"></label><div class="modal-actions"><button type="button" class="btn btn-outline" data-action="close-modal">Hủy</button><button type="submit" class="btn btn-primary">Tham gia</button></div></form>`);break;
    case 'quick-match':joinRoom('EDU204');break;
    case 'public-rooms':$('#pageContent').scrollIntoView({behavior:'smooth'});break;
    case 'toggle-ready':state.ready=!state.ready;if(state.room){const me=state.room.players.find(p=>p.isMe);if(me)me.ready=state.ready;}save();render();break;
    case 'leave-room':state.room=null;state.ready=false;save();render();toast('Bạn đã rời phòng.');break;
    case 'copy-room':navigator.clipboard?.writeText(state.room?.code||'').then(()=>toast('Đã sao chép mã phòng.')).catch(()=>toast(`Mã phòng: ${state.room?.code}`));break;
    case 'start-room':setPage('preparation');toast('Phòng demo đã bắt đầu.');break;
    case 'demo-complete-level':completeLevel();break;
    case 'simulate-study':state.dailyMinutes[6]+=15;state.player.totalStudyMinutes+=15;addExp(15);const lq=state.quests.find(q=>q.id==='q2');if(lq){lq.progress=Math.min(lq.target,lq.progress+1);lq.done=lq.progress>=lq.target;}save();render();toast('Đã mô phỏng thêm 15 phút học và +15 EXP.','gold');break;
    case 'reset-data':openModal(`<h2 id="modalTitle">Đặt lại dữ liệu demo?</h2><p>Tất cả coin, kim cương, vật phẩm đã mua, tiến độ và nhiệm vụ sẽ quay về trạng thái ban đầu trên trình duyệt này.</p><div class="modal-actions"><button class="btn btn-outline" data-action="close-modal">Giữ dữ liệu</button><button class="btn btn-danger" data-action="confirm-reset">Reset toàn bộ</button></div>`);break;
    case 'confirm-reset':localStorage.removeItem(STORE_KEY);state=defaultState();activeCategory='All';activeQuestType='All';closeModal();setPage('lobby');toast('Dữ liệu demo đã được đặt lại.');break;
    case 'open-recommendation':setPage('levels');state.subject='math';state.selectedLevel=6;render();break;
  }
});

document.addEventListener('submit',e=>{
  if(e.target.id==='createRoomForm'){e.preventDefault();const fd=new FormData(e.target);const name=String(fd.get('roomName')||'').trim();if(name.length<3){toast('Tên phòng cần có ít nhất 3 ký tự.','error');return;}makeRoom(name,fd.get('subject'),fd.get('mode'),fd.get('maxPlayers'),fd.get('privacy'));}
  if(e.target.id==='joinRoomForm'){e.preventDefault();joinRoom(new FormData(e.target).get('roomCode'));}
});
document.addEventListener('change',e=>{if(e.target.matches('[data-setting-select]')){state.settings[e.target.dataset.settingSelect]=e.target.value;save();toast('Đã lưu cài đặt.');}});
$('#modalBackdrop').addEventListener('click',e=>{if(e.target.id==='modalBackdrop')closeModal();});
$('#mobileMenu').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
window.addEventListener('hashchange',()=>{const page=location.hash.replace('#','');if(page&&page!==currentPage){currentPage=page;render();}});

function applyCharacterAsset(){if(characterDataUrl){$$('img[src="assets/character.webp"]').forEach(img=>{img.src=characterDataUrl;});}}
async function initAssets(){
  try{const raw=await fetch('assets/character.webp.b64').then(r=>{if(!r.ok)throw new Error('Character asset unavailable');return r.text();});characterDataUrl=`data:image/webp;base64,${raw.trim()}`;applyCharacterAsset();}catch(err){console.warn('Character art could not be loaded:',err.message);}
  try{const encoded=await fetch('assets/game_core.wasm.b64').then(r=>{if(!r.ok)throw new Error('WASM unavailable');return r.text();});const binary=Uint8Array.from(atob(encoded.trim()),c=>c.charCodeAt(0));const result=await WebAssembly.instantiate(binary,{});wasm=result.instance.exports;document.documentElement.dataset.gameCore='wasm';}catch(err){console.info('Using JS fallback for game rules:',err.message);wasm=null;document.documentElement.dataset.gameCore='fallback';}
}
const ICON_SVGS = {
  home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/>',
  map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z"/><path d="M9 3v15m6-12v15"/>',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  'shopping-bag':'<path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  backpack:'<path d="M6 9a6 6 0 0 1 12 0v12H6Z"/><path d="M6 13H4v5h2m12-5h2v5h-2M9 9h6m-6 7h6"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  chart:'<path d="M4 19V5m0 14h17"/><path d="m7 15 4-4 3 2 6-7"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.4.8l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.4-.8l-1.7.6-1.4-2.4 1.4-1.1a8 8 0 0 1 0-1.7L7 12.3l1.4-2.4 1.7.6a8 8 0 0 1 1.4-.8l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.4.8l1.7-.6 1.4 2.4-1.4 1.1a8 8 0 0 1 0 1.6Z"/>'
};
$$('[data-icon]').forEach(node=>{const path=ICON_SVGS[node.dataset.icon];if(path)node.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;});
render();
initAssets().then(()=>render());