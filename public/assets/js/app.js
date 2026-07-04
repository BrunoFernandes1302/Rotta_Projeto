const API = 'http://localhost:3000';

const secaoAtual = { nome: 'noticias' };
let noticiasCarregadas = [];
let mapaGlobal = null;
let marcadoresPostos = [];

const categorias = [
  { id: 'transito',   titulo: 'Acidentes e Trânsito',  tipos: ['acidente', 'lentidao'], cor: '#EF4444' },
  { id: 'obras',      titulo: 'Obras e Eventos',        tipos: ['obra', 'evento'],       cor: '#F97316' },
  { id: 'transporte', titulo: 'Transporte Público',     tipos: ['transporte'],           cor: '#6366F1' },
  { id: 'outros',     titulo: 'Outras Informações',     tipos: ['ciclovia', 'alagamento'], cor: '#22C55E' },
];

const configTipo = {
  acidente:   { label: 'Acidente',    cor: '#EF4444' },
  lentidao:   { label: 'Lentidão',   cor: '#EAB308' },
  obra:       { label: 'Obra',        cor: '#F97316' },
  evento:     { label: 'Evento',      cor: '#22C55E' },
  transporte: { label: 'Transporte',  cor: '#6366F1' },
  ciclovia:   { label: 'Ciclovia',    cor: '#3B82F6' },
  alagamento: { label: 'Alagamento',  cor: '#6366F1' },
};

const icones = {
  acidente: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h3.93a2 2 0 0 1 1.66.9l.82 1.2a2 2 0 0 0 1.66.9H19a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2"/><circle cx="8" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>`,
  lentidao: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  obra: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
  evento: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  transporte: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="14" rx="2"/><path d="M6 20h2M16 20h2M2 10h20M7 4v6M17 4v6"/><circle cx="6.5" cy="17" r="1"/><circle cx="17.5" cy="17" r="1"/></svg>`,
  alagamento: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
  ciclovia: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/></svg>`,
  padrao: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
};

const svgIconeStatAcidente = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
const svgIconeStatObra     = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`;
const svgIconeStatLentidao = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
const svgIconeStatAlerta   = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`;

