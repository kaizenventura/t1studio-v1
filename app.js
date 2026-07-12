const root = document.documentElement;
const views = { home: document.querySelector('#homeView'), faq: document.querySelector('#faqView'), about: document.querySelector('#aboutView'), templates: document.querySelector('#templatesView'), blank: document.querySelector('#blankView'), app: document.querySelector('#appView') };
const rankLimits = { patrona: 2, og: 4, prospects: 10 };
let currentUser = null;
let websites = [];
let toastTimer;
let maxWebsitesPerUser = 2;


const templates = {
  midnight: {
    name: 'Midnight Command',
    description: 'Dark, bold, and cinematic with glowing cards and strong hierarchy.',
    badge: 'Bold & modern',
    design: { fontFamily: 'Outfit', textAlign: 'center', contentWidth: 1180, heroHeight: 62, logoSize: 138, titleSize: 76, cardRadius: 22, cardGap: 20, cardPadding: 20, avatarSize: 82, backgroundColor: '#070A12', cardColor: '#111827', textColor: '#F8FAFC', mutedColor: '#94A3B8', shadow: 'strong', cardStyle: 'Neon', animation: 'Slide Up', animationSpeed: 650, animationDelay: 80, hoverEffect: 'Glow' }
  },
  collective: {
    name: 'Player Collective',
    description: 'Dark gold roster design with a cinematic banner and bold player cards.',
    badge: 'Demo design',
    design: { fontFamily: 'Outfit', textAlign: 'left', contentWidth: 1180, heroHeight: 58, logoSize: 116, titleSize: 82, cardRadius: 20, cardGap: 16, cardPadding: 16, avatarSize: 92, backgroundColor: '#07090D', cardColor: '#11151D', textColor: '#F7F8FA', mutedColor: '#8E96A5', shadow: 'strong', cardStyle: 'Modern', animation: 'Slide Up', animationSpeed: 650, animationDelay: 80, hoverEffect: 'Lift' }
  },
  editorial: {
    name: 'Ivory Editorial',
    description: 'Clean, refined, and spacious with soft cards and an editorial feel.',
    badge: 'Clean & elegant',
    design: { fontFamily: 'Playfair Display', textAlign: 'left', contentWidth: 1080, heroHeight: 48, logoSize: 108, titleSize: 66, cardRadius: 8, cardGap: 16, cardPadding: 24, avatarSize: 72, backgroundColor: '#F5F1E8', cardColor: '#FFFDF8', textColor: '#1F2937', mutedColor: '#6B7280', shadow: 'soft', cardStyle: 'Clean', animation: 'Fade', animationSpeed: 800, animationDelay: 120, hoverEffect: 'Lift' }
  }
};
let previewTemplateId = 'midnight';
let pendingTemplateId = 'midnight';

function templateMockup(id, large = false) {
  const editorial = id === 'editorial';
  const collective = id === 'collective';
  const styleClass = editorial ? 'template-editorial' : collective ? 'template-collective' : 'template-midnight';
  const title = editorial ? 'IVORY' : collective ? 'PLAYER COLLECTIVE' : 'MIDNIGHT';
  const names = editorial ? ['Amara','Dante','Mika'] : collective ? ['PLAYER 1','PLAYER 2','PLAYER 3'] : ['PATRONA','OG ONE','OG TWO'];
  return `<div class="template-mockup ${styleClass} ${large ? 'is-large' : ''}">
    <div class="mock-hero"><div class="mock-logo">${collective ? '◆' : 'T1'}</div><div><p>${title}</p><span>${collective ? 'One roster. One identity.' : 'Built together. Moving as one.'}</span></div></div>
    <div class="mock-content"><div class="mock-label">${collective ? 'CURRENT ROSTER' : 'LEADERSHIP'}</div><div class="mock-members">${[1,2,3].map((n) => `<div class="mock-member"><span class="mock-avatar">${collective ? String(n).padStart(2,'0') : n}</span><b>${names[n-1]}</b><small>${collective ? 'Core Member' : '@member'+n}</small></div>`).join('')}</div></div>
  </div>`;
}

