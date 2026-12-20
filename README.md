## ProAnimal — Site de Adoção

Site vitrine que ajuda animais de terceiros a encontrarem um lar em São Carlos-SP.

Desenvolvido para o **Grupo ProAnimal São Carlos-SP**, ONG de resgate de animais, como projeto da frente **Dev.Boost** do [USP CodeLab São Carlos](https://github.com/USPCodeLabSanca).

---

## 📌 Sobre o projeto

Muitas pessoas encontram ou precisam doar animais, mas não têm como divulgá-los. O ProAnimal resolve isso com uma vitrine online gerenciada pela ONG:

1. **Quem quer doar** envia as informações do animal e um telefone para a ONG.
2. **A ONG** publica o anúncio no site.
3. **Quem quer adotar** encontra o animal no catálogo e fala direto com quem está doando, pelo WhatsApp.
4. Quando o animal é adotado, **a ONG remove o anúncio**.

**O site conecta quem doa com quem adota.**

## ✨ Funcionalidades

**Para o público**
- Catálogo de animais disponíveis para adoção
- Página de detalhes de cada animal
- Botão de contato via WhatsApp com quem está doando
- Perguntas frequentes (FAQ)
- Página de campanhas da ONG, com links rifas

**Para a ONG (área restrita, com login)**
- Cadastrar, editar e remover animais
- Gerenciar campanhas

## 🛠️ Tecnologias

| Camada | Tecnologia |
|---|---
| Front-end | HTML, CSS e JavaScript |
| Banco de dados | Supabase (PostgreSQL) |
| Autenticação | Supabase Auth |
| Imagens | Supabase Storage |

## 📁 Estrutura de pastas

    proanimal-site/
    ├── index.html        # Página inicial
    ├── adocao.html       # Catálogo de animais
    ├── detalhes.html     # Detalhes de um animal
    ├── faq.html          # Perguntas frequentes
    ├── campanhas.html    # Campanhas da ONG
    ├── login.html        # Login da ONG
    ├── gerenciar.html    # Painel da ONG
    ├── cadastro.html     # Cadastro de animal
    ├── editar.html       # Edição de animal
    ├── css/              # Estilos
    ├── js/               # Scripts e conexão com o Supabase
    ├── assets/           # Imagens e ícones
    └── banco/            # Comandos SQL do banco de dados

## 🚀 Como rodar localmente

**Pré-requisitos:** [Git](https://git-scm.com/) e [VS Code](https://code.visualstudio.com/) com a extensão **Live Server**.

1. Clone o repositório:

        git clone https://github.com/USPCodeLabSanca/proanimal-site.git
        cd proanimal-site

2. Abra a pasta no VS Code.
3. Abra o `index.html` e clique em **Go Live**, no canto inferior direito.
4. O site abre no navegador em `http://127.0.0.1:5500`.

> O site se conecta ao Supabase usando a chave pública (anon key), que fica em `js/`. Nenhuma chave secreta é necessária para rodar o projeto.

## 👥 Equipe

| Nome | GitHub |
|---|---|
| Clara Bomfim | [@clarambm](https://github.com/clarambm) |
| Laís Pinheiro | [@johonson-lola](https://github.com/johonson-lola) |
| Luiz Henrique | [@luizinho2008](https://github.com/luizinho2008) |
| Uili Mare | [@uilimare](https://github.com/uilimare) |

## 📄 Licença

Distribuído sob a licença MIT. Veja o arquivo [LICENSE](LICENSE).
