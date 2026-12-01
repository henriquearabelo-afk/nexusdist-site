/* Formulário de cotação: monta a mensagem no navegador e abre WhatsApp ou e-mail.
   Nada é enviado a servidor nem guardado pelo site. */
(function () {
  var WHATSAPP = "5561996700424";
  var EMAIL = "nexusdistribuicaodf@gmail.com";
  var LIMITE_URL = 1900; /* wa.me e mailto falham em silêncio acima de ~2000 caracteres */

  /* Cabeçalho fixo: ganha o fio laranja e a sombra assim que a página rola. */
  var topo = document.getElementById("topo");
  if (topo) {
    var marcar = function () { topo.classList.toggle("rolou", window.scrollY > 8); };
    window.addEventListener("scroll", marcar, { passive: true });
    marcar();
  }

  /* Botão fixo de WhatsApp (celular): some enquanto o herói ou o formulário estão na tela,
     porque ali já existe um botão de ação. Sem IntersectionObserver, fica sempre visível. */
  var fab = document.getElementById("fab-zap");
  if (fab) {
    var heroi = document.querySelector(".topo-heroi");
    var contato = document.getElementById("contato");
    if (!("IntersectionObserver" in window) || !heroi || !contato) {
      fab.classList.add("visivel");
    } else {
      var naTela = { heroi: true, contato: false };
      var io = new IntersectionObserver(function (itens) {
        itens.forEach(function (i) { naTela[i.target === heroi ? "heroi" : "contato"] = i.isIntersecting; });
        fab.classList.toggle("visivel", !naTela.heroi && !naTela.contato);
      });
      io.observe(heroi);
      io.observe(contato);
    }
  }

  var form = document.getElementById("form-cotacao");
  if (!form) return;
  var resumo = document.getElementById("erro");
  var envio = document.getElementById("envio");
  var envioTexto = document.getElementById("envio-texto");
  var btnReabrir = document.getElementById("reabrir");
  var copiado = document.getElementById("copiado");
  var anuncio = document.getElementById("anuncio");
  var ultimo = null;

  function valor(id) { return form.elements[id].value.trim(); }

  /* E-mail simples, ou telefone com 10 a 13 dígitos (DDD, com ou sem +55). */
  function contatoValido(v) {
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
    if (!/^[+()\d\s.-]+$/.test(v)) return false;
    var digitos = v.replace(/\D/g, "").length;
    return digitos >= 10 && digitos <= 13;
  }

  var REGRAS = {
    nome: function (v) { return v ? "" : "Informe seu nome."; },
    retorno: function (v) {
      if (!v) return "Informe um telefone ou e-mail para retorno.";
      return contatoValido(v) ? "" : "Confira o retorno: use um telefone com DDD, como (61) 99999-9999, ou um e-mail, como nome@empresa.com.br.";
    },
    pedido: function (v) { return v ? "" : "Descreva o item e a quantidade."; }
  };
  var IDS = ["nome", "retorno", "pedido"];

  function validarCampo(id) {
    var msg = REGRAS[id](valor(id));
    form.elements[id].setAttribute("aria-invalid", msg ? "true" : "false");
    document.getElementById("erro-" + id).textContent = msg;
    return !msg;
  }

  function validar() {
    var primeiro = null;
    IDS.forEach(function (id) {
      if (!validarCampo(id) && !primeiro) primeiro = id;
    });
    if (primeiro) {
      resumo.textContent = "Corrija os campos com erro.";
      form.elements[primeiro].focus();
      return false;
    }
    resumo.textContent = "";
    return true;
  }

  /* Valida ao sair do campo (depois de editado) e some o erro assim que a pessoa corrige. */
  IDS.forEach(function (id) {
    var el = form.elements[id];
    el.addEventListener("input", function () {
      el.dataset.editado = "1";
      if (el.getAttribute("aria-invalid") === "true") {
        validarCampo(id);
        if (IDS.every(function (i) { return form.elements[i].getAttribute("aria-invalid") !== "true"; })) resumo.textContent = "";
      }
    });
    el.addEventListener("blur", function () {
      if (el.dataset.editado) validarCampo(id);
    });
  });

  function montarTexto() {
    var linhas = ["Olá, gostaria de uma cotação.", "", "Nome: " + valor("nome")];
    if (valor("org")) linhas.push("Empresa ou órgão: " + valor("org"));
    linhas.push("Retorno: " + valor("retorno"), "", "Preciso de:", valor("pedido"));
    return linhas.join("\n");
  }

  function urlDo(canal, texto) {
    var t = encodeURIComponent(texto);
    return canal === "email"
      ? "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Pedido de cotação") + "&body=" + t
      : "https://wa.me/" + WHATSAPP + "?text=" + t;
  }

  /* Devolve false quando a mensagem é longa demais para abrir direto. */
  function abrir(canal, texto) {
    var url = urlDo(canal, texto);
    if (url.length > LIMITE_URL) return false;
    if (canal === "email") window.location.href = url;
    else window.open(url, "_blank", "noopener");
    return true;
  }

  /* Região viva persistente (#anuncio): zera e escreve no ciclo seguinte para o leitor de tela
     anunciar também um texto repetido. O painel visível não recebe foco: o próximo Tab já cai nos botões dele. */
  function anunciar(msg) {
    anuncio.textContent = "";
    setTimeout(function () { anuncio.textContent = msg; }, 50);
  }

  function mostrarEnvio(canal, aberto) {
    var msg;
    if (!aberto) {
      msg = "A mensagem ficou longa demais para abrir direto. Copie o texto e cole no WhatsApp, (61) 99670-0424, ou no e-mail " + EMAIL + ".";
    } else if (canal === "email") {
      msg = "Abrimos o seu programa de e-mail com a mensagem pronta. Se nada abriu, copie a mensagem e envie para " + EMAIL + ".";
    } else {
      msg = "Abrimos o WhatsApp com a sua mensagem. Revise e toque em enviar. Se ele não abriu, copie a mensagem e cole numa conversa com (61) 99670-0424.";
    }
    envioTexto.textContent = msg;
    copiado.textContent = "";
    btnReabrir.hidden = !aberto;
    envio.hidden = false;
    anunciar(msg);
    envio.scrollIntoView({ block: "nearest" });
  }

  function enviar(canal) {
    if (!validar()) return;
    envio.hidden = true;
    ultimo = { canal: canal, texto: montarTexto() };
    mostrarEnvio(canal, abrir(canal, ultimo.texto));
  }

  function copiar() {
    if (!ultimo) return;
    var aviso = function (msg) {
      copiado.textContent = msg;
      anunciar(msg);
    };
    var pronto = function () { aviso("Mensagem copiada."); };
    var falhou = function () { aviso("Não foi possível copiar. Use o botão do WhatsApp ou do e-mail."); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ultimo.texto).then(pronto, copiarReserva);
    } else {
      copiarReserva();
    }
    function copiarReserva() {
      var area = document.createElement("textarea");
      var ok = false;
      area.value = ultimo.texto;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(area);
      if (ok) pronto(); else falhou();
    }
  }

  /* Enter em qualquer campo de uma linha envia pelo WhatsApp. */
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    enviar("whatsapp");
  });

  form.addEventListener("click", function (ev) {
    var botao = ev.target.closest("button");
    if (!botao) return;
    if (botao.dataset.canal === "email") enviar("email");
    else if (botao.id === "copiar") copiar();
    else if (botao.id === "reabrir" && ultimo) abrir(ultimo.canal, ultimo.texto);
  });
})();
