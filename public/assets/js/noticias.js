const API = 'http://localhost:3000';

let todasNoticias = [];
let filtroAtivo   = 'todos';
let buscaAtiva    = '';

const categorias = [
  { id: 'transito',   titulo: 'Acidentes e Trânsito',  tipos: ['acidente', 'lentidao'], cor: '#EF4444' },
  { id: 'obras',      titulo: 'Obras e Eventos',        tipos: ['obra', 'evento'],       cor: '#F97316' },
  { id: 'transporte', titulo: 'Transporte Público',     tipos: ['transporte'],           cor: '#6366F1' },
  { id: 'outros',     titulo: 'Outras Informações',     tipos: ['ciclovia', 'alagamento'], cor: '#22C55E' },
];

const configTipo = {
  acidente:   { label: 'Acidente',    cor: '#EF4444', borda: 'borda-acidente' },
  lentidao:   { label: 'Lentidão',   cor: '#EAB308', borda: 'borda-lentidao' },
  obra:       { label: 'Obra',        cor: '#F97316', borda: 'borda-obra' },
  evento:     { label: 'Evento',      cor: '#22C55E', borda: 'borda-evento' },
  transporte: { label: 'Transporte',  cor: '#6366F1', borda: 'borda-transporte' },
  ciclovia:   { label: 'Ciclovia',    cor: '#3B82F6', borda: 'borda-ciclovia' },
  alagamento: { label: 'Alagamento',  cor: '#6366F1', borda: 'borda-alagamento' },
};

const icones = {
  acidente: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h3.93a2 2 0 0 1 1.66.9l.82 1.2a2 2 0 0 0 1.66.9H19a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2"/><circle cx="8" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>`,
  lentidao: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  obra: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
  evento: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  transporte: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="14" rx="2"/><path d="M6 20h2M16 20h2M2 10h20M7 4v6M17 4v6"/><circle cx="6.5" cy="17" r="1"/><circle cx="17.5" cy="17" r="1"/></svg>`,
  alagamento: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
  ciclovia: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/></svg>`,
  padrao: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
};

const svgPin    = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`;
const svgRelogio = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;

function noticiasVisiveis() {
  return todasNoticias.filter(n => {
    const passaFiltro = filtroAtivo === 'todos' || n.tipo === filtroAtivo;
    const passaBusca  = !buscaAtiva || n.titulo.toLowerCase().includes(buscaAtiva) || n.descricao.toLowerCase().includes(buscaAtiva);
    return passaFiltro && passaBusca;
  });
}

function cardHtml(n, cor) {
  const cfg   = configTipo[n.tipo] || { label: n.tipo, cor: '#3B82F6', borda: '' };
  const icone = icones[n.tipo] || icones.padrao;
  const local = n.local ? `<span class="card-lateral-local">${svgPin} ${n.local}</span>` : '';

  return `
    <div class="card-noticia ${cfg.borda}" style="border-left-color:${cor || cfg.cor}" data-id="${n.id}">
      <div class="card-noticia-header">
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="color:${cor || cfg.cor};flex-shrink:0;">${icone}</span>
          <div>
            <span class="card-lateral-tipo">${cfg.label}</span>
            <p class="card-noticia-titulo">${n.titulo}</p>
          </div>
        </div>
      </div>
      <p class="card-noticia-desc">${n.descricao}</p>
      <div class="card-noticia-footer">
        <div style="display:flex;flex-direction:column;gap:3px;">
          ${local}
          <span class="fonte-link">${n.fonte}</span>
        </div>
        <span class="noticia-tempo">${svgRelogio} ${n.tempo}</span>
      </div>
    </div>`;
}

function renderizarCards() {
  const grade = document.getElementById('gradeNoticias');
  const lista  = noticiasVisiveis();

  if (!lista.length) {
    grade.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:48px;color:#6B7280;"><p>Nenhuma notícia encontrada.</p></div>`;
    return;
  }

  if (filtroAtivo !== 'todos') {
    const cfg = configTipo[filtroAtivo];
    grade.innerHTML = lista.map(n => cardHtml(n, cfg?.cor)).join('');
    return;
  }

  // Exibe agrupado por categoria quando "Todos" está ativo
  grade.innerHTML = categorias.map(cat => {
    const itens = lista.filter(n => cat.tipos.includes(n.tipo));
    if (!itens.length) return '';
    return `
      <div style="grid-column:1/-1;">
        <h2 style="font-size:16px;font-weight:700;margin-bottom:12px;padding-bottom:8px;border-bottom:2px solid ${cat.cor}20;color:#111827;">
          <span style="display:inline-block;width:12px;height:12px;background:${cat.cor};border-radius:3px;margin-right:8px;vertical-align:middle;"></span>
          ${cat.titulo}
        </h2>
      </div>
      ${itens.map(n => cardHtml(n, cat.cor)).join('')}`;
  }).join('');
}

function abrirDetalhe(noticia) {
  const overlay = document.getElementById('overlayDetalhe');
  const cfg = configTipo[noticia.tipo] || { label: noticia.tipo, cor: '#3B82F6' };

  document.getElementById('detalhe-titulo').textContent    = noticia.titulo;
  document.getElementById('detalhe-descricao').textContent = noticia.descricao;
  document.getElementById('detalhe-tempo').textContent     = noticia.tempo;
  document.getElementById('detalhe-fonte').textContent     = `Fonte: ${noticia.fonte}`;

  const tagEl = document.getElementById('detalhe-tag');
  tagEl.className   = `painel-tag tag-${noticia.tipo}`;
  tagEl.textContent = cfg.label;

  overlay.classList.add('visivel');
}

function configurarFiltros() {
  document.getElementById('filtros').addEventListener('click', e => {
    const btn = e.target.closest('.btn-filtro-tipo');
    if (!btn) return;
    document.querySelectorAll('.btn-filtro-tipo').forEach(b => b.classList.remove('ativo'));
    btn.classList.add('ativo');
    filtroAtivo = btn.dataset.tipo;
    renderizarCards();
  });
}

function configurarBusca() {
  document.getElementById('campoBusca').addEventListener('input', e => {
    buscaAtiva = e.target.value.toLowerCase().trim();
    renderizarCards();
  });
}

function configurarModal() {
  const overlay = document.getElementById('overlayDetalhe');
  document.getElementById('btnFecharDetalhe').addEventListener('click',  () => overlay.classList.remove('visivel'));
  document.getElementById('btnFecharDetalhe2').addEventListener('click', () => overlay.classList.remove('visivel'));
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.classList.remove('visivel'); });
}

function configurarCliques() {
  document.getElementById('gradeNoticias').addEventListener('click', e => {
    const card = e.target.closest('.card-noticia');
    if (!card) return;
    const noticia = todasNoticias.find(n => n.id === parseInt(card.dataset.id));
    if (noticia) abrirDetalhe(noticia);
  });
}

async function inicializar() {
  try {
    const res = await fetch(`${API}/noticias`);
    todasNoticias = await res.json();
  } catch { todasNoticias = []; }

  renderizarCards();
  configurarFiltros();
  configurarBusca();
  configurarModal();
  configurarCliques();
}

inicializar();
