// Todos os eventos usam DELEGAÇÃO: o listener fica no `document` e,
// quando o evento "borbulha" até ele, verificamos qual elemento foi clicado
// com `closest()`. Assim:
//  - não dá erro em páginas onde o elemento não existe;
//  - funciona com elementos inseridos depois via AJAX (sem precisar
//    adicionar os listeners de novo).

const spinner = `
<div class="d-flex justify-content-center align-items-center" style="height: 200px;">
    <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
    </div>
</div>`

// ---------- Modal ----------

const meuModal = new bootstrap.Modal("#modal");

// Abre o modal com um título e um conteúdo HTML.
// O conteúdo é sempre substituído por completo, então nada "sobra" da ação anterior.
function abrirModal(titulo, html) {
  document.querySelector("#modal .modal-title").innerText = titulo;
  document.querySelector("#modal .modal-body").innerHTML = html;
  meuModal.show();
}

// Mostra o spinner no modal, busca o HTML da URL e coloca no corpo do modal.
function carregarNoModal(url, titulo) {
  abrirModal(titulo, spinner);
  fetch(url)
    .then(response => response.text())
    .then(html => {
      document.querySelector("#modal .modal-body").innerHTML = html;
    })
    .catch(erro => alert(erro));
}

// ---------- Mensagens ----------

function buscarMensagens() {
  fetch(mensagensUrl)
    .then(response => response.text())
    .then(html => {
      document.querySelector("#div-mensagens").innerHTML = html;
    });
}

// ---------- Biblioteca (páginas públicas) ----------

// Detalhes do livro
document.addEventListener("click", function(evento) {
  const botao = evento.target.closest(".detalharLivro");
  if (!botao) return; // o clique não foi nesse botão
  carregarNoModal(botao.dataset.url, "Detalhes");
});

// Favoritar (like)
document.addEventListener("submit", function(evento) {
  const form = evento.target.closest(".form-like");
  if (!form) return;
  evento.preventDefault(); // evita a submissão "normal" do form
  fetch(form.action, {
    method: "POST",
    body: new URLSearchParams(new FormData(form))
  })
    .then(response => response.json())
    .then(resposta => {
      const icone = resposta.like ? "bi-heart-fill" : "bi-heart";
      document.querySelector(`#like-${resposta.id_livro}`).innerHTML =
        `<span>${resposta.favoritos}</span><i class="bi ${icone} ms-1"></i>`;
      buscarMensagens();
    })
    .catch(erro => alert(erro));
});

// Filtro por gênero
document.addEventListener("change", function(evento) {
  const select = evento.target.closest("#generos-select");
  if (!select) return;
  document.querySelector(".album").innerHTML = spinner;
  fetch(`${livrosUrl}?f=${select.value}`)
    .then(response => response.text())
    .then(html => {
      document.querySelector(".album").innerHTML = html;
    });
});

// Paginação da galeria (apenas links com data-url)
document.addEventListener("click", function(evento) {
  const link = evento.target.closest(".page-link[data-url]");
  if (!link || !link.dataset.url) return;
  evento.preventDefault();
  document.querySelector(".album").innerHTML = spinner;
  fetch(link.dataset.url)
    .then(response => response.text())
    .then(html => {
      document.querySelector(".album").innerHTML = html;
    });
});

// ---------- Dashboard: CRUD de livros ----------

// Recarrega a tabela de livros, mantendo a ordenação e a página atuais.
function atualizarTabela() {
  const tabela = document.querySelector("#tabela-livros");
  if (!tabela) return;
  fetch(tabela.dataset.url + window.location.search)
    .then(response => response.text())
    .then(html => {
      tabela.innerHTML = html;
    });
}

// Abrir os forms/detalhes no modal
document.addEventListener("click", function(evento) {
  const botao = evento.target.closest(".btn-criar");
  if (!botao) return;
  evento.preventDefault(); // evita seguir o link
  carregarNoModal(botao.href, "Novo livro");
});

document.addEventListener("click", function(evento) {
  const botao = evento.target.closest(".btn-detalhar");
  if (!botao) return;
  evento.preventDefault();
  carregarNoModal(botao.href, "Detalhar livro");
});

document.addEventListener("click", function(evento) {
  const botao = evento.target.closest(".btn-editar");
  if (!botao) return;
  evento.preventDefault();
  carregarNoModal(botao.href, "Editar livro");
});

document.addEventListener("click", function(evento) {
  const botao = evento.target.closest(".btn-remover");
  if (!botao) return;
  evento.preventDefault();
  carregarNoModal(botao.href, "Remover livro");
});

// Envio dos forms que estão no modal (criar, editar e remover).
// O servidor responde:
//  - 200/201 (response.ok): deu certo -> fecha o modal e atualiza a tabela;
//  - 400: form inválido -> o corpo da resposta é o form com os erros.
document.addEventListener("submit", function(evento) {
  const form = evento.target.closest(".form-modal");
  if (!form) return;
  evento.preventDefault();
  fetch(form.action, { method: "POST", body: new FormData(form) })
    .then(response => {
      if (response.ok) {
        meuModal.hide();
        atualizarTabela();
      } else {
        response.text().then(html => {
          document.querySelector("#modal .modal-body").innerHTML = html;
        });
      }
      buscarMensagens();
    })
    .catch(erro => alert(erro));
});