const svgPin   = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`;
const svgRelogio = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;

async function carregarIncidentes() {
  try {
    const res = await fetch(`${API}/incidentes`);
    return await res.json();
  } catch { return []; }
}

async function carregarNoticias() {
  try {
    const res = await fetch(`${API}/noticias`);
    return await res.json();
  } catch { return []; }
}

function iniciarMapa(incidentes) {
  mapaGlobal = L.map('mapa').setView([-23.5505, -46.6333], 12);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
  }).addTo(mapaGlobal);

  const coresMarker = {
    acidente:   '#EF4444',
    obra:       '#F97316',
    lentidao:   '#EAB308',
    alagamento: '#6366F1',
  };

  incidentes.forEach(inc => {
    if (!inc.lat || !inc.lng) return;
    const cor = coresMarker[inc.tipo] || '#3B82F6';

    const marcador = L.circleMarker([inc.lat, inc.lng], {
      radius: 11,
      fillColor: cor,
      color: '#fff',
      weight: 2.5,
      opacity: 1,
      fillOpacity: 0.9,
    }).addTo(mapaGlobal);

    marcador.bindPopup(`
      <strong style="font-size:13px">${inc.titulo}</strong><br>
      <span style="color:#6B7280;font-size:12px">${inc.local} · ${inc.tempo}</span>
    `);

    marcador.on('click', () => abrirPainelIncidente(inc));
  });
}

function renderizarStats(incidentes) {
  const config = [
    { rotulo: 'Incidentes Ativos',  cor: '#EF4444', fundo: '#FEF2F2', icone: svgIconeStatAcidente, tipos: ['acidente'] },
    { rotulo: 'Obras em Andamento', cor: '#F97316', fundo: '#FFF7ED', icone: svgIconeStatObra,     tipos: ['obra'] },
    { rotulo: 'Pontos de Lentidão', cor: '#EAB308', fundo: '#FEFCE8', icone: svgIconeStatLentidao, tipos: ['lentidao'] },
    { rotulo: 'Alertas Hoje',       cor: '#6366F1', fundo: '#EEF2FF', icone: svgIconeStatAlerta,   tipos: ['alagamento', 'acidente', 'lentidao'] },
  ];

  document.getElementById('statsContainer').innerHTML = config.map(s => {
    const numero = incidentes.filter(i => s.tipos.includes(i.tipo)).length;
    return `
      <div class="stat-card">
        <div class="stat-icone" style="background:${s.fundo}; color:${s.cor}">${s.icone}</div>
        <div class="stat-info">
          <div class="numero" style="color:${s.cor}">${numero}</div>
          <div class="rotulo">${s.rotulo}</div>
        </div>
      </div>`;
  }).join('');
}

function abrirPainelIncidente(incidente) {
  const painel   = document.getElementById('painelIncidente');
  const cfg      = configTipo[incidente.tipo] || { label: incidente.tipo, cor: '#3B82F6' };
  const mapaTag  = {
    obra:       'tag-obra',
    acidente:   'tag-acidente',
    lentidao:   'tag-lentidao',
    alagamento: 'tag-alagamento',
    evento:     'tag-evento',
    transporte: 'tag-transporte',
  };

  document.getElementById('painelTag').className = `painel-tag ${mapaTag[incidente.tipo] || 'tag-obra'}`;
  document.getElementById('painelTag').textContent        = cfg.label;
  document.getElementById('painelTitulo').textContent     = incidente.titulo;
  document.getElementById('painelLocal').textContent      = incidente.local;
  document.getElementById('painelTempo').textContent      = incidente.tempo;
  document.getElementById('painelDescricao').textContent  = incidente.descricao;

  painel.classList.add('visivel');
}

function fecharPainelIncidente() {
  document.getElementById('painelIncidente').classList.remove('visivel');
}

function renderizarNoticias(noticias) {
  const lateral = document.getElementById('conteudoLateral');

  if (!noticias.length) {
    lateral.innerHTML = `<div class="conteudo-vazio"><p>Nenhuma notícia disponível</p></div>`;
    return;
  }

  const cabecalho = `
    <div class="lateral-cabecalho">
      <h3>Notícias e Alertas</h3>
      <a href="noticias.html">Ver todas</a>
    </div>
    <p class="lateral-subtitulo">Fique atualizado sobre eventos, obras e alertas. Clique para ver detalhes.</p>`;

  const secoes = categorias.map(cat => {
    const itens = noticias.filter(n => cat.tipos.includes(n.tipo));
    if (!itens.length) return '';

    const cards = itens.map(n => {
      const icone = icones[n.tipo] || icones.padrao;
      const local = n.local ? `<span class="card-lateral-local">${svgPin} ${n.local}</span>` : '';
      return `
        <div class="card-lateral" style="border-left-color:${cat.cor}" data-id="${n.id}">
          <div class="card-lateral-icone" style="color:${cat.cor}">${icone}</div>
          <div class="card-lateral-corpo">
            <span class="card-lateral-tipo">${configTipo[n.tipo]?.label || n.tipo}</span>
            <strong class="card-lateral-titulo">${n.titulo}</strong>
            <p class="card-lateral-desc">${n.descricao}</p>
            <div class="card-lateral-rodape">
              ${local}
              <span class="noticia-tempo">${svgRelogio} ${n.tempo}</span>
            </div>
          </div>
        </div>`;
    }).join('');

    return `<div class="secao-categoria">
      <div class="secao-categoria-titulo">${cat.titulo}</div>
      ${cards}
    </div>`;
  }).join('');

  lateral.innerHTML = cabecalho + secoes;
}

function renderizarRotaPlanejador() {
  const lateral = document.getElementById('conteudoLateral');
  lateral.innerHTML = `
    <div class="lateral-cabecalho">
      <h3>Rota Mais Rápida</h3>
    </div>
    <p class="lateral-subtitulo">Calcule a rota mais rápida evitando congestionamentos e acidentes. Adicione múltiplos destinos.</p>
    
    <div class="rota-planejador">
      <div class="rota-planejador-topo">
        <h2>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
          Planejador de Rota
        </h2>
      </div>

      <form id="formRota" class="rota-formulario">
        
        <!-- Campo Origem -->
        <div class="rota-campo-grupo">
          <label for="inputOrigem" class="rota-label">
            Origem
            <span class="rota-obrigatorio">*</span>
          </label>
          <input 
            type="text" 
            id="inputOrigem" 
            class="rota-input" 
            placeholder="Digite o endereço de partida"
            required
          />
        </div>

        <!-- Campos de Destinos -->
        <div id="destinosContainer">
          <div class="rota-campo-grupo">
            <label for="inputDestino0" class="rota-label">Destino</label>
            <input 
              type="text" 
              id="inputDestino0" 
              class="rota-input" 
              placeholder="Digite o endereço do destino"
            />
          </div>
        </div>

        <!-- Botão Adicionar Destino -->
        <button type="button" id="btnAdicionarDestino" class="rota-btn-adicionar">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Adicionar Destino
        </button>

        <!-- Botão Calcular Rota -->
        <button type="submit" class="rota-btn-calcular">
          Calcular Rota
        </button>

      </form>
    </div>
  `;

  // Configurar eventos do formulário
  configurarFormularioRota();
}

function carregarPostos() {
  return fetch(`${API}/postos`)
    .then(res => res.ok ? res.json() : [])
    .catch(() => []);
}

function calcularMedias(postos) {
  if (!postos.length) return { gasolina: 0, etanol: 0, diesel: 0 };
  const soma = postos.reduce((acc, posto) => ({
    gasolina: acc.gasolina + posto.precos.gasolina,
    etanol:   acc.etanol   + posto.precos.etanol,
    diesel:   acc.diesel   + posto.precos.diesel,
  }), { gasolina: 0, etanol: 0, diesel: 0 });

  return {
    gasolina: soma.gasolina / postos.length,
    etanol:   soma.etanol   / postos.length,
    diesel:   soma.diesel   / postos.length,
  };
}

function comparacao(preco, media) {
  const diff = preco - media;
  if (diff < -0.05) return 'abaixo';
  if (diff >  0.05) return 'acima';
  return 'media';
}

function svgIndicador(comp) {
  if (comp === 'abaixo') {
    return `<svg class="posto-indicador posto-indicador-abaixo" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>
    </svg>`;
  }
  if (comp === 'acima') {
    return `<svg class="posto-indicador posto-indicador-acima" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>
    </svg>`;
  }
  return `<span class="posto-indicador posto-indicador-media">—</span>`;
}

function renderizarPostosCards(postos, endereco = '') {
  const container = document.getElementById('resultadosPostos');
  if (!container) return;

  if (!postos.length) {
    container.innerHTML = `
      <div class="postos-sem-resultado">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <p>Nenhum posto encontrado nessa área.</p>
        <p>Tente outro endereço ou aumente o raio de busca.</p>
      </div>`;
    return;
  }

  const medias = calcularMedias(postos);

  const svgPin = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`;
  const svgRelogio = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
  const svgRuler = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;

  const cards = postos.map((p) => {
    const metaDist = p.distancia != null
      ? `<span class="posto-meta-item">${svgRuler} ${p.distancia.toFixed(1)} km</span>`
      : '';
    const metaHorario = p.horario
      ? `<span class="posto-meta-item">${svgRelogio} ${p.horario}</span>`
      : '';

    const compG = comparacao(p.precos.gasolina, medias.gasolina);
    const compE = comparacao(p.precos.etanol,   medias.etanol);
    const compD = comparacao(p.precos.diesel,   medias.diesel);

    const secaoPrecos = `
      <div class="posto-precos">
        <div class="posto-preco-item">
          <span class="posto-preco-label">Gasolina</span>
          <div class="posto-preco-linha">${svgIndicador(compG)}</div>
          <strong class="posto-preco-valor">R$ ${p.precos.gasolina.toFixed(2)}</strong>
        </div>
        <div class="posto-preco-divisor"></div>
        <div class="posto-preco-item">
          <span class="posto-preco-label">Etanol</span>
          <div class="posto-preco-linha">${svgIndicador(compE)}</div>
          <strong class="posto-preco-valor">R$ ${p.precos.etanol.toFixed(2)}</strong>
        </div>
        <div class="posto-preco-divisor"></div>
        <div class="posto-preco-item">
          <span class="posto-preco-label">Diesel</span>
          <div class="posto-preco-linha">${svgIndicador(compD)}</div>
          <strong class="posto-preco-valor">R$ ${p.precos.diesel.toFixed(2)}</strong>
        </div>
      </div>`;

    return `
      <div class="posto-card">
        <div class="posto-card-topo">
          <div class="posto-icone-circulo">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 22V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v14"/>
              <path d="M14 9h2a2 2 0 0 1 2 2v5a1 1 0 0 0 2 0v-8l-2-2"/>
              <rect x="3" y="11" width="12" height="4"/>
            </svg>
          </div>
          <div class="posto-info-principal">
            <strong class="posto-nome">${p.nome}</strong>
            <div class="posto-meta-lista">
              <span class="posto-meta-item">${svgPin} ${p.endereco}</span>
              ${metaDist}
              ${metaHorario}
            </div>
          </div>
        </div>
        ${secaoPrecos}
      </div>`;
  }).join('');

  container.innerHTML = `
    <div class="postos-resultado-header">
      <span>${postos.length} posto${postos.length !== 1 ? 's' : ''} encontrado${postos.length !== 1 ? 's' : ''}${endereco ? ` próximo a <strong>${endereco}</strong>` : ''}</span>
      <span class="postos-ordenado-label">Ordenados por distância</span>
    </div>
    ${cards}`;
}

