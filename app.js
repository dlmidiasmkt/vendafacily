/* VendaFacily (protótipo) — lógica das telas. Tudo é calculado a partir de data.js. */
(function () {
  const D = window.DADOS, C = D.consultora, P = D.produtos;
  const ZAP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>';
  const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="m7.5 12.3 3 3 6-6.3"/></svg>';
  const MIC = '<svg viewBox="0 0 24 24" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';
  const $ = (s, el = document) => el.querySelector(s);
  const brl = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const primeiro = n => n.split(" ")[0];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tons = ["#f8dbe8", "#dcebf7", "#e3f1e4", "#fbe9d4", "#ece3f6", "#f3e9c9", "#d9eeec", "#f6dede"]; /* cor fixa por pessoa */
  const tintas = ["#6b1d3e", "#1d4a6b", "#22562a", "#7a4210", "#4a2f6b", "#5c4a10", "#1d5a55", "#6b1d1d"];
  const av = c => `<span class="avatar" style="background:${tons[c.id % 8]};color:${tintas[c.id % 8]}">${esc(c.nome[0])}</span>`;
  const hoje = new Date();
  const emDias = n => { const d = new Date(hoje); d.setDate(d.getDate() + n); return d; };
  const dataCurta = d => d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
  const quandoTxt = n => n === 0 ? "hoje" : n === 1 ? "amanhã" : n === 2 ? "depois de amanhã" : `em ${n} dias`;
  const meses = d => d >= 60 ? `${Math.round(d / 30)} meses` : `${d} dias`;

  /* ---------- a fila do dia: regras ---------- */
  function montarFila() {
    const itens = [];
    for (const c of D.clientes) {
      const [cod, dias] = c.compras[c.compras.length - 1];
      const p = P[cod], pn = primeiro(c.nome), L = C.nome;
      if (c.fiado && c.fiado.vence <= 0) {
        itens.push({ c, p, ordem: 5, tipo: "cobranca", motivo: "Combinou de pagar hoje",
          detalhe: `${brl(c.fiado.valor)} · ${p.nome}`,
          msg: `Oi, ${pn}! Aqui é a ${L}. Passando para lembrar do ${p.nome}, ${brl(c.fiado.valor)}, que combinamos para hoje. Pode ser no Pix? Se precisar de mais uns dias, é só me falar.` });
      }
      if (!c.aceitou) continue; /* quem não aceitou receber só entra para assuntos dela (pagamento) */
      if (c.aniversario != null && c.aniversario <= 3) {
        itens.push({ c, p, ordem: 2, tipo: "aniversario", motivo: `Faz aniversário ${quandoTxt(c.aniversario)}`,
          detalhe: `Dia ${dataCurta(emDias(c.aniversario))} · gosta de ${c.gosta.join(" e ")}`,
          msg: `Oi, ${pn}! Aqui é a ${L}. Vi que seu aniversário está chegando e já quero te desejar tudo de bom! Se quiser se dar um presente, separei umas sugestões que combinam com você. Posso te mandar as fotos?` });
      } else if (dias >= p.dura - 5 && dias <= p.dura + 30) {
        itens.push({ c, p, ordem: 1, tipo: "recompra", pontos: p.pontos, motivo: `O ${p.nome} dela deve estar acabando`,
          detalhe: `Comprou há ${dias} dias · vale ${p.pontos} pontos`,
          msg: `Oi, ${pn}! Tudo bem? Aqui é a ${L}. Faz uns ${meses(dias)} que você levou o ${p.nome} e ele já deve estar no finzinho. Quer que eu separe outro para você?` });
      } else if (dias === 7) {
        itens.push({ c, p, ordem: 3, tipo: "posvenda", motivo: `Recebeu o ${p.nome} há 7 dias`,
          detalhe: "Pergunte se gostou e peça uma indicação",
          msg: `Oi, ${pn}! Aqui é a ${L}. O ${p.nome} chegou certinho? Está gostando? Se tiver alguma amiga que também ia gostar, me indica que eu cuido dela com o mesmo carinho.` });
      } else if (dias > p.dura + 30) {
        itens.push({ c, p, ordem: 4, tipo: "sumida", motivo: `Não compra há ${meses(dias)}`,
          detalhe: `A última compra foi ${p.nome}`,
          msg: `Oi, ${pn}! Aqui é a ${L}, que saudade! Chegaram novidades que combinam com o ${p.nome} que você gostou. Posso te mandar as fotos?` });
      }
    }
    return itens.sort((a, b) => a.ordem - b.ordem || (b.pontos || 0) - (a.pontos || 0))
      .map((it, i) => ({ ...it, key: it.tipo + it.c.id, feito: false }));
  }
  let FILA = montarFila();

  /* ---------- tela Hoje ---------- */
  function desenharPontos() {
    const falta = Math.max(0, C.meta - C.pontosMes);
    const mes = hoje.toLocaleDateString("pt-BR", { month: "long" });
    /* quem pode fechar a meta: recompras pendentes, maior ponto primeiro */
    const cand = FILA.filter(i => i.tipo === "recompra" && !i.feito);
    let soma = 0; const nomes = [];
    for (const i of cand) { if (soma >= falta) break; soma += i.pontos; nomes.push(`a ${primeiro(i.c.nome)}`); }
    const dica = falta === 0 ? "Você já está ativa este mês."
      : soma >= falta ? `Se ${nomes.join(" e ")} ${nomes.length > 1 ? "comprarem" : "comprar"} de novo, você passa dos ${C.meta}.`
      : "Mande as novidades da semana para completar.";
    $("#pontos").innerHTML = `
      <div class="grande">${falta}<small>pontos</small></div>
      <p style="margin-top:.35rem">faltam para você ficar ativa em ${mes}.</p>
      <div class="barra" role="progressbar" aria-label="Pontos do mês" aria-valuemin="0" aria-valuemax="${C.meta}" aria-valuenow="${C.pontosMes}"><i style="width:${Math.min(100, C.pontosMes / C.meta * 100)}%"></i></div>
      <p class="sub" style="margin:0">Você tem ${C.pontosMes} de ${C.meta}. ${dica}</p>`;
  }

  const linkZap = msg => "https://wa.me/?text=" + encodeURIComponent(msg); /* protótipo: sem número, você escolhe a conversa */

  function desenharFila() {
    const feitos = FILA.filter(i => i.feito).length;
    $("#contagem").textContent = feitos ? `${feitos} de ${FILA.length} feitas` : `${FILA.length} pessoas`;
    const rest = FILA.length - feitos;
    $("#bolinha").textContent = rest; $("#bolinha").hidden = !rest;
    $("#fila").innerHTML = FILA.map(i => i.feito ? `
      <article class="cartao feito" data-k="${i.key}">${CHECK}<p>${esc(primeiro(i.c.nome))}: feito.</p><button data-acao="desfazer">Desfazer</button></article>` : `
      <article class="cartao" data-k="${i.key}">
        <div class="linha1">
          <img class="foto" src="${i.p.img}" alt="${esc(i.p.nome)}" loading="lazy">
          <div><div class="nome">${esc(i.c.nome)}</div><div class="motivo">${esc(i.motivo)}</div><div class="detalhe">${esc(i.detalhe)}</div></div>
        </div>
        <div class="balao" data-ver>${esc(i.msg)}</div>
        <textarea class="balao" data-editar hidden aria-label="Mensagem para ${esc(primeiro(i.c.nome))}">${esc(i.msg)}</textarea>
        <button class="mudar" data-acao="mudar">Mudar o texto</button>
        <a class="btn btn-zap" data-acao="enviar" href="${linkZap(i.msg)}" target="_blank" rel="noopener">${ZAP}Mandar no WhatsApp</a>
        <div class="dupla"><button class="btn btn-linha" data-acao="feito">Já falei</button><button class="btn btn-linha" data-acao="amanha">Amanhã</button></div>
      </article>`).join("") || `<p class="bloco">Ninguém para chamar hoje. Que tal mandar as novidades da semana?</p>`;
  }

  $("#fila").addEventListener("click", e => {
    const b = e.target.closest("[data-acao]"); if (!b) return;
    const card = b.closest("[data-k]"), it = FILA.find(i => i.key === card.dataset.k);
    const acao = b.dataset.acao;
    if (acao === "mudar") {
      const ta = $("[data-editar]", card), ver = $("[data-ver]", card);
      const editando = !ta.hidden;
      if (editando) { it.msg = ta.value; ver.textContent = ta.value; $("[data-acao=enviar]", card).href = linkZap(ta.value); }
      ta.hidden = editando; ver.hidden = !editando; b.textContent = editando ? "Mudar o texto" : "Pronto, usar este texto";
      if (!editando) ta.focus();
      return;
    }
    if (acao === "enviar") { const ta = $("[data-editar]", card); if (!ta.hidden) { it.msg = ta.value; b.href = linkZap(ta.value); } }
    if (acao === "enviar" || acao === "feito") { it.feito = true; aviso(acao === "enviar" ? `Abrimos o WhatsApp com a mensagem para a ${primeiro(it.c.nome)}. É só apertar enviar.` : "Marcado como feito."); }
    if (acao === "amanha") { FILA = FILA.filter(i => i !== it); aviso(`A ${primeiro(it.c.nome)} volta amanhã na sua lista.`); }
    if (acao === "desfazer") it.feito = false;
    setTimeout(() => { desenharFila(); desenharPontos(); }, acao === "enviar" ? 400 : 0);
  });

  /* ---------- Novidades: arte montada no navegador sobre a foto oficial ---------- */
  const fotos = {};
  const carregar = src => fotos[src] || (fotos[src] = new Promise((ok, erro) => { const im = new Image(); im.onload = () => ok(im); im.onerror = erro; im.src = src; }));
  function quebrar(ctx, texto, larg) {
    const palavras = texto.split(" "), linhas = []; let l = "";
    for (const w of palavras) { const t = l ? l + " " + w : w; if (ctx.measureText(t).width > larg && l) { linhas.push(l); l = w; } else l = t; }
    if (l) linhas.push(l); return linhas;
  }
  function aparar(im) {
    const c = document.createElement("canvas"); c.width = im.width; c.height = im.height;
    const x = c.getContext("2d"); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
    for (let y = 0; y < c.height; y += 2) for (let xx = 0; xx < c.width; xx += 2) {
      const i = (y * c.width + xx) * 4;
      if (d[i] < 235 || d[i + 1] < 235 || d[i + 2] < 235) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 <= x0) return { x: 0, y: 0, w: im.width, h: im.height };
    const m = 12; x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(c.width, x1 + m); y1 = Math.min(c.height, y1 + m);
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  async function desenharArte(n) {
    const p = P[n.cod], W = 1080, H = 1350, cv = document.createElement("canvas");
    cv.width = W; cv.height = H; const g = cv.getContext("2d");
    await document.fonts.load("700 80px 'DM Sans'"); await document.fonts.load("400 40px 'DM Sans'");
    g.fillStyle = "#fdf2f7"; g.fillRect(0, 0, W, H);
    const im = await carregar(p.recorte || p.img);
    const areaH = 790, areaY = 40;
    if (p.recorte) { const h = areaH - 40, w = im.width * h / im.height; g.drawImage(im, (W - w) / 2, areaY + 20, w, h); }
    else {
      const b = aparar(im); /* corta a margem branca da foto oficial */
      g.fillStyle = "#fff"; g.fillRect(140, areaY + 30, W - 280, areaH - 40);
      const s = Math.min((W - 360) / b.w, (areaH - 120) / b.h), w = b.w * s, h = b.h * s;
      g.drawImage(im, b.x, b.y, b.w, b.h, (W - w) / 2, areaY + 30 + (areaH - 40 - h) / 2, w, h);
    }
    g.fillStyle = "#6b1d3e"; g.fillRect(0, 860, W, H - 860);
    const x = 80; let y = 935;
    g.fillStyle = "#f8dbe8"; g.font = "500 34px 'DM Sans'"; g.fillText(n.tipo, x, y);
    g.fillStyle = "#fff"; g.font = "700 76px 'DM Sans'"; y += 88;
    for (const l of quebrar(g, n.titulo, W - 160).slice(0, 2)) { g.fillText(l, x, y); y += 84; }
    g.font = "400 36px 'DM Sans'"; g.fillStyle = "#fbe7ef"; y += 4;
    for (const l of quebrar(g, `${p.nome}${p.tam ? " " + p.tam : ""} · ${brl(p.preco)}`, W - 160).slice(0, 2)) { g.fillText(l, x, y); y += 48; }
    g.fillStyle = "#fff"; g.font = "600 36px 'DM Sans'"; g.fillText(`Peça com a ${C.nome} · ${C.whatsapp}`, x, H - 88);
    g.fillStyle = "#e9b9cc"; g.font = "400 28px 'DM Sans'"; g.fillText("Consultora Independente", x, H - 44);
    return cv;
  }
  const publicoDe = n => D.clientes.filter(c => c.aceitou && c.gosta.includes(n.publico));

  async function desenharNovidades() {
    const box = $("#novidades");
    box.innerHTML = D.novidades.map(n => {
      const p = P[n.cod], q = publicoDe(n).length;
      return `<article class="novidade" data-n="${n.id}">
        <img class="arte" alt="Arte: ${esc(n.titulo)}, ${esc(p.nome)}">
        <div class="corpo"><h2>${esc(n.titulo)}</h2><p>${esc(n.linha)}</p>
          <div class="acoes">
            <button class="btn btn-zap" data-acao="mandar">${ZAP}Mandar para ${q} ${q === 1 ? "cliente" : "clientes"}</button>
            <p class="sub" style="margin:-.2rem 0 .2rem;text-align:center">As que gostam de ${esc(n.publico)} e aceitaram receber</p>
            <button class="btn btn-linha" data-acao="salvar">Salvar a arte para o status</button>
          </div></div></article>`;
    }).join("");
    for (const n of D.novidades) {
      try { const cv = await desenharArte(n); $(`[data-n="${n.id}"] img`, box).src = cv.toDataURL("image/jpeg", .9); }
      catch (e) { console.warn("arte", n.id, e); }
    }
  }
  $("#novidades").addEventListener("click", async e => {
    const b = e.target.closest("[data-acao]"); if (!b) return;
    const n = D.novidades.find(x => x.id === b.closest("[data-n]").dataset.n), p = P[n.cod];
    const cv = await desenharArte(n);
    const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", .92));
    const arquivo = new File([blob], `arte-${p.nome.toLowerCase().replace(/\s+/g, "-")}.jpg`, { type: "image/jpeg" });
    if (b.dataset.acao === "salvar") {
      if (navigator.canShare && navigator.canShare({ files: [arquivo] })) { try { await navigator.share({ files: [arquivo] }); } catch (_) {} return; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = arquivo.name; a.click(); aviso("Arte salva. Agora é só postar no status."); return;
    }
    abrirEnvio(n, arquivo);
  });

  function abrirEnvio(n, arquivo) {
    const lista = publicoDe(n), p = P[n.cod];
    const msg = c => `Oi, ${primeiro(c.nome)}! Aqui é a ${C.nome}. ${n.titulo}: ${n.linha} Quer que eu separe para você?`;
    abrirFolha(`<div class="topo-folha"><h2 id="folha-titulo">Mandar uma por uma</h2><button class="fechar" data-fechar>Fechar</button></div>
      <p class="sub">Toque em Mandar ao lado de cada nome. A arte vai junto com a mensagem.</p>
      <ul class="envio-lista">${lista.map(c => `<li data-c="${c.id}">${av(c)}<span class="n">${esc(c.nome)}</span><button class="btn btn-zap" data-mandar>${ZAP}Mandar</button></li>`).join("")}</ul>`);
    $("#folha").onclick = async e => {
      if (e.target.closest("[data-fechar]")) return fecharFolha();
      const b = e.target.closest("[data-mandar]"); if (!b) return;
      const c = D.clientes.find(x => x.id == b.closest("[data-c]").dataset.c);
      /* celular: compartilha arte + texto e a pessoa escolhe a conversa; computador: abre o WhatsApp com o texto */
      if (navigator.canShare && navigator.canShare({ files: [arquivo] })) { try { await navigator.share({ files: [arquivo], text: msg(c) }); } catch (_) { return; } }
      else window.open(linkZap(msg(c)), "_blank", "noopener");
      b.outerHTML = `<span style="display:flex;align-items:center;gap:.4rem;color:var(--zap);font-weight:600">${CHECK.replace("<svg", '<svg style="width:1.4rem;height:1.4rem;stroke:var(--zap)"')}Enviada</span>`;
    };
  }

  /* ---------- Clientes ---------- */
  function resumoCliente(c) {
    const [cod, dias] = c.compras[c.compras.length - 1], p = P[cod];
    return `${p.nome} há ${dias} dias`;
  }
  function desenharClientes() {
    const q = $("#busca").value.trim().toLowerCase();
    const lista = D.clientes.filter(c => c.nome.toLowerCase().includes(q)).sort((a, b) => a.nome.localeCompare(b.nome));
    $("#cli-total").textContent = `${D.clientes.length} clientes cadastradas`;
    $("#lista-clientes").innerHTML = lista.map(c => `<li><button data-c="${c.id}">${av(c)}<span><span class="n">${esc(c.nome)}</span>${c.aceitou ? "" : '<span class="etiqueta">não quer novidades</span>'}<br><span class="d">${esc(resumoCliente(c))}</span></span></button></li>`).join("")
      || `<li style="padding:1rem">Nenhuma cliente com esse nome.</li>`;
  }
  $("#busca").addEventListener("input", desenharClientes);
  $("#lista-clientes").addEventListener("click", e => {
    const b = e.target.closest("[data-c]"); if (!b) return;
    const c = D.clientes.find(x => x.id == b.dataset.c);
    const [cod, dias] = c.compras[c.compras.length - 1], p = P[cod];
    const prox = Math.max(0, p.dura - 5 - dias);
    abrirFolha(`<div class="topo-folha"><h2 id="folha-titulo">${esc(c.nome)}</h2><button class="fechar" data-fechar>Fechar</button></div>
      <div class="linha1" style="display:flex;gap:.8rem;align-items:center;margin-top:.4rem"><img class="foto" src="${p.img}" alt="${esc(p.nome)}"><div><div style="font-weight:600">${esc(p.nome)}</div><div class="sub" style="margin:0">Comprou há ${dias} dias</div></div></div>
      <p style="margin-top:1rem">${c.aceitou ? (prox === 0 ? "Já está na hora de oferecer de novo." : `Vamos lembrar você de chamar a ${esc(primeiro(c.nome))} em ${prox} dias, no dia ${dataCurta(emDias(prox))}.`) : "Ela pediu para não receber novidades. Só aparece na sua lista para assuntos dela."}</p>
      <p class="sub">Gosta de ${esc(c.gosta.join(" e "))}.</p>
      <a class="btn btn-zap" style="margin-top:1rem" href="${linkZap(`Oi, ${primeiro(c.nome)}! Aqui é a ${C.nome}.`)}" target="_blank" rel="noopener">${ZAP}Abrir conversa</a>
      <button class="btn btn-linha" style="margin-top:.6rem" data-fechar>Voltar</button>`);
    $("#folha").onclick = e2 => { if (e2.target.closest("[data-fechar]")) fecharFolha(); };
  });

  $("#nova-cliente").addEventListener("click", () => {
    const st = { cod: null, dias: 0 };
    abrirFolha(`<div class="topo-folha"><h2 id="folha-titulo">Cadastrar cliente</h2><button class="fechar" data-fechar>Fechar</button></div>
      <label class="campo"><span>Nome</span><div class="com-mic"><input type="text" id="f-nome" autocomplete="off"><button class="mic" type="button" id="f-mic" aria-label="Falar o nome em vez de digitar">${MIC}</button></div></label>
      <label class="campo"><span>WhatsApp</span><input type="tel" id="f-zap" inputmode="tel" placeholder="(11) 90000-0000"></label>
      <div class="campo"><span>O que ela comprou?</span><div class="produtos" role="group" aria-label="Produto">${Object.entries(P).map(([k, p]) => `<button type="button" data-cod="${k}" aria-pressed="false"><img src="${p.img}" alt="">${esc(p.nome)}</button>`).join("")}</div></div>
      <div class="campo"><span>Quando?</span><div class="chips" role="group" aria-label="Quando comprou">${[["Hoje", 0], ["Semana passada", 7], ["Mês passado", 30]].map(([t, d], i) => `<button type="button" data-dias="${d}" aria-pressed="${i === 0}">${t}</button>`).join("")}</div></div>
      <label class="aceite"><input type="checkbox" id="f-aceite" checked><span>Ela aceitou receber minhas mensagens e novidades.</span></label>
      <button class="btn btn-acento" style="margin-top:1.2rem" id="f-salvar">Salvar cliente</button>`);
    const folha = $("#folha");
    folha.onclick = e => {
      if (e.target.closest("[data-fechar]")) return fecharFolha();
      const bp = e.target.closest("[data-cod]"); if (bp) { folha.querySelectorAll("[data-cod]").forEach(x => x.setAttribute("aria-pressed", x === bp)); st.cod = bp.dataset.cod; }
      const bd = e.target.closest("[data-dias]"); if (bd) { folha.querySelectorAll("[data-dias]").forEach(x => x.setAttribute("aria-pressed", x === bd)); st.dias = +bd.dataset.dias; }
      if (e.target.closest("#f-mic")) ouvir($("#f-nome"), $("#f-mic"));
      if (e.target.closest("#f-salvar")) {
        const nome = $("#f-nome").value.trim();
        if (!nome) { aviso("Escreva ou fale o nome da cliente."); $("#f-nome").focus(); return; }
        if (!st.cod) { aviso("Toque na foto do produto que ela comprou."); return; }
        const p = P[st.cod], c = { id: Date.now() % 1e6, nome, gosta: [p.cat], compras: [[st.cod, st.dias]], aniversario: null, aceitou: $("#f-aceite").checked };
        D.clientes.push(c); fecharFolha(); desenharClientes();
        aviso(`Pronto! Vamos lembrar você de chamar a ${primeiro(nome)} em ${Math.max(1, p.dura - 5 - st.dias)} dias.`);
      }
    };
  });

  function ouvir(input, botao) {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) { aviso("Este navegador não ouve a voz. No celular, use o microfone do teclado."); input.focus(); return; }
    const r = new R(); r.lang = "pt-BR"; r.interimResults = false;
    botao.classList.add("ouvindo"); aviso("Pode falar o nome...");
    r.onresult = e => { input.value = e.results[0][0].transcript.replace(/\b\w/g, l => l.toUpperCase()); };
    r.onend = () => botao.classList.remove("ouvindo");
    r.start();
  }

  /* ---------- Ajuda ---------- */
  $("#suporte").innerHTML = ZAP + "Falar com o suporte";
  $("#suporte").href = linkZap("Oi! Preciso de ajuda com o VendaFacily.");
  $("#plano").textContent = `${C.plano}. Cancele quando quiser, sem multa.`;
  const letra = localStorage.getItem("vendafacily-letra") || "normal";
  function aplicarLetra(v) {
    document.documentElement.dataset.letra = v; localStorage.setItem("vendafacily-letra", v);
    document.querySelectorAll(".segmento button").forEach(b => b.setAttribute("aria-pressed", b.dataset.letra === v));
  }
  aplicarLetra(letra);
  document.querySelector(".segmento").addEventListener("click", e => { const b = e.target.closest("[data-letra]"); if (b) aplicarLetra(b.dataset.letra); });

  /* ---------- navegação, folha e aviso ---------- */
  function irPara(t) {
    document.querySelectorAll(".tela").forEach(s => s.hidden = s.id !== "tela-" + t);
    document.querySelectorAll(".nav button").forEach(b => b.dataset.tela === t ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
    history.replaceState(null, "", "#" + t); window.scrollTo(0, 0);
  }
  document.querySelector(".nav").addEventListener("click", e => { const b = e.target.closest("[data-tela]"); if (b) irPara(b.dataset.tela); });
  let ultimoFoco = null;
  function abrirFolha(html) {
    ultimoFoco = document.activeElement;
    const f = $("#folha"); f.innerHTML = html; f.classList.add("aberta"); $("#veu").classList.add("aberto");
    setTimeout(() => (f.querySelector("input[type=text],input[type=tel]") || f.querySelector("button") || f).focus(), 50);
  }
  function fecharFolha() { $("#folha").classList.remove("aberta"); $("#veu").classList.remove("aberto"); ultimoFoco && ultimoFoco.focus(); }
  $("#veu").addEventListener("click", fecharFolha);
  document.addEventListener("keydown", e => { if (e.key === "Escape") fecharFolha(); });
  let tAviso;
  function aviso(t) { const a = $("#aviso"); a.textContent = t; a.classList.add("ver"); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove("ver"), 3800); }

  /* ---------- início ---------- */
  $("#quem-nome").textContent = C.nome; $("#quem-ini").textContent = C.nome[0];
  const dh = hoje.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  $("#data-hoje").textContent = dh.charAt(0).toUpperCase() + dh.slice(1);
  desenharPontos(); desenharFila(); desenharClientes(); desenharNovidades();
  irPara(["hoje", "novidades", "clientes", "ajuda"].includes(location.hash.slice(1)) ? location.hash.slice(1) : "hoje");
})();
