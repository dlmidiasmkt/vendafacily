/* VendaFacily v4 (protótipo de CRM) — tudo é calculado a partir de data.js.
   No sistema real, "mandar" e "chegou mensagem" passam pela WAHA (WhatsApp conectado por QR). Aqui é simulado. */
(function () {
  const D = window.DADOS, C = D.consultora, P = D.produtos;
  const ZAP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>';
  const ZAP_D = (ZAP.match(/d="([^"]+)"/) || [])[1];
  const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="m7.5 12.3 3 3 6-6.3"/></svg>';
  const ENVIAR = '<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:#fff;width:1.3rem;height:1.3rem"><path d="M3.4 20.4 21 12 3.4 3.6l.1 6.5L15 12 3.5 13.9z"/></svg>';
  const MIC = '<svg viewBox="0 0 24 24" stroke-linecap="round" aria-hidden="true" style="width:1.4rem;height:1.4rem;stroke:currentColor;fill:none;stroke-width:1.8"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const brl = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const primeiro = n => n.split(" ")[0];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const semAcento = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const tons = ["#f1e9fd", "#dcebf7", "#e3f1e4", "#fbe9d4", "#fbe1eb", "#f3e9c9", "#d9eeec", "#ece3f6"];
  const tintas = ["#4c2391", "#1d4a6b", "#22562a", "#7a4210", "#932152", "#5c4a10", "#1d5a55", "#4a2f6b"];
  const av = (c, cls = "") => `<span class="avatar ${cls}" style="background:${tons[c.id % 8]};color:${tintas[c.id % 8]}">${esc(c.nome[0])}</span>`;
  const hoje = new Date();
  const emDias = n => { const d = new Date(hoje); d.setDate(d.getDate() + n); return d; };
  const dataCurta = d => d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
  const quandoTxt = n => n <= 0 ? "hoje" : n === 1 ? "amanhã" : n === 2 ? "depois de amanhã" : `em ${n} dias`;
  const meses = d => d >= 60 ? `${Math.round(d / 30)} meses` : `${d} dias`;
  const tempo = m => m < 1 ? "agora" : m < 60 ? `há ${m} min` : m < 1440 ? new Date(Date.now() - m * 60000).toTimeString().slice(0, 5) : m < 2880 ? "ontem" : `há ${Math.floor(m / 1440)} dias`;
  const etapaNome = id => D.etapas.find(e => e.id === id).nome;
  const pil = id => `<span class="pilula et-${id}">${etapaNome(id)}</span>`;
  const cli = id => D.clientes.find(c => c.id == id);
  const ultCompra = c => c.compras.length ? c.compras[c.compras.length - 1] : null;
  const codDe = c => c.interesse || (ultCompra(c) || [])[0] || Object.keys(P).find(k => P[k].cat === c.gosta[0]);
  const prodDe = c => P[codDe(c)];
  const ehToque = matchMedia("(pointer:coarse)").matches;
  const ehPC = () => matchMedia("(min-width:1000px)").matches;
  cli(11).interesse = "1013"; /* "aquele rosa" = Divas Rosê */

  /* ---------- histórico de atividades ---------- */
  const ATIV = [
    ["zap", "Joana Prado mandou mensagem pela 1ª vez", 8], ["zap", "Cida Moraes perguntou do Phases New Moon", 18],
    ["zap", "Tânia Ribeiro respondeu o pós-venda", 35], ["etapa", "Marlene Souza foi para Vendido", 2900],
    ["etapa", "Rosana Teixeira foi para Negociando", 4320], ["venda", "Venda anotada: Gel Creme FPS 70 para Tânia", 10080]
  ];
  const registrar = (tipo, texto) => ATIV.unshift([tipo, texto, 0]);

  /* ---------- funil: mover (manual ou sozinho) ---------- */
  function mover(c, etapa, motivo) {
    if (c.etapa === etapa) return;
    c.etapa = etapa; c.movidoAgora = true;
    registrar("etapa", `${c.nome} foi para ${etapaNome(etapa)}${motivo ? " sozinha" : ""}`);
    if (motivo) { c.conversa.push(["sistema", `Foi para ${etapaNome(etapa)} sozinha: ${motivo}`, 0]); aviso(`A ${primeiro(c.nome)} foi para ${etapaNome(etapa)} sozinha.`); }
    tudo();
  }
  function enviar(c, texto, img) {
    c.conversa.push(["eu", texto, 0, img]);
    if (c.etapa === "novo") mover(c, "conversa", "você respondeu");
    if ((img || /R\$\s?\d/.test(texto)) && ["novo", "conversa", "recompra", "posvenda"].includes(c.etapa)) mover(c, "negocia", img ? "você mandou um criativo" : "você mandou o preço");
    c.semResposta = 0; tudo();
    if (c.id === 11 && /R\$/.test(texto) && !c.respondeu) { /* demonstração: a Joana responde sozinha */
      c.respondeu = true;
      setTimeout(() => { c.conversa.push(["ela", "Que lindo! Quero sim, pode separar um para mim", 0]); c.naoLidas = chatAberto === c.id ? 0 : 1; registrar("zap", "Joana Prado respondeu: quer o Divas Rosê"); tudo(); }, 2600);
    }
  }
  function vender(c, cod) {
    const p = P[cod];
    D.vendas.push([c.id, cod, 0, true]); c.compras.push([cod, 0]); c.fiado = c.fiado && c.fiado.vence > 0 ? c.fiado : c.fiado;
    c.conversa.push(["sistema", `Venda anotada: ${p.nome}, ${brl(p.preco)}`, 0]);
    registrar("venda", `Venda anotada: ${p.nome} para ${primeiro(c.nome)}`);
    mover(c, "vendido"); aviso(`Venda anotada. Vamos lembrar você de oferecer de novo à ${primeiro(c.nome)} em ${p.dura - 5} dias.`);
  }

  /* ---------- agenda (calculada) ---------- */
  function agendaItens() {
    const it = [];
    for (const c of D.clientes) {
      const uc = ultCompra(c), pu = uc && P[uc[0]];
      if (c.fiado) it.push({ c, em: Math.max(0, c.fiado.vence), tipo: "cobranca", txt: `Pagamento combinado · ${brl(c.fiado.valor)}` });
      if (!c.aceitou) continue;
      if (c.semResposta >= 3) it.push({ c, em: 0, tipo: "follow", txt: `Follow-up: ${prodDe(c).nome}` });
      if (c.aniversario != null) it.push({ c, em: c.aniversario, tipo: "aniversario", txt: "Aniversário" });
      if (uc) {
        const falta = pu.dura - 5 - uc[1];
        if (uc[1] < 7) it.push({ c, em: 7 - uc[1], tipo: "posvenda", txt: `Pós-venda: ${pu.nome}` });
        if (falta > -30) it.push({ c, em: Math.max(0, falta), tipo: "recompra", txt: `Recompra: ${pu.nome}` });
      }
    }
    return it.filter(i => i.em <= 60).sort((a, b) => a.em - b.em);
  }
  const ROTULO = { cobranca: "Pagamento", follow: "Follow-up", aniversario: "Aniversário", posvenda: "Pós-venda", recompra: "Recompra" };
  const diaBox = em => { const d = emDias(em); return `<span class="dia${em <= 0 ? " hoje" : ""}"><b>${d.getDate()}</b><small>${em <= 0 ? "hoje" : d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "")}</small></span>`; };

  /* ---------- Início ---------- */
  function montarHoje() {
    const itens = [];
    for (const c of D.clientes) {
      const uc = ultCompra(c), p = prodDe(c), pn = primeiro(c.nome), L = C.nome, pu = uc && P[uc[0]];
      if (c.naoLidas) {
        const ult = [...c.conversa].reverse().find(m => m[0] === "ela");
        itens.push({ c, p, ordem: 0, tipo: "responder", motivo: c.novo ? "Cliente nova esperando resposta" : "Está esperando a sua resposta", detalhe: `"${ult[1]}"`, abrir: true }); continue;
      }
      if (c.fiado && c.fiado.vence <= 0) itens.push({ c, p: pu, ordem: 5, tipo: "cobranca", motivo: "Combinou de pagar hoje", detalhe: `${brl(c.fiado.valor)} · ${pu.nome}`,
        msg: `Oi, ${pn}! Aqui é a ${L}. Passando para lembrar do ${pu.nome}, ${brl(c.fiado.valor)}, que combinamos para hoje. Pode ser no Pix? Se precisar de mais uns dias, é só me falar.` });
      if (!c.aceitou) continue;
      if (c.semResposta >= 3) itens.push({ c, p, ordem: 1, tipo: "follow", motivo: `Sem resposta há ${c.semResposta} dias`, detalhe: `Estava negociando ${p.nome}`,
        msg: `Oi, ${pn}! Aqui é a ${L}. Consegui segurar o ${p.nome} para você até amanhã. Quer que eu separe?` });
      else if (c.aniversario != null && c.aniversario <= 3) itens.push({ c, p, ordem: 2, tipo: "aniversario", motivo: `Faz aniversário ${quandoTxt(c.aniversario)}`, detalhe: `Dia ${dataCurta(emDias(c.aniversario))}`,
        msg: `Oi, ${pn}! Aqui é a ${L}. Vi que seu aniversário está chegando e já quero te desejar tudo de bom! Se quiser se dar um presente, separei umas sugestões que combinam com você. Posso te mandar?` });
      else if (uc && uc[1] >= pu.dura - 5 && uc[1] <= pu.dura + 30) itens.push({ c, p: pu, ordem: 1, tipo: "recompra", motivo: `O ${pu.nome} dela deve estar acabando`, detalhe: `Comprou há ${uc[1]} dias`,
        msg: `Oi, ${pn}! Tudo bem? Aqui é a ${L}. Faz uns ${meses(uc[1])} que você levou o ${pu.nome} e ele já deve estar no finzinho. Quer que eu separe outro? Sai por ${brl(pu.preco)}.` });
      else if (uc && uc[1] === 7) itens.push({ c, p: pu, ordem: 3, tipo: "posvenda", motivo: `Recebeu o ${pu.nome} há 7 dias`, detalhe: "Pergunte se gostou e peça uma indicação",
        msg: `Oi, ${pn}! Aqui é a ${L}. O ${pu.nome} chegou certinho? Está gostando? Se tiver alguma amiga que também ia gostar, me indica que eu cuido dela com o mesmo carinho.` });
      else if (uc && uc[1] > pu.dura + 30) itens.push({ c, p: pu, ordem: 4, tipo: "sumida", motivo: `Não compra há ${meses(uc[1])}`, detalhe: `A última compra foi ${pu.nome}`,
        msg: `Oi, ${pn}! Aqui é a ${L}, que saudade! Chegaram novidades que combinam com o ${pu.nome} que você gostou. Posso te mandar as fotos?` });
    }
    return itens.sort((a, b) => a.ordem - b.ordem).map(i => ({ ...i, key: i.tipo + i.c.id }));
  }
  const feitos = new Set(), adiados = new Set();
  let HOJE = [];
  function desenharInicio() {
    const h = new Date().getHours(), saud = h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
    $("#t-ini").textContent = `${saud}, ${C.nome}`;
    const esperando = D.clientes.filter(c => c.naoLidas).length;
    const negoc = D.clientes.filter(c => c.etapa === "negocia"), emJogo = negoc.reduce((s, c) => s + prodDe(c).preco, 0);
    const recomprar = D.clientes.filter(c => c.etapa === "recompra").length;
    const receber = D.clientes.filter(c => c.fiado).reduce((s, c) => s + c.fiado.valor, 0);
    const k = (ic, rot, val, sub, dest) => `<div class="kpi${dest ? " destaque" : ""}"><img src="img/icones/${ic}.webp" alt="" width="48" height="48"><dl><dt>${rot}</dt><dd>${val}</dd><small>${sub}</small></dl></div>`;
    $("#kpis").innerHTML = k("conversas", "Esperando resposta", esperando, esperando === 1 ? "conversa" : "conversas", true)
      + k("funil", "Em negociação", brl(emJogo), `${negoc.length} ${negoc.length === 1 ? "cliente" : "clientes"}`)
      + k("clientes", "Para recomprar", recomprar, "produto acabando")
      + k("agenda", "Fiado a receber", brl(receber), receber ? "combinado para hoje" : "nada pendente");
    /* funil por etapa */
    const cont = D.etapas.map(e => { const cs = D.clientes.filter(c => c.etapa === e.id); return [e, cs.length, cs.reduce((s, c) => s + prodDe(c).preco, 0)]; });
    const max = Math.max(...cont.map(x => x[1]), 1);
    $("#painel-funil").innerHTML = `<div class="cab-painel"><h2>Funil por etapa</h2><button class="link" data-tela="funil">Ver funil</button></div>
      <ul class="barras-funil">${cont.map(([e, n, v]) => `<li><span>${e.nome}</span><span class="tr"><i style="width:${Math.max(8, n / max * 100)}%;background:var(--et-${e.id})">${n}</i></span><b>${n ? brl(v).replace(",00", "") : "—"}</b></li>`).join("")}</ul>`;
    /* próximos follow-ups */
    const vistos = new Set(), ag = agendaItens().filter(i => !vistos.has(i.c.id) && vistos.add(i.c.id)).slice(0, 5);
    $("#painel-follow").innerHTML = `<div class="cab-painel"><h2>Próximos contatos</h2><button class="link" data-tela="agenda">Ver agenda</button></div>
      <ul class="follow">${ag.map(i => `<li><button data-ficha="${i.c.id}">${diaBox(i.em)}<span class="txt"><b>${esc(i.c.nome)}</b><small>${esc(i.txt)}</small></span>${pil(i.c.etapa)}</button></li>`).join("")}</ul>`;
    /* para fazer hoje */
    HOJE = montarHoje().filter(i => !adiados.has(i.key));
    const feitas = HOJE.filter(i => feitos.has(i.key)).length;
    $("#contagem").textContent = feitas ? `${feitas} de ${HOJE.length} feitas` : `${HOJE.length} tarefas`;
    const rest = HOJE.length - feitas; $("#c-inicio").textContent = rest; $("#c-inicio").hidden = !rest;
    $("#lista-hoje").innerHTML = HOJE.map(i => feitos.has(i.key) ? `
      <article class="cartao feito" data-k="${i.key}">${CHECK}<p>${esc(primeiro(i.c.nome))}: feito.</p><button data-acao="desfazer">Desfazer</button></article>` : `
      <article class="cartao tipo-${i.tipo}" data-k="${i.key}">
        <div class="linha1">${i.abrir ? av(i.c, "g") : `<img class="foto" src="${i.p.img}" alt="${esc(i.p.nome)}" loading="lazy">`}
          <div><div class="nome">${esc(i.c.nome)} ${pil(i.c.etapa)}</div><div class="motivo">${esc(i.motivo)}</div><div class="detalhe">${esc(i.detalhe)}</div></div></div>
        ${i.abrir ? `<button class="btn btn-zap" style="margin-top:.9rem" data-acao="abrir">${ZAP}Responder</button>` : `
        <div class="balao" data-ver>${esc(i.msg)}</div>
        <textarea class="balao" data-editar hidden aria-label="Mensagem para ${esc(primeiro(i.c.nome))}">${esc(i.msg)}</textarea>
        <button class="mudar" data-acao="mudar">Mudar o texto</button>
        <button class="btn btn-zap" data-acao="enviar">${ZAP}Mandar no WhatsApp</button>
        <div class="dupla"><button class="btn btn-linha" data-acao="feito">Já falei</button><button class="btn btn-linha" data-acao="amanha">Amanhã</button></div>`}
      </article>`).join("") || `<p class="painel">Tudo em dia por hoje. Que tal mandar um criativo novo?</p>`;
    $("#painel-atividade").innerHTML = `<div class="cab-painel"><h2>Atividade recente</h2></div>${linhaTempo(7)}`;
    const nl = D.clientes.filter(c => c.naoLidas).length; $("#c-sino").textContent = nl; $("#c-sino").hidden = !nl;
  }
  function linhaTempo(n) {
    const ic = { zap: ["zap", "W"], etapa: ["", "→"], venda: ["ouro", "R$"] };
    return `<ul class="linha-tempo">${ATIV.slice(0, n).map(([t, txt, m]) => `<li><span class="ic ${ic[t][0]}">${ic[t][1]}</span><p>${esc(txt)}<br><small>${tempo(m)}</small></p></li>`).join("")}</ul>`;
  }
  $("#lista-hoje").addEventListener("click", e => {
    const b = e.target.closest("[data-acao]"); if (!b) return;
    const card = b.closest("[data-k]"), it = HOJE.find(i => i.key === card.dataset.k), a = b.dataset.acao;
    if (a === "abrir") { irPara("conversas"); abrirChat(it.c.id); return; }
    if (a === "mudar") {
      const ta = $("[data-editar]", card), ver = $("[data-ver]", card), ed = !ta.hidden;
      if (ed) { it.msg = ta.value; ver.textContent = ta.value; }
      ta.hidden = ed; ver.hidden = !ed; b.textContent = ed ? "Mudar o texto" : "Pronto, usar este texto"; if (!ed) ta.focus(); return;
    }
    if (a === "enviar") { const ta = $("[data-editar]", card); feitos.add(it.key); enviar(it.c, ta.hidden ? it.msg : ta.value); aviso(`Mensagem enviada para a ${primeiro(it.c.nome)}.`); }
    if (a === "feito") feitos.add(it.key);
    if (a === "amanha") { adiados.add(it.key); aviso(`A ${primeiro(it.c.nome)} volta amanhã na sua lista.`); }
    if (a === "desfazer") feitos.delete(it.key);
    tudo();
  });

  /* ---------- ficha da cliente ---------- */
  function fichaHTML(c, comFechar) {
    const uc = ultCompra(c), pu = uc && P[uc[0]], prox = agendaItens().find(i => i.c === c);
    const total = D.vendas.filter(v => v[0] === c.id).reduce((s, v) => s + P[v[1]].preco, 0);
    return `<div class="topo-folha"><div class="ficha-cab">${av(c, "g")}<div><h2 id="folha-titulo">${esc(c.nome)}</h2>${pil(c.etapa)}</div></div>${comFechar ? '<button class="fechar" data-fechar>Fechar</button>' : ""}</div>
      <dl class="ficha-dados">
        <div><dt>Interesse</dt><dd>${esc(prodDe(c).nome)}</dd></div>
        <div><dt>Última compra</dt><dd>${uc ? `${esc(pu.nome)}, há ${uc[1]} dias` : "Ainda não comprou"}</dd></div>
        <div><dt>Próximo contato</dt><dd>${prox ? `${quandoTxt(prox.em)} · ${ROTULO[prox.tipo]}` : "—"}</dd></div>
        <div><dt>Origem</dt><dd>${esc(c.origem || "—")}</dd></div>
        <div><dt>Comprou com você</dt><dd>${total ? brl(total) + " este mês" : "—"}</dd></div>
        <div><dt>Novidades</dt><dd>${c.aceitou ? "Aceita receber" : "Não quer receber"}</dd></div>
      </dl>
      <p class="rotulo">Mover para</p>
      <div class="chips">${D.etapas.filter(x => x.id !== c.etapa).map(x => `<button data-para="${x.id}" data-c="${c.id}">${x.nome}</button>`).join("")}</div>
      <div class="ficha-acoes"><button class="btn btn-zap" data-conversa="${c.id}">${ZAP}Abrir conversa</button><button class="btn btn-linha" data-vendi="${c.id}">Anotar venda</button></div>`;
  }
  function abrirFicha(id) { const c = cli(id); abrirFolha(fichaHTML(c, true), true); }
  /* ações da ficha valem na folha e no painel ao lado da conversa */
  function acoesFicha(e) {
    const m = e.target.closest("[data-para]"); if (m) { const c = cli(m.dataset.c); if ($("#folha").contains(m)) fecharFolha(); if (m.dataset.para === "vendido") return folhaVendi(c); mover(c, m.dataset.para); aviso(`${primeiro(c.nome)} movida para ${etapaNome(m.dataset.para)}.`); return true; }
    const z = e.target.closest("[data-conversa]"); if (z) { fecharFolha(); irPara("conversas"); abrirChat(z.dataset.conversa); return true; }
    const v = e.target.closest("[data-vendi]"); if (v) { fecharFolha(); folhaVendi(cli(v.dataset.vendi)); return true; }
  }
  document.addEventListener("click", e => {
    const f = e.target.closest("[data-ficha]"); if (f) { e.preventDefault(); abrirFicha(f.dataset.ficha); }
  });
  $("#ficha-lado").addEventListener("click", acoesFicha);

  /* ---------- Conversas ---------- */
  let chatAberto = null, filtroConv = "todas";
  function desenharConversas() {
    let lista = D.clientes.filter(c => c.conversa.some(m => m[0] !== "sistema")).sort((a, b) => a.conversa.at(-1)[2] - b.conversa.at(-1)[2]);
    if (filtroConv === "naolidas") lista = lista.filter(c => c.naoLidas);
    if (filtroConv === "novas") lista = lista.filter(c => c.etapa === "novo" || c.novo);
    const nl = D.clientes.filter(c => c.naoLidas).length; $("#c-conversas").textContent = nl; $("#c-conversas").hidden = !nl;
    $("#lista-conversas").innerHTML = lista.map(c => {
      const u = [...c.conversa].reverse().find(m => m[0] !== "sistema");
      return `<li><button data-c="${c.id}" aria-current="${chatAberto === c.id}">${av(c)}<span class="meio"><span class="n">${esc(c.nome)} ${pil(c.etapa)}</span><span class="ult">${u[0] === "eu" ? "Você: " : ""}${esc(u[1])}</span></span>
        <span class="lado">${tempo(u[2])}${c.naoLidas ? `<span class="naolida">${c.naoLidas}</span>` : ""}</span></button></li>`;
    }).join("") || `<li class="sub" style="padding:1rem">Nenhuma conversa neste filtro.</li>`;
    if (chatAberto) { desenharChat(); $("#ficha-lado").innerHTML = fichaHTML(cli(chatAberto), false); }
    else { $("#chat").innerHTML = `<div class="vazio-chat"><p>Escolha uma conversa.<br>As novas aparecem aqui sozinhas.</p></div>`; $("#ficha-lado").innerHTML = `<p class="sub">A ficha da cliente aparece aqui.</p>`; }
  }
  $(".filtro-conv").addEventListener("click", e => { const b = e.target.closest("[data-fc]"); if (!b) return; filtroConv = b.dataset.fc; $$(".filtro-conv button").forEach(x => x.setAttribute("aria-pressed", x === b)); desenharConversas(); });
  function abrirChat(id) {
    chatAberto = +id; cli(id).naoLidas = 0;
    $("#chat").hidden = false; if (!ehPC()) $("#caixa-lista").hidden = true;
    tudo();
  }
  function desenharChat() {
    const c = cli(chatAberto), p = prodDe(c), rascunho = $("#caixa-texto") ? $("#caixa-texto").value : "";
    $("#chat").innerHTML = `
      <div class="chat-topo"><button class="voltar" data-chat="voltar">‹ Voltar</button>${av(c)}<button class="link-ficha" data-ficha="${c.id}" style="border:0;background:none;text-align:left;cursor:pointer;padding:0"><span class="n">${esc(c.nome)}</span><br><span class="sub" style="font-size:.8rem">Interesse: ${esc(p.nome)}</span></button>
        <label>Etapa <select data-chat="etapa">${D.etapas.map(e => `<option value="${e.id}" ${e.id === c.etapa ? "selected" : ""}>${e.nome}</option>`).join("")}</select></label></div>
      <div class="msgs" id="msgs">${c.conversa.map(m => m[0] === "sistema" ? `<div class="msg sistema">${esc(m[1])}</div>`
        : `<div class="msg ${m[0]}">${m[3] ? `<img src="${m[3]}" alt="Criativo enviado">` : ""}${esc(m[1])}<small>${tempo(m[2])}</small></div>`).join("")}</div>
      <div class="atalhos" aria-label="Respostas prontas"><button data-r="preco">Preço</button><button data-r="criativo">Mandar criativo</button><button data-r="pagamento">Pagamento</button><button data-r="entrega">Entrega</button><button data-r="vendi" class="vendi">Vendi</button></div>
      <form class="escrever"><label class="so-leitor" for="caixa-texto">Mensagem</label><textarea id="caixa-texto" rows="1" placeholder="Escreva uma mensagem"></textarea><button class="btn btn-zap" aria-label="Enviar">${ENVIAR}</button></form>`;
    $("#caixa-texto").value = rascunho;
    const m = $("#msgs"); m.scrollTop = m.scrollHeight;
  }
  $("#lista-conversas").addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (b) abrirChat(b.dataset.c); });
  $("#chat").addEventListener("click", async e => {
    const c = cli(chatAberto); if (!c) return;
    if (e.target.closest('[data-chat="voltar"]')) { chatAberto = null; $("#chat").hidden = true; $("#caixa-lista").hidden = false; tudo(); return; }
    const r = e.target.closest("[data-r]"); if (!r) return;
    const p = prodDe(c), ta = $("#caixa-texto");
    if (r.dataset.r === "preco") ta.value = `O ${p.nome}${p.tam ? " " + p.tam : ""} sai por ${brl(p.preco)}. Posso separar para você?`;
    if (r.dataset.r === "pagamento") ta.value = `Aceito ${C.pagamento}.`;
    if (r.dataset.r === "entrega") ta.value = `${C.entrega}.`;
    if (r.dataset.r === "criativo") { const cv = await desenharCriativo({ cod: codDe(c), obj: "lancamento", t: 0, cta: "Peça pelo WhatsApp", preco: true, f: "feed" }); ta.value = ""; enviar(c, `Olha que lindo, ${primeiro(c.nome)}! ${p.beneficio}`, cv.toDataURL("image/jpeg", .82)); return; }
    if (r.dataset.r === "vendi") return folhaVendi(c);
    ta.focus();
  });
  $("#chat").addEventListener("change", e => { if (e.target.matches('[data-chat="etapa"]')) { const c = cli(chatAberto); if (e.target.value === "vendido") return folhaVendi(c); mover(c, e.target.value); aviso("Etapa alterada."); } });
  $("#chat").addEventListener("submit", e => { e.preventDefault(); const ta = $("#caixa-texto"), t = ta.value.trim(); if (!t) return; ta.value = ""; enviar(cli(chatAberto), t); });
  $("#chat").addEventListener("keydown", e => { if (e.target.id === "caixa-texto" && e.key === "Enter" && !e.shiftKey && !ehToque) { e.preventDefault(); $("#chat form").requestSubmit(); } });
  function folhaVendi(c) {
    let cod = codDe(c);
    abrirFolha(`<div class="topo-folha"><h2 id="folha-titulo">Anotar venda da ${esc(primeiro(c.nome))}</h2><button class="fechar" data-fechar>Fechar</button></div>
      <p class="sub">Toque no produto que ela levou.</p>
      <div class="produtos" role="group" aria-label="Produto vendido">${Object.entries(P).map(([k, p]) => `<button type="button" data-cod="${k}" aria-pressed="${k === cod}"><img src="${p.img}" alt="">${esc(p.nome)}</button>`).join("")}</div>
      <p class="mt" id="vendi-resumo"></p><p class="sub">A venda oficial e os pontos aparecem no seu painel Jan Rosê.</p>
      <button class="btn btn-acento btn-cheio mt" data-confirmar>Anotar venda</button>`);
    const resumo = () => { const p = P[cod]; $("#vendi-resumo").innerHTML = `<b>${brl(p.preco)}</b> · volta para a sua lista de recompra em ${p.dura - 5} dias`; };
    resumo();
    $("#folha").onclick = e => {
      if (e.target.closest("[data-fechar]")) { fecharFolha(); return tudo(); }
      const b = e.target.closest("[data-cod]"); if (b) { cod = b.dataset.cod; $$("[data-cod]", $("#folha")).forEach(x => x.setAttribute("aria-pressed", x === b)); resumo(); }
      if (e.target.closest("[data-confirmar]")) { fecharFolha(); vender(c, cod); }
    };
  }

  /* ---------- Funil ---------- */
  let filtroFunil = "todas";
  function desenharFunil() {
    const q = semAcento($("#busca-funil").value.trim());
    const passa = c => semAcento(c.nome).includes(q) && (filtroFunil === "todas" || (filtroFunil === "nova" && c.naoLidas) || (filtroFunil === "aniversario" && c.aniversario != null && c.aniversario <= 3) || (filtroFunil === "receber" && c.fiado));
    $("#funil").innerHTML = D.etapas.map(e => {
      const cs = D.clientes.filter(c => c.etapa === e.id && passa(c)), valor = cs.reduce((s, c) => s + prodDe(c).preco, 0);
      return `<section class="coluna" data-etapa="${e.id}" aria-label="${e.nome}"><div class="coluna-cab"><h3>${e.nome}<span>${cs.length}</span></h3><small>${cs.length ? brl(valor) + " em jogo" : "Nenhuma cliente"}</small></div>
        ${cs.map(c => `<button class="card${c.movidoAgora ? " movido" : ""}" draggable="true" data-card="${c.id}"><span class="t">${av(c, "p")}<span>${esc(c.nome)}</span></span>
          <span class="p"><img src="${prodDe(c).img}" alt=""><span>${esc(prodDe(c).nome)}</span></span><span class="preco">${brl(prodDe(c).preco)}</span>
          <span class="tags">${c.naoLidas ? '<span class="pilula zap">Mensagem nova</span>' : ""}${c.semResposta >= 3 ? '<span class="pilula aviso">Sem resposta</span>' : ""}${c.fiado ? '<span class="pilula aviso">A receber</span>' : ""}${c.aniversario != null && c.aniversario <= 3 ? '<span class="pilula ouro">Aniversário</span>' : ""}</span></button>`).join("")}
      </section>`;
    }).join("");
    D.clientes.forEach(c => c.movidoAgora = false);
  }
  $("#busca-funil").addEventListener("input", desenharFunil);
  $("#tela-funil .chips").addEventListener("click", e => { const b = e.target.closest("[data-ff]"); if (!b) return; filtroFunil = b.dataset.ff; $$("#tela-funil .chips button").forEach(x => x.setAttribute("aria-pressed", x === b)); desenharFunil(); });
  $("#ver-regras").addEventListener("click", () => {
    abrirFolha(`<div class="topo-folha"><h2 id="folha-titulo">Como o funil anda sozinho</h2><button class="fechar" data-fechar>Fechar</button></div>
      <ul class="regras">${D.regras.map(([q, para]) => `<li>${esc(q)}<b>→ ${esc(para)}</b></li>`).join("")}</ul>`, true);
  });
  let arrastando = null;
  $("#funil").addEventListener("dragstart", e => { const c = e.target.closest(".card"); if (!c) return; arrastando = c.dataset.card; c.classList.add("arrastando"); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", arrastando); });
  $("#funil").addEventListener("dragend", () => { $$(".arrastando").forEach(x => x.classList.remove("arrastando")); $$(".sobre").forEach(x => x.classList.remove("sobre")); });
  $("#funil").addEventListener("dragover", e => { const col = e.target.closest(".coluna"); if (!col) return; e.preventDefault(); $$(".sobre").forEach(x => x !== col && x.classList.remove("sobre")); col.classList.add("sobre"); });
  $("#funil").addEventListener("drop", e => { const col = e.target.closest(".coluna"); if (!col || !arrastando) return; e.preventDefault(); const c = cli(arrastando); arrastando = null; if (col.dataset.etapa === "vendido" && c.etapa !== "vendido") return folhaVendi(c); mover(c, col.dataset.etapa); });
  $("#funil").addEventListener("click", e => { const b = e.target.closest(".card"); if (b) abrirFicha(b.dataset.card); });

  /* ---------- Agenda ---------- */
  function desenharAgenda() {
    const it = agendaItens(), grupos = [["Hoje", i => i.em <= 0], ["Amanhã", i => i.em === 1], ["Próximos 7 dias", i => i.em > 1 && i.em <= 7], ["Mais para frente", i => i.em > 7]];
    $("#agenda").innerHTML = grupos.map(([t, f]) => { const l = it.filter(f);
      return `<article class="painel"><h2>${t} <span class="pilula">${l.length}</span></h2>${l.length ? `<ul class="follow">${l.map(i => `<li><button data-ficha="${i.c.id}">${diaBox(i.em)}<span class="txt"><b>${esc(i.c.nome)}</b><small>${esc(i.txt)}</small></span><span class="pilula ${i.tipo === "aniversario" ? "ouro" : i.tipo === "cobranca" ? "aviso" : "et-recompra"}">${ROTULO[i.tipo]}</span></button></li>`).join("")}</ul>` : '<p class="vazio">Nada marcado.</p>'}</article>`; }).join("");
    const n = it.filter(i => i.em <= 0).length; $("#c-agenda").textContent = n; $("#c-agenda").hidden = !n;
  }

  /* ---------- Clientes ---------- */
  let filtroEtapa = "todas";
  function desenharClientes() {
    const q = semAcento($("#busca").value.trim()), ag = agendaItens();
    const lista = D.clientes.filter(c => semAcento(c.nome).includes(q) && (filtroEtapa === "todas" || c.etapa === filtroEtapa)).sort((a, b) => a.nome.localeCompare(b.nome));
    $("#cli-total").textContent = `${D.clientes.length} clientes cadastradas`;
    $("#filtro-etapa").innerHTML = [["todas", "Todas"], ...D.etapas.map(e => [e.id, e.nome])].map(([id, n]) => `<button data-fe="${id}" aria-pressed="${id === filtroEtapa}">${n}</button>`).join("");
    $("#lista-clientes").innerHTML = lista.map(c => { const uc = ultCompra(c), pr = ag.find(i => i.c === c);
      return `<tr data-ficha="${c.id}" tabindex="0"><td class="c-nome">${av(c)}<span>${esc(c.nome)}${c.aceitou ? "" : '<br><small class="sub">não quer novidades</small>'}</span></td><td class="c-etapa">${pil(c.etapa)}</td>
        <td class="c-prod">${uc ? `${esc(P[uc[0]].nome)} · há ${uc[1]} dias` : "Ainda não comprou"}</td><td class="c-prox">${pr ? `${quandoTxt(pr.em)} · ${ROTULO[pr.tipo]}` : "—"}</td><td class="c-origem">${esc(c.origem || "—")}</td></tr>`; }).join("")
      || `<tr><td class="sub" style="padding:1rem">Nenhuma cliente encontrada.</td></tr>`;
  }
  $("#busca").addEventListener("input", desenharClientes);
  $("#filtro-etapa").addEventListener("click", e => { const b = e.target.closest("[data-fe]"); if (!b) return; filtroEtapa = b.dataset.fe; desenharClientes(); });
  $("#lista-clientes").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.dataset.ficha) abrirFicha(e.target.dataset.ficha); });

  /* ---------- busca global e avisos ---------- */
  $("#busca-global").addEventListener("input", e => {
    const q = semAcento(e.target.value.trim()), r = $("#resultados");
    if (!q) { r.hidden = true; return; }
    const l = D.clientes.filter(c => semAcento(c.nome).includes(q) || semAcento(prodDe(c).nome).includes(q)).slice(0, 6);
    r.innerHTML = l.map(c => `<button data-ficha="${c.id}">${av(c, "p")}<span><b>${esc(c.nome)}</b><small>${etapaNome(c.etapa)} · ${esc(prodDe(c).nome)}</small></span></button>`).join("") || '<p class="sub" style="padding:.6rem">Nada encontrado.</p>';
    r.hidden = false;
  });
  document.addEventListener("click", e => { if (!e.target.closest(".busca-global")) $("#resultados").hidden = true; else if (e.target.closest("[data-ficha]")) { $("#resultados").hidden = true; $("#busca-global").value = ""; } });
  $("#sino").addEventListener("click", () => abrirFolha(`<div class="topo-folha"><h2 id="folha-titulo">Avisos</h2><button class="fechar" data-fechar>Fechar</button></div>${linhaTempo(12)}`, true));

  /* ---------- Criativos ---------- */
  const fotos = {};
  const carregar = src => fotos[src] || (fotos[src] = new Promise((ok, erro) => { const im = new Image(); im.onload = () => ok(im); im.onerror = erro; im.src = src; }));
  const recortes = {};
  /* tira o fundo branco da foto oficial (só o branco ligado à borda, para não furar embalagem branca) */
  async function recortar(src) {
    if (recortes[src]) return recortes[src];
    const im = await carregar(src), w = im.width, h = im.height, cv = document.createElement("canvas");
    cv.width = w; cv.height = h; const g = cv.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, w, h), px = d.data, vis = new Uint8Array(w * h), pilha = [];
    const claro = i => px[i * 4] > 238 && px[i * 4 + 1] > 238 && px[i * 4 + 2] > 238;
    for (let x = 0; x < w; x++) pilha.push(x, (h - 1) * w + x);
    for (let y = 0; y < h; y++) pilha.push(y * w, y * w + w - 1);
    while (pilha.length) {
      const i = pilha.pop(); if (vis[i] || !claro(i)) continue; vis[i] = 1; px[i * 4 + 3] = 0;
      const x = i % w, y = (i / w) | 0;
      if (x > 0) pilha.push(i - 1); if (x < w - 1) pilha.push(i + 1); if (y > 0) pilha.push(i - w); if (y < h - 1) pilha.push(i + w);
    }
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    g.putImageData(d, 0, 0);
    const out = document.createElement("canvas"); out.width = x1 - x0 + 1; out.height = y1 - y0 + 1; out.getContext("2d").drawImage(cv, -x0, -y0);
    return (recortes[src] = out);
  }
  function quebrar(g, texto, larg) { const ws = texto.split(" "), ls = []; let l = ""; for (const w of ws) { const t = l ? l + " " + w : w; if (g.measureText(t).width > larg && l) { ls.push(l); l = w; } else l = t; } if (l) ls.push(l); return ls; }
  function pilula(g, x, y, w, h, cor) { g.fillStyle = cor; g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, h / 2); else g.rect(x, y, w, h); g.fill(); }
  async function desenharCriativo(o) {
    const p = P[o.cod], ob = D.objetivos[o.obj], status = o.f === "status";
    const W = 1080, H = status ? 1920 : 1350, cenaH = status ? 930 : 800, pedTopo = status ? 760 : 680, esc2 = status ? 2.05 : 1.8;
    await Promise.all([document.fonts.load("64px 'Archivo Black'"), document.fonts.load("700 40px 'DM Sans'"), document.fonts.load("400 34px 'DM Sans'")]);
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d");
    g.fillStyle = "#fbf9f6"; g.fillRect(0, 0, W, H);
    /* cenário: pedestal da frente (x 890, topo 392 na imagem de 1456x819) posto no centro; escala grande o bastante para cobrir tudo */
    const cena = await carregar("img/cena.webp"), sw = cena.width * esc2, sh = cena.height * esc2;
    g.save(); g.beginPath(); g.rect(0, 0, W, cenaH); g.clip(); g.drawImage(cena, 540 - 890 * esc2, pedTopo - 392 * esc2, sw, sh); g.restore();
    /* produto em pé sobre o pedestal, com sombra */
    const prod = p.recorte ? await carregar(p.recorte) : await recortar(p.img);
    const maxH = status ? 540 : 520, maxW = status ? 420 : 360, s = Math.min(maxH / prod.height, maxW / prod.width), pw = prod.width * s, ph = prod.height * s;
    g.fillStyle = "rgba(60,30,40,.28)"; g.beginPath(); g.ellipse(540, pedTopo + 6, pw * .55, 16, 0, 0, Math.PI * 2); g.fill();
    g.drawImage(prod, 540 - pw / 2, pedTopo - ph + 10, pw, ph);
    /* selo */
    const topoSelo = status ? 250 : 56;
    g.font = "700 30px 'DM Sans'"; const sl = ob.selo.toUpperCase(), lsl = g.measureText(sl).width + 56;
    pilula(g, 64, topoSelo, lsl, 60, "#874be1"); g.fillStyle = "#fff"; g.fillText(sl, 92, topoSelo + 40);
    /* texto: título, apoio, preço, botão e assinatura, um abaixo do outro */
    const M = 70, larg = W - 2 * M;
    let y = cenaH + (status ? 120 : 86);
    g.fillStyle = "#24133a"; g.font = `${status ? 84 : 70}px 'Archivo Black'`;
    for (const l of quebrar(g, ob.titulos[o.t], larg).slice(0, 2)) { g.fillText(l, M, y); y += status ? 94 : 80; }
    g.fillStyle = "#56486a"; g.font = `400 ${status ? 38 : 31}px 'DM Sans'`; y += status ? 6 : 0;
    const apoio = status ? `${p.nome}${p.tam ? " " + p.tam : ""}. ${p.beneficio}` : `${p.nome}${p.tam ? " " + p.tam : ""}`;
    for (const l of quebrar(g, apoio, larg).slice(0, status ? 2 : 1)) { g.fillText(l, M, y); y += status ? 52 : 42; }
    if (o.preco) { y += status ? 58 : 46; g.fillStyle = "#6c33c8"; g.font = `${status ? 80 : 60}px 'Archivo Black'`; g.fillText(brl(p.preco), M, y); }
    const ctaH = status ? 112 : 96, ctaY = y + (status ? 50 : 34);
    g.font = `700 ${status ? 42 : 37}px 'DM Sans'`; const ctw = g.measureText(o.cta).width;
    pilula(g, M, ctaY, ctw + 186, ctaH, "#1f9e4f");
    if (ZAP_D) { g.save(); g.translate(M + 40, ctaY + ctaH / 2 - 25); g.scale(50 / 24, 50 / 24); g.fillStyle = "#fff"; g.fill(new Path2D(ZAP_D)); g.restore(); }
    g.fillStyle = "#fff"; g.fillText(o.cta, M + 118, ctaY + ctaH / 2 + 13);
    g.fillStyle = "#6f6380"; g.font = `500 ${status ? 30 : 26}px 'DM Sans'`;
    g.fillText(`${C.nome} · ${C.whatsapp} · Consultora Independente`, M, ctaY + ctaH + (status ? 66 : 54));
    console.assert(ctaY + ctaH + (status ? 66 : 54) <= (status ? 1660 : H - 30), "criativo passou da margem segura", o.cod, o.f);
    return cv;
  }
  const CRI = { cod: "1032", obj: "lancamento", t: 0, cta: "Peça pelo WhatsApp", preco: true, f: "feed" };
  const PRONTOS = [{ cod: "1032", obj: "lancamento", t: 0, nome: "Lançamento da semana" }, { cod: "1013", obj: "presente", t: 0, nome: "Presente de fim de ano" }, { cod: "9032A", obj: "recompra", t: 1, nome: "Recompra do colágeno" }];
  const publicoDe = cod => D.clientes.filter(c => c.aceitou && c.gosta.includes(P[cod].cat));
  async function desenharGaleria() {
    $("#galeria").innerHTML = PRONTOS.map((p, i) => `<article class="pronto" data-p="${i}"><img alt="${esc(p.nome)}"><div><b>${esc(p.nome)}</b><small>${esc(P[p.cod].nome)} · ${publicoDe(p.cod).length} clientes combinam</small><button class="btn btn-zap" data-pronto="${i}">${ZAP}Mandar</button></div></article>`).join("");
    for (const [i, p] of PRONTOS.entries()) { const cv = await desenharCriativo({ ...p, cta: "Peça pelo WhatsApp", preco: true, f: "feed" }); $(`[data-p="${i}"] img`).src = cv.toDataURL("image/jpeg", .85); }
  }
  $("#galeria").addEventListener("click", e => { const b = e.target.closest("[data-pronto]"); if (!b) return; const p = PRONTOS[+b.dataset.pronto]; folhaMandar({ ...p, cta: "Peça pelo WhatsApp", preco: true, f: "feed" }); });
  function montarEstudio() {
    $("#cri-produtos").innerHTML = Object.entries(P).map(([k, p]) => `<button type="button" data-cod="${k}" aria-pressed="${k === CRI.cod}"><img src="${p.img}" alt="">${esc(p.nome)}</button>`).join("");
    $("#cri-objetivos").innerHTML = Object.entries(D.objetivos).map(([k, o]) => `<button type="button" data-obj="${k}" aria-pressed="${k === CRI.obj}">${o.nome}</button>`).join("");
    titulos();
  }
  function titulos() { $("#cri-titulo").innerHTML = D.objetivos[CRI.obj].titulos.map((t, i) => `<option value="${i}" ${i === CRI.t ? "selected" : ""}>${esc(t)}</option>`).join(""); }
  let vezCri = 0;
  async function atualizarCriativo() {
    const v = ++vezCri, cv = await desenharCriativo(CRI); if (v !== vezCri) return;
    $("#cri-quadro").innerHTML = `<img id="cri-img" src="${cv.toDataURL("image/jpeg", .9)}" alt="Criativo: ${esc(D.objetivos[CRI.obj].titulos[CRI.t])}, ${esc(P[CRI.cod].nome)}">`;
    $("#cri-mandar").innerHTML = `${ZAP}Mandar para ${publicoDe(CRI.cod).length}`;
    $("#cri-quantas").textContent = `Clientes que gostam de ${P[CRI.cod].cat} e aceitaram receber.`;
  }
  $("#cri-produtos").addEventListener("click", e => { const b = e.target.closest("[data-cod]"); if (!b) return; CRI.cod = b.dataset.cod; $$("#cri-produtos [data-cod]").forEach(x => x.setAttribute("aria-pressed", x === b)); atualizarCriativo(); });
  $("#cri-objetivos").addEventListener("click", e => { const b = e.target.closest("[data-obj]"); if (!b) return; CRI.obj = b.dataset.obj; CRI.t = 0; $$("#cri-objetivos [data-obj]").forEach(x => x.setAttribute("aria-pressed", x === b)); titulos(); atualizarCriativo(); });
  $("#cri-titulo").addEventListener("change", e => { CRI.t = +e.target.value; atualizarCriativo(); });
  $("#cri-cta").addEventListener("input", e => { CRI.cta = e.target.value.trim() || "Peça pelo WhatsApp"; atualizarCriativo(); });
  $("#cri-preco").addEventListener("change", e => { CRI.preco = e.target.checked; atualizarCriativo(); });
  $(".formato").addEventListener("click", e => { const b = e.target.closest("[data-f]"); if (!b) return; CRI.f = b.dataset.f; $$(".formato [data-f]").forEach(x => x.setAttribute("aria-pressed", x === b)); atualizarCriativo(); });
  $("#cri-salvar").addEventListener("click", async () => {
    const cv = await desenharCriativo(CRI), blob = await new Promise(r => cv.toBlob(r, "image/jpeg", .92));
    const arq = new File([blob], `criativo-${P[CRI.cod].nome.toLowerCase().replace(/\s+/g, "-")}-${CRI.f}.jpg`, { type: "image/jpeg" });
    if (ehToque && navigator.canShare && navigator.canShare({ files: [arq] })) { try { await navigator.share({ files: [arq] }); } catch (_) {} return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = arq.name; a.click(); aviso("Imagem salva. Pronta para o status ou para o Instagram.");
  });
  $("#cri-mandar").addEventListener("click", () => folhaMandar({ ...CRI, f: "feed" }));
  async function folhaMandar(o) {
    const lista = publicoDe(o.cod), cv = await desenharCriativo(o), img = cv.toDataURL("image/jpeg", .82), p = P[o.cod];
    const msg = c => `Oi, ${primeiro(c.nome)}! Aqui é a ${C.nome}. ${D.objetivos[o.obj].titulos[o.t]}: ${p.nome}. Quer que eu separe para você?`;
    abrirFolha(`<div class="topo-folha"><h2 id="folha-titulo">Mandar uma por uma</h2><button class="fechar" data-fechar>Fechar</button></div>
      <p class="sub">Cada uma recebe o criativo com o nome dela na mensagem. Mandar uma por vez protege o seu número.</p>
      <ul class="envio-lista">${lista.map(c => `<li data-c="${c.id}">${av(c)}<span class="n">${esc(c.nome)}</span><button class="btn btn-zap" data-mandar>${ZAP}Mandar</button></li>`).join("")}</ul>`);
    $("#folha").onclick = e => {
      if (e.target.closest("[data-fechar]")) return fecharFolha();
      const b = e.target.closest("[data-mandar]"); if (!b) return;
      const c = cli(b.closest("[data-c]").dataset.c); enviar(c, msg(c), img); b.outerHTML = `<span class="pilula zap">Enviada</span>`;
    };
  }

  /* ---------- nova cliente ---------- */
  function novaCliente() {
    const st = { cod: null, dias: 0 };
    abrirFolha(`<div class="topo-folha"><h2 id="folha-titulo">Nova cliente</h2><button class="fechar" data-fechar>Fechar</button></div>
      <label class="campo"><span>Nome</span><span style="display:flex;gap:.5rem"><input type="text" id="f-nome" autocomplete="off"><button class="btn btn-linha" type="button" id="f-mic" style="width:3.1rem;padding:0;flex:none" aria-label="Falar o nome em vez de digitar">${MIC}</button></span></label>
      <label class="campo"><span>WhatsApp</span><input type="tel" id="f-zap" inputmode="tel" placeholder="(11) 90000-0000"></label>
      <div class="campo"><span>O que ela comprou ou quer?</span><div class="produtos" role="group" aria-label="Produto">${Object.entries(P).map(([k, p]) => `<button type="button" data-cod="${k}" aria-pressed="false"><img src="${p.img}" alt="">${esc(p.nome)}</button>`).join("")}</div></div>
      <div class="campo"><span>Quando?</span><div class="chips" role="group" aria-label="Quando comprou">${[["Ainda não comprou", -1], ["Hoje", 0], ["Semana passada", 7], ["Mês passado", 30]].map(([t, d]) => `<button type="button" data-dias="${d}" aria-pressed="${d === 0}">${t}</button>`).join("")}</div></div>
      <label class="aceite"><input type="checkbox" id="f-aceite" checked><span>Ela aceitou receber minhas mensagens e novidades.</span></label>
      <button class="btn btn-acento btn-cheio mt" id="f-salvar">Salvar cliente</button>`);
    const f = $("#folha");
    f.onclick = e => {
      if (e.target.closest("[data-fechar]")) return fecharFolha();
      const bp = e.target.closest("[data-cod]"); if (bp) { $$("[data-cod]", f).forEach(x => x.setAttribute("aria-pressed", x === bp)); st.cod = bp.dataset.cod; }
      const bd = e.target.closest("[data-dias]"); if (bd) { $$("[data-dias]", f).forEach(x => x.setAttribute("aria-pressed", x === bd)); st.dias = +bd.dataset.dias; }
      if (e.target.closest("#f-mic")) ouvir($("#f-nome"), e.target.closest("#f-mic"));
      if (e.target.closest("#f-salvar")) {
        const nome = $("#f-nome").value.trim();
        if (!nome) { aviso("Escreva ou fale o nome da cliente."); $("#f-nome").focus(); return; }
        if (!st.cod) { aviso("Toque na foto do produto."); return; }
        const p = P[st.cod], comprou = st.dias >= 0;
        D.clientes.push({ id: Date.now() % 1e6, origem: "Cadastro manual", nome, etapa: comprou ? (st.dias >= 7 ? "posvenda" : "vendido") : "novo", gosta: [p.cat], interesse: st.cod, compras: comprou ? [[st.cod, st.dias]] : [], aceitou: $("#f-aceite").checked, naoLidas: 0, conversa: [] });
        registrar("etapa", `${nome} foi cadastrada`); fecharFolha(); tudo();
        aviso(comprou ? `Pronto! Vamos lembrar você de chamar a ${primeiro(nome)} em ${Math.max(1, p.dura - 5 - st.dias)} dias.` : `Pronto! A ${primeiro(nome)} entrou no funil como Novo contato.`);
      }
    };
  }
  $$("[data-nova-cliente]").forEach(b => b.addEventListener("click", novaCliente));
  function ouvir(input, botao) {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) { aviso("Este navegador não ouve a voz. No celular, use o microfone do teclado."); input.focus(); return; }
    const r = new R(); r.lang = "pt-BR"; botao.style.background = "var(--accent-soft)"; aviso("Pode falar o nome...");
    r.onresult = e => { input.value = e.results[0][0].transcript.replace(/(^|\s)\S/g, l => l.toUpperCase()); };
    r.onend = () => botao.style.background = ""; r.start();
  }

  /* ---------- menu "Mais" no celular ---------- */
  $("[data-mais]").addEventListener("click", () => {
    abrirFolha(`<div class="topo-folha"><h2 id="folha-titulo">Mais</h2><button class="fechar" data-fechar>Fechar</button></div>
      <div class="ficha-acoes">
        <button class="btn btn-linha" data-ir="agenda"><img src="img/icones/agenda.webp" alt="" width="28" height="28">Agenda</button>
        <button class="btn btn-linha" data-ir="clientes"><img src="img/icones/clientes.webp" alt="" width="28" height="28">Clientes</button>
        <button class="btn btn-linha" data-ir="ajustes"><img src="img/icones/ajustes.webp" alt="" width="28" height="28">Ajustes</button>
        <a class="btn btn-linha" href="https://janrose.digital/distribuidor" target="_blank" rel="noopener">Meu painel Jan Rosê</a>
      </div>`);
  });

  /* ---------- Ajustes ---------- */
  $("#zap-num").textContent = C.whatsapp;
  (function qr() { /* QR de enfeite, só para mostrar o passo */
    let s = "", seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const marcas = [[0, 0], [22, 0], [0, 22]];
    for (let y = 0; y < 29; y++) for (let x = 0; x < 29; x++) {
      let on = rnd() > .52;
      for (const [a, b] of marcas) {
        if (x >= a - 1 && x <= a + 7 && y >= b - 1 && y <= b + 7) on = false;
        if (x >= a && x < a + 7 && y >= b && y < b + 7) { const dx = x - a, dy = y - b; on = dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4); }
      }
      if (on) s += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    }
    $("#qr").innerHTML = `<g fill="#24133a">${s}</g>`;
  })();
  $("#aj-pag").value = C.pagamento; $("#aj-ent").value = C.entrega;
  $("#aj-pag").addEventListener("change", e => { C.pagamento = e.target.value; aviso("Resposta de pagamento salva."); });
  $("#aj-ent").addEventListener("change", e => { C.entrega = e.target.value; aviso("Resposta de entrega salva."); });
  $("#suporte").innerHTML = ZAP + "Falar com o suporte"; $("#suporte").href = "https://wa.me/?text=" + encodeURIComponent("Oi! Preciso de ajuda com o VendaFacily.");
  $("#plano").textContent = `${C.plano}. Cancele quando quiser, sem multa.`;
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} }, ler = (k, d) => { try { return localStorage.getItem(k) || d; } catch (_) { return d; } };
  function aplicarLetra(v) { document.documentElement.dataset.letra = v; guardar("vendafacily-letra", v); $$(".segmento button").forEach(b => b.setAttribute("aria-pressed", b.dataset.letra === v)); }
  function aplicarTema(t) { document.documentElement.dataset.tema = t; guardar("vendafacily-tema", t); $$(".temas button").forEach(b => b.setAttribute("aria-pressed", b.dataset.tema === t)); }
  aplicarLetra(ler("vendafacily-letra", "normal")); aplicarTema(ler("vendafacily-tema", "berinjela"));
  $(".segmento").addEventListener("click", e => { const b = e.target.closest("[data-letra]"); if (b) aplicarLetra(b.dataset.letra); });
  $(".temas").addEventListener("click", e => { const b = e.target.closest("[data-tema]"); if (b) aplicarTema(b.dataset.tema); });
  let pedidoInstalar = null;
  const instalado = matchMedia("(display-mode: standalone)").matches || navigator.standalone, ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); pedidoInstalar = e; });
  if (instalado) { $("#instalar-texto").textContent = "O VendaFacily já está instalado neste aparelho."; $("#instalar").hidden = true; }
  $("#instalar").addEventListener("click", async () => {
    if (pedidoInstalar) { pedidoInstalar.prompt(); await pedidoInstalar.userChoice; pedidoInstalar = null; return; }
    aviso(ios ? "No iPhone: toque em Compartilhar (quadrado com seta) e depois em Adicionar à Tela de Início." : "No menu do navegador (três pontinhos), toque em Instalar aplicativo ou Adicionar à tela inicial.");
  });
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});

  /* ---------- navegação, folha e aviso ---------- */
  const TELAS = ["inicio", "conversas", "funil", "agenda", "clientes", "criativos", "ajustes"];
  function irPara(t) {
    if (!TELAS.includes(t)) return;
    fecharFolha(true);
    $$(".tela").forEach(s => s.hidden = s.id !== "tela-" + t);
    $$(".menu [data-tela]").forEach(b => b.dataset.tela === t ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
    const mais = $("[data-mais]"); ["agenda", "clientes", "ajustes"].includes(t) && !ehPC() ? mais.setAttribute("aria-current", "page") : mais.removeAttribute("aria-current");
    if (location.hash.slice(1) !== t) history.replaceState(null, "", "#" + t); window.scrollTo(0, 0);
    if (t === "criativos" && !$("#cri-img")) { atualizarCriativo(); desenharGaleria(); }
    if (t === "conversas" && ehPC() && !chatAberto) { const prim = $("#lista-conversas [data-c]"); if (prim) { chatAberto = +prim.dataset.c; $("#chat").hidden = false; desenharConversas(); } }
  }
  document.addEventListener("click", e => { const b = e.target.closest("[data-tela],[data-ir]"); if (b && !b.closest(".resultados")) { e.preventDefault(); irPara(b.dataset.tela || b.dataset.ir); } });
  let ultimoFoco = null;
  function abrirFolha(html, lateral) {
    ultimoFoco = document.activeElement; const f = $("#folha"); f.innerHTML = html; f.classList.toggle("lateral", !!lateral); f.classList.add("aberta"); $("#veu").classList.add("aberto");
    f.onclick = e => { if (e.target.closest("[data-fechar]")) return fecharFolha(); acoesFicha(e); };
    setTimeout(() => (f.querySelector("input[type=text],input[type=tel]") || f.querySelector("button:not(.fechar)") || f).focus(), 60);
  }
  function fecharFolha(silencioso) { const f = $("#folha"); if (!f.classList.contains("aberta")) return; f.classList.remove("aberta"); $("#veu").classList.remove("aberto"); if (!silencioso && ultimoFoco && ultimoFoco.isConnected) ultimoFoco.focus(); }
  $("#veu").addEventListener("click", () => fecharFolha());
  window.addEventListener("hashchange", () => { const t = location.hash.slice(1); if (TELAS.includes(t) && $("#tela-" + t).hidden) irPara(t); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") { fecharFolha(); $("#resultados").hidden = true; } });
  let tAviso;
  function aviso(t) { const a = $("#aviso"); a.textContent = t; a.classList.add("ver"); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove("ver"), 3800); }

  function tudo() { desenharInicio(); desenharConversas(); desenharFunil(); desenharAgenda(); desenharClientes(); }
  $("#quem-ini").textContent = C.nome[0]; $("#quem-nome").textContent = C.nome;
  const dh = hoje.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  $("#data-hoje").textContent = dh.charAt(0).toUpperCase() + dh.slice(1);
  montarEstudio(); tudo();
  irPara(TELAS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "inicio");
  /* demonstração: chega uma mensagem nova 6 s depois de abrir */
  setTimeout(() => { const c = cli(1); c.conversa.push(["ela", "Se tiver, já pode separar dois!", 0]); c.naoLidas = chatAberto === 1 ? 0 : (c.naoLidas || 0) + 1; registrar("zap", "Cida Moraes: já pode separar dois!"); tudo(); if (chatAberto !== 1) aviso("Mensagem nova da Cida."); }, 6000);
})();
