/* Apostila das aulas gravadas (usada em /aulas/acesso/, uma caixa abaixo de cada vídeo).
   Mesmo fluxo de /aula-persona/: nome e WhatsApp primeiro, depois três perguntas, uma por vez
   (nota da aula ou "ainda não assisti", interesse na Virtologia e a condição de dezembro da Formação).
   No fim o PDF é liberado. As respostas vão para o Supabase (função aula-avaliacao): quem marca "Sim"
   vira lead quente no CRM e o grupo dos vendedores é avisado; quem marca "Agora não" ou "Já sou aluno(a)"
   não vira lead, só fica anotado no CRM (se a pessoa já estiver lá). Se o envio falhar, o PDF é liberado mesmo assim.

   Cada caixa é um <div class="ap-apostila iv-form" data-apostila ...> com:
     id           âncora da caixa (ex.: apostila-aula-1). Link direto …/aulas/acesso/#apostila-aula-1 já abre a primeira pergunta.
     data-aula    identificador da aula no Supabase (letras minúsculas, números e hífen)
     data-num     "Aula 1"
     data-pdf     caminho do PDF
     data-tema    nome curto para o Meta Pixel (ex.: "Aula 1 Lei do Fluxo")
     data-depois  frase mostrada depois que a apostila é liberada (ex.: "Depois, siga para a Aula 2, logo abaixo.")
     data-chave   (opcional) chave no navegador de quem já respondeu; padrão iv_apostila_<aula>

   Quem já respondeu a apostila de uma aula, neste aparelho, vê o download direto.
   Quem já respondeu uma apostila encontra nome e WhatsApp preenchidos nas próximas. */
