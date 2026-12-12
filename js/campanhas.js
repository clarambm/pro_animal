import { supabase } from './supabase.js';

const formatarReais = (valor) =>
    Number(valor).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2
    });

const formatarData = (data) =>
    data ? new Date(data + 'T00:00:00').toLocaleDateString('pt-BR') : '';

// Cria um elemento com classe e texto, sem usar innerHTML (evita injeção de HTML)
const criarEl = (tag, classe, texto) => {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto !== undefined) el.textContent = texto;
    return el;
};

function renderizarAtiva(campanha) {
    const container = document.getElementById('campanha-ativa');
    container.innerHTML = '';

    if (!campanha) {
    container.appendChild(criarEl('p', 'vazio', 'Nenhuma campanha ativa no momento.'));
    return;
    }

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

    // Progresso
    const meta = Number(campanha.meta) || 0;
    const arrecadado = Number(campanha.arrecadado) || 0;
    const percentual = meta > 0 ? Math.min((arrecadado / meta) * 100, 100) : 0;

    const infoProgresso = criarEl('div', 'progresso-info');
    infoProgresso.appendChild(criarEl('span', null, 'Progresso da Rifa'));
    infoProgresso.appendChild(criarEl('span', null, `${formatarReais(arrecadado)} / ${formatarReais(meta)}`));
    texto.appendChild(infoProgresso);

    const barra = criarEl('div', 'progresso');
    barra.setAttribute('role', 'progressbar');
    barra.setAttribute('aria-valuemin', '0');
    barra.setAttribute('aria-valuemax', '100');
    barra.setAttribute('aria-valuenow', Math.round(percentual));
    const preenchimento = criarEl('div', 'progresso-barra');
    barra.appendChild(preenchimento);
    texto.appendChild(barra);

    // Botão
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

    // Anima a barra depois que o elemento entra na tela
    requestAnimationFrame(() => {
    preenchimento.style.width = percentual + '%';
    });
}

function renderizarAnteriores(campanhas) {
    const lista = document.getElementById('lista-anteriores');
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
    document.getElementById('campanha-ativa').innerHTML =
        '<p class="msg-status erro">Não foi possível carregar a campanha agora.</p>';
    } else {
    renderizarAtiva(ativaRes.data);
    }

    if (anterioresRes.error) {
    console.error(anterioresRes.error);
    document.getElementById('lista-anteriores').innerHTML =
        '<li class="msg-status erro">Não foi possível carregar as campanhas anteriores.</li>';
    } else {
    renderizarAnteriores(anterioresRes.data);
    }
}

carregarCampanhas();