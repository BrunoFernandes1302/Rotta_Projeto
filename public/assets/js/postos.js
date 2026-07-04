const API = 'http://localhost:3000';

async function carregarPostos() {
  try {
    const res = await fetch(`${API}/postos`);
    return await res.json();
  } catch {
    return [];
  }
}

function calcularMedias(postos) {
  if (!postos.length) return { gasolina: 0, etanol: 0, diesel: 0 };
  const soma = postos.reduce(
    (acc, p) => ({
      gasolina: acc.gasolina + p.precos.gasolina,
      etanol:   acc.etanol   + p.precos.etanol,
      diesel:   acc.diesel   + p.precos.diesel,
    }),
    { gasolina: 0, etanol: 0, diesel: 0 }
  );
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

function renderizarPostos(postos, medias) {
  const container = document.getElementById('resultadosPostos');

  if (!postos.length) {
    container.innerHTML = `
      <div class="postos-sem-resultado">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <p>Nenhum posto encontrado.</p>
        <p>Tente outro endereço ou aumente o raio de busca.</p>
      </div>`;
    return;
  }

  const cards = postos.map(p => {
    const compG = comparacao(p.precos.gasolina, medias.gasolina);
    const compE = comparacao(p.precos.etanol,   medias.etanol);
    const compD = comparacao(p.precos.diesel,    medias.diesel);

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
              <span class="posto-meta-item">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                </svg>
                ${p.endereco}
              </span>
              <span class="posto-meta-item">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                </svg>
                ${p.horario}
              </span>
            </div>
          </div>
        </div>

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
        </div>
      </div>`;
  }).join('');

  container.innerHTML = `
    <div class="postos-resultado-header">
      ${postos.length} posto${postos.length !== 1 ? 's' : ''} encontrado${postos.length !== 1 ? 's' : ''}
    </div>
    ${cards}`;
}

async function inicializar() {
  const todosPostos = await carregarPostos();
  const mediasGlobais = calcularMedias(todosPostos);

  // Mostra todos os postos ao carregar a página
  renderizarPostos(todosPostos, mediasGlobais);

  const slider    = document.getElementById('sliderRaio');
  const valorRaio = document.getElementById('valorRaio');

  slider.addEventListener('input', () => {
    valorRaio.textContent = `${slider.value} km`;
  });

  document.getElementById('formBuscarPostos').addEventListener('submit', e => {
    e.preventDefault();

    const endereco = document.getElementById('inputEndereco').value.trim().toLowerCase();
    const raio     = parseFloat(slider.value);

    let filtrados = todosPostos.filter(p => p.distancia <= raio);

    if (endereco) {
      filtrados = filtrados.filter(p =>
        p.nome.toLowerCase().includes(endereco) ||
        p.endereco.toLowerCase().includes(endereco)
      );
    }

    const medias = calcularMedias(filtrados.length ? filtrados : todosPostos);
    renderizarPostos(filtrados, medias);
  });
}

inicializar();
