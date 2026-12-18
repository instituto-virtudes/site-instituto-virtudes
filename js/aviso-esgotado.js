/* =====================================================================
   LIVRO FÍSICO ESGOTADO - AVISO QUANDO VOLTAR
   Todo link de compra marcado com data-esgotado abre, por cima da
   página, o aviso de que a versão física está esgotada e um formulário
   curto (nome, WhatsApp e e-mail opcional). O cadastro vai para a
   tabela public.aviso_estoque_livros do Supabase, que não faz parte
   do CRM. A página continua igual: só o clique de compra muda.

   Atributos no link:
     data-esgotado="manual-fisico"            produto (obrigatório)
     data-esgotado-nome="..."                 nome do livro no aviso
     data-esgotado-texto="..."                opcional: texto inteiro do aviso
     data-alternativa-href / -texto           opcional: botão da versão digital
   ===================================================================== */
(function () {
  "use strict";
  var SUPABASE_URL = "https://geyegibuqyzwjrlgenoz.supabase.co";
  var CHAVE_PUBLICAVEL = "sb_publishable_mutLDU4fGSeHnMAX-nnU1w_WsAesYv_"; /* chave pública (nunca a secreta) */
  var TABELA = "aviso_estoque_livros";

  var fundo, caixa, form, ok, erro, enviar, alt, ultimoFoco, produto = "", aberto = false;

  function limpa(v) { return String(v || "").replace(/\s+/g, " ").trim(); }
  function soDigitos(v) { return String(v || "").replace(/\D/g, ""); }
  function whatsNormalizado(v) {
    var d = soDigitos(v);
    if (d.length === 10 || d.length === 11) d = "55" + d;
    return d;
  }

  function montar() {
    if (fundo) return;
    var css = document.createElement("style");
    css.textContent =
      ".ae-fundo{position:fixed;inset:0;z-index:1000;background:rgba(5,13,20,.62);display:flex;align-items:center;justify-content:center;padding:24px;opacity:0;transition:opacity .2s ease}" +
      ".ae-fundo[hidden]{display:none}.ae-fundo.on{opacity:1}" +
      ".ae-caixa{position:relative;width:min(520px,100%);max-height:100%;overflow:auto;background:#fff;border-radius:6px;padding:40px 36px 32px;box-shadow:0 24px 70px rgba(0,0,0,.35);transform:translateY(12px);transition:transform .2s ease;font-family:'Avenir Next',Avenir,'Segoe UI',Arial,sans-serif;color:#050D14}" +
      ".ae-fundo.on .ae-caixa{transform:none}" +
      ".ae-fechar{position:absolute;top:10px;right:10px;width:40px;height:40px;border-radius:50%;border:1px solid #C7D0DA;background:#fff;color:#050D14;font-size:22px;line-height:1;cursor:pointer}" +
      ".ae-fechar:focus-visible,.ae-caixa input:focus-visible,.ae-caixa button:focus-visible,.ae-caixa a:focus-visible{outline:2px solid #2C63C0;outline-offset:2px}" +
      ".ae-selo{display:inline-block;background:#EAE6F4;color:#050D14;font-size:13px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;padding:4px 10px;border-radius:3px;margin-bottom:14px}" +
      ".ae-caixa h2{font-size:24px;line-height:1.25;font-weight:600;letter-spacing:-.02em;margin:0 0 10px}" +
      ".ae-caixa p{font-size:16px;line-height:1.6;margin:0 0 18px;color:#2A3846}" +
      ".ae-caixa label{display:block;font-size:14px;font-weight:600;margin:0 0 6px}" +
      ".ae-caixa label span{font-weight:400;color:#6B7A8C}" +
      ".ae-caixa input{display:block;width:100%;font:inherit;font-size:16px;padding:12px 14px;border:1px solid #C7D0DA;border-radius:3px;margin:0 0 16px;background:#fff;color:#050D14}" +
      ".ae-enviar{display:block;width:100%;font:inherit;font-size:16px;font-weight:600;padding:14px 18px;border:0;border-radius:3px;background:#2C63C0;color:#fff;cursor:pointer;margin-top:4px}" +
      ".ae-enviar:hover{background:#234E99}.ae-enviar[disabled]{opacity:.6;cursor:default}" +
      ".ae-erro{color:#A4262C;font-size:14px;margin:-4px 0 12px}" +
      ".ae-alt{border-top:1px solid #E3E8EE;margin-top:24px;padding-top:18px}" +
      ".ae-alt p{font-size:15px;margin-bottom:12px}" +
      ".ae-alt a{display:inline-block;font-weight:600;color:#2C63C0;text-decoration:underline;text-underline-offset:3px}" +
      ".ae-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}" +
      "html.ae-travado,html.ae-travado body{overflow:hidden}" +
      "@media (max-width:640px){.ae-fundo{padding:0;align-items:stretch}.ae-caixa{width:100%;border-radius:0;padding:56px 22px 28px}}" +
      "@media (prefers-reduced-motion:reduce){.ae-fundo,.ae-caixa{transition:none}}";
    document.head.appendChild(css);

    fundo = document.createElement("div");
    fundo.className = "ae-fundo";
    fundo.hidden = true;
    fundo.innerHTML =
      '<div class="ae-caixa" role="dialog" aria-modal="true" aria-labelledby="ae-titulo">' +
        '<button type="button" class="ae-fechar" aria-label="Fechar">&times;</button>' +
        '<span class="ae-selo">Esgotado</span>' +
        '<h2 id="ae-titulo">A versão física está esgotada no momento</h2>' +
        '<p class="ae-texto"></p>' +
        '<form class="ae-form" novalidate>' +
          '<label for="ae-nome">Seu nome</label>' +
          '<input id="ae-nome" name="nome" type="text" autocomplete="name" maxlength="120" required>' +
          '<label for="ae-whats">WhatsApp com DDD</label>' +
          '<input id="ae-whats" name="whatsapp" type="tel" autocomplete="tel" inputmode="tel" placeholder="(11) 91234-5678" required>' +
          '<label for="ae-email">E-mail <span>(opcional)</span></label>' +
          '<input id="ae-email" name="email" type="email" autocomplete="email" maxlength="160">' +
          '<div class="ae-hp" aria-hidden="true"><input name="site" type="text" tabindex="-1" autocomplete="off"></div>' +
          '<p class="ae-erro" role="alert" hidden></p>' +
          '<button type="submit" class="ae-enviar">Quero ser avisado quando voltar</button>' +
        '</form>' +
        '<div class="ae-ok" hidden><p class="ae-ok-texto"></p></div>' +
        '<div class="ae-alt" hidden><p>Se não quiser esperar, a versão digital continua disponível, com acesso imediato.</p><a target="_blank" rel="noopener"></a></div>' +
      "</div>";
    document.body.appendChild(fundo);
    caixa = fundo.querySelector(".ae-caixa");
    form = fundo.querySelector(".ae-form");
    ok = fundo.querySelector(".ae-ok");
    erro = fundo.querySelector(".ae-erro");
    enviar = fundo.querySelector(".ae-enviar");
    alt = fundo.querySelector(".ae-alt");

    fundo.querySelector(".ae-fechar").addEventListener("click", fecharAviso);
    fundo.addEventListener("click", function (e) { if (e.target === fundo) fecharAviso(); });
    document.addEventListener("keydown", function (e) {
      if (!aberto) return;
      if (e.key === "Escape") { fecharAviso(); return; }
      if (e.key === "Tab") {
        var alvos = Array.prototype.filter.call(caixa.querySelectorAll("button,input:not([tabindex='-1']),a[href]"), function (el) { return el.offsetParent !== null; });
        if (!alvos.length) return;
        var i = alvos.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); alvos[alvos.length - 1].focus(); }
        else if (!e.shiftKey && i === alvos.length - 1) { e.preventDefault(); alvos[0].focus(); }
      }
    });
    form.addEventListener("submit", aoEnviar);
  }

  function falhar(msg) { erro.textContent = msg; erro.hidden = false; }

  function abrir(a) {
    montar();
    ultimoFoco = document.activeElement;
    produto = a.getAttribute("data-esgotado");
    var nomeLivro = a.getAttribute("data-esgotado-nome") || "Este livro";
    fundo.querySelector(".ae-texto").textContent = a.getAttribute("data-esgotado-texto") || (nomeLivro + " acabou no estoque. Deixe seu contato e a gente te avisa pelo WhatsApp assim que ele voltar para venda.");
    var altHref = a.getAttribute("data-alternativa-href");
    if (altHref) {
      var l = alt.querySelector("a");
      l.href = altHref;
      l.textContent = a.getAttribute("data-alternativa-texto") || "Adquirir a versão digital";
      alt.hidden = false;
    } else { alt.hidden = true; }
    form.hidden = false; ok.hidden = true; erro.hidden = true;
    enviar.disabled = false; enviar.textContent = "Quero ser avisado quando voltar";
    fundo.hidden = false;
    document.documentElement.classList.add("ae-travado");
    requestAnimationFrame(function () { fundo.classList.add("on"); });
    aberto = true;
    setTimeout(function () { form.nome.focus(); }, 50);
    if (typeof fbq === "function") fbq("trackCustom", "ProdutoEsgotado", { produto: produto });
    if (typeof gtag === "function") gtag("event", "produto_esgotado", { produto: produto, page_path: location.pathname });
  }

  function fecharAviso() {
    if (!aberto) return;
    aberto = false;
    fundo.classList.remove("on");
    document.documentElement.classList.remove("ae-travado");
    setTimeout(function () { fundo.hidden = true; }, 200);
    if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
  }

  function aoEnviar(e) {
    e.preventDefault();
    erro.hidden = true;
    if (form.site.value) return; /* robô: descarta */
    var nome = limpa(form.nome.value);
    var whats = whatsNormalizado(form.whatsapp.value);
    var email = form.email.value.trim().toLowerCase();
    if (nome.length < 2) { falhar("Escreva seu nome."); form.nome.focus(); return; }
    if (whats.length < 12 || whats.length > 13) { falhar("Confira o WhatsApp: escreva com o DDD, só números."); form.whatsapp.focus(); return; }
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { falhar("Confira o e-mail ou deixe em branco."); form.email.focus(); return; }

    var at = (window.IVOrigem && window.IVOrigem.ler()) || {};
    var corpo = { produto: produto, nome: nome.slice(0, 120), whatsapp: whats, pagina: location.pathname.slice(0, 300) };
    if (email) corpo.email = email.slice(0, 160);
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (k) { if (at[k]) corpo[k] = String(at[k]).slice(0, 200); });

    enviar.disabled = true; enviar.textContent = "Enviando...";
    fetch(SUPABASE_URL + "/rest/v1/" + TABELA, {
      method: "POST",
      headers: { "apikey": CHAVE_PUBLICAVEL, "Content-Type": "application/json", "Prefer": "return=minimal" },
      body: JSON.stringify(corpo)
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) {
        try { console.error("Aviso de estoque:", r.status, t); } catch (x) {}
        throw new Error(String(r.status));
      });
      form.hidden = true;
      ok.querySelector(".ae-ok-texto").textContent = "Pronto, " + nome.split(" ")[0] + ". Assim que a versão física voltar, a gente te avisa pelo WhatsApp.";
      ok.hidden = false;
      if (typeof fbq === "function") fbq("track", "Lead", { content_name: "Aviso de estoque " + produto });
      if (typeof gtag === "function") gtag("event", "generate_lead", { lead_source: "aviso_estoque_" + produto, page_path: location.pathname });
    }).catch(function (err) {
      enviar.disabled = false; enviar.textContent = "Quero ser avisado quando voltar";
      falhar("Não conseguimos registrar seu contato agora. Confira a internet e tente de novo em instantes." + (err && /^\d/.test(err.message) ? " (código " + err.message + ")" : ""));
    });
  }

  function aoClicar(e) {
    var a = e.target && e.target.closest ? e.target.closest("a[data-esgotado]") : null;
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "click") abrir(a);
  }
  document.addEventListener("click", aoClicar, true);
  document.addEventListener("auxclick", aoClicar, true);
})();