(function () {
  "use strict";
  var ENDPOINT = "https://geyegibuqyzwjrlgenoz.supabase.co/functions/v1/aula-avaliacao";
  var CONTATO = "iv_apostila_contato";

  function lerJSON(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function gravarJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function soDigitos(t) { return String(t || "").replace(/\D/g, ""); }
  function normalizarTelefone(t) {
    var bruto = String(t || "").trim(), d = soDigitos(bruto);
    if (!d) return "";
    if (bruto.charAt(0) === "+") return d;
    if (d.length >= 12 && d.indexOf("55") === 0) return d;
    if (d.length === 10 || d.length === 11) return "55" + d;
    return d;
  }
  function telefoneValido(t) {
    var bruto = String(t || "").trim(), n = normalizarTelefone(t);
    if (bruto.charAt(0) === "+" && n.indexOf("55") !== 0) return n.length >= 8 && n.length <= 15;
    return /^55[1-9][0-9](9[0-9]{8}|[2-8][0-9]{7})$/.test(n);
  }
  function primeiroNome(n) { return String(n || "").trim().split(/\s+/)[0] || ""; }
  function esc(t) {
    return String(t || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; });
  }

  function montar(cfg, p) {
    var n = esc(cfg.num);
    return "" +
      '<div class="ap-ap-topo">' +
        "<div>" +
          '<p class="ap-ap-rot">Apostila da ' + n + "</p>" +
          '<h3 class="ap-ap-tit">Terminou de assistir à ' + n + "? Baixe a apostila</h3>" +
          '<p class="ap-ap-quando">A apostila acompanha o que o prof. Eduardo explica no vídeo. <strong>Assista à aula até o fim e só depois baixe.</strong></p>' +
        "</div>" +
        '<button class="btn ap-ap-comecar" type="button" aria-controls="' + p + 'form" aria-expanded="false">Já assisti, quero a apostila</button>' +
      "</div>" +

      '<form class="ap-form" id="' + p + 'form" novalidate hidden>' +
        '<p class="ap-passo-txt">Seus dados</p>' +
        '<div class="barra-prog" aria-hidden="true"><i></i></div>' +

        '<fieldset class="ap-passo" data-passo="1">' +
          '<legend tabindex="-1">Para receber a apostila da ' + n + ", informe seu nome e WhatsApp</legend>" +
          '<div class="campo">' +
            '<label for="' + p + 'nome">Seu nome</label>' +
            '<input id="' + p + 'nome" name="nome" type="text" autocomplete="name" maxlength="80" aria-describedby="' + p + 'erro-nome">' +
            '<p class="erro" id="' + p + 'erro-nome" data-erro="nome"></p>' +
          "</div>" +
          '<div class="campo">' +
            '<label for="' + p + 'tel">WhatsApp com DDD</label>' +
            '<input id="' + p + 'tel" name="whatsapp" type="tel" inputmode="tel" autocomplete="tel" placeholder="(11) 91234-5678" maxlength="25" aria-describedby="' + p + 'dica-tel ' + p + 'erro-tel">' +
            '<p class="dica" id="' + p + 'dica-tel">Fora do Brasil? Comece com + e o código do país.</p>' +
            '<p class="erro" id="' + p + 'erro-tel" data-erro="tel"></p>' +
          "</div>" +
          '<div class="hp" aria-hidden="true"><label for="' + p + 'site">Não preencha</label><input id="' + p + 'site" name="site" type="text" tabindex="-1" autocomplete="off"></div>' +
          '<p class="uso-dados">Usamos seus dados só para falar com você sobre as aulas e a Formação. <a href="/privacidade/">Política de Privacidade</a>.</p>' +
        "</fieldset>" +

        '<fieldset class="ap-passo" data-passo="2" hidden>' +
          '<legend tabindex="-1">O quanto você gostou da ' + n + "?</legend>" +
          '<div class="ap-nota-esc">' +
            '<label><input type="radio" name="nota" value="1" aria-label="Nota 1, não gostei"><span>1</span></label>' +
            '<label><input type="radio" name="nota" value="2" aria-label="Nota 2"><span>2</span></label>' +
            '<label><input type="radio" name="nota" value="3" aria-label="Nota 3"><span>3</span></label>' +
            '<label><input type="radio" name="nota" value="4" aria-label="Nota 4"><span>4</span></label>' +
            '<label><input type="radio" name="nota" value="5" aria-label="Nota 5, gostei muito"><span>5</span></label>' +
          "</div>" +
          '<p class="ap-nota-pontas" aria-hidden="true"><span>Não gostei</span><span>Gostei muito</span></p>' +
          '<label class="opcao ap-nao-assisti"><input type="radio" name="nota" value="nao_assistiu"><span>Ainda não assisti à aula</span></label>' +
          '<p class="erro" data-erro="nota"></p>' +
        "</fieldset>" +

        '<fieldset class="ap-passo" data-passo="3" hidden>' +
          '<legend tabindex="-1">Seu interesse pela Virtologia é:</legend>' +
          '<label class="opcao"><input type="radio" name="interesse" value="profissional"><span><strong>Profissional:</strong> quero usar no meu trabalho</span></label>' +
          '<label class="opcao"><input type="radio" name="interesse" value="pessoal"><span><strong>Pessoal:</strong> quero para a minha vida</span></label>' +
          '<label class="opcao"><input type="radio" name="interesse" value="os_dois"><span><strong>Os dois</strong></span></label>' +
          '<p class="erro" data-erro="interesse"></p>' +
        "</fieldset>" +

        '<fieldset class="ap-passo" data-passo="4" hidden>' +
          '<legend tabindex="-1">Quer saber da condição de dezembro da Formação em Virtologia?</legend>' +
          '<label class="opcao"><input type="radio" name="formacao" value="sim"><span>Sim, quero que a equipe me chame no WhatsApp</span></label>' +
          '<label class="opcao"><input type="radio" name="formacao" value="nao"><span>Agora não</span></label>' +
          '<label class="opcao"><input type="radio" name="formacao" value="aluno"><span>Já sou aluno(a) da Formação em Virtologia</span></label>' +
          '<p class="erro" data-erro="formacao"></p>' +
        "</fieldset>" +

        '<div class="ap-acoes">' +
          '<button class="btn-sec ap-voltar" type="button" hidden>Voltar</button>' +
          '<button class="btn ap-proximo" type="button">Próximo</button>' +
          '<button class="btn ap-enviar" type="submit" hidden>Liberar a apostila</button>' +
        "</div>" +
        '<p class="status-envio" role="status" aria-live="polite"></p>' +
      "</form>" +

      '<div class="sucesso" hidden tabindex="-1">' +
        '<h4 class="ap-suc-tit">Pronto! Sua apostila está liberada.</h4>' +
        '<a class="btn ap-baixar" href="' + esc(cfg.pdf) + '" target="_blank" rel="noopener">Baixar a apostila da ' + n + " (PDF)</a>" +
        '<p class="ap-suc-depois"></p>' +
        '<p class="ap-suc-zap" hidden>Nossa equipe vai te chamar no WhatsApp para contar a condição de dezembro da Formação.</p>' +
        '<p class="ap-suc-obr" hidden>Obrigado pela sua opinião.</p>' +
      "</div>";
  }

  function iniciar(caixa, indice) {
    var cfg = {
      aula: caixa.getAttribute("data-aula") || "",
      num: caixa.getAttribute("data-num") || "aula",
      pdf: caixa.getAttribute("data-pdf") || "",
      tema: caixa.getAttribute("data-tema") || caixa.getAttribute("data-aula") || "",
      depois: caixa.getAttribute("data-depois") || ""
    };
    cfg.chave = caixa.getAttribute("data-chave") || ("iv_apostila_" + cfg.aula);
    if (!/^[a-z0-9-]{3,60}$/.test(cfg.aula) || !cfg.pdf) return;

    caixa.innerHTML = montar(cfg, "ap" + (indice + 1) + "-");

    var form = caixa.querySelector(".ap-form");
    var comecar = caixa.querySelector(".ap-ap-comecar");
    var sucesso = caixa.querySelector(".sucesso");
    var btnVoltar = caixa.querySelector(".ap-voltar");
    var btnProximo = caixa.querySelector(".ap-proximo");
    var btnEnviar = caixa.querySelector(".ap-enviar");
    var passoTxt = caixa.querySelector(".ap-passo-txt");
    var barra = caixa.querySelector(".barra-prog i");
    var status = caixa.querySelector(".status-envio");
    var passos = Array.prototype.slice.call(form.querySelectorAll(".ap-passo"));
    var TOTAL = passos.length, PERGUNTAS = TOTAL - 1, atual = 1;

    function valor(n) {
      var el = form.elements[n];
      if (!el) return "";
      if (el.length !== undefined && !el.tagName) { for (var i = 0; i < el.length; i++) if (el[i].checked) return el[i].value; return ""; }
      return String(el.value || "");
    }
    function erro(id, msg) { var p = caixa.querySelector('[data-erro="' + id + '"]'); if (p) p.textContent = msg || ""; }
    function nomeLimpo() { return valor("nome").trim().replace(/\s+/g, " "); }

    /* Mantém o topo do formulário à vista quando a pergunta muda (celular). */
    function trazerParaTela() {
      try {
        var r = form.getBoundingClientRect();
        if (r.top < 0 || r.top > window.innerHeight * 0.6) window.scrollBy({ top: r.top - 16, behavior: "smooth" });
      } catch (e) {}
    }

    function mostrarPasso(n, focar) {
      atual = n;
      passos.forEach(function (f) { f.hidden = Number(f.getAttribute("data-passo")) !== n; });
      btnVoltar.hidden = n === 1;
      btnProximo.hidden = n === TOTAL;
      btnEnviar.hidden = n !== TOTAL;
      passoTxt.textContent = n === 1 ? "Seus dados" : "Pergunta " + (n - 1) + " de " + PERGUNTAS;
      barra.style.width = (n / TOTAL * 100) + "%";
      if (focar) {
        trazerParaTela();
        var lg = passos[n - 1].querySelector("legend");
        try { lg.focus({ preventScroll: true }); } catch (e) {}
      }
    }

    function validarPasso(n) {
      if (n === 2) { if (!valor("nota")) { erro("nota", "Escolha uma nota de 1 a 5, ou marque que ainda não assistiu."); return false; } erro("nota"); }
      if (n === 3) { if (!valor("interesse")) { erro("interesse", "Escolha uma opção."); return false; } erro("interesse"); }
      if (n === 4) { if (!valor("formacao")) { erro("formacao", "Escolha uma opção."); return false; } erro("formacao"); }
      if (n === 1) {
        var nomeOk = nomeLimpo().length >= 2, telOk = telefoneValido(valor("whatsapp"));
        erro("nome", nomeOk ? "" : "Informe seu nome.");
        erro("tel", telOk ? "" : "Informe um WhatsApp válido, com DDD.");
        form.elements.nome.setAttribute("aria-invalid", nomeOk ? "false" : "true");
        form.elements.whatsapp.setAttribute("aria-invalid", telOk ? "false" : "true");
        if (!nomeOk) { form.elements.nome.focus(); return false; }
        if (!telOk) { form.elements.whatsapp.focus(); return false; }
      }
      return true;
    }

    function mostrarSucesso(nome, querFormacao, voltando, naoAssistiu) {
      var pn = primeiroNome(nome);
      caixa.querySelector(".ap-suc-tit").textContent = voltando
        ? "A apostila da " + cfg.num + " continua liberada" + (pn ? ", " + pn : "") + "."
        : "Pronto" + (pn ? ", " + pn : "") + "! A apostila da " + cfg.num + " está liberada.";
      caixa.querySelector(".ap-suc-zap").hidden = !querFormacao;
      caixa.querySelector(".ap-suc-obr").hidden = !!voltando;
      var depois = caixa.querySelector(".ap-suc-depois");
      depois.textContent = naoAssistiu
        ? "Assista à " + cfg.num + " aqui em cima antes de abrir a apostila: ela acompanha o que o prof. Eduardo explica no vídeo."
        : cfg.depois;
      depois.hidden = !depois.textContent;
      comecar.hidden = true;
      form.hidden = true;
      sucesso.hidden = false;
    }

    /* Quem já respondeu a apostila desta aula, neste aparelho, vê o download direto. */
    var salvo = lerJSON(cfg.chave);
    if (salvo && salvo.ok) mostrarSucesso(salvo.nome, false, true, false);

    comecar.addEventListener("click", function () {
      comecar.hidden = true;
      comecar.setAttribute("aria-expanded", "true");
      form.hidden = false;
      /* Quem já respondeu outra apostila encontra nome e WhatsApp preenchidos. */
      var c = lerJSON(CONTATO);
      if (c) {
        if (c.nome && !form.elements.nome.value) form.elements.nome.value = c.nome;
        if (c.whatsapp && !form.elements.whatsapp.value) form.elements.whatsapp.value = c.whatsapp;
      }
      mostrarPasso(1, true);
      try { if (window.gtag) gtag("event", "apostila_inicio", { aula: cfg.aula }); } catch (e) {}
    });
    btnProximo.addEventListener("click", function () {
      if (!validarPasso(atual)) return;
      mostrarPasso(Math.min(atual + 1, TOTAL), true);
    });
    btnVoltar.addEventListener("click", function () { mostrarPasso(Math.max(atual - 1, 1), true); });

    /* O aviso de erro some assim que a pessoa responde ou corrige o campo. */
    var IDS_ERRO = { nome: "nome", whatsapp: "tel", nota: "nota", interesse: "interesse", formacao: "formacao" };
    function limpar(e) {
      var n = e.target && e.target.name, id = IDS_ERRO[n];
      if (!id) return;
      if (n === "nome" && nomeLimpo().length < 2) return;
      if (n === "whatsapp" && !telefoneValido(valor("whatsapp"))) return;
      erro(id, "");
      if (n === "nome" || n === "whatsapp") e.target.setAttribute("aria-invalid", "false");
    }
    form.addEventListener("input", limpar);
    form.addEventListener("change", limpar);

    /* Baixar: o PDF abre em outra aba; esta continua na página das aulas. */
    caixa.querySelector(".ap-baixar").addEventListener("click", function () {
      try { if (window.gtag) gtag("event", "apostila_baixada", { aula: cfg.aula }); } catch (e) {}
    });

    var enviando = false;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (atual < TOTAL) { btnProximo.click(); return; } /* Enter antes do último passo = Próximo */
      if (enviando) return;
      if (!validarPasso(1)) { mostrarPasso(1, true); validarPasso(1); return; }
      for (var k = 2; k <= TOTAL; k++) if (!validarPasso(k)) { mostrarPasso(k, true); return; }
      if (valor("site")) return; /* robô */

      var nome = nomeLimpo();
      var querFormacao = valor("formacao") === "sim";
      var jaAluno = valor("formacao") === "aluno";
      var naoAssistiu = valor("nota") === "nao_assistiu";
      var origem = {};
      try { origem = (window.IVOrigem && window.IVOrigem.ler) ? (window.IVOrigem.ler() || {}) : {}; } catch (x) {}
      var corpo = {
        aula: cfg.aula,
        nome: nome,
        whatsapp: normalizarTelefone(valor("whatsapp")),
        nota: naoAssistiu ? null : Number(valor("nota")),
        assistiu: !naoAssistiu,
        interesse: valor("interesse"),
        quer_formacao: querFormacao,
        ja_aluno: jaAluno,
        pagina: location.href.split("#")[0],
        origem: origem
      };

      enviando = true;
      btnEnviar.disabled = true;
      btnVoltar.disabled = true;
      btnEnviar.textContent = "Liberando...";
      status.textContent = "Enviando suas respostas.";

      var terminou = false;
      function liberar() {
        if (terminou) return;
        terminou = true;
        gravarJSON(cfg.chave, { ok: true, nome: nome });
        gravarJSON(CONTATO, { nome: nome, whatsapp: valor("whatsapp").trim() });
        try { if (window.gtag) gtag("event", "apostila_questionario", { aula: cfg.aula, nota: corpo.nota, interesse: corpo.interesse, quer_formacao: querFormacao, ja_aluno: jaAluno }); } catch (x) {}
        try { if (window.fbq) fbq("trackCustom", "ApostilaAula", { content_name: "Apostila " + cfg.tema }); } catch (x) {}
        if (querFormacao) { try { if (window.fbq) fbq("track", "Contact", { content_name: "Formacao_Dezembro_Questionario_" + cfg.aula }); } catch (x) {} }
        status.textContent = "";
        mostrarSucesso(nome, querFormacao, false, naoAssistiu);
        try { sucesso.focus({ preventScroll: true }); } catch (x) {}
        try { var r = caixa.getBoundingClientRect(); if (r.top < 0) window.scrollBy({ top: r.top - 16, behavior: "smooth" }); } catch (x) {}
      }
      var timer = setTimeout(liberar, 12000);
      try {
        fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) })
          .then(function (r) { if (!r.ok) console.warn("aula-avaliacao respondeu", r.status); })
          .catch(function (err) { console.warn("aula-avaliacao falhou", err); })
          .then(function () { clearTimeout(timer); liberar(); });
      } catch (err) { clearTimeout(timer); liberar(); }
    });

    /* Link direto para a apostila (…/aulas/acesso/#apostila-aula-1): já abre a primeira pergunta. */
    if (caixa.id && location.hash === "#" + caixa.id && !comecar.hidden) {
      comecar.click();
      try { caixa.scrollIntoView({ block: "start" }); } catch (e) {}
    }
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-apostila]"), iniciar);
})();