async function geocodificarEndereco(endereco) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&q=${encodeURIComponent(endereco + ', Brasil')}&limit=1`;
  const res = await fetch(url, { headers: { 'Accept-Language': 'pt-BR,pt;q=0.9' } });
  const dados = await res.json();
  if (!dados.length) return null;
  const a = dados[0].address || {};
  const cidade = a.city || a.town || a.municipality || a.county || '';
  return { lat: parseFloat(dados[0].lat), lng: parseFloat(dados[0].lon), cidade };
}

async function buscarPostosOSM(lat, lng, raioKm) {
  const raioM = raioKm * 1000;
  const query = `[out:json][timeout:10];node["amenity"="fuel"](around:${raioM},${lat},${lng});out body qt;`;
  const url = `https://overpass.kumi.systems/api/interpreter?data=${encodeURIComponent(query)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Overpass ${res.status}`);
  const dados = await res.json();
  return dados.elements || [];
}

function calcularDistancia(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function normalizarPostoOSM(no, latBase, lngBase, cidadeBase = '') {
  const tags = no.tags || {};
  const dist = calcularDistancia(latBase, lngBase, no.lat, no.lon);

  const rua = tags['addr:street'] || tags['addr:place'] || '';
  const numero = tags['addr:housenumber'] || '';
  const bairro = tags['addr:suburb'] || tags['addr:neighbourhood'] || tags['addr:district'] || '';
  const cidade = tags['addr:city'] || tags['addr:town'] || tags['addr:municipality'] || '';
  const endFull = tags['addr:full'] || '';

  let endereco;
  if (endFull) {
    endereco = endFull;
  } else {
    const partes = [rua, numero, bairro || cidade].filter(Boolean);
    endereco = partes.length ? partes.join(', ') : (cidadeBase || 'Endereço não informado');
  }

  // Variação determinística por ID: mesmo posto → mesmo preço sempre
  const seed = no.id % 100;
  const varG = ((seed * 37) % 61 - 30) / 100;       // ±0,30
  const varE = ((seed * 53) % 61 - 30) / 100;
  const varD = ((seed * 71) % 61 - 30) / 100;

  // Médias nacionais Brasil 2025 (ANP)
  const precos = {
    gasolina: parseFloat((5.89 + varG).toFixed(2)),
    etanol:   parseFloat((4.15 + varE).toFixed(2)),
    diesel:   parseFloat((6.09 + varD).toFixed(2)),
  };

  return {
    id: no.id,
    nome: tags.name || tags.brand || 'Posto de Combustível',
    endereco,
    horario: tags.opening_hours || null,
    distancia: Math.round(dist * 10) / 10,
    lat: no.lat,
    lng: no.lon,
    precos,
  };
}


function atualizarMapaPostos(coords, raioKm, postos) {
  if (!mapaGlobal) return;
  marcadoresPostos.forEach(m => mapaGlobal.removeLayer(m));
  marcadoresPostos = [];

  const zoom = raioKm <= 2 ? 15 : raioKm <= 6 ? 14 : 13;
  mapaGlobal.setView([coords.lat, coords.lng], zoom);

  const circulo = L.circle([coords.lat, coords.lng], {
    radius: raioKm * 1000,
    color: '#3B82F6',
    fillColor: '#3B82F6',
    fillOpacity: 0.06,
    weight: 2,
    dashArray: '6 4',
  }).addTo(mapaGlobal);
  marcadoresPostos.push(circulo);

  postos.forEach(p => {
    if (!p.lat || !p.lng) return;
    const m = L.circleMarker([p.lat, p.lng], {
      radius: 9,
      fillColor: '#22C55E',
      color: '#fff',
      weight: 2,
      opacity: 1,
      fillOpacity: 0.9,
    }).addTo(mapaGlobal);
    m.bindPopup(`
      <strong style="font-size:13px">${p.nome}</strong><br>
      <span style="color:#6B7280;font-size:12px">${p.endereco}</span><br>
      <span style="color:#6B7280;font-size:12px">${p.distancia.toFixed(1)} km de distância</span>
    `);
    marcadoresPostos.push(m);
  });
}

async function renderizarPostos() {
  const lateral = document.getElementById('conteudoLateral');
  lateral.innerHTML = `
    <div class="lateral-cabecalho">
      <h3>Postos de Gasolina</h3>
    </div>
    <p class="lateral-subtitulo">Compare preços e horários de funcionamento dos postos próximos.</p>

    <form id="formBuscarPostos" class="rota-formulario">
      <div class="rota-campo-grupo">
        <label for="inputEndereco" class="rota-label postos-label-endereco">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
          </svg>
          Seu Endereço
        </label>
        <input type="text" id="inputEndereco" class="rota-input" placeholder="Digite um bairro ou nome de posto" />
      </div>
      <div class="rota-campo-grupo">
        <label class="rota-label">Raio de Busca: <span id="valorRaio" class="postos-raio-destaque">5 km</span></label>
        <input type="range" id="sliderRaio" min="1" max="10" value="5" class="postos-slider" />
        <div class="postos-raio-limites"><span>1 km</span><span>10 km</span></div>
      </div>
      <button type="submit" class="rota-btn-calcular postos-btn-buscar-icon">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        Buscar Postos
      </button>
      <button type="button" id="btnLimparBusca" class="postos-btn-limpar">Limpar Busca</button>
    </form>

    <div class="postos-legenda-card">
      <span class="postos-legenda-titulo">Legenda de Preços:</span>
      <div class="postos-legenda-itens">
        <span class="postos-legenda-item">
          <svg class="posto-indicador-abaixo" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>
          </svg>
          Abaixo da média
        </span>
        <span class="postos-dash">—</span>
        <span class="postos-legenda-item">Na média</span>
        <span class="postos-legenda-item">
          <svg class="posto-indicador-acima" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>
          </svg>
          Acima da média
        </span>
      </div>
    </div>

    <div id="resultadosPostos"></div>
  `;

  const slider = document.getElementById('sliderRaio');
  const valorRaio = document.getElementById('valorRaio');
  slider.addEventListener('input', () => {
    valorRaio.textContent = `${slider.value} km`;
  });

  document.getElementById('btnLimparBusca').addEventListener('click', () => {
    document.getElementById('inputEndereco').value = '';
    slider.value = 5;
    valorRaio.textContent = '5 km';
    document.getElementById('resultadosPostos').innerHTML = '';
    marcadoresPostos.forEach(m => mapaGlobal && mapaGlobal.removeLayer(m));
    marcadoresPostos = [];
  });

  document.getElementById('formBuscarPostos').addEventListener('submit', async (e) => {
    e.preventDefault();
    const endereco = document.getElementById('inputEndereco').value.trim();
    const raio = Number(slider.value);
    const container = document.getElementById('resultadosPostos');

    container.innerHTML = `
      <div class="postos-carregando">
        <div class="postos-spinner"></div>
        <p>Buscando postos próximos a "${endereco}"...</p>
      </div>`;

    try {
      const coords = await geocodificarEndereco(endereco);
      if (!coords) {
        container.innerHTML = `
          <div class="postos-sem-resultado">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <p>Endereço não encontrado.</p>
            <p>Tente ser mais específico, ex: "Av. Afonso Pena, Belo Horizonte".</p>
          </div>`;
        return;
      }

      const elementos = await buscarPostosOSM(coords.lat, coords.lng, raio);
      const postos = elementos
        .map(no => normalizarPostoOSM(no, coords.lat, coords.lng, coords.cidade))
        .sort((a, b) => a.distancia - b.distancia);

      atualizarMapaPostos(coords, raio, postos);
      renderizarPostosCards(postos, endereco);
    } catch (err) {
      console.error('[Postos] Erro na busca:', err);
      container.innerHTML = `
        <div class="postos-sem-resultado">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <p>Erro ao buscar postos.</p>
          <p>Verifique sua conexão e tente novamente.</p>
        </div>`;
    }
  });
}

function configurarFormularioRota() {
  const container = document.getElementById('destinosContainer');
  let contadorDestinos = 1;

  document.getElementById('btnAdicionarDestino').addEventListener('click', (e) => {
    e.preventDefault();
    const novoDestino = document.createElement('div');
    novoDestino.className = 'rota-campo-grupo';
    novoDestino.innerHTML = `
      <label for="inputDestino${contadorDestinos}" class="rota-label">Destino</label>
      <input 
        type="text" 
        id="inputDestino${contadorDestinos}" 
        class="rota-input" 
        placeholder="Digite o endereço do destino"
      />
    `;
    container.appendChild(novoDestino);
    contadorDestinos++;
  });

  document.getElementById('formRota').addEventListener('submit', (e) => {
    e.preventDefault();
    const origem = document.getElementById('inputOrigem').value.trim();
    
    if (!origem) {
      alert('Por favor, insira um endereço de origem.');
      return;
    }

    const destinos = Array.from(document.querySelectorAll('[id^="inputDestino"]'))
      .map(input => input.value.trim())
      .filter(val => val);

    if (destinos.length === 0) {
      alert('Por favor, insira pelo menos um destino.');
      return;
    }

    console.log('Calculando rota de:', origem, 'para:', destinos);
    alert(`Rota calculada: ${origem} → ${destinos.join(' → ')}`);
  });
}

function renderizarConteudoVazio(secao) {
  const textos = {
    postos:  { titulo: 'Postos',       desc: 'Postos de gasolina disponíveis em breve.' },
  };
  const info = textos[secao] || { titulo: secao, desc: 'Em desenvolvimento.' };
  document.getElementById('conteudoLateral').innerHTML = `
    <div class="conteudo-vazio">
      <p><strong>${info.titulo}</strong></p>
      <p style="margin-top:6px">${info.desc}</p>
    </div>`;
}

function configurarNavegacao() {
  document.querySelectorAll('.btn-nav').forEach(btn => {
    btn.addEventListener('click', () => {
      const secao = btn.dataset.secao;

      if (secao === 'onibus') {
        document.querySelectorAll('.btn-nav').forEach(b => b.classList.remove('ativo'));
        btn.classList.add('ativo');
        secaoAtual.nome = secao;
        renderizarOnibus();
        return;
      }

      if (secao === 'rota') {
        document.querySelectorAll('.btn-nav').forEach(b => b.classList.remove('ativo'));
        btn.classList.add('ativo');
        secaoAtual.nome = secao;
        renderizarRotaPlanejador();
        return;
      }

      if (secao === 'postos') {
        document.querySelectorAll('.btn-nav').forEach(b => b.classList.remove('ativo'));
        btn.classList.add('ativo');
        secaoAtual.nome = secao;
        renderizarPostos();
        return;
      }

      document.querySelectorAll('.btn-nav').forEach(b => b.classList.remove('ativo'));
      btn.classList.add('ativo');
      secaoAtual.nome = secao;
      secaoAtual.nome === 'noticias'
        ? renderizarNoticias(noticiasCarregadas)
        : renderizarConteudoVazio(secaoAtual.nome);
    });
  });
}

// Configura navegação imediatamente — não depende do carregamento da API
configurarNavegacao();

function configurarModal() {
  const overlay = document.getElementById('overlayReportar');
  document.getElementById('btnReportar').addEventListener('click', () => overlay.classList.add('visivel'));
  document.getElementById('btnFecharModal').addEventListener('click', () => overlay.classList.remove('visivel'));
  document.getElementById('btnCancelarModal').addEventListener('click', () => overlay.classList.remove('visivel'));
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.classList.remove('visivel'); });

  document.getElementById('btnEnviarReporte').addEventListener('click', async () => {
    const tipo  = document.getElementById('tipoIncidente').value;
    const local = document.getElementById('localIncidente').value.trim();
    const desc  = document.getElementById('descIncidente').value.trim();

    if (!tipo || !local || !desc) { alert('Preencha todos os campos.'); return; }

    try {
      await fetch(`${API}/incidentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipo, titulo: `${configTipo[tipo]?.label || tipo} reportado`, local, tempo: 'agora mesmo', descricao: desc, severidade: 'media' }),
      });
      overlay.classList.remove('visivel');
      ['tipoIncidente', 'localIncidente', 'descIncidente'].forEach(id => document.getElementById(id).value = '');
      alert('Informação enviada!');
    } catch { alert('Erro ao enviar. Tente novamente.'); }
  });
}

document.getElementById('btnFecharPainel').addEventListener('click', fecharPainelIncidente);

async function inicializar() {
  const [incidentes, noticias] = await Promise.all([carregarIncidentes(), carregarNoticias()]);
  noticiasCarregadas = noticias;

  iniciarMapa(incidentes);
  renderizarStats(incidentes);
  renderizarNoticias(noticias);
  configurarModal();

  document.getElementById('conteudoLateral').addEventListener('click', e => {
    const card = e.target.closest('.card-lateral');
    if (!card) return;
    const id = parseInt(card.dataset.id);
    const noticia = noticiasCarregadas.find(n => n.id === id);
    if (!noticia) return;

    const incidente = incidentes.find(i => i.tipo === noticia.tipo) || {
      tipo: noticia.tipo, titulo: noticia.titulo,
      local: noticia.local || 'Local não informado',
      tempo: noticia.tempo, descricao: noticia.descricao, severidade: noticia.severidade,
    };
    abrirPainelIncidente(incidente);
  });
}

inicializar();
