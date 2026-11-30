/* Formulário de cotação: monta a mensagem no navegador e abre WhatsApp ou e-mail.
   Nada é enviado a servidor nem guardado pelo site. */
(function () {
  var WHATSAPP = "5561996700424";
  var EMAIL = "nexusdistribuicaodf@gmail.com";

  /* Cabeçalho fixo: ganha o fio laranja e a sombra assim que a página rola. */
  var topo = document.getElementById("topo");
  if (topo) {
    var marcar = function () { topo.classList.toggle("rolou", window.scrollY > 8); };
    window.addEventListener("scroll", marcar, { passive: true });
    marcar();
  }

  var form = document.getElementById("form-cotacao");
  if (!form) return;
  var erro = document.getElementById("erro");
  var CAMPOS = [
    { id: "nome", nome: "seu nome" },
    { id: "retorno", nome: "um telefone ou e-mail para retorno" },
    { id: "pedido", nome: "o que você precisa" }
  ];

  function valor(id) { return form.elements[id].value.trim(); }

  function montarTexto() {
    var linhas = ["Olá, gostaria de uma cotação.", "", "Nome: " + valor("nome")];
    if (valor("org")) linhas.push("Empresa ou órgão: " + valor("org"));
    linhas.push("Retorno: " + valor("retorno"), "", "Preciso de:", valor("pedido"));
    return linhas.join("\n");
  }

  function validar() {
    var faltando = [];
    CAMPOS.forEach(function (c) {
      var el = form.elements[c.id];
      var vazio = !valor(c.id);
      el.setAttribute("aria-invalid", vazio ? "true" : "false");
      if (vazio) {
        el.setAttribute("aria-describedby", "erro");
        faltando.push(c);
      } else {
        el.removeAttribute("aria-describedby");
      }
    });
    if (faltando.length) {
      erro.textContent = "Preencha " + faltando.map(function (c) { return c.nome; }).join(", ") + ".";
      form.elements[faltando[0].id].focus();
      return false;
    }
    erro.textContent = "";
    return true;
  }

  /* Limpa o aviso do campo assim que a pessoa começa a corrigir. */
  CAMPOS.forEach(function (c) {
    form.elements[c.id].addEventListener("input", function () {
      if (this.getAttribute("aria-invalid") === "true" && this.value.trim()) {
        this.setAttribute("aria-invalid", "false");
        this.removeAttribute("aria-describedby");
      }
    });
  });

  function enviar(canal) {
    if (!validar()) return;
    var texto = montarTexto();
    if (canal === "email") {
      window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Pedido de cotação") + "&body=" + encodeURIComponent(texto);
    } else {
      window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(texto), "_blank", "noopener");
    }
  }

  /* Enter em qualquer campo de uma linha envia pelo WhatsApp. */
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    enviar("whatsapp");
  });

  form.addEventListener("click", function (ev) {
    var botao = ev.target.closest("button[data-canal='email']");
    if (botao) enviar("email");
  });
})();