function templateCard(id, context) {
  const template = templates[id];
  return `<article class="template-card"><div class="template-preview-frame">${templateMockup(id)}</div><div class="template-card-body"><div class="flex items-start justify-between gap-3"><div><span class="template-badge">${template.badge}</span><h2>${template.name}</h2></div><i data-lucide="layout-template" class="h-5 w-5 text-muted-foreground"></i></div><p>${template.description}</p><div class="template-actions"><button class="secondary-button h-10 px-4" data-preview-template="${id}"><i data-lucide="eye" class="h-4 w-4"></i>Preview</button><button class="primary-button h-10 px-4" data-use-template="${id}" data-template-context="${context}">Use template <i data-lucide="arrow-right" class="h-4 w-4"></i></button></div></div></article>`;
}

function renderTemplateGalleries() {
  document.querySelectorAll('[data-template-gallery]').forEach(gallery => {
    const context = gallery.dataset.templateGallery;
    gallery.innerHTML = Object.keys(templates).map(id => templateCard(id, context)).join('');
  });
  bindTemplateActions();
  lucide.createIcons();
}

function bindTemplateActions() {
  document.querySelectorAll('[data-preview-template]').forEach(button => button.onclick = () => openTemplatePreview(button.dataset.previewTemplate));
  document.querySelectorAll('[data-use-template]').forEach(button => button.onclick = () => useTemplate(button.dataset.useTemplate, button.dataset.templateContext));
}

function openTemplatePreview(id) {
  previewTemplateId = id;
  document.querySelector('#templatePreviewTitle').textContent = templates[id].name;
  document.querySelector('#templatePreviewCanvas').innerHTML = templateMockup(id, true);
  document.querySelector('#templatePreviewDialog').showModal();
  lucide.createIcons();
}

function useTemplate(id, context = 'app') {
  if (!currentUser || context === 'public') {
    pendingTemplateId = id;
    localStorage.setItem('pendingTemplate', id);
    if (!currentUser) {
      location.href = '/auth/discord';
      return;
    }
  }
  if (websites.length >= maxWebsitesPerUser) return toast(`Maximum of ${maxWebsitesPerUser} websites reached.`);
  pendingTemplateId = id;
  document.querySelector('#templatePreviewDialog').close();
  openDialog(null, id);
}

const footer = `<footer class="border-t bg-card/40"><div class="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-3 sm:px-6 lg:px-8"><div><div class="flex items-center gap-3"><img src="https://files.catbox.moe/tzunnr.png" alt="T1 Studio logo" class="h-9 w-9 object-contain"><span class="font-semibold">T1 Studio</span></div></div><div><h3 class="text-sm font-semibold">Product</h3><div class="mt-4 grid gap-3"><a class="footer-link" href="#features">Features</a><a class="footer-link" href="#templates">Templates</a><a class="footer-link" href="#showcase">Showcase</a><a class="footer-link" href="#pricing">Pricing</a></div></div><div><div class="grid grid-cols-2 gap-8"><div><h3 class="text-sm font-semibold">Resources</h3><div class="mt-4 grid gap-3"><a class="footer-link" href="#faq">FAQ</a><a class="footer-link" href="https://discord.gg/t1software" target="_blank" rel="noopener">Discord</a><a class="footer-link" href="#support">Support</a><a class="footer-link" href="#contact">Contact</a></div></div><div><h3 class="text-sm font-semibold">Legal</h3><div class="mt-4 grid gap-3"><a class="footer-link" href="#privacy">Privacy Policy</a><a class="footer-link" href="#terms">Terms</a></div></div></div></div></div><div class="border-t"><div class="mx-auto max-w-7xl px-4 py-5 text-sm text-muted-foreground sm:px-6 lg:px-8">© 2026 T1 Studio. All rights reserved.</div></div></footer>`;
['publicFooter', 'faqFooter', 'aboutFooter', 'templatesFooter', 'blankFooter'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = footer; });

