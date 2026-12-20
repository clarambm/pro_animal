import { supabase } from './supabase.js';

// Protege a página: só quem estiver logado acessa
const { data: { session } } = await supabase.auth.getSession();
if (!session) {
    window.location.href = 'login.html?next=gerenciaCampanha.html';
}

const NOME_BUCKET = 'fotos_animais';

const form = document.getElementById('form-campanha');
const btnSalvar = document.getElementById('btn-salvar');
const btnCancelar = document.getElementById('btn-cancelar');
const msgStatus = document.getElementById('msg-status');
const lista = document.getElementById('lista-campanhas');

const campoId = document.getElementById('campo-id');
const campoTitulo = document.getElementById('campo-titulo');
const campoDescricao = document.getElementById('campo-descricao');
const campoFoto = document.getElementById('campo-foto');
const previewFoto = document.getElementById('preview-foto');
const campoLink = document.getElementById('campo-link');
const campoMeta = document.getElementById('campo-meta');
const campoInicio = document.getElementById('campo-inicio');
const campoFim = document.getElementById('campo-fim');
const campoAtiva = document.getElementById('campo-ativa');

// Link da foto que já está salva (quando estiver editando uma campanha)
let fotoUrlAtual = null;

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

function mostrarPreview(url) {
    if (url) {
        previewFoto.src = url;
        previewFoto.hidden = false;
    } else {
        previewFoto.removeAttribute('src');
        previewFoto.hidden = true;
    }
}

function limparForm() {
    form.reset();
    campoId.value = '';
    campoAtiva.value = 'true';
    fotoUrlAtual = null;
    mostrarPreview(null);
    btnSalvar.textContent = 'CADASTRAR';
    btnCancelar.classList.add('escondido');
}

function preencherForm(c) {
    form.reset();
    campoId.value = c.id;
    campoTitulo.value = c['título'] ?? '';
    campoDescricao.value = c['descrição'] ?? '';
    campoLink.value = c.link_rifa ?? '';
    campoMeta.value = c.meta ?? '';
    campoInicio.value = c.data_inicio ?? '';
    campoFim.value = c.data_fim ?? '';
    campoAtiva.value = c.ativa ? 'true' : 'false';

    fotoUrlAtual = c.fotoscampanha_url ?? null;
    mostrarPreview(fotoUrlAtual);

    btnSalvar.textContent = 'SALVAR ALTERAÇÕES';
    btnCancelar.classList.remove('escondido');
    form.scrollIntoView({ behavior: 'smooth' });
}

// Prévia da foto escolhida antes de salvar
campoFoto.addEventListener('change', () => {
    const arquivo = campoFoto.files[0];
    mostrarPreview(arquivo ? URL.createObjectURL(arquivo) : fotoUrlAtual);
});

// Envia a foto para o Storage e devolve o link público
async function enviarFoto(arquivo) {
    // Nome único e sem acentos/espaços (o Storage recusa alguns caracteres)
    const nomeLimpo = arquivo.name.normalize('NFD').replace(/[^\w.-]/g, '_');
    const nomeArquivo = `campanhas/${Date.now()}-${nomeLimpo}`;

    const { error: erroUpload } = await supabase
        .storage
        .from(NOME_BUCKET)
        .upload(nomeArquivo, arquivo);

    if (erroUpload) throw new Error('Erro no upload da foto: ' + erroUpload.message);

    const { data: urlData } = supabase
        .storage
        .from(NOME_BUCKET)
        .getPublicUrl(nomeArquivo);

    return urlData.publicUrl;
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

    btnSalvar.disabled = true;
    btnSalvar.textContent = 'ENVIANDO...';
    mostrarMsg('');

    try {
        // Se escolheu uma foto nova, envia para o Storage; senão mantém a atual
        const arquivo = campoFoto.files[0];
        const fotoUrl = arquivo ? await enviarFoto(arquivo) : fotoUrlAtual;

        const dados = {
            'título': campoTitulo.value.trim(),
            'descrição': campoDescricao.value.trim() || null,
            fotoscampanha_url: fotoUrl,
            link_rifa: campoLink.value.trim() || null,
            ativa: campoAtiva.value === 'true',
            data_inicio: campoInicio.value || null,
            data_fim: campoFim.value || null,
            meta,
        };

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
        btnSalvar.textContent = id ? 'SALVAR ALTERAÇÕES' : 'CADASTRAR';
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