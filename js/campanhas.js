import { supabase } from './supabase.js';

const formatarData = (data) =>
  data ? new Date(data + 'T00:00:00').toLocaleDateString('pt-BR') : '';

// Cria um elemento com classe e texto, sem usar innerHTML (evita injeção de HTML)
const criarEl = (tag, classe, texto) => {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
};

// Mostra o estado "sem campanha ativa" (o layout que já existe na página)
function mostrarInativa() {
  document.getElementById('campanha-ativa').hidden = true;
  document.getElementById('campanha-inativa').hidden = false;
}

function renderizarAtiva(campanha) {
  const container = document.getElementById('campanha-ativa');
  container.innerHTML = '';

  if (!campanha) {
    mostrarInativa();
    return;
  }

  document.getElementById('campanha-inativa').hidden = true;
  container.hidden = false;

  const secao = criarEl('section', 'campanha-destaque');

  // Coluna da imagem
  const colImagem = document.createElement('div');
  const placeholder = criarEl('div', 'placeholder-imagem', 'Imagem da campanha indisponível');
  placeholder.style.display = 'none';

  if (campanha.fotoscampanha_url) {
    const img = document.createElement('img');
    img.src = campanha.fotoscampanha_url;
    img.alt = campanha['título'] || 'Imagem da campanha';
    img.addEventListener('error', () => {
      img.style.display = 'none';
      placeholder.style.display = 'flex';
    });
    colImagem.appendChild(img);
  } else {
    placeholder.style.display = 'flex';
  }
  colImagem.appendChild(placeholder);

  // Coluna do texto
  const texto = criarEl('div', 'campanha-texto');
  texto.appendChild(criarEl('h2', null, campanha['título']));
  texto.appendChild(criarEl('p', null, campanha['descrição']));

  // Botão da rifa
  const botao = criarEl('button', 'btn-cta btn-cta-full', 'Participar da Rifa');
  const msg = criarEl('p', 'msg-status');
  botao.addEventListener('click', () => {
    if (campanha.link_rifa) {
      window.open(campanha.link_rifa, '_blank', 'noopener');
    } else {
      msg.className = 'msg-status sucesso';
      msg.textContent = 'Entre em contato pelo Instagram para participar.';
    }
  });
  texto.appendChild(botao);
  texto.appendChild(msg);

  secao.appendChild(colImagem);
  secao.appendChild(texto);
  container.appendChild(secao);
}

function renderizarAnteriores(campanhas) {
  const lista = document.getElementById('lista-anteriores');
  if (!lista) return; // a página não tem a seção de campanhas anteriores

  lista.innerHTML = '';

  if (!campanhas.length) {
    lista.appendChild(criarEl('li', 'vazio', 'Nenhuma campanha anterior.'));
    return;
  }

  campanhas.forEach((c) => {
    const li = document.createElement('li');
    li.appendChild(criarEl('span', null, c['título']));
    li.appendChild(criarEl('span', null, c.data_fim ? `Concluída em ${formatarData(c.data_fim)} ✓` : 'Concluída ✓'));
    lista.appendChild(li);
  });
}

async function carregarCampanhas() {
  const [ativaRes, anterioresRes] = await Promise.all([
    supabase
      .from('campanhas')
      .select('*')
      .eq('ativa', true)
      .order('data_inicio', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('campanhas')
      .select('*')
      .eq('ativa', false)
      .order('data_fim', { ascending: false })
  ]);

  if (ativaRes.error) {
    console.error(ativaRes.error);
    mostrarInativa(); // se o banco falhar, mostra a página normal
  } else {
    renderizarAtiva(ativaRes.data);
  }

  const lista = document.getElementById('lista-anteriores');
  if (anterioresRes.error) {
    console.error(anterioresRes.error);
    if (lista) lista.innerHTML = '<li class="vazio">Não foi possível carregar as campanhas anteriores.</li>';
  } else {
    renderizarAnteriores(anterioresRes.data);
  }
}

carregarCampanhas();