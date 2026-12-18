/* Dados de EXEMPLO do protótipo VendaFacily.
   Preços e pontos: Planilha do Consultor 2026 (oficial). Duração de uso de cada produto: ESTIMATIVA [CONFIRMAR].
   Clientes, telefones e datas: fictícios. Datas guardadas como "dias atrás" para o protótipo nunca envelhecer. */
window.DADOS = {
  consultora: { nome: "Lúcia", whatsapp: "(11) 9XXXX-XXXX", pontosMes: 62, meta: 100, plano: "R$ 47 por mês" },

  produtos: {
    "1013":  { nome: "Divas Rosê",            tam: "50 ml",  preco: 144.90, pontos: 27, dura: 75, cat: "perfume", img: "img/1013.webp", recorte: "img/perf-1013.webp" },
    "1026":  { nome: "Phases New Moon",       tam: "100 ml", preco: 189.90, pontos: 39, dura: 90, cat: "perfume", img: "img/1026.webp", recorte: "img/perf-1026.webp" },
    "1032":  { nome: "Phases Old Moon",       tam: "100 ml", preco: 189.90, pontos: 39, dura: 90, cat: "perfume", img: "img/1032.webp", recorte: "img/perf-1032.webp" },
    "3030":  { nome: "Lipocrem Antirrugas",   tam: "50 g",   preco: 49.90,  pontos: 12, dura: 45, cat: "rosto",   img: "img/3030.webp" },
    "2025":  { nome: "Gel Creme FPS 70",      tam: "",       preco: 129.90, pontos: 31, dura: 60, cat: "rosto",   img: "img/2025.webp" },
    "1024":  { nome: "Sérum Ácido Hialurônico", tam: "30 ml", preco: 27.90, pontos: 7,  dura: 40, cat: "rosto",   img: "img/1024.webp" },
    "9032A": { nome: "Colágeno de Morango",   tam: "200 g",  preco: 149.90, pontos: 30, dura: 30, cat: "bem-estar", img: "img/9032A.webp" },
    "9028":  { nome: "RennoCaps Women",       tam: "60 cápsulas", preco: 139.90, pontos: 33, dura: 30, cat: "bem-estar", img: "img/9028.webp" }
  },

  /* compras: [código, dias atrás]; aniversario: daqui a N dias (null = longe); fiado: valor combinado e vencimento em N dias */
  clientes: [
    { id: 1,  nome: "Cida Moraes",     gosta: ["perfume"],            compras: [["1026", 88]], aniversario: null, aceitou: true },
    { id: 2,  nome: "Rosana Teixeira", gosta: ["bem-estar"],          compras: [["9032A", 29]], aniversario: null, aceitou: true },
    { id: 3,  nome: "Marlene Souza",   gosta: ["perfume", "rosto"],   compras: [["1013", 40]], aniversario: 2, aceitou: true },
    { id: 4,  nome: "Tânia Ribeiro",   gosta: ["rosto"],              compras: [["2025", 7]], aniversario: null, aceitou: true },
    { id: 5,  nome: "Graça Lima",      gosta: ["bem-estar"],          compras: [["9028", 31]], aniversario: null, aceitou: true },
    { id: 6,  nome: "Neide Carvalho",  gosta: ["perfume"],            compras: [["1032", 20]], aniversario: null, aceitou: true, fiado: { valor: 189.90, vence: 0 } },
    { id: 7,  nome: "Sônia Batista",   gosta: ["rosto"],              compras: [["3030", 12]], aniversario: null, aceitou: true },
    { id: 8,  nome: "Vera Lúcia Alves", gosta: ["perfume"],           compras: [["1013", 150]], aniversario: null, aceitou: true },
    { id: 9,  nome: "Ivone Pereira",   gosta: ["rosto", "bem-estar"], compras: [["1024", 22]], aniversario: null, aceitou: true },
    { id: 10, nome: "Célia Andrade",   gosta: ["perfume"],            compras: [["1026", 55]], aniversario: null, aceitou: false }
  ],

  /* Conteúdo que a equipe VendaFacily publica toda segunda para todas as assinantes */
  novidades: [
    { id: "n1", tipo: "Lançamento", cod: "1032", titulo: "Phases Old Moon chegou",
      linha: "Doce e sofisticado: começa frutado e termina em âmbar.", publico: "perfume" },
    { id: "n2", tipo: "Presente de fim de ano", cod: "1013", titulo: "Presente que ela vai usar",
      linha: "Divas Rosê, chipre floral. Embalagem pronta para presentear.", publico: "perfume" },
    { id: "n3", tipo: "Cuidado diário", cod: "2025", titulo: "Proteção para o verão",
      linha: "Gel creme com FPS 70 para usar todo dia antes de sair.", publico: "rosto" }
  ]
};

/* Conferências: os números da tela saem destes dados */
(function () {
  const D = window.DADOS;
  for (const c of D.clientes) for (const [cod] of c.compras) console.assert(D.produtos[cod], "produto inexistente", cod, c.nome);
  for (const n of D.novidades) console.assert(D.produtos[n.cod], "novidade sem produto", n.id);
  console.assert(D.consultora.pontosMes < D.consultora.meta, "exemplo deve começar abaixo da meta");
})();
