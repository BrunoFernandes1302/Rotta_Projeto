// Mock Data
const mockBusStops = [
    {
        id: '1',
        name: 'Av. Paulista (Sentido Consolação)',
        address: 'Av. Paulista, 1578 - Próximo ao MASP',
        distance: '200m',
        routes: [
            { number: '107M', name: 'Terminal Pinheiros', nextArrival: '3 min' },
            { number: '209P', name: 'Praça da República', nextArrival: '8 min' },
            { number: '5175-10', name: 'Lapa', nextArrival: '12 min' },
        ],
    },
    {
        id: '2',
        name: 'Rua da Consolação',
        address: 'R. da Consolação, 2456',
        distance: '450m',
        routes: [
            { number: '875T-10', name: 'Terminal Bandeira', nextArrival: '5 min' },
            { number: '107M', name: 'Terminal Pinheiros', nextArrival: '15 min' },
        ],
    },
    {
        id: '3',
        name: 'Shopping Iguatemi',
        address: 'Av. Brigadeiro Faria Lima, 2232',
        distance: '1.2km',
        routes: [
            { number: '875P-10', name: 'Metrô Vila Madalena', nextArrival: '6 min' },
            { number: '875A-41', name: 'Terminal Pinheiros', nextArrival: '10 min' },
        ],
    },
];

const mockBestRoutes = [
    {
        from: 'Av. Paulista',
        to: 'Terminal Pinheiros',
        duration: '25 min',
        distance: '8 km',
        transfers: 0,
        lines: ['107M'],
    },
    {
        from: 'Av. Paulista',
        to: 'Praça da República',
        duration: '18 min',
        distance: '5 km',
        transfers: 1,
        lines: ['209P', 'Metrô Linha Verde'],
    },
    {
        from: 'Av. Paulista',
        to: 'Shopping Iguatemi',
        duration: '35 min',
        distance: '12 km',
        transfers: 2,
        lines: ['107M', '875T-10', '875P-10'],
    },
];


let selectedOnibusId = null;


function createRoutesList(routes) {
    const routesHTML = routes.map(route => `
        <div class="route-item">
            <div class="route-info">
                <div class="route-number">${route.number}</div>
                <span class="route-name">${route.name}</span>
            </div>
            <div class="route-time">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <span>${route.nextArrival}</span>
            </div>
        </div>
    `).join('');

    return `<div class="routes-list">${routesHTML}</div>`;
}

function createBusStopCard(stop) {
    const card = document.createElement('div');
    card.className = `bus-stop-card ${selectedOnibusId === stop.id ? 'active' : ''}`;
    card.dataset.id = stop.id;

    const routesHtml = selectedOnibusId === stop.id ? createRoutesList(stop.routes) : '';

    card.innerHTML = `
        <div class="stop-header">
            <div class="stop-info">
                <h4>${stop.name}</h4>
                <p class="stop-address">${stop.address}</p>
            </div>
            <span class="stop-distance">${stop.distance}</span>
        </div>
        ${routesHtml}
    `;

    card.addEventListener('click', () => {
        selectedOnibusId = selectedOnibusId === stop.id ? null : stop.id;
        renderBusStops();
    });

    return card;
}

function renderBusStops() {
    const container = document.getElementById('busStopsContainer');
    if (!container) return;

    container.innerHTML = '';
    mockBusStops.forEach(stop => {
        container.appendChild(createBusStopCard(stop));
    });
}

function createBestRouteCard(route) {
    const card = document.createElement('div');
    card.className = 'best-route-card';

    const linesHTML = route.lines.map(line => `<span class="route-line-badge">${line}</span>`).join('');

    const transfersHTML = route.transfers > 0 ? `
        <div class="route-transfers">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline>
                <polyline points="16 7 22 7 22 13"></polyline>
            </svg>
            ${route.transfers} ${route.transfers === 1 ? 'baldeação' : 'baldeações'}
        </div>
    ` : '';

    card.innerHTML = `
        <div class="route-header">
            <div class="route-locations">
                <div class="location-item">
                    <div class="location-dot origin"></div>
                    <span class="location-name">${route.from}</span>
                </div>
                <div class="route-divider"></div>
                <div class="location-item">
                    <div class="location-dot destination"></div>
                    <span class="location-name">${route.to}</span>
                </div>
            </div>
            <div class="route-duration-info">
                <div class="route-duration">${route.duration}</div>
                <div class="route-distance">${route.distance}</div>
            </div>
        </div>
        <div class="route-lines">
            <span class="route-lines-label">Linhas:</span>
            ${linesHTML}
        </div>
        ${transfersHTML}
    `;

    return card;
}

function renderBestRoutes() {
    const container = document.getElementById('bestRoutesContainer');
    if (!container) return;

    container.innerHTML = '';
    mockBestRoutes.forEach(route => {
        container.appendChild(createBestRouteCard(route));
    });
}


function renderizarOnibus() {
  const lateral = document.getElementById('conteudoLateral');
  if (!lateral) return;
  
  const cabecalho = `
    <div class="lateral-cabecalho">
      <h3>Central de Ônibus</h3>
    </div>
    <p class="lateral-subtitulo">Encontre pontos, horários e planeje sua viagem de transporte público.</p>`;


  const buscaHTML = `
    <div class="campo-busca" style="margin-bottom: 20px;">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
      </svg>
      <input type="text" id="inputBuscaOnibus" placeholder="Para onde você quer ir?" />
    </div>
  `;


  const acoesHTML = `
    <div class="onibus-acoes-rapidas">
      <button class="btn-acao-onibus">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path>
          <circle cx="12" cy="10" r="3"></circle>
        </svg>
        <span>Minha localização</span>
      </button>
      <button class="btn-acao-onibus">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
        </svg>
        <span>Favoritos</span>
      </button>
      <button class="btn-acao-onibus">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline>
          <polyline points="16 7 22 7 22 13"></polyline>
        </svg>
        <span>Rotas</span>
      </button>
      <button class="btn-acao-onibus">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="3"></circle>
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
        </svg>
        <span>Ajustes</span>
      </button>
    </div>
  `;


  const mapaHTML = `
    <div class="onibus-mini-mapa">
      <div class="map-gradient"></div>
      <div class="map-content">
        <svg class="map-icon-svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path>
          <circle cx="12" cy="10" r="3"></circle>
        </svg>
        <p style="font-size: 12px; color: var(--cinza-medio);">Mapa de pontos próximos</p>
      </div>
      <div class="marker" style="top: 20px; left: 40px;"></div>
      <div class="marker" style="top: 60px; right: 50px;"></div>
      <div class="marker" style="bottom: 40px; left: 80px;"></div>
    </div>
  `;


  const stopsHTML = mockBusStops.map(stop => {
    const routesHtml = selectedOnibusId === stop.id ? `
      <div class="routes-list-onibus">
        ${stop.routes.map(r => `
          <div class="route-item-onibus">
            <div class="route-info-onibus">
              <div class="route-number-onibus">${r.number}</div>
              <span class="route-name-onibus">${r.name}</span>
            </div>
            <div class="route-time-onibus">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              <span>${r.nextArrival}</span>
            </div>
          </div>
        `).join('')}
      </div>
    ` : '';

    return `
      <div class="bus-stop-card-onibus ${selectedOnibusId === stop.id ? 'active' : ''}" data-id="${stop.id}">
        <div class="stop-header-onibus">
          <div class="stop-info-onibus">
            <h4>${stop.name}</h4>
            <p class="stop-address-onibus">${stop.address}</p>
          </div>
          <span class="stop-distance-onibus">${stop.distance}</span>
        </div>
        ${routesHtml}
      </div>
    `;
  }).join('');

  const pontosSection = `
    <div class="secao-categoria">
      <div class="secao-categoria-titulo">Pontos de ônibus próximos</div>
      ${stopsHTML}
    </div>
  `;

  const routesHTML = mockBestRoutes.map(route => {
    const linesHTML = route.lines.map(line => `<span class="route-line-badge">${line}</span>`).join('');
    const transfersHTML = route.transfers > 0 ? `
      <div style="font-size: 11px; color: #d97706; margin-top: 6px; display: flex; align-items: center; gap: 4px;">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline>
          <polyline points="16 7 22 7 22 13"></polyline>
        </svg>
        ${route.transfers} ${route.transfers === 1 ? 'baldeação' : 'baldeações'}
      </div>
    ` : '';

    return `
      <div style="border: 1px solid var(--cinza-borda); border-radius: 10px; padding: 12px; margin-bottom: 10px; background-color: var(--branco);">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px;">
          <div style="flex: 1;">
            <div style="font-size: 12px; color: var(--cinza-escuro); display: flex; align-items: center; gap: 6px; margin-bottom: 4px; font-weight: 500;">
              <div style="width: 8px; height: 8px; background: var(--azul); border-radius: 50%;"></div>
              <span>${route.from}</span>
            </div>
            <div style="font-size: 12px; color: var(--cinza-escuro); display: flex; align-items: center; gap: 6px; font-weight: 500;">
              <div style="width: 8px; height: 8px; background: var(--vermelho); border-radius: 50%;"></div>
              <span>${route.to}</span>
            </div>
          </div>
          <div style="text-align: right; flex-shrink: 0;">
            <div style="font-size: 18px; font-weight: 700; color: var(--azul);">${route.duration}</div>
            <div style="font-size: 11px; color: var(--cinza-medio);">${route.distance}</div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
          <span style="font-size: 11px; color: var(--cinza-medio);">Linhas:</span>
          ${linesHTML}
        </div>
        ${transfersHTML}
      </div>
    `;
  }).join('');

  const rotasSection = `
    <div class="secao-categoria">
      <div class="secao-categoria-titulo">Melhores rotas de ônibus</div>
      ${routesHTML}
    </div>
  `;


  const precosSection = `
    <div class="secao-categoria">
      <div class="secao-categoria-titulo">Preço de passagem</div>
      <div class="onibus-card-preco">
        <div class="onibus-preco-item">
          <span class="onibus-preco-label">Inteira</span>
          <span class="onibus-preco-valor">R$ 5,00</span>
        </div>
        <div class="onibus-preco-item">
          <span class="onibus-preco-label">Meia-entrada</span>
          <span class="onibus-preco-valor">R$ 2,50</span>
        </div>
        <div class="onibus-preco-item">
          <span class="onibus-preco-label">Idoso (gratuito)</span>
          <span class="onibus-preco-valor onibus-preco-gratis">R$ 0,00</span>
        </div>
        <div class="onibus-nota-preco">
          * Preços válidos para São Paulo. Consulte integrações disponíveis.
        </div>
      </div>
    </div>
  `;

  // Botão Planejar
  const botaoPlanejar = `
    <button class="btn-primario" style="width: 100%; margin-top: 10px; display: flex; align-items: center; justify-content: center; gap: 8px;">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
      </svg>
      Planejar nova rota
    </button>
  `;

  lateral.innerHTML = cabecalho + buscaHTML + acoesHTML + mapaHTML + pontosSection + rotasSection + precosSection + botaoPlanejar;

 
  lateral.querySelectorAll('.bus-stop-card-onibus').forEach(card => {
    card.addEventListener('click', () => {
      const id = card.dataset.id;
      selectedOnibusId = selectedOnibusId === id ? null : id;
      renderizarOnibus();
    });
  });
}


function inicializarOnibusPagina() {
    renderBusStops();
    renderBestRoutes();


    const backButton = document.getElementById('backButton');
    if (backButton) {
        backButton.addEventListener('click', () => {
            window.history.back();
        });
    }


    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            console.log('Busca:', e.target.value);
        });
    }

    
    const planRouteButton = document.querySelector('.plan-route-button');
    if (planRouteButton) {
        planRouteButton.addEventListener('click', () => {
            alert('Abrir planejador de rota');
        });
    }

    // Quick action buttons
    const actionButtons = document.querySelectorAll('.action-button');
    actionButtons.forEach((button, index) => {
        button.addEventListener('click', () => {
            const actions = ['Localização atual', 'Linhas favoritas', 'Melhores rotas', 'Configurações'];
            alert(`Ação: ${actions[index]}`);
        });
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('busStopsContainer')) {
            inicializarOnibusPagina();
        }
    });
} else {
    if (document.getElementById('busStopsContainer')) {
        inicializarOnibusPagina();
    }
}

const mockDetalhesRota = {
  '1': {
    melhorOpcao: true,
    proximosHorarios: [
      { hora: '14:35', em: '15 min', status: 'atraso', statusLabel: 'Atraso 5 min' },
      { hora: '14:50', em: '30 min', status: 'ok', statusLabel: 'No horário' },
    ],
    duracao: '35 min',
    lotacao: 'Baixa',
    preco: 'R$ 5,00',
    baldeacoes: '2x',
    alertaAtraso: true,
    estatisticas: {
      tempoEspera: '15 min',
      confiabilidade: '76%',
      horarioPico: '18:00–20:00',
    },
  },
  '2': {
    melhorOpcao: false,
    proximosHorarios: [
      { hora: '14:40', em: '20 min', status: 'ok', statusLabel: 'No horário' },
      { hora: '15:00', em: '40 min', status: 'ok', statusLabel: 'No horário' },
    ],
    duracao: '28 min',
    lotacao: 'Média',
    preco: 'R$ 5,00',
    baldeacoes: '1x',
    alertaAtraso: false,
    estatisticas: {
      tempoEspera: '20 min',
      confiabilidade: '88%',
      horarioPico: '07:00–09:00',
    },
  },
  '3': {
    melhorOpcao: false,
    proximosHorarios: [
      { hora: '14:55', em: '35 min', status: 'ok', statusLabel: 'No horário' },
    ],
    duracao: '42 min',
    lotacao: 'Alta',
    preco: 'R$ 5,00',
    baldeacoes: '0x',
    alertaAtraso: false,
    estatisticas: {
      tempoEspera: '35 min',
      confiabilidade: '92%',
      horarioPico: '17:00–19:00',
    },
  },
};


let s2FiltroAtivo = 'todos';
let s2Ordenacao = 'rapido';
let s2StopExpandido = null;
let s2FavoritosIds = new Set();
let s2ChatMensagens = [];



function s2FiltrarStops(stops) {
  switch (s2FiltroAtivo) {
    case '15min':
      return stops.filter(s =>
        s.routes.some(r => parseInt(r.nextArrival) <= 15)
      );
    case 'direto':
      // Simula: paradas com linha sem baldeação (sem "Terminal" duplo)
      return stops.filter(s => s.routes.length >= 1);
    case 'baldeacao':
      return stops.filter(s => s.routes.length > 1);
    default:
      return stops;
  }
}

function s2OrdenarStops(stops) {
  const copia = [...stops];
  switch (s2Ordenacao) {
    case 'rapido':
      return copia.sort((a, b) => {
        const minA = Math.min(...a.routes.map(r => parseInt(r.nextArrival)));
        const minB = Math.min(...b.routes.map(r => parseInt(r.nextArrival)));
        return minA - minB;
      });
    case 'proximo':
      return copia.sort((a, b) => {
        const distA = parseFloat(a.distance.replace('km', '').replace('m', '')) * (a.distance.includes('km') ? 1000 : 1);
        const distB = parseFloat(b.distance.replace('km', '').replace('m', '')) * (b.distance.includes('km') ? 1000 : 1);
        return distA - distB;
      });
    default:
      return copia;
  }
}

// ── Renderização principal ──────────