function toast(message) { const el = document.querySelector('#toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2800); }
async function api(url, options = {}) { const response = await fetch(url, { headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }, ...options }); const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data.error || 'Something went wrong.'); return data; }
function escapeHtml(value) { return String(value ?? '').replace(/[&<>'"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[ch])); }
function setTheme(theme, persist = true) { root.classList.toggle('dark', theme === 'dark'); localStorage.setItem('theme', theme); lucide.createIcons(); if (persist && currentUser) api('/api/settings/theme', { method: 'PUT', body: JSON.stringify({ theme }) }).catch(() => {}); }
setTheme(localStorage.getItem('theme') || 'light', false);
document.querySelector('#themeToggle').addEventListener('click', () => setTheme(root.classList.contains('dark') ? 'light' : 'dark'));

function showPublic(route) { Object.values(views).forEach(v => v.classList.remove('active')); (views[route] || views.home).classList.add('active'); document.querySelectorAll('.nav-link').forEach(l => { const active = l.dataset.publicRoute === route; l.classList.toggle('active', active); l.classList.toggle('text-foreground', active); l.classList.toggle('text-muted-foreground', !active); }); scrollTo({ top: 0, behavior: 'smooth' }); lucide.createIcons(); }
async function enterApp() { if (!currentUser) { location.href = '/auth/discord'; return; } Object.values(views).forEach(v => v.classList.remove('active')); views.app.classList.add('active'); const hash = location.hash.replace('#', ''); showPanel(['dashboard', 'get-started', 'templates', 'my-websites', 'support'].includes(hash) ? hash : 'get-started'); }
document.querySelectorAll('[data-enter-app]').forEach(el => el.addEventListener('click', enterApp));
document.querySelectorAll('[data-public-route]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); showPublic(el.dataset.publicRoute); history.replaceState(null, '', el.getAttribute('href') || '#home'); }));
function showPanel(route) { document.querySelectorAll('.app-panel').forEach(p => { const active = p.dataset.panel === route; p.classList.toggle('active', active); if (active) { p.classList.remove('panel-opening'); void p.offsetWidth; p.classList.add('panel-opening'); } }); document.querySelectorAll('.sidebar-link').forEach(b => b.classList.toggle('active', b.dataset.appRoute === route)); document.querySelector('#mobileAppNav').value = route; history.replaceState(null, '', `#${route}`); if (route === 'my-websites' || route === 'dashboard') loadWebsites(); if (route === 'support') loadSupportTickets(); scrollTo({ top: 0, behavior: 'smooth' }); lucide.createIcons(); }
document.querySelectorAll('[data-app-route]').forEach(b => b.addEventListener('click', () => showPanel(b.dataset.appRoute)));
document.querySelector('#mobileAppNav').addEventListener('change', e => showPanel(e.target.value));
function renderUser() { document.querySelector('#userBar').innerHTML = `<div class="flex items-center gap-3 rounded-full border bg-card px-3 py-1.5"><img src="${escapeHtml(currentUser.avatar)}" alt="" class="h-7 w-7 rounded-full"><span class="text-sm font-medium">${escapeHtml(currentUser.username)}</span></div>`; }

document.querySelector('#skipOnboarding').addEventListener('click', async () => { await api('/api/profile', { method: 'PATCH', body: JSON.stringify({ onboardingSkipped: true }) }); toast('Skipped. You can return through Panel.'); showPanel('my-websites'); });
document.querySelector('#chooseTemplate').addEventListener('click', () => showPanel('templates'));
document.querySelector('#customWebsite').addEventListener('click', async () => { await loadWebsites(); if (websites.length >= maxWebsitesPerUser) return toast(`Maximum of ${maxWebsitesPerUser} websites reached.`); openDialog(null, 'custom'); });

async function loadWebsites() { try { websites = (await api('/api/websites')).websites; renderWebsites(); renderDashboard(); } catch (error) { toast(error.message); } }
function monthSeries(count = 6) {
  const now = new Date();
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (count - 1 - index), 1);
    return { year: date.getFullYear(), month: date.getMonth(), label: date.toLocaleDateString(undefined, { month: 'short' }), value: 0 };
  });
}

function formatDashboardDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  const diff = Date.now() - date.getTime();
  const day = 86400000;
  if (diff >= 0 && diff < day) return 'Updated today';
  if (diff >= day && diff < day * 2) return 'Updated yesterday';
  return `Updated ${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' })}`;
}

