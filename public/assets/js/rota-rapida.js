// Página Rota Rápida
let mapaGlobal = null;
let marcadores = {};
let linhaRota = null;
let destinoCount = 1;
let debounceTimers = {};

// Função de debounce
function debounce(func, delay, id) {
  return function(...args) {
    if (debounceTimers[id]) {
      clearTimeout(debounceTimers[id]);
    }
    debounceTimers[id] = setTimeout(() => {
      func.apply(this, args);
    }, delay);
  };
}

// Buscar sugestões de endereços
async function buscarSugestoes(texto) {
  if (texto.length < 3) return [];
  
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(texto + ', São Paulo')}&limit=5`
    );
    const resultados = await response.json();
    return resultados.map(r => ({
      display_name: r.display_name,
      lat: parseFloat(r.lat),
      lon: parseFloat(r.lon)
    }));
  } catch (erro) {
    console.error('Erro ao buscar sugestões:', erro);
    return [];
  }
}

// Mostrar sugestões
function mostrarSugestoes(inputId, sugestoes) {
  const suggestionsId = inputId.includes('Origem') ? 'suggestionsOrigem' : `suggestions${inputId.replace('inputDestino', 'Destino')}`;
  const suggestionsDiv = document.getElementById(suggestionsId);
  
  if (!suggestionsDiv) return;
  
  suggestionsDiv.innerHTML = '';
  
  if (sugestoes.length === 0) {
    suggestionsDiv.innerHTML = '<div class="rota-suggestion-empty">Nenhum resultado encontrado</div>';
    suggestionsDiv.style.display = 'block';
    return;
  }
  
  sugestoes.forEach((sugestao, index) => {
    const div = document.createElement('div');
    div.className = 'rota-suggestion-item';
    div.textContent = sugestao.display_name;
    div.setAttribute('data-lat', sugestao.lat);
    div.setAttribute('data-lon', sugestao.lon);
    div.setAttribute('data-display', sugestao.display_name);
    
    div.addEventListener('click', () => {
      const inputElement = document.getElementById(inputId);
      inputElement.value = sugestao.display_name;
      suggestionsDiv.style.display = 'none';
      atualizarMapa();
    });
    
    suggestionsDiv.appendChild(div);
  });
  
  suggestionsDiv.style.display = 'block';
}

// Esconder sugestões
function esconderSugestoes(suggestionsId) {
  const suggestionsDiv = document.getElementById(suggestionsId);
  if (suggestionsDiv) {
    suggestionsDiv.style.display = 'none';
  }
}

// Mostrar loading nas sugestões
function mostrarLoading(suggestionsId) {
  const suggestionsDiv = document.getElementById(suggestionsId);
  if (suggestionsDiv) {
    suggestionsDiv.innerHTML = '<div class="rota-suggestion-loading">Buscando...</div>';
    suggestionsDiv.style.display = 'block';
  }
}

// Inicializar mapa
function inicializarMapa() {
  if (mapaGlobal) return;
  
  mapaGlobal = L.map('mapa').setView([-23.5505, -46.6333], 12);
  
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
  }).addTo(mapaGlobal);
}

// Geocodificar endereço usando Nominatim
async function geocodificar(endereco) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(endereco + ', São Paulo')}`
    );
    const resultados = await response.json();
    
    if (resultados.length > 0) {
      const primeiro = resultados[0];
      return {
        lat: parseFloat(primeiro.lat),
        lng: parseFloat(primeiro.lon),
        endereco: primeiro.display_name
      };
    }
    return null;
  } catch (erro) {
    console.error('Erro ao geocodificar:', erro);
    return null;
  }
}