function renderizarOnibusS2() {
  const lateral = document.getElementById('conteudoLateral');
  if (!lateral) return;

  const cabecalho = `
    <div class="lateral-cabecalho">
      <h3>Central de Ônibus</h3>
    </div>
    <p class="lateral-subtitulo">Encontre pontos, horários e planeje sua viagem de transporte público.</p>
  `;

  // 1. Busca
  const buscaHTML = `
    <div class="campo-busca" style="margin-bottom: 20px;">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
      <input type="text" id="inputBuscaOnibus" placeholder="Para onde você quer ir?" />
    </div>
  `;

  // 2. Assistente Inteligente de Rotas
  const assistenteHTML = `
    <div class="s2-assistente">
      <div class="s2-assistente-header">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="4" width="20" height="14" rx="2"/>
          <path d="M6 20h2M16 20h2M2 10h20M7 4v6M17 4v6"/>
          <circle cx="6.5" cy="17" r="1"/><circle cx="17.5" cy="17" r="1"/>
        </svg>
        <span>Assistente Inteligente de Rotas</span>
      </div>

      <div class="s2-chat-exemplos">
        <p class="s2-chat-exemplos-label">Pergunte algo como:</p>
        <ul>
          <li>"Quero ir para a Av. Paulista"</li>
          <li>"Qual ônibus vai para o Shopping?"</li>
          <li>"Próximo horário para o Centro"</li>
        </ul>
      </div>

      <div class="s2-chat-historico" id="s2ChatHistorico"></div>

      <div class="s2-chat-input-row">
        <input
          type="text"
          id="s2InputPergunta"
          class="s2-chat-input"
          placeholder="Digite sua pergunta aqui..."
        />
        <button class="s2-btn-enviar" id="s2BtnEnviar">Enviar</button>
      </div>
    </div>
  `;

  // 3. Ações rápidas
  const acoesHTML = `
    <div class="onibus-acoes-rapidas">
      <button class="btn-acao-onibus">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
          <circle cx="12" cy="10" r="3"/>
        </svg>
        <span>Minha localização</span>
      </button>
      <button class="btn-acao-onibus">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
        <span>Favoritos</span>
      </button>
      <button class="btn-acao-onibus">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
          <polyline points="16 7 22 7 22 13"/>
        </svg>
        <span>Rotas</span>
      </button>
      <button class="btn-acao-onibus">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="3"/>
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
        </svg>
        <span>Ajustes</span>
      </button>
    </div>
  `;

  // 4. Mini mapa
  const mapaHTML = `
    <div class="onibus-mini-mapa">
      <div class="map-gradient"></div>
      <div class="map-content">
        <svg class="map-icon-svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
          <circle cx="12" cy="10" r="3"/>
        </svg>
        <p style="font-size: 12px; color: var(--cinza-medio);">Mapa de pontos próximos</p>
      </div>
      <div class="marker" style="top: 20px; left: 40px;"></div>
      <div class="marker" style="top: 60px; right: 50px;"></div>
      <div class="marker" style="bottom: 40px; left: 80px;"></div>
    </div>
  `;

  // 5. Filtros Rápidos + Ordenação
  const filtrosHTML = `
    <div class="s2-filtros-wrap">
      <div class="s2-filtros-header">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
        </svg>
        <span>Filtros Rápidos</span>
      </div>
      <div class="s2-filtros-botoes">
        <button class="s2-filtro-btn ${s2FiltroAtivo === 'todos' ? 'ativo' : ''}" data-filtro="todos">Todos</button>
        <button class="s2-filtro-btn ${s2FiltroAtivo === '15min' ? 'ativo' : ''}" data-filtro="15min">Próximos 15min</button>
        <button class="s2-filtro-btn ${s2FiltroAtivo === 'direto' ? 'ativo' : ''}" data-filtro="direto">Direto</button>
        <button class="s2-filtro-btn ${s2FiltroAtivo === 'baldeacao' ? 'ativo' : ''}" data-filtro="baldeacao">Com Baldeação</button>
      </div>
      <div class="s2-ordenacao">
        <span class="s2-ordenacao-label">Ordenar por:</span>
        <select id="s2SelectOrdenacao" class="s2-select">
          <option value="rapido" ${s2Ordenacao === 'rapido' ? 'selected' : ''}>Mais Rápido</option>
          <option value="proximo" ${s2Ordenacao === 'proximo' ? 'selected' : ''}>Mais Próximo</option>
        </select>
      </div>
    </div>
  `;

  // 6. Cards de pontos com Expandir Detalhes
  const stopsFiltrados = s2OrdenarStops(s2FiltrarStops(mockBusStops));

  const stopsHTML = stopsFiltrados.map((stop, idx) => {
    const detalhes = mockDetalhesRota[stop.id];
    const expandido = s2StopExpandido === stop.id;
    const isFav = s2FavoritosIds.has(stop.id);

    // Badge "melhor opção"
    const badgeMelhor = detalhes?.melhorOpcao ? `
      <div class="s2-badge-melhor">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
        </svg>
        MELHOR OPÇÃO
      </div>
    ` : '';

    // Linhas básicas (sempre visíveis)
    const linhasBasicas = stop.routes.slice(0, expandido ? stop.routes.length : 2).map(r => `
      <div class="route-item-onibus">
        <div class="route-info-onibus">
          <div class="route-number-onibus">${r.number}</div>
          <span class="route-name-onibus">${r.name}</span>
        </div>
        <div class="route-time-onibus">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
          <span>${r.nextArrival}</span>
        </div>
      </div>
    `).join('');

    // Detalhes expandidos
    let expandidoHTML = '';
    if (expandido && detalhes) {
      const horariosHTML = detalhes.proximosHorarios.map(h => `
        <div class="s2-horario-item">
          <div class="s2-horario-esq">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
            <span class="s2-horario-hora">${h.hora}</span>
            <span class="s2-horario-em">(em ${h.em})</span>
          </div>
          <span class="s2-horario-status ${h.status === 'atraso' ? 'atraso' : 'ok'}">${h.statusLabel}</span>
        </div>
      `).join('');

      const alertaHTML = detalhes.alertaAtraso ? `
        <div class="s2-alerta-atraso">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          Linha com histórico de atrasos
        </div>
      ` : '';

      expandidoHTML = `
        <div class="s2-detalhes-bloco">
          <div class="s2-proximos-label">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
            Próximos Horários:
          </div>
          ${horariosHTML}
          ${alertaHTML}

          <div class="s2-info-grid">
            <div class="s2-info-item">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
                <polyline points="16 7 22 7 22 13"/>
              </svg>
              <span>Duração: <strong>${detalhes.duracao}</strong></span>
            </div>
            <div class="s2-info-item s2-info-lotacao">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
              <span>Lotação: <strong>${detalhes.lotacao}</strong></span>
            </div>
            <div class="s2-info-item">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="12" y1="2" x2="12" y2="22"/>
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
              </svg>
              <span>Preço: <strong>${detalhes.preco}</strong></span>
            </div>
            <div class="s2-info-item">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
                <polyline points="16 7 22 7 22 13"/>
              </svg>
              <span>Baldeação: <strong>${detalhes.baldeacoes}</strong></span>
            </div>
          </div>

          <div class="s2-acoes-card">
            <button class="s2-btn-acao-card s2-btn-mapa">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/>
                <line x1="8" y1="2" x2="8" y2="18"/>
                <line x1="16" y1="6" x2="16" y2="22"/>
              </svg>
              Mapa
            </button>
            <button class="s2-btn-acao-card s2-btn-salvar">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
              Salvar
            </button>
            <button class="s2-btn-acao-card s2-btn-alertar">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
              Alertar
            </button>
          </div>

          <div class="s2-estatisticas">
            <div class="s2-estat-titulo">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="20" x2="18" y2="10"/>
                <line x1="12" y1="20" x2="12" y2="4"/>
                <line x1="6" y1="20" x2="6" y2="14"/>
              </svg>
              Estatísticas da Rota
            </div>
            <div class="s2-estat-item">Tempo médio de espera: <strong>${detalhes.estatisticas.tempoEspera}</strong></div>
            <div class="s2-estat-item">Confiabilidade: <strong>${detalhes.estatisticas.confiabilidade} no horário</strong></div>
            <div class="s2-estat-item">Horário de pico: <strong>${detalhes.estatisticas.horarioPico}</strong></div>
          </div>

          <div class="s2-rodape-card">
            <button class="s2-btn-recolher" data-id="${stop.id}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
                <polyline points="16 7 22 7 22 13"/>
              </svg>
              Recolher Detalhes
            </button>
            <div class="s2-rodape-acoes">
              <button class="s2-btn-mini s2-btn-atualizar" data-id="${stop.id}">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="1 4 1 10 7 10"/>
                  <path d="M3.51 15a9 9 0 1 0 .49-4"/>
                </svg>
                Atualizar
              </button>
              <button class="s2-btn-mini s2-btn-compartilhar" data-id="${stop.id}">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                </svg>
                Compartilhar
              </button>
              <button class="s2-btn-mini s2-btn-favoritar ${isFav ? 'favoritado' : ''}" data-id="${stop.id}">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
                Favoritar
              </button>
            </div>
          </div>
        </div>
      `;
    }

    const btnExpandir = !expandido ? `
      <button class="s2-btn-expandir" data-id="${stop.id}">
        Expandir Detalhes
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </button>
    ` : '';

    return `
      <div class="bus-stop-card-onibus s2-stop-card ${expandido ? 'active' : ''}" data-id="${stop.id}">
        ${badgeMelhor}
        <div class="stop-header-onibus">
          <div class="stop-info-onibus">
            <h4>${stop.name}</h4>
            <p class="stop-address-onibus">${stop.address}</p>
          </div>
          <span class="stop-distance-onibus">${stop.distance}</span>
        </div>
        <div class="routes-list-onibus">
          ${linhasBasicas}
        </div>
        ${btnExpandir}
        ${expandidoHTML}
      </div>
    `;
  }).join('');

  const pontosSection = `
    <div class="secao-categoria">
      <div class="secao-categoria-titulo">Pontos de ônibus próximos</div>
      ${stopsHTML || '<p style="font-size:12px;color:var(--cinza-medio);padding:8px 0;">Nenhum ponto encontrado para este filtro.</p>'}
    </div>
  `;

  // 7. Melhores rotas (mantém o visual da Sprint 1 + badge na melhor)
  const routesHTML = mockBestRoutes.map((route, idx) => {
    const linesHTML = route.lines.map(line => `<span class="route-line-badge">${line}</span>`).join('');
    const transfersHTML = route.transfers > 0 ? `
      <div style="font-size: 11px; color: #d97706; margin-top: 6px; display: flex; align-items: center; gap: 4px;">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
          <polyline points="16 7 22 7 22 13"/>
        </svg>
        ${route.transfers} ${route.transfers === 1 ? 'baldeação' : 'baldeações'}
      </div>
    ` : '';

    return `
      <div style="border: 1px solid var(--cinza-borda); border-radius: 10px; padding: 12px; margin-bottom: 10px; background-color: var(--branco); position: relative;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px;">
          <div style="flex: 1;">
            <div style="font-size: 12px; color: var(--cinza-escuro); display: flex; align-items: center; gap: 6px; margin-bottom: 4px; font-weight: 500;">
              <div style="width: 8px; height: 8px; background: var(--azul); border-radius: 50%;"></div>
              <span>${route.from}</span>
            </div>
            <div style="font-size: 12px; color: var(--cinza-escuro); display: flex; align-items: center; gap: 6px; font-weight: 500;">
              <div style="width: 8px; height: 8px; background: var(--vermelho); border-radius: 50%;"></div>
              <span>${route.to}</span>
            </div>
          </div>
          <div style="text-align: right; flex-shrink: 0;">
            <div style="font-size: 18px; font-weight: 700; color: var(--azul);">${route.duration}</div>
            <div style="font-size: 11px; color: var(--cinza-medio);">${route.distance}</div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
          <span style="font-size: 11px; color: var(--cinza-medio);">Linhas:</span>
          ${linesHTML}
        </div>
        ${transfersHTML}
      </div>
    `;
  }).join('');

  const rotasSection = `
    <div class="secao-categoria">
      <div class="secao-categoria-titulo">Melhores rotas de ônibus</div>
      ${routesHTML}
    </div>
  `;

  // 8. Preços
  const precosSection = `
    <div class="secao-categoria">
      <div class="secao-categoria-titulo">Preço de passagem</div>
      <div class="onibus-card-preco">
        <div class="onibus-preco-item">
          <span class="onibus-preco-label">Inteira</span>
          <span class="onibus-preco-valor">R$ 5,00</span>
        </div>
        <div class="onibus-preco-item">
          <span class="onibus-preco-label">Meia-entrada</span>
          <span class="onibus-preco-valor">R$ 2,50</span>
        </div>
        <div class="onibus-preco-item">
          <span class="onibus-preco-label">Idoso (gratuito)</span>
          <span class="onibus-preco-valor onibus-preco-gratis">R$ 0,00</span>
        </div>
        <div class="onibus-nota-preco">
          * Preços válidos para São Paulo. Consulte integrações disponíveis.
        </div>
      </div>
    </div>
  `;

  // 9. Botão Planejar
  const botaoPlanejar = `
    <button class="btn-primario" style="width: 100%; margin-top: 10px; display: flex; align-items: center; justify-content: center; gap: 8px;">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polygon points="3 11 22 2 13 21 11 13 3 11"/>
      </svg>
      Planejar nova rota
    </button>
  `;

  lateral.innerHTML =
    cabecalho +
    buscaHTML +
    assistenteHTML +
    acoesHTML +
    mapaHTML +
    filtrosHTML +
    pontosSection +
    rotasSection +
    precosSection +
    botaoPlanejar;

  // ── Event listeners ──────────────────────────────────────

  // Filtros
  lateral.querySelectorAll('.s2-filtro-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      s2FiltroAtivo = btn.dataset.filtro;
      renderizarOnibusS2();
    });
  });

  // Ordenação
  const selectOrdenacao = lateral.querySelector('#s2SelectOrdenacao');
  if (selectOrdenacao) {
    selectOrdenacao.addEventListener('change', e => {
      s2Ordenacao = e.target.value;
      renderizarOnibusS2();
    });
  }

  // Expandir detalhes
  lateral.querySelectorAll('.s2-btn-expandir').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const id = btn.dataset.id;
      s2StopExpandido = s2StopExpandido === id ? null : id;
      renderizarOnibusS2();
    });
  });

  // Recolher detalhes
  lateral.querySelectorAll('.s2-btn-recolher').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      s2StopExpandido = null;
      renderizarOnibusS2();
    });
  });

  // Atualizar
  lateral.querySelectorAll('.s2-btn-atualizar').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      btn.textContent = '✓ Atualizado';
      btn.style.color = '#16a34a';
      setTimeout(() => renderizarOnibusS2(), 1200);
    });
  });

  // Compartilhar
  lateral.querySelectorAll('.s2-btn-compartilhar').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const id = btn.dataset.id;
      const stop = mockBusStops.find(s => s.id === id);
      if (navigator.share) {
        navigator.share({ title: stop?.name, text: `Ponto: ${stop?.name} — ${stop?.address}` });
      } else {
        alert(`Compartilhar: ${stop?.name}`);
      }
    });
  });

  // Favoritar
  lateral.querySelectorAll('.s2-btn-favoritar').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const id = btn.dataset.id;
      if (s2FavoritosIds.has(id)) {
        s2FavoritosIds.delete(id);
      } else {
        s2FavoritosIds.add(id);
      }
      renderizarOnibusS2();
    });
  });

  // Mapa / Salvar / Alertar (ações dentro do card expandido)
  lateral.querySelectorAll('.s2-btn-mapa').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      alert('Abrir no mapa');
    });
  });
  lateral.querySelectorAll('.s2-btn-salvar').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      alert('Rota salva nos favoritos!');
    });
  });
  lateral.querySelectorAll('.s2-btn-alertar').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      alert('Alerta de horário ativado!');
    });
  });

  // Assistente — Enviar
  const btnEnviar = lateral.querySelector('#s2BtnEnviar');
  const inputPergunta = lateral.querySelector('#s2InputPergunta');
  if (btnEnviar && inputPergunta) {
    const enviarPergunta = () => {
      const texto = inputPergunta.value.trim();
      if (!texto) return;
      s2ChatMensagens.push({ tipo: 'usuario', texto });
      // Resposta simulada
      const resposta = s2GerarRespostaAssistente(texto);
      s2ChatMensagens.push({ tipo: 'bot', texto: resposta });
      inputPergunta.value = '';
      renderizarOnibusS2();
      // Scroll pro fim do chat
      const hist = document.getElementById('s2ChatHistorico');
      if (hist) hist.scrollTop = hist.scrollHeight;
    };
    btnEnviar.addEventListener('click', enviarPergunta);
    inputPergunta.addEventListener('keydown', e => {
      if (e.key === 'Enter') enviarPergunta();
    });
  }

  // Renderiza histórico do chat
  const chatHistorico = lateral.querySelector('#s2ChatHistorico');
  if (chatHistorico && s2ChatMensagens.length > 0) {
    chatHistorico.innerHTML = s2ChatMensagens.map(m => `
      <div class="s2-chat-msg s2-chat-msg-${m.tipo}">
        ${m.texto}
      </div>
    `).join('');
    chatHistorico.style.display = 'flex';
    chatHistorico.scrollTop = chatHistorico.scrollHeight;
  }
}

// Resposta simulada do assistente
function s2GerarRespostaAssistente(pergunta) {
  const p = pergunta.toLowerCase();
  if (p.includes('paulista')) {
    return 'Para a Av. Paulista, recomendo a linha 107M. Próximo ônibus em 3 min no ponto a 200m de você.';
  }
  if (p.includes('shopping') || p.includes('iguatemi')) {
    return 'Para o Shopping Iguatemi, use a linha 875P-10. Tempo estimado: 35 min. Ponto mais próximo: Av. Paulista (200m).';
  }
  if (p.includes('centro') || p.includes('república')) {
    return 'Para o Centro/Praça da República, linha 209P com 1 baldeação (Metrô Linha Verde). Próximo horário: 8 min.';
  }
  if (p.includes('horário') || p.includes('horario')) {
    return 'Próximos horários: 14:35 (em 15 min) e 14:50 (em 30 min) no ponto Av. Paulista.';
  }
  if (p.includes('preço') || p.includes('preco') || p.includes('tarifa')) {
    return 'A tarifa atual em São Paulo é R$ 5,00 (inteira), R$ 2,50 (meia) e gratuita para idosos.';
  }
  return 'Não encontrei informações específicas. Tente pesquisar por um destino, linha ou horário.';
}

const _renderizarOnibusOriginal = typeof renderizarOnibus === 'function' ? renderizarOnibus : null;

