/* Docs widget for concepts/companion-rune: one runestone, two indexers; and the split hazard.
   ILLUSTRATION. Bytes are the Format B examples on the Claim output page (rune id 980000:1234 is
   illustrative). The claim value is decoded live from its LEB128 bytes. Nothing touches a network. */
(function () {
  var el = document.getElementById("companion");
  if (!el) return;

  var css = document.createElement("style");
  css.textContent = [
    ".cr .tabs{display:flex;gap:var(--s-2);flex-wrap:wrap}",
    ".cr .bytes{display:flex;flex-wrap:wrap;gap:6px;font:500 var(--text-sm)/1 var(--font-mono)}",
    ".cr .by{display:inline-flex;flex-direction:column;align-items:center;gap:4px;padding:6px 6px 5px;border:var(--line) solid var(--border);border-radius:var(--r-2);min-width:2.4em;transition:all var(--t-base) var(--ease);opacity:.45}",
    ".cr .by small{font:500 10px/1 var(--font-mono);color:var(--fg-faint);letter-spacing:.04em;white-space:nowrap}",
    ".cr .by.on{opacity:1}",
    ".cr .by.cur{outline:2px solid var(--fg);outline-offset:1px}",
    ".cr .by.pq.on{border-color:var(--accent-line);background:var(--accent-soft);color:var(--accent-fg)}",
    ".cr .by.ru.on{border-color:var(--info);background:var(--info-soft);color:var(--info)}",
    ".cr .by.sk.on{border-color:var(--border-strong);text-decoration:line-through;color:var(--fg-faint)}",
    ".cr .by.hd.on{border-color:var(--border-strong);background:var(--bg-sunken)}",
    ".cr .lanes{display:grid;grid-template-columns:1fr 1fr;gap:var(--s-3)}",
    "@media (max-width:640px){.cr .lanes{grid-template-columns:1fr}}",
    ".cr .lane{border:var(--line) solid var(--border);border-radius:var(--r-2);padding:var(--s-3);font:var(--text-sm)/1.5 var(--font-mono);min-height:8.5em}",
    ".cr .lane h4{margin:0 0 6px;font:600 var(--text-xs)/1.4 var(--font-mono);letter-spacing:var(--tracking-label);text-transform:uppercase}",
    ".cr .lane.pq h4{color:var(--accent-fg)} .cr .lane.ru h4{color:var(--info)}",
    ".cr .lane p{margin:0;color:var(--fg-dim)} .cr .lane p b{color:var(--fg);font-weight:600}",
    ".cr .lane p.new{animation:crIn var(--t-base) var(--ease)}",
    "@keyframes crIn{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}",
    ".cr .outs{display:grid;grid-template-columns:auto 1fr;gap:6px var(--s-3);font:var(--text-sm)/1.5 var(--font-mono);align-items:center}",
    ".cr .bar{height:22px;display:flex;border:var(--line) solid var(--border);border-radius:var(--r-1);overflow:hidden}",
    ".cr .bar i{display:block;height:100%;transition:width var(--t-base) var(--ease)}",
    ".cr .bar .a{background:var(--accent-soft);border-right:2px solid var(--accent)} .cr .bar .b{background:var(--bg-sunken)}",
    ".cr .who{display:grid;grid-template-columns:auto 1fr 1fr;gap:6px var(--s-4);font:var(--text-sm)/1.5 var(--font-mono)}",
    ".cr .who .h{color:var(--fg-faint);font-size:var(--text-xs);letter-spacing:var(--tracking-label);text-transform:uppercase}",
    ".cr .pqv{color:var(--accent-fg)} .cr .ruv{color:var(--info)} .cr .zero{color:var(--fg-faint)}",
    ".cr input[type=range]{width:100%;accent-color:var(--accent)}",
    ".cr .note{font-size:var(--text-sm);color:var(--fg-dim);margin:0}"
  ].join("\n");
  document.head.appendChild(css);

  /* ---- data: Format B runestones from the Claim output page ---- */
  var CLAIM = "d0a2cd92b4a013";
  function leb(hex) { var v = 0n, s = 0n; for (var i = 0; i < hex.length; i += 2) { var b = BigInt(parseInt(hex.substr(i, 2), 16)); v |= (b & 0x7fn) << s; s += 7n; } return v; }
  function claimBytes() { var v = leb(CLAIM), out = []; for (var i = 0; i < 16; i++) { out.push(Number(v & 0xffn)); v >>= 8n; } return out; }
  var cb = claimBytes();
  var decoded = String.fromCharCode(cb[0], cb[1], cb[2], cb[3]) + " · version " + cb[4] + " · op \"" + String.fromCharCode(cb[5]) + "\" (mint) · target output " + cb[6];
  function blockOf(hex) { return Number(leb(hex)); }

  // each field: bytes, label, class per reader, and what each reader says when it reaches it
  function fields(withMint) {
    var f = [
      { hex: "6a", lab: "OP_RETURN", k: "hd", pq: "OP_RETURN output: data, not spendable.", ru: "OP_RETURN output." },
      { hex: "5d", lab: "OP_13", k: "hd", pq: "OP_13 marks a runestone (Format B).", ru: "OP_13: this is a runestone." },
      { hex: withMint ? "0f" : "08", lab: "push " + (withMint ? 15 : 8), k: "hd", pq: "Payload of " + (withMint ? 15 : 8) + " bytes.", ru: "Payload of " + (withMint ? 15 : 8) + " bytes." },
      { hex: "7f", lab: "tag 127", k: "pq", pq: "Tag <b>127</b>: the PQSB claim.", ru: "Tag <b>127</b> (Nop): odd and unrecognised, so <b>ignored</b>." },
      { hex: CLAIM, lab: "claim value", k: "pq", pq: "Value decodes to <b>" + decoded + "</b>. R PQSB units go to output 0.", ru: "Value of the ignored tag: skipped." }
    ];
    if (withMint) f.push(
      { hex: "14", lab: "tag 20", k: "ru", pq: "Tag 20 (Mint) is allowed next to the claim. Not read for PQSB.", ru: "Tag <b>20</b>: Mint." },
      { hex: "a0e83b", lab: "block", k: "ru", pq: "", ru: "Rune id block <b>" + blockOf("a0e83b") + "</b>." },
      { hex: "14", lab: "tag 20", k: "ru", pq: "", ru: "Tag <b>20</b> again." },
      { hex: "d209", lab: "tx index", k: "ru", pq: "", ru: "Rune id <b>980000:" + blockOf("d209") + "</b> (illustrative). Minted runes go to the first non-OP_RETURN output: <b>output 0</b>." }
    );
    return f;
  }

  el.className = "demo cr";
  el.innerHTML =
    '<div class="demo-head"><span class="title">One runestone, two readers</span><span class="tag warn">Illustration</span><span class="spacer" style="flex:1"></span>' +
    '<div class="tabs"><button class="btn sm primary" data-t="read">Who reads what</button><button class="btn sm" data-t="split">Splitting output 0</button></div></div>' +
    '<div class="demo-body" data-p="read">' +
      '<div class="bytes" id="cr-bytes"></div>' +
      '<div class="lanes"><div class="lane pq"><h4>PQGrind indexer</h4><div id="cr-pq"></div></div><div class="lane ru"><h4>Runes indexers</h4><div id="cr-ru"></div></div></div>' +
    '</div>' +
    '<div class="demo-body" data-p="split" hidden>' +
      '<p class="note">After a mint, output 0 holds 1,000 sat. Its 1,000 PQSB units ride on those satoshis, and the companion runes sit on the same output. Split it into two outputs with a plain transaction that has <b>no edicts</b>:</p>' +
      '<div class="outs"><span>A gets</span><input type="range" id="cr-x" min="50" max="950" step="50" value="600"><span></span><div class="bar"><i class="a" id="cr-a"></i><i class="b" id="cr-b"></i></div></div>' +
      '<div class="who" id="cr-who"></div>' +
      '<p class="note" id="cr-why"></p>' +
    '</div>' +
    '<div class="demo-foot" id="cr-foot"><button class="btn sm primary" id="cr-play">Pause</button><button class="btn sm" id="cr-step">Step once</button>' +
      '<span class="spacer" style="flex:1"></span><label class="mono dim" style="font-size:var(--text-xs)"><input type="checkbox" id="cr-mint" checked> with companion mint</label></div>';

  var $ = function (id) { return document.getElementById(id); };
  var withMint = true, F = fields(true), pos = -1, playing = true, timer = null;

  function drawBytes() {
    $("cr-bytes").innerHTML = F.map(function (f, i) {
      return '<span class="by ' + f.k + (i <= pos ? " on" : "") + (i === pos ? " cur" : "") + '">' + f.hex + "<small>" + f.lab + "</small></span>";
    }).join("");
  }
  function line(txt, fresh) { return txt ? '<p' + (fresh ? ' class="new"' : "") + ">" + txt + "</p>" : ""; }
  function drawLanes() {
    var pq = "", ru = "";
    for (var i = 0; i <= pos && i < F.length; i++) { pq += line(F[i].pq, i === pos); ru += line(F[i].ru, i === pos); }
    if (pos >= F.length - 1 && !withMint) ru += line("No Mint field: Runes mints nothing here. The transaction is still a valid runestone.", true);
    $("cr-pq").innerHTML = pq || '<p class="zero">waiting…</p>';
    $("cr-ru").innerHTML = ru || '<p class="zero">waiting…</p>';
  }
  function step() {
    pos++;
    if (pos > F.length - 1 + 3) pos = 0;          // short hold on the full picture, then restart
    var shown = Math.min(pos, F.length - 1), keep = pos;
    pos = shown; drawBytes(); drawLanes(); pos = keep;
  }
  function play(on) {
    playing = on; $("cr-play").textContent = on ? "Pause" : "Play";
    clearInterval(timer); if (on) timer = setInterval(step, 1100);
  }
  $("cr-play").onclick = function () { play(!playing); };
  $("cr-step").onclick = function () { play(false); step(); };
  $("cr-mint").onchange = function () { withMint = this.checked; F = fields(withMint); pos = -1; step(); };

  /* ---- split ---- */
  function split() {
    var x = +$("cr-x").value, y = 1000 - x;
    $("cr-a").style.width = x / 10 + "%"; $("cr-b").style.width = y / 10 + "%";
    function n(v) { return v.toLocaleString("en-US"); }
    $("cr-who").innerHTML =
      '<span class="h"></span><span class="h">PQSB units (first-in first-out)</span><span class="h">Companion runes (no edicts)</span>' +
      "<span>output A · " + n(x) + " sat</span><span class=pqv>" + n(x) + "</span><span class=ruv>all</span>" +
      "<span>output B · " + n(y) + " sat</span><span class=pqv>" + n(y) + '</span><span class="zero">none</span>';
    $("cr-why").innerHTML = "PQSB units follow the satoshis they ride on, so they are cut in proportion. Runes without edicts all go to the first non-OP_RETURN output, which is A, whatever the split. This is why the manual recommends splitting output 0 on purpose, with tools that understand both.";
  }
  $("cr-x").oninput = split;

  /* ---- tabs ---- */
  el.querySelectorAll("[data-t]").forEach(function (b) {
    b.onclick = function () {
      var t = b.dataset.t;
      el.querySelectorAll("[data-t]").forEach(function (o) { o.classList.toggle("primary", o === b); });
      el.querySelectorAll("[data-p]").forEach(function (p) { p.hidden = p.dataset.p !== t; });
      $("cr-foot").hidden = t !== "read";
      if (t === "read") play(true); else { play(false); split(); }
    };
  });

  step(); split();
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) { play(false); pos = F.length - 2; step(); } else play(true);
})();