function renderDashboardChart() {
  const chart = document.querySelector('#dashboardChart');
  if (!chart) return;
  const months = monthSeries(6);
  websites.forEach(site => {
    const date = new Date(site.createdAt);
    const bucket = months.find(item => item.year === date.getFullYear() && item.month === date.getMonth());
    if (bucket) bucket.value += 1;
  });
  const width = 680, height = 250, left = 34, right = 18, top = 24, bottom = 34;
  const plotWidth = width - left - right, plotHeight = height - top - bottom;
  const maxValue = Math.max(1, ...months.map(item => item.value));
  const points = months.map((item, index) => ({
    ...item,
    x: left + (plotWidth * index / (months.length - 1)),
    y: top + plotHeight - (item.value / maxValue * plotHeight)
  }));
  const line = points.map(point => `${point.x},${point.y}`).join(' ');
  const area = `${left},${top + plotHeight} ${line} ${left + plotWidth},${top + plotHeight}`;
  const grid = [0, .5, 1].map(fraction => {
    const y = top + plotHeight * fraction;
    const value = Math.round(maxValue * (1 - fraction));
    return `<line class="dashboard-chart-grid" x1="${left}" x2="${left + plotWidth}" y1="${y}" y2="${y}"/><text class="dashboard-chart-label" x="4" y="${y + 4}">${value}</text>`;
  }).join('');
  chart.innerHTML = `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">
    ${grid}<polygon class="dashboard-chart-area" points="${area}"/><polyline class="dashboard-chart-line" points="${line}"/>
    ${points.map(point => `<circle class="dashboard-chart-dot" cx="${point.x}" cy="${point.y}" r="5"/><text class="dashboard-chart-value" x="${point.x}" y="${Math.max(13, point.y - 10)}" text-anchor="middle">${point.value}</text><text class="dashboard-chart-label" x="${point.x}" y="${height - 8}" text-anchor="middle">${point.label}</text>`).join('')}
  </svg>`;
  chart.setAttribute('aria-label', `Websites created in the last six months: ${months.map(item => `${item.label} ${item.value}`).join(', ')}`);
}

function renderDashboard() {
  const total = websites.length;
  const published = websites.filter(site => site.status === 'published').length;
  const designs = new Set(websites.map(site => site.templateId || 'custom')).size;
  const setText = (selector, value) => { const element = document.querySelector(selector); if (element) element.textContent = value; };
  setText('#dashboardTotalWebsites', total);
  setText('#dashboardPublishedWebsites', published);
  setText('#dashboardSlotsAvailable', Math.max(0, maxWebsitesPerUser - total));
  setText('#dashboardTemplatesUsed', designs);
  renderDashboardChart();

  const recent = document.querySelector('#dashboardRecentWebsites');
  if (!recent) return;
  const sorted = [...websites].sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)).slice(0, 3);
  recent.innerHTML = sorted.length ? sorted.map(site => `<div class="dashboard-recent-item">
    <span class="dashboard-recent-logo">${site.logoLink ? `<img src="${escapeHtml(site.logoLink)}" alt="">` : '<i data-lucide="globe-2"></i>'}</span>
    <div class="dashboard-recent-copy"><strong>${escapeHtml(site.gangName)}</strong><p>${escapeHtml(templates[site.templateId]?.name || 'Custom Website')} · ${formatDashboardDate(site.updatedAt || site.createdAt)}</p></div>
    <div class="dashboard-recent-actions"><a href="${escapeHtml(site.publicUrl)}" target="_blank" rel="noopener"><i data-lucide="external-link"></i>View</a><button data-dashboard-edit="${escapeHtml(site.id)}"><i data-lucide="pencil"></i>Edit</button></div>
  </div>`).join('') : `<div class="dashboard-empty"><div><i data-lucide="panels-top-left"></i><strong>No websites yet</strong><p>Create your first website to see activity here.</p></div></div>`;
  recent.querySelectorAll('[data-dashboard-edit]').forEach(button => button.addEventListener('click', () => openDialog(websites.find(site => site.id === button.dataset.dashboardEdit))));
  const createButton = document.querySelector('#dashboardCreateWebsite');
  if (createButton) {
    createButton.disabled = total >= maxWebsitesPerUser;
    createButton.classList.toggle('opacity-50', total >= maxWebsitesPerUser);
    createButton.title = total >= maxWebsitesPerUser ? `Maximum of ${maxWebsitesPerUser} websites reached` : '';
  }
  lucide.createIcons();
}

function renderWebsites() {
  const grid = document.querySelector('#websiteGrid');
  if (!websites.length) grid.innerHTML = `<div class="empty-card sm:col-span-2"><i data-lucide="panels-top-left"></i><h2>No websites yet</h2><p>Create and publish your first website.</p></div>`;
  else grid.innerHTML = websites.map(site => {
    const isTemplate = Boolean(templates[site.templateId]);
    const typeLabel = isTemplate ? `${templates[site.templateId].name} template` : 'Custom Website';
    const mainAction = isTemplate
      ? `<button class="primary-button h-10 px-4" data-edit-site="${site.id}"><i data-lucide="image-plus" class="h-4 w-4"></i>Manage logo, banner & IDs</button>`
      : `<a class="primary-button h-10 px-4" href="${escapeHtml(site.editUrl || `${site.publicUrl}?edit=1`)}"><i data-lucide="panel-top" class="h-4 w-4"></i>Open T1 Editor</a>`;
    return `<article class="site-card"><div class="min-w-0"><span class="published-badge rounded-full px-2.5 py-1 text-xs">Published</span><h2 class="mt-3 font-semibold">${escapeHtml(site.gangName || site.name)}</h2><p class="mt-1 text-xs text-muted-foreground">${escapeHtml(typeLabel)}</p><a class="site-link mt-1 block text-sm" href="${escapeHtml(site.publicUrl)}" target="_blank" rel="noopener">${escapeHtml(site.publicUrl)}</a></div><div class="site-card-actions mt-5"><a class="secondary-button h-10 px-4" href="${escapeHtml(site.publicUrl)}" target="_blank" rel="noopener"><i data-lucide="eye" class="h-4 w-4"></i>Preview</a>${mainAction}<button class="icon-button shrink-0" data-edit-site="${site.id}" aria-label="Manage ${escapeHtml(site.gangName || site.name)}"><i data-lucide="settings-2" class="h-4 w-4"></i></button></div></article>`;
  }).join('');
  grid.querySelectorAll('[data-edit-site]').forEach(button => button.addEventListener('click', () => openDialog(websites.find(site => site.id === button.dataset.editSite))));
  const newButton = document.querySelector('#newWebsiteButton'); newButton.disabled = websites.length >= maxWebsitesPerUser; newButton.classList.toggle('opacity-50', websites.length >= maxWebsitesPerUser); lucide.createIcons();
}

const dialog = document.querySelector('#websiteDialog');
function memberRow(rank, value = '') { const row = document.createElement('div'); row.className = 'member-row'; row.innerHTML = `<input inputmode="numeric" pattern="[0-9]{17,20}" maxlength="20" required placeholder="Discord ID" value="${escapeHtml(value)}" aria-label="${rank} Discord ID"><button type="button" class="remove-member" aria-label="Remove member"><i data-lucide="x" class="mx-auto h-4 w-4"></i></button>`; row.querySelector('.remove-member').addEventListener('click', () => { const list = row.parentElement; if (list.children.length > 1) row.remove(); else row.querySelector('input').value = ''; updateAddButtons(); }); return row; }
function setRankMembers(rank, values = []) { const list = document.querySelector(`#${rank}Members`); list.innerHTML = ''; (values.length ? values : ['']).slice(0, rankLimits[rank]).forEach(value => list.appendChild(memberRow(rank, value))); }
function updateAddButtons() { document.querySelectorAll('[data-add-rank]').forEach(button => { const rank = button.dataset.addRank; const count = document.querySelector(`#${rank}Members`).children.length; button.disabled = count >= rankLimits[rank]; button.classList.toggle('opacity-40', button.disabled); }); lucide.createIcons(); }
function openDialog(site = null, templateId = 'custom') {
  const selectedId = site?.templateId || templateId || 'custom';
  const isTemplate = Boolean(templates[selectedId]);
  const isExistingTemplate = Boolean(site && isTemplate);
  document.querySelector('#dialogTitle').textContent = site ? (isTemplate ? 'Manage Template Website' : 'Edit Custom Website') : (isTemplate ? `Create with ${templates[selectedId].name}` : 'Create Custom Website');
  document.querySelector('#websiteId').value = site?.id || '';
  document.querySelector('#templateId').value = selectedId;
  document.querySelector('#selectedTemplateNote span').textContent = isTemplate ? `Locked template: ${templates[selectedId].name}` : 'Custom Website — full T1 Studio Editor enabled';
  const gangName = document.querySelector('#gangName');
  gangName.value = site?.gangName || '';
  gangName.readOnly = isExistingTemplate;
  gangName.title = isExistingTemplate ? 'Template website names are fixed after publishing.' : '';
  document.querySelector('#logoLink').value = site?.logoLink || '';
  document.querySelector('#bannerLink').value = site?.bannerLink || '';
  const colorValue = site?.themeColor || '#2563eb';
  document.querySelector('#themeColor').value = colorValue;
  document.querySelector('#themeColorValue').value = colorValue.toUpperCase();
  document.querySelector('#themeColorField').hidden = isTemplate;
  setRankMembers('patrona', site?.members?.patrona); setRankMembers('og', site?.members?.og); setRankMembers('prospects', site?.members?.prospects);
  document.querySelector('#formMessage').textContent = isTemplate ? 'Template layout, colors, typography, and effects are locked. Only logo, banner, and Discord IDs can be changed.' : 'Custom Websites can be fully edited after publishing.';
  updateAddButtons(); dialog.showModal(); lucide.createIcons();
}
document.querySelector('#gangName').addEventListener('input', event => { event.target.value = event.target.value.toUpperCase(); });
document.querySelector('#themeColor').addEventListener('input', event => { document.querySelector('#themeColorValue').value = event.target.value.toUpperCase(); });
document.querySelectorAll('[data-add-rank]').forEach(button => button.addEventListener('click', () => { const rank = button.dataset.addRank; const list = document.querySelector(`#${rank}Members`); if (list.children.length < rankLimits[rank]) list.appendChild(memberRow(rank)); updateAddButtons(); }));
document.querySelector('#newWebsiteButton').addEventListener('click', () => { if (websites.length >= maxWebsitesPerUser) return toast(`Maximum of ${maxWebsitesPerUser} websites reached.`); openDialog(null, 'custom'); });
document.querySelectorAll('[data-close-dialog]').forEach(button => button.addEventListener('click', () => dialog.close()));
document.querySelector('#websiteForm').addEventListener('submit', async event => { event.preventDefault(); const id = document.querySelector('#websiteId').value; const members = {}; Object.keys(rankLimits).forEach(rank => { members[rank] = [...document.querySelectorAll(`#${rank}Members input`)].map(input => input.value.trim()).filter(Boolean); }); const payload = { gangName: document.querySelector('#gangName').value.trim().toUpperCase(), logoLink: document.querySelector('#logoLink').value.trim(), bannerLink: document.querySelector('#bannerLink').value.trim(), themeColor: document.querySelector('#themeColor').value, templateId: document.querySelector('#templateId').value, members }; const message = document.querySelector('#formMessage'); message.textContent = 'Validating Discord members and publishing…'; try { const result = await api(id ? `/api/websites/${id}` : '/api/websites', { method: id ? 'PATCH' : 'POST', body: JSON.stringify(payload) }); dialog.close(); toast(`Published: ${result.website.publicUrl}`); await loadWebsites(); showPanel('my-websites'); } catch (error) { message.textContent = error.message; } });

document.querySelectorAll('[data-close-template-preview]').forEach(button => button.addEventListener('click', () => document.querySelector('#templatePreviewDialog').close()));
document.querySelector('#usePreviewTemplate').addEventListener('click', () => useTemplate(previewTemplateId, currentUser ? 'app' : 'public'));
renderTemplateGalleries();

document.querySelector('#logoutButton').addEventListener('click', async () => { await api('/auth/logout', { method: 'POST' }); currentUser = null; showPublic('home'); history.replaceState(null, '', '#home'); toast('Logged out.'); });
document.querySelector('#dashboardCreateWebsite')?.addEventListener('click', () => { if (websites.length >= maxWebsitesPerUser) return toast(`Maximum of ${maxWebsitesPerUser} websites reached.`); openDialog(null, 'custom'); });

