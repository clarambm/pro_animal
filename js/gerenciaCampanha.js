
import { supabase } from './supabase.js';

// Protege a página: só quem estiver logado acessa
const { data: { session } } = await supabase.auth.getSession();
if (!session) {
    window.location.href = 'login.html?next=campanhas-gerenciar.html';
}

const form = document.getElementById('form-campanha');
const btnSalvar = document.getElementById('btn-salvar');
const btnCancelar = document.getElementById('btn-cancelar');
const msgStatus = document.getElementById('msg-status');
const lista = document.getElementById('lista-campanhas');

const campoId = document.getElementById('campo-id');
const campoTitulo = document.getElementById('campo-titulo');
const campoDescricao = document.getElementById('campo-descricao');
const campoFoto = document.getElementById('campo-foto');
const campoLink = document.getElementById('campo-link');
const campoMeta = document.getElementById('campo-meta');
const campoInicio = document.getElementById('campo-inicio');
const campoFim = document.getElementById('campo-fim');
const campoAtiva = document.getElementById('campo-ativa');

const formatarReais = (valor) =>
    Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const criarEl = (tag, classe, texto) => {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto !== undefined) el.textContent = texto;
    return el;
};

function mostrarMsg(texto, tipo) {
    msgStatus.textContent = texto;
    msgStatus.className = 'msg-status ' + (tipo || '');
}

function limparForm() {
    form.reset();
    campoId.value = '';
    campoAtiva.value = 'true';
    btnSalvar.textContent = 'CADASTRAR';
    btnCancelar.classList.add('escondido');
}

function preencherForm(c) {
    campoId.value = c.id;
    campoTitulo.value = c['título'] ?? '';
    campoDescricao.value = c['descrição'] ?? '';
    campoFoto.value = c.fotoscampanha_url ?? '';
    campoLink.value = c.link_rifa ?? '';
    campoMeta.value = c.meta ?? '';
    campoInicio.value = c.data_inicio ?? '';
    campoFim.value = c.data_fim ?? '';
    campoAtiva.value = c.ativa ? 'true' : 'false';
    btnSalvar.textContent = 'SALVAR ALTERAÇÕES';
    btnCancelar.classList.remove('escondido');
    form.scrollIntoView({ behavior: 'smooth' });
}

function renderizarLista(campanhas) {
    if (!campanhas.length) {
    lista.replaceChildren(criarEl('li', 'vazio', 'Nenhuma campanha cadastrada.'));
    return;
    }

    const itens = campanhas.map((c) => {
    const li = document.createElement('li');

    const info = criarEl('div', 'info');
    info.appendChild(criarEl('strong', null, c['título']));
    const detalhe = `${c.ativa ? 'Ativa' : 'Anterior'} · Meta ${formatarReais(c.meta)}`;
    info.appendChild(criarEl('small', null, detalhe));

    const acoes = criarEl('div', 'acoes');

    const btnEditar = criarEl('button', 'btn-secundario', 'Editar');
    btnEditar.addEventListener('click', () => preencherForm(c));

    const btnApagar = criarEl('button', 'btn-perigo', 'Apagar');
    btnApagar.addEventListener('click', () => apagarCampanha(c));

    acoes.appendChild(btnEditar);
    acoes.appendChild(btnApagar);

    li.appendChild(info);
    li.appendChild(acoes);
    return li;
    });

    lista.replaceChildren(...itens);
}

async function carregarCampanhas() {
    const { data, error } = await supabase
    .from('campanhas')
    .select('*')
    .order('id', { ascending: false });

    if (error) {
    console.error(error);
    lista.replaceChildren(criarEl('li', 'msg-status erro', 'Erro ao carregar campanhas.'));
    return;
    }

    renderizarLista(data);
}

async function apagarCampanha(c) {
    if (!window.confirm(`Apagar a campanha "${c['título']}"? Essa ação não pode ser desfeita.`)) return;

    const { error } = await supabase.from('campanhas').delete().eq('id', c.id);

    if (error) {
    console.error(error);
    mostrarMsg('Erro ao apagar: ' + error.message, 'erro');
    return;
    }

    if (campoId.value === String(c.id)) limparForm();
    mostrarMsg('Campanha apagada.', 'sucesso');
    carregarCampanhas();
}

form.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    const id = campoId.value;
    const meta = Number(campoMeta.value);

    if (!Number.isFinite(meta) || meta < 0) {
    mostrarMsg('Informe uma meta válida.', 'erro');
    return;
    }

    const dados = {
    'título': campoTitulo.value.trim(),
    'descrição': campoDescricao.value.trim() || null,
    fotoscampanha_url: campoFoto.value.trim() || null,
    link_rifa: campoLink.value.trim() || null,
    ativa: campoAtiva.value === 'true',
    data_inicio: campoInicio.value || null,
    data_fim: campoFim.value || null,
    meta,
    };

    btnSalvar.disabled = true;
    mostrarMsg('');

    try {
    const consulta = id
        ? supabase.from('campanhas').update(dados).eq('id', id)
        : supabase.from('campanhas').insert([dados]);

    const { error } = await consulta;
    if (error) throw error;

    mostrarMsg(id ? 'Campanha atualizada!' : 'Campanha cadastrada!', 'sucesso');
    limparForm();
    carregarCampanhas();
    } catch (erro) {
    console.error(erro);
    mostrarMsg('Erro ao salvar: ' + erro.message, 'erro');
    } finally {
    btnSalvar.disabled = false;
    }
});

btnCancelar.addEventListener('click', () => {
    limparForm();
    mostrarMsg('');
});

document.getElementById('btn-sair').addEventListener('click', async () => {
    await supabase.auth.signOut();
    window.location.href = 'login.html';
});

limparForm();
carregarCampanhas();