// Obter rota via OSRM
async function obterRota(coordenadas) {
  try {
    const waypoints = coordenadas.map(c => `${c.lng},${c.lat}`).join(';');
    const response = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${waypoints}?overview=full&geometries=geojson`
    );
    const dados = await response.json();
    
    if (dados.routes && dados.routes.length > 0) {
      return dados.routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
    }
    return null;
  } catch (erro) {
    console.error('Erro ao obter rota:', erro);
    // Retorna uma linha simples se OSRM falhar
    return coordenadas.map(c => [c.lat, c.lng]);
  }
}

// Desenhar pontos no mapa
function desenharPontos(origem, destinos) {
  // Limpar marcadores antigos
  Object.values(marcadores).forEach(marcador => marcador.remove());
  marcadores = {};
  
  if (linhaRota) linhaRota.remove();
  
  const coordenadas = [];
  
  // Adicionar marcador de origem
  if (origem) {
    const marcador = L.marker([origem.lat, origem.lng], {
      icon: L.icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
      })
    }).addTo(mapaGlobal);
    
    marcador.bindPopup(`<strong>Origem</strong><br>${origem.endereco}`);
    marcadores.origem = marcador;
    coordenadas.push(origem);
  }
  
  // Adicionar marcadores de destino
  destinos.forEach((destino, index) => {
    if (!destino) return;
    
    const cor = ['red', 'blue', 'purple', 'orange', 'darkred'][index % 5];
    let iconUrl;
    
    switch(cor) {
      case 'red':
        iconUrl = 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png';
        break;
      case 'blue':
        iconUrl = 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png';
        break;
      case 'purple':
        iconUrl = 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png';
        break;
      case 'orange':
        iconUrl = 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png';
        break;
      case 'darkred':
        iconUrl = 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-black.png';
        break;
      default:
        iconUrl = 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png';
    }
    
    const marcador = L.marker([destino.lat, destino.lng], {
      icon: L.icon({
        iconUrl: iconUrl,
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
      })
    }).addTo(mapaGlobal);
    
    marcador.bindPopup(`<strong>Destino ${index + 1}</strong><br>${destino.endereco}`);
    marcadores[`destino${index}`] = marcador;
    coordenadas.push(destino);
  });
  
  // Desenhar rota se houver pelo menos 2 pontos
  if (coordenadas.length > 1) {
    desenharRota(coordenadas);
  }
  
  // Ajustar zoom para mostrar todos os pontos
  if (coordenadas.length > 0) {
    const grupo = Object.values(marcadores);
    if (grupo.length > 0) {
      const bounds = L.featureGroup(grupo).getBounds();
      mapaGlobal.fitBounds(bounds, { padding: [50, 50] });
    }
  }
}

// Desenhar rota no mapa
async function desenharRota(coordenadas) {
  if (linhaRota) linhaRota.remove();
  
  try {
    const pontosRota = await obterRota(coordenadas);
    
    if (pontosRota) {
      linhaRota = L.polyline(pontosRota, {
        color: '#3B82F6',
        weight: 4,
        opacity: 0.7,
        dashArray: '5, 5'
      }).addTo(mapaGlobal);
    }
  } catch (erro) {
    console.error('Erro ao desenhar rota:', erro);
  }
}

// Atualizar mapa quando um input muda
function atualizarMapa() {
  const inputOrigem = document.getElementById('inputOrigem');
  const destinosContainer = document.getElementById('destinosContainer');
  const origem = inputOrigem.value.trim();
  
  if (!origem) {
    // Limpar mapa se não houver origem
    Object.values(marcadores).forEach(marcador => marcador.remove());
    marcadores = {};
    if (linhaRota) linhaRota.remove();
    return;
  }

  geocodificar(origem).then(coordenadaOrigem => {
    if (!coordenadaOrigem) return;
    
    // Coletar destinos preenchidos
    const destinos = [];
    const inputsDestino = destinosContainer.querySelectorAll('.rota-input-destino');
    
    let promessas = [Promise.resolve(coordenadaOrigem)];
    
    inputsDestino.forEach(input => {
      const valor = input.value.trim();
      if (valor) {
        promessas.push(geocodificar(valor));
      }
    });
    
    Promise.all(promessas).then(coordenadas => {
      const coordenadaOrigem = coordenadas[0];
      const coordenadaDestinos = coordenadas.slice(1).filter(c => c !== null);
      desenharPontos(coordenadaOrigem, coordenadaDestinos);
    });
  });
}

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', function() {
  const btnAdicionarDestino = document.getElementById('btnAdicionarDestino');
  const destinosContainer = document.getElementById('destinosContainer');
  const formRota = document.getElementById('formRota');
  const inputOrigem = document.getElementById('inputOrigem');

  // Inicializar mapa
  inicializarMapa();

  // Handler para autocomplete da origem
  inputOrigem.addEventListener('input', function() {
    const texto = this.value.trim();
    
    if (texto.length < 3) {
      esconderSugestoes('suggestionsOrigem');
      return;
    }
    
    mostrarLoading('suggestionsOrigem');
    
    buscarSugestoes(texto).then(sugestoes => {
      mostrarSugestoes('inputOrigem', sugestoes);
    });
  });

  // Fechar sugestões ao clicar fora
  document.addEventListener('click', function(e) {
    if (!e.target.closest('.rota-campo-com-autocomplete')) {
      document.querySelectorAll('.rota-autocomplete-suggestions').forEach(div => {
        div.style.display = 'none';
      });
    }
  });

  // Adicionar novo campo de destino
  btnAdicionarDestino.addEventListener('click', function(e) {
    e.preventDefault();
    
    const novoDestino = document.createElement('div');
    novoDestino.className = 'rota-campo-grupo rota-campo-com-autocomplete';
    novoDestino.id = `destino${destinoCount}Container`;
    novoDestino.innerHTML = `
      <div style="display: flex; gap: 10px; align-items: flex-end;">
        <div style="flex: 1;">
          <label for="inputDestino${destinoCount}" class="rota-label">Destino</label>
          <input 
            type="text" 
            id="inputDestino${destinoCount}" 
            class="rota-input rota-input-destino"
            placeholder="Digite o endereço do destino"
            autocomplete="off"
          />
          <div id="suggestionsDestino${destinoCount}" class="rota-autocomplete-suggestions" style="display: none;"></div>
        </div>
        <button type="button" class="btn-remover-destino" style="background: none; border: none; color: var(--cinza-medio); cursor: pointer; padding: 8px; transition: color 0.2s;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
    `;

    destinosContainer.appendChild(novoDestino);
    
    // Adicionar handler de input para o novo destino
    const novoInput = novoDestino.querySelector(`#inputDestino${destinoCount}`);
    novoInput.addEventListener('input', function() {
      const texto = this.value.trim();
      
      if (texto.length < 3) {
        esconderSugestoes(`suggestionsDestino${destinoCount}`);
        return;
      }
      
      mostrarLoading(`suggestionsDestino${destinoCount}`);
      
      buscarSugestoes(texto).then(sugestoes => {
        mostrarSugestoes(`inputDestino${destinoCount}`, sugestoes);
      });
    });
    
    destinoCount++;

    // Adicionar evento ao botão de remover
    const btnRemover = novoDestino.querySelector('.btn-remover-destino');
    btnRemover.addEventListener('click', function(e) {
      e.preventDefault();
      novoDestino.remove();
      atualizarMapa();
    });

    btnRemover.addEventListener('mouseover', function() {
      btnRemover.style.color = 'var(--vermelho)';
    });

    btnRemover.addEventListener('mouseout', function() {
      btnRemover.style.color = 'var(--cinza-medio)';
    });
  });

  // Adicionar listeners para atualização automática
  inputOrigem.addEventListener('change', atualizarMapa);
  inputOrigem.addEventListener('blur', atualizarMapa);
  
  destinosContainer.addEventListener('change', function(e) {
    if (e.target.classList.contains('rota-input-destino')) {
      atualizarMapa();
    }
  });

  // Submeter formulário
  formRota.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const origem = inputOrigem.value.trim();
    
    if (!origem) {
      alert('Por favor, insira um endereço de partida');
      return;
    }

    // Coletar destinos preenchidos
    const destinos = [];
    const inputsDestino = destinosContainer.querySelectorAll('.rota-input-destino');
    inputsDestino.forEach(input => {
      const valor = input.value.trim();
      if (valor) {
        destinos.push(valor);
      }
    });

    if (destinos.length === 0) {
      alert('Por favor, insira pelo menos um destino');
      return;
    }

    // Log para visualização
    console.log('Origem:', origem);
    console.log('Destinos:', destinos);
    alert(`Rota calculada de "${origem}" para ${destinos.length} destino(s)!`);
  });
});
