/* Formulário de cotação: monta a mensagem no navegador e abre WhatsApp ou e-mail.
   Nada é enviado a servidor nem guardado pelo site. */
(function () {
  var WHATSAPP = "5561996700424";
  var EMAIL = "nexusdistribuicaodf@gmail.com";
  var form = document.getElementById("form-cotacao");
  if (!form) return;
  var erro = document.getElementById("erro");

  function valor(id) { return form.elements[id].value.trim(); }

  function montarTexto() {
    var linhas = ["Olá, gostaria de uma cotação.", "", "Nome: " + valor("nome")];
    if (valor("org")) linhas.push("Empresa ou órgão: " + valor("org"));
    linhas.push("Retorno: " + valor("retorno"), "", "Preciso de:", valor("pedido"));
    return linhas.join("\n");
  }

  function validar() {
    var faltando = [];
    if (!valor("nome")) faltando.push("seu nome");
    if (!valor("retorno")) faltando.push("um telefone ou e-mail para retorno");
    if (!valor("pedido")) faltando.push("o que você precisa");
    if (faltando.length) {
      erro.textContent = "Preencha " + faltando.join(", ") + ".";
      return false;
    }
    erro.textContent = "";
    return true;
  }

  form.addEventListener("click", function (ev) {
    var botao = ev.target.closest("button[data-canal]");
    if (!botao || !validar()) return;
    var texto = montarTexto();
    if (botao.dataset.canal === "whatsapp") {
      window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(texto), "_blank", "noopener");
    } else {
      window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Pedido de cotação") + "&body=" + encodeURIComponent(texto);
    }
  });
})();
