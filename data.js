/* Dados de EXEMPLO do protótipo VendaFacily (v2, CRM).
   Preço, custo da consultora e pontos: Planilha do Consultor 2026 (oficial).
   Duração de uso de cada produto: ESTIMATIVA [CONFIRMAR]. Clientes, conversas e vendas: fictícios.
   Datas guardadas como "dias atrás" para o protótipo nunca envelhecer. */
window.DADOS = {
  consultora: { nome: "Lúcia", whatsapp: "(11) 9XXXX-XXXX", pontosMes: 62, meta: 100, plano: "R$ 47 por mês",
    pagamento: "Pix, cartão de crédito ou dinheiro", entrega: "Entrego na sua casa em até 5 dias úteis" },

  produtos: {
    "1032":  { nome: "Phases Old Moon", tam: "100 ml", preco: 189.90, custo: 94.95, pontos: 39, dura: 90, cat: "perfume", img: "img/1032.webp", recorte: "img/perf-1032.webp",
               beneficio: "Doce e sofisticado: começa frutado e termina quente, com âmbar." },
    "1026":  { nome: "Phases New Moon", tam: "100 ml", preco: 189.90, custo: 94.95, pontos: 39, dura: 90, cat: "perfume", img: "img/1026.webp", recorte: "img/perf-1026.webp",
               beneficio: "Flores brancas intensas com cacau e fava tonka. Perfume de presença." },
    "1013":  { nome: "Divas Rosê", tam: "50 ml", preco: 144.90, custo: 72.45, pontos: 27, dura: 75, cat: "perfume", img: "img/1013.webp", recorte: "img/perf-1013.webp",
               beneficio: "Mel e gardênia sobre patchouli. A assinatura da casa." },
    "2025":  { nome: "Gel Creme FPS 70", tam: "", preco: 129.90, custo: 77.94, pontos: 31, dura: 60, cat: "rosto", img: "img/2025.webp", recorte: "img/recorte-2025.png",
               beneficio: "Proteção FPS 70 com textura leve para usar todo dia." },
    "3030":  { nome: "Lipocrem Antirrugas", tam: "50 g", preco: 49.90, custo: 29.94, pontos: 12, dura: 45, cat: "rosto", img: "img/3030.webp", recorte: "img/recorte-3030.png",
               beneficio: "Creme hidratante para a rotina de cuidado com a pele." },
    "1024":  { nome: "Sérum Ácido Hialurônico", tam: "30 ml", preco: 27.90, custo: 16.74, pontos: 7, dura: 40, cat: "rosto", img: "img/1024.webp", recorte: "img/recorte-1024.png",
               beneficio: "Sérum facial com ácido hialurônico para a hidratação da pele." },
    "9032A": { nome: "Colágeno de Morango", tam: "200 g", preco: 149.90, custo: 89.94, pontos: 30, dura: 30, cat: "bem-estar", img: "img/9032A.webp", recorte: "img/recorte-9032A.png",
               beneficio: "Colágeno hidrolisado sabor morango com ácido hialurônico." },
    "9028":  { nome: "RennoCaps Women", tam: "60 cápsulas", preco: 139.90, custo: 83.94, pontos: 33, dura: 30, cat: "bem-estar", img: "img/9028.webp", recorte: "img/recorte-9028.png",
               beneficio: "Óleos de prímula, borragem e linhaça com vitamina E." }
  },

  etapas: [
    { id: "novo",       nome: "Novo contato" },
    { id: "conversa",   nome: "Conversando" },
    { id: "negocia",    nome: "Negociando" },
    { id: "vendido",    nome: "Vendido" },
    { id: "posvenda",   nome: "Pós-venda" },
    { id: "recompra",   nome: "Recompra" }
  ],

  /* Regras que movem o funil sozinho (mostradas na tela Funil) */
  regras: [
    ["Chegou mensagem de um número novo", "Novo contato"],
    ["Você respondeu a cliente", "Conversando"],
    ["Você mandou preço, catálogo ou criativo", "Negociando"],
    ["Você tocou em \"Vendi\"", "Vendido (marca a data da próxima recompra)"],
    ["Passaram 7 dias da venda", "Pós-venda (pergunta se gostou)"],
    ["O produto dela está acabando", "Recompra (volta para a lista de hoje)"],
    ["3 dias sem resposta em Negociando", "Lembrete na lista de hoje"]
  ],

  /* compras: [código, dias atrás]; aniversario: daqui a N dias; fiado: valor e vencimento em N dias
     conversa: [quem, texto, minutos atrás]  (quem: "ela" ou "eu") */
  clientes: [
    { id: 1,  origem: "Indicação", nome: "Cida Moraes", etapa: "recompra", gosta: ["perfume"], compras: [["1026", 88]], aceitou: true, naoLidas: 1,
      conversa: [["eu", "Oi, Cida! Chegou certinho o seu New Moon?", 125000], ["ela", "Chegou sim, estou usando todo dia!", 124000], ["ela", "Oi Lúcia! Tem o Phases New Moon ainda? O meu está acabando", 18]] },
    { id: 11, origem: "Status do WhatsApp", nome: "Joana Prado", etapa: "novo", gosta: ["perfume"], compras: [], aceitou: true, naoLidas: 2, novo: true,
      conversa: [["ela", "Oi! Vi seu status do perfume", 9], ["ela", "Quanto custa aquele rosa?", 8]] },
    { id: 4,  origem: "Instagram", nome: "Tânia Ribeiro", etapa: "posvenda", gosta: ["rosto"], compras: [["2025", 7]], aceitou: true, naoLidas: 1,
      conversa: [["eu", "Oi, Tânia! O Gel Creme FPS 70 chegou certinho? Está gostando?", 50], ["ela", "Amei! Minha irmã quer um também, posso passar seu número?", 35]] },
    { id: 2,  origem: "Indicação", nome: "Rosana Teixeira", etapa: "negocia", gosta: ["bem-estar"], compras: [["9032A", 29]], aceitou: true, naoLidas: 0, semResposta: 3,
      conversa: [["eu", "O Colágeno de Morango sai por R$ 149,90. Posso separar para você?", 4320], ["ela", "Vou ver e te falo", 4300]] },
    { id: 3,  origem: "Loja virtual", nome: "Marlene Souza", etapa: "vendido", gosta: ["perfume", "rosto"], compras: [["1013", 2]], aceitou: true, naoLidas: 0, aniversario: 2,
      conversa: [["ela", "Fechado, quero o Divas Rosê", 2900], ["eu", "Separado! Entrego na quinta.", 2880]] },
    { id: 6,  origem: "Grupo da família", nome: "Neide Carvalho", etapa: "vendido", gosta: ["perfume"], compras: [["1032", 20]], aceitou: true, naoLidas: 0, fiado: { valor: 189.90, vence: 0 },
      conversa: [["eu", "Combinado, Neide! Você me paga dia " + new Date().getDate() + ".", 28800]] },
    { id: 5,  origem: "Status do WhatsApp", nome: "Graça Lima", etapa: "recompra", gosta: ["bem-estar"], compras: [["9028", 31]], aceitou: true, naoLidas: 0,
      conversa: [["eu", "Graça, o seu RennoCaps chegou bem?", 37000], ["ela", "Chegou sim, obrigada!", 36900]] },
    { id: 8,  origem: "Indicação", nome: "Vera Lúcia Alves", etapa: "conversa", gosta: ["perfume"], compras: [["1013", 150]], aceitou: true, naoLidas: 0,
      conversa: [["eu", "Vera, que saudade! Chegaram novidades de perfume. Posso te mandar as fotos?", 1500], ["ela", "Pode sim", 1400]] },
    { id: 9,  origem: "Instagram", nome: "Ivone Pereira", etapa: "posvenda", gosta: ["rosto", "bem-estar"], compras: [["1024", 22]], aceitou: true, naoLidas: 0, conversa: [] },
    { id: 7,  origem: "Loja virtual", nome: "Sônia Batista", etapa: "posvenda", gosta: ["rosto"], compras: [["3030", 12]], aceitou: true, naoLidas: 0, conversa: [] },
    { id: 10, origem: "Status do WhatsApp", nome: "Célia Andrade", etapa: "conversa", gosta: ["perfume"], compras: [["1026", 55]], aceitou: false, naoLidas: 0, conversa: [] }
  ],

  /* vendas deste mês: [cliente id, código, dias atrás, pago?] — preço e custo vêm do produto */
  vendas: [[3, "1013", 2, true], [6, "1032", 20, false], [4, "2025", 7, true], [7, "3030", 12, true], [9, "1024", 22, true]],

  /* objetivo do criativo → frases de venda (a consultora escolhe ou edita) */
  objetivos: {
    lancamento: { nome: "Lançamento", selo: "Lançamento", titulos: ["Seu novo favorito chegou", "Acabou de chegar e já é sucesso", "Novidade que vai virar a sua marca"] },
    promocao:   { nome: "Promoção",   selo: "Só esta semana", titulos: ["Preço especial só esta semana", "Aproveita enquanto dura", "Condição especial para você"] },
    presente:   { nome: "Presente",   selo: "Presente certo", titulos: ["O presente que ela vai amar", "Presente certo, sem erro", "Pronto para presentear"] },
    recompra:   { nome: "Recompra",   selo: "Hora de repor", titulos: ["Acabou o seu? Eu reponho", "Não fique sem o seu favorito", "Hora de repor o seu"] }
  }
};

/* Conferências: os números da tela saem destes dados */
(function () {
  const D = window.DADOS;
  for (const c of D.clientes) {
    for (const [cod] of c.compras) console.assert(D.produtos[cod], "produto inexistente", cod, c.nome);
    console.assert(D.etapas.some(e => e.id === c.etapa), "etapa inexistente", c.nome);
  }
  for (const [id, cod] of D.vendas) console.assert(D.clientes.some(c => c.id === id) && D.produtos[cod], "venda inválida", id, cod);
  for (const p of Object.values(D.produtos)) console.assert(p.custo < p.preco, "custo maior que preço", p.nome);
})();