function ticketDate(value){return new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'}).format(new Date(value))}
function ticketEsc(value){return String(value??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}
async function loadSupportTickets(){
  const area=document.getElementById('supportTicketArea'); if(!area)return; area.innerHTML='<div class="ticket-loading">Loading tickets…</div>';
  try{const data=await api('/api/tickets/mine');const ongoing=data.tickets.find(t=>t.status==='ongoing');const closed=data.tickets.filter(t=>t.status!=='ongoing');
    area.innerHTML=ongoing?renderUserTicket(ongoing):renderCreateTicket(closed);bindUserTicketActions();lucide.createIcons();
  }catch(error){area.innerHTML=`<div class="ticket-error">${ticketEsc(error.message)}</div>`}
}
function renderCreateTicket(closed){return `<div class="support-layout"><form id="createTicketForm" class="ticket-card ticket-form"><div><h2>Create a ticket</h2><p>Only one ongoing ticket is allowed at a time.</p></div><label><span>Subject</span><input name="subject" maxlength="100" required placeholder="What do you need help with?"></label><label><span>Message</span><textarea name="message" maxlength="2000" required rows="6" placeholder="Describe the issue clearly."></textarea></label><button class="primary-button h-10 px-4" type="submit">Create Ticket <i data-lucide="send" class="h-4 w-4"></i></button></form>${closed.length?`<div class="ticket-history ticket-card"><h2>Previous tickets</h2>${closed.map(t=>`<div class="history-row"><div><strong>${ticketEsc(t.subject)}</strong><small>${ticketDate(t.updatedAt)}</small></div><span class="ticket-status ${t.status}">${t.status==='deleted'?'Archived':t.status}</span></div>`).join('')}</div>`:''}</div>`}
function renderUserTicket(ticket){const open=ticket.status==='ongoing';return `<div class="ticket-card ticket-chat"><div class="ticket-chat-head"><div><span class="ticket-status ${ticket.status}">${ticket.status}</span><h2>${ticketEsc(ticket.subject)}</h2><p>Opened ${ticketDate(ticket.createdAt)}</p></div></div><div class="ticket-messages">${ticket.messages.map(m=>`<div class="ticket-message ${m.sender}"><div><strong>${m.sender==='admin'?'T1 Studio Admin':'You'}</strong><time>${ticketDate(m.createdAt)}</time></div><p>${ticketEsc(m.text)}</p></div>`).join('')}</div>${open?`<form id="ticketReplyForm" data-ticket-id="${ticketEsc(ticket.id)}" class="ticket-reply"><textarea name="message" maxlength="2000" required rows="3" placeholder="Write a reply…"></textarea><button class="primary-button h-10 px-4" type="submit">Send Reply <i data-lucide="send" class="h-4 w-4"></i></button></form>`:`<div class="ticket-closed-note">This ticket is closed. You can create a new ticket.</div>`}</div>`}
function bindUserTicketActions(){const create=document.getElementById('createTicketForm');if(create)create.onsubmit=async e=>{e.preventDefault();const f=e.currentTarget;try{await api('/api/tickets',{method:'POST',body:JSON.stringify({subject:f.subject.value,message:f.message.value})});toast('Ticket created.');loadSupportTickets()}catch(error){toast(error.message)}};const reply=document.getElementById('ticketReplyForm');if(reply)reply.onsubmit=async e=>{e.preventDefault();const f=e.currentTarget;try{await api(`/api/tickets/${f.dataset.ticketId}/messages`,{method:'POST',body:JSON.stringify({message:f.message.value})});loadSupportTickets()}catch(error){toast(error.message)}}}

document.querySelectorAll('[data-dashboard-route]').forEach(button => button.addEventListener('click', () => showPanel(button.dataset.dashboardRoute)));

(async function init() { try { const me = await api('/api/me'); currentUser = me.user; if (currentUser) { renderUser(); const settings = await api('/api/settings'); maxWebsitesPerUser = Number(settings.maxWebsitesPerUser) || 2; setTheme(settings.theme, false); } if (location.search.includes('auth=failed')) toast('Discord authentication failed. Check your OAuth configuration.'); const hash = location.hash.replace('#', ''); if (currentUser && ['dashboard', 'get-started', 'templates', 'my-websites', 'support'].includes(hash)) enterApp(); else showPublic(hash === 'home' || !hash ? 'home' : hash === 'faq' ? 'faq' : hash === 'about' ? 'about' : hash === 'templates' ? 'templates' : 'blank'); const savedTemplate = localStorage.getItem('pendingTemplate'); if (currentUser && templates[savedTemplate]) { localStorage.removeItem('pendingTemplate'); setTimeout(() => useTemplate(savedTemplate, 'app'), 0); } } catch { showPublic('home'); } lucide.createIcons(); })();