function renderizarOnibus() {
  renderizarOnibusS2();
}

// ── 1. MINHA LOCALIZAÇÃO ────────────────────────────────────
// Localização simulada
const S2_LOCALIZACAO_SIMULADA = {
  nome: 'Av. Paulista, São Paulo – SP',
  lat: -23.5614,
  lng: -46.6558,
};

let s2LocalizacaoAtual = null;

function s2ObterLocalizacao() {
  const lateral = document.getElementById('conteudoLateral');

  if (!navigator.geolocation) {
    s2LocalizacaoAtual = S2_LOCALIZACAO_SIMULADA;
    s2MostrarToast('📍 Geolocalização não suportada. Usando localização simulada: ' + S2_LOCALIZACAO_SIMULADA.nome);
    return;
  }

  s2MostrarToast('📍 Obtendo sua localização...');

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      s2LocalizacaoAtual = {
        nome: `Lat ${pos.coords.latitude.toFixed(4)}, Lng ${pos.coords.longitude.toFixed(4)}`,
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
      };
      s2MostrarToast('✅ Localização obtida! ' + s2LocalizacaoAtual.nome);
      s2AtualizarBadgeLocalizacao();
    },
    () => {
      // Permissão negada ou erro: usa simulada
      s2LocalizacaoAtual = S2_LOCALIZACAO_SIMULADA;
      s2MostrarToast('📍 Permissão negada. Usando localização simulada: ' + S2_LOCALIZACAO_SIMULADA.nome);
      s2AtualizarBadgeLocalizacao();
    }
  );
}

