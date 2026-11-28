/* =====================================================================
   COLEÇÃO ESPECIAL EDUARDO CASAROTTO - CONFIGURAÇÃO CENTRAL
   Tudo o que muda na campanha se altera AQUI, e a página inteira acompanha.
   ===================================================================== */
window.COLECAO = {

  nome: "Coleção Especial Eduardo Casarotto",
  quantidadeLivros: 14,

  /* ---------- preço ---------- */
  precoRegular: 3061.00,       // soma dos 14 livros fora da coleção (precoAvulso de cada livro)
  precoPreVenda: 1997.00,      // preço da coleção na pré-venda
  freteIncluso: true,

  /* ---------- checkout ----------
     Enquanto estiver vazio, os botões aparecem desativados com o aviso
     "Link de compra em configuração". */
  checkoutUrl: "https://payfast.greenn.com.br/201598/offer/H9Vgpc",

  /* nome do produto no checkout enquanto houver autógrafos (aparece na caixa do pedido e no FAQ) */
  nomeProdutoAutografado: "14 Obras | Coleção Especial - Autografada à mão pelo autor",
  formasPagamento: "cartão de crédito (em um ou dois cartões), Pix, boleto e Google Pay",

  /* ---------- campanha ----------
     "auto"      -> abre sozinha na data/hora de "abertura"
     "aberta"    -> vendas abertas agora, ignorando a data
     "encerrada" -> botões desativados e aviso de encerramento */
  statusCampanha: "aberta",
  abertura: "2026-10-31T19:00:00-03:00",   // 19h de Brasília

  /* quando saem os combos menores (aparece no FAQ e na caixa do pedido).
     Deixe "" para tirar o aviso. */
  lancamentoCombosMenores: "no final de novembro",

  /* ---------- autógrafos ----------
     "disponivel" -> mostra a condição dos 100 primeiros
     "encerrado"  -> retira a promessa de autógrafos da página inteira
     A troca é MANUAL: quem acompanha os pedidos com pagamento confirmado
     na Greenn muda para "encerrado" assim que o 100º for confirmado. */
  statusAutografos: "disponivel",
  limiteAutografos: 100,

  /* ---------- envio ---------- */
  dataEnvio: "7 de dezembro de 2026",   // data em que os envios começam (aparece em toda a página)
  dataEnvioCurta: "7 de dezembro",      // versão curta, usada no topo e na barra do celular
  encerramentoVendas: "", // ex.: "A pré-venda vai até 30 de novembro de 2026."

  /* ---------- suporte ---------- */
  suporte: {
    whatsapp: "5564996428026",
    whatsappTexto: "Olá! Tenho uma dúvida sobre a pré-venda da Coleção Especial Eduardo Casarotto.",
    email: "grupo@institutovirtudes.com.br"
  },

  /* ---------- imagens ---------- */
  imagens: {
    autor: "img/autor.webp",
    autorAlt: "Dr. Eduardo Casarotto em palestra, ao lado de exemplares de seus livros.",
    compartilhamento: "https://institutovirtudes.com.br/14-obras/img/og-14-obras-v2.jpg"
  },

  /* ---------- as 14 obras ----------
     Cada livro aparece no topo da página com a capa, uma caixa azul (páginas,
     preço fora e dentro da coleção) e uma descrição curta.
     paginas: número de páginas do livro impresso ("" esconde o número)
     precoAvulso: preço do livro fora da coleção; a soma deve bater com precoRegular.
     precoColecao: quanto o livro vale dentro da coleção; a soma deve bater com precoPreVenda. */
  livros: [
    { id: "fundamentos", titulo: "Fundamentos da Virtologia", sub: "3ª edição", paginas: "1.253",
      precoAvulso: 686.00, precoColecao: 458.00, capa: "img/fundamentos-da-virtologia.webp",
      desc: "O novo Fundamentos: a base da Virtologia, com funcionamento humano, personalidade, necessidades, Faixas de Evolução neurológica, Lei do Fluxo e as 33 virtudes." },

    { id: "manejos", titulo: "Manejos, Técnicas e Supervisão", sub: "", paginas: "752",
      precoAvulso: 416.00, precoColecao: 288.00, capa: "img/manejos-tecnicas-supervisao.webp",
      desc: "Todos os manejos práticos da Virtologia: como investigar, conduzir o atendimento, aplicar cada técnica e como funciona a supervisão." },

    { id: "charuto", titulo: "Às vezes um charuto é só um charuto", sub: "", paginas: "144",
      precoAvulso: 91.00, precoColecao: 49.00, capa: "img/as-vezes-um-charuto.webp",
      desc: "Você é persona ou personalidade? Como separar identidade, temperamento e defesa, três camadas que produzem o mesmo comportamento." },

    { id: "competencias", titulo: "Competências", sub: "O Manual Decifrado", paginas: "564",
      precoAvulso: 216.00, precoColecao: 128.00, capa: "img/competencias.webp",
      desc: "Das 33 virtudes às competências: como virtudes e temperamentos formam as 7 competências centrais, na vida e no trabalho." },

    { id: "raiz", titulo: "A Raiz do Crime", sub: "", paginas: "396",
      precoAvulso: 161.00, precoColecao: 98.00, capa: "img/a-raiz-do-crime.webp",
      desc: "De onde vem o crime, segundo a Virtologia: a formação do caráter, a violência e o caminho da ressocialização." },

    { id: "inteiras", titulo: "Inteiras", sub: "", paginas: "344",
      precoAvulso: 128.00, precoColecao: 84.00, capa: "img/inteiras.webp",
      desc: "As raízes da violência contra a mulher: feminicídio, machismo, feminismo e reversismo lidos pela Virtologia." },

    { id: "pedagogia", titulo: "Pedagogia da Inscrição", sub: "", paginas: "356",
      precoAvulso: 131.00, precoColecao: 86.00, capa: "img/pedagogia-da-inscricao.webp",
      desc: "Como a escola forma a personalidade, mesmo sem perceber: as fases do desenvolvimento, as virtudes e a humanização da escola." },

    { id: "guia-infantil", titulo: "Guia das Virtudes", sub: "Educação Infantil", paginas: "64", guia: true,
      precoAvulso: 201.00, precoColecao: 143.00, capa: "img/guia-educacao-infantil.webp",
      desc: "Neuroplasticidade de 3 a 6 anos: as primeiras virtudes, trabalhadas com a criança na Educação Infantil." },

    { id: "guia-iniciais", titulo: "Guia das Virtudes", sub: "Anos Iniciais", paginas: "", guia: true,
      precoAvulso: 201.00, precoColecao: 143.00, capa: "img/guia-anos-iniciais.webp",
      desc: "Neuroplasticidade de 6 a 10 anos: as virtudes nos Anos Iniciais, para crescer e ser feliz." },

    { id: "guia-finais", titulo: "Guia das Virtudes", sub: "Anos Finais", paginas: "120", guia: true,
      precoAvulso: 201.00, precoColecao: 143.00, capa: "img/guia-anos-finais.webp",
      desc: "Neuroplasticidade de 11 a 14 anos: as virtudes nos Anos Finais. Conteúdo inédito, mesmo com a capa parecida com a do Guia anterior." },

    { id: "guia-professor", titulo: "Guia das Virtudes", sub: "Livro do Professor", paginas: "120", guia: true,
      precoAvulso: 101.00, precoColecao: 56.00, capa: "img/guia-livro-do-professor.webp",
      desc: "O manual do educador: como conduzir o ensino das virtudes em sala de aula." },

    { id: "terceira-onda", titulo: "A Terceira Onda do Trabalho", sub: "", paginas: "264",
      precoAvulso: 121.00, precoColecao: 73.00, capa: "img/a-terceira-onda-do-trabalho.webp",
      desc: "Da sobrevivência ao propósito no trabalho: as três ondas do trabalho e o que muda quando se trabalha por propósito." },

    { id: "america", titulo: "Deus Abençoe a América", sub: "", paginas: "324",
      precoAvulso: 131.00, precoColecao: 80.00, capa: "img/deus-abencoe-a-america.webp",
      desc: "O orgulho espalhado pela nossa cultura: poder, competição, status e consumo como modelo de vida, e o que isso faz com a personalidade." },

    { id: "sistemas", titulo: "Sistemas Humanizados", sub: "Humanização 2.0", paginas: "792",
      precoAvulso: 276.00, precoColecao: 168.00, capa: "img/sistemas-humanizados.webp",
      desc: "Virtologia para o mundo corporativo: gestão de pessoas, saúde mental, riscos psicossociais e NR-1." }
  ]
};