function s2AtualizarBadgeLocalizacao() {
  // Atualiza o subtítulo da busca se existir
  const input = document.getElementById('inputBuscaOnibus');
  if (input && s2LocalizacaoAtual) {
    input.placeholder = 'Partindo de: ' + s2LocalizacaoAtual.nome;
  }
}

// ── 2. FAVORITOS ────────────────────────────────────────────
function s2AbrirFavoritos() {
  if (s2FavoritosIds.size === 0) {
    s2MostrarToast('⭐ Você ainda não tem rotas favoritas. Expanda um ponto e clique em "Favoritar".');
    return;
  }

  const paradas = mockBusStops.filter(s => s2FavoritosIds.has(s.id));

  // Cria um modal simples inline
  const jaExiste = document.getElementById('s2ModalFavoritos');
  if (jaExiste) jaExiste.remove();

  const modal = document.createElement('div');
  modal.id = 's2ModalFavoritos';
  modal.style.cssText = `
    position: fixed;
    top: 50%; left: 50%;
    transform: translate(-50%, -50%);
    background: #fff;
    border: 1px solid #d1d5db;
    border-radius: 12px;
    padding: 20px;
    z-index: 9999;
    width: 300px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.15);
  `;

  const itens = paradas.map(p => `
    <div style="padding: 10px 0; border-bottom: 1px solid #f3f4f6;">
      <div style="font-size: 13px; font-weight: 600; color: #111827;">${p.name}</div>
      <div style="font-size: 11px; color: #6b7280;">${p.address}</div>
      <div style="font-size: 11px; color: #2563eb; margin-top: 2px;">${p.distance} de distância</div>
    </div>
  `).join('');

  modal.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
      <span style="font-size:14px; font-weight:700; color:#111827;">⭐ Rotas Favoritas</span>
      <button id="s2FecharFavoritos" style="background:none;border:none;font-size:18px;cursor:pointer;color:#6b7280;">×</button>
    </div>
    ${itens}
    <button id="s2LimparFavoritos" style="
      margin-top: 14px;
      width: 100%;
      padding: 8px;
      border: 1px solid #fca5a5;
      border-radius: 6px;
      background: #fff;
      color: #dc2626;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    ">Limpar favoritos</button>
  `;

  const overlay = document.createElement('div');
  overlay.id = 's2OverlayFavoritos';
  overlay.style.cssText = `
    position: fixed; inset: 0;
    background: rgba(0,0,0,0.35);
    z-index: 9998;
  `;

  document.body.appendChild(overlay);
  document.body.appendChild(modal);

  const fechar = () => {
    modal.remove();
    overlay.remove();
  };

  document.getElementById('s2FecharFavoritos').addEventListener('click', fechar);
  overlay.addEventListener('click', fechar);

  document.getElementById('s2LimparFavoritos').addEventListener('click', () => {
    s2FavoritosIds.clear();
    fechar();
    s2MostrarToast('🗑️ Favoritos limpos.');
    renderizarOnibusS2();
  });
}

// ── 3. ROTAS — rola até a seção "Melhores rotas" ────────────
function s2RolarParaRotas() {
  // Tenta encontrar o título da seção dentro da barra lateral
  const lateral = document.getElementById('conteudoLateral');
  if (!lateral) return;

  // Procura o elemento que contém o texto "Melhores rotas"
  const titulos = lateral.querySelectorAll('.secao-categoria-titulo');
  let alvo = null;
  titulos.forEach(t => {
    if (t.textContent.includes('Melhores rotas')) alvo = t;
  });

  if (alvo) {
    alvo.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // Pisca levemente para chamar atenção
    alvo.style.transition = 'background 0.3s';
    alvo.style.background = '#dbeafe';
    setTimeout(() => { alvo.style.background = ''; }, 900);
  }
}

// ── 4. TOAST (notificação discreta) ─────────────────────────
function s2MostrarToast(mensagem) {
  const jaExiste = document.getElementById('s2Toast');
  if (jaExiste) jaExiste.remove();

  const toast = document.createElement('div');
  toast.id = 's2Toast';
  toast.textContent = mensagem;
  toast.style.cssText = `
    position: fixed;
    bottom: 24px;
    left: 50%;
    transform: translateX(-50%);
    background: #1e293b;
    color: #fff;
    padding: 10px 18px;
    border-radius: 8px;
    font-size: 12px;
    z-index: 99999;
    max-width: 320px;
    text-align: center;
    box-shadow: 0 4px 16px rgba(0,0,0,0.2);
    animation: s2FadeIn 0.2s ease;
  `;

  if (!document.getElementById('s2ToastStyle')) {
    const style = document.createElement('style');
    style.id = 's2ToastStyle';
    style.textContent = `
      @keyframes s2FadeIn { from { opacity: 0; transform: translateX(-50%) translateY(8px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
    `;
    document.head.appendChild(style);
  }

  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

document.addEventListener('click', function (e) {
  const btn = e.target.closest('.btn-acao-onibus');
  if (!btn) return;

  // Identifica qual botão pelo texto do <span>
  const texto = btn.querySelector('span')?.textContent?.trim().toLowerCase();

  if (texto === 'minha localização') {
    s2ObterLocalizacao();
  } else if (texto === 'favoritos') {
    s2AbrirFavoritos();
  } else if (texto === 'rotas') {
    s2RolarParaRotas();
  }
});
