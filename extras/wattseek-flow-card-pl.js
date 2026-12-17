/* WattSeek Flow Card v1.8-pl — animated energy flow for WattSeek hybrid inverters (Polish translation) */
class WattseekFlowCard extends HTMLElement {
  static getStubConfig() { return { prefix: "sensor.koridor_invertor" }; }
  setConfig(c) {
    const p = c.prefix || "sensor.koridor_invertor";
    const b = p.replace(/^sensor\./, "binary_sensor.");
    const sw = p.replace(/^sensor\./, "switch."), sl = p.replace(/^sensor\./, "select.");
    this._c = Object.assign({
      title: "System energetyczny",
      pv: p + "_pv_power", grid: p + "_grid_power", load: p + "_load_power",
      batt: p + "_battery_power", soc: p + "_battery_soc", bv: p + "_battery_voltage",
      gv: p + "_grid_voltage", ov: p + "_output_voltage", pct: p + "_output_percentage",
      online: b + "_inverter_online", gridok: b + "_grid_connected",
      problem: b + "_problem", status: p + "_status",
      faults: p + "_faults", alarms: p + "_alarms", stage: p + "_charging_stage",
      pv_today: p + "_pv_energy_today", grid_today: p + "_grid_import_today", out_today: p + "_output_energy_today",
      power: sw + "_remote_power", chg_current: sl + "_ac_charging_current",
      capacity_kwh: 5, battery_invert: false, soc2: null, soc2_label: "z falownika",
      outage: null, outage_planned: null, outage_scheduled: null, outage_calendar: null
    }, c);
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this._built = false;
  }
  getCardSize() { return 7; }
  getGridOptions() { return { columns: 12, rows: 8, min_rows: 6 }; }
  _n(id) { const s = this._h && this._h.states[id]; const v = s ? parseFloat(s.state) : NaN; return isNaN(v) ? 0 : v; }
  _s(id) { const s = this._h && this._h.states[id]; return s ? s.state : "unavailable"; }
  _w(v) { const a = Math.abs(v); return a >= 1000 ? (a / 1000).toFixed(2) + " kW" : Math.round(a) + " W"; }
  _build() {
    const r = this.shadowRoot;
    r.innerHTML = `
<style>
:host{display:block}
ha-card{overflow:hidden;position:relative;padding:16px 16px 12px;color:var(--primary-text-color);
 background:radial-gradient(120% 90% at 50% 0%,rgba(56,189,248,.10),transparent 60%),
 radial-gradient(90% 70% at 50% 110%,rgba(52,211,153,.10),transparent 60%),var(--ha-card-background,var(--card-background-color));}
.hd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}
.tt{font-size:18px;font-weight:600;letter-spacing:.2px}
.chips{display:flex;gap:6px;flex-wrap:wrap}
.chip{font-size:11px;font-weight:600;padding:4px 9px;border-radius:999px;display:flex;align-items:center;gap:5px;
 background:rgba(127,127,127,.14);color:var(--secondary-text-color)}
.chip i{width:7px;height:7px;border-radius:50%;background:currentColor;display:inline-block}
.chip.ok{color:#34d399;background:rgba(52,211,153,.13)} .chip.bad{color:#f87171;background:rgba(248,113,113,.13)}
.chip.bad i{animation:bl 1.2s infinite}
.chip[data-e]{cursor:pointer;transition:filter .2s,transform .1s}
.chip[data-e]:hover{filter:brightness(1.25)}
.chip[data-e]:active{transform:scale(.95)}
@keyframes bl{50%{opacity:.25}}
svg{width:100%;height:auto;display:block}
.ln{fill:none;stroke:rgba(127,127,127,.22);stroke-width:2.5;stroke-linecap:round}
.ln.on{stroke-width:3}
.nd{cursor:pointer}
.nd circle.bg{fill:var(--ha-card-background,var(--card-background-color));stroke-width:3}
.nd text{fill:var(--primary-text-color);text-anchor:middle;font-family:inherit}
.v{font-size:15px;font-weight:700} .l{font-size:11px;fill:var(--secondary-text-color)!important;font-weight:500}
.sub{font-size:10.5px;fill:var(--secondary-text-color)!important}
.dot{filter:drop-shadow(0 0 4px currentColor)}
#inv{cursor:pointer}
.scrt{fill:#34d399;font-size:9px;font-weight:700;text-anchor:middle;font-family:ui-monospace,monospace;letter-spacing:.4px}
.scrs{fill:#a7f3d0;font-size:8.5px;text-anchor:middle;font-family:ui-monospace,monospace}
.ledl{fill:#4b5563;font-size:4.2px;text-anchor:middle;font-family:inherit;font-weight:700}
.ft{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px}
.st{border-radius:12px;padding:8px 10px;background:rgba(127,127,127,.08)}
.st b{display:block;font-size:15px} .st span{font-size:11px;color:var(--secondary-text-color)}
.dim{opacity:.45}
.s2{cursor:pointer}
.s2 text{font-family:inherit}
.s2v{font-size:13px;font-weight:700;fill:var(--secondary-text-color)}
.ctl{cursor:pointer}
.pwr{fill:var(--ha-card-background,var(--card-background-color));stroke-width:2.5;transition:stroke .3s}
.ctl:hover .pwr{fill:rgba(127,127,127,.12)}
.ctl.armed .pwr{animation:arm .8s infinite}
@keyframes arm{50%{stroke-width:5.5}}
.cl{font-size:9.5px;fill:var(--secondary-text-color);font-weight:600}
.pill{fill:rgba(127,127,127,.10);stroke:rgba(251,191,36,.45);stroke-width:1.2}
.stp{cursor:pointer}
.stp circle{fill:rgba(251,191,36,.16);transition:fill .2s}
.stp:hover circle{fill:rgba(251,191,36,.34)}
.stp text{fill:#fbbf24;font-size:16px;font-weight:700;text-anchor:middle}
.stp.dis{opacity:.25;pointer-events:none}
.cv{fill:var(--primary-text-color);font-size:13px;font-weight:700;text-anchor:middle;cursor:pointer}
.cv.pend{fill:#fbbf24}
.blink{animation:ledb 1s steps(1) infinite}
.out{margin:4px 0 6px;padding:9px 11px 6px;border-radius:12px;background:rgba(127,127,127,.08);border:1px solid transparent;cursor:pointer}
.out.on{background:rgba(52,211,153,.08)} .out.off{background:rgba(248,113,113,.09)}
.out.em{background:rgba(239,68,68,.16);border-color:rgba(239,68,68,.6)}
.oh{display:flex;align-items:center;gap:10px}
.oi{font-size:20px;line-height:1}
.out.em .oi{animation:bl 1s infinite}
.oh b{display:block;font-size:14.5px;line-height:1.25} .oh span{font-size:11.5px;color:var(--secondary-text-color)}
.ow{font-size:11px;color:#fbbf24;margin-top:4px}
.tl{position:relative;height:10px;border-radius:5px;margin-top:8px;background:rgba(52,211,153,.4);overflow:hidden}
.tl i{position:absolute;top:0;bottom:0;background:#f87171}
.tl i.prob{background:repeating-linear-gradient(135deg,rgba(248,113,113,.8) 0 4px,rgba(248,113,113,.35) 4px 8px)}
.tl i.em{background:#dc2626}
.tk{position:relative;height:13px;margin-top:2px;font-size:9.5px;color:var(--secondary-text-color)}
.tk s{position:absolute;transform:translateX(-50%);text-decoration:none;white-space:nowrap}
.tk s.l0{transform:none}
@keyframes ledb{50%{opacity:.12}}
</style>
<ha-card>
 <div class="hd"><div class="tt"></div><div class="chips"><div class="chip" id="cOn" data-e="online" title="Historia połączenia z falownikiem"><i></i><span></span></div><div class="chip" id="cGr" data-e="gridok" title="Historia zasilania"><i></i><span></span></div></div></div>
 <div class="out" id="out" data-e="outage" style="display:none" title="Harmonogram wyłączeń">
  <div class="oh"><div class="oi" id="oI"></div><div><b id="oT"></b><span id="oS"></span></div></div>
  <div class="ow" id="oW"></div>
  <div class="tl" id="oTl"></div><div class="tk" id="oTk"></div>
 </div>
 <svg viewBox="0 0 400 330">
  <defs>
   <linearGradient id="gInv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef0f3"/><stop offset=".55" stop-color="#c9ced6"/><stop offset="1" stop-color="#9aa1ac"/></linearGradient>
  </defs>
  <path id="pPv" class="ln" d="M200 92 L200 121"/>
  <path id="pGr" class="ln" d="M92 165 L166 165"/>
  <path id="pLd" class="ln" d="M234 165 L308 165"/>
  <path id="pBt" class="ln" d="M200 209 L200 238"/>
  <g id="dots"></g>
  <g id="inv" data-e="status">
   <rect x="168" y="124" width="68" height="88" rx="11" fill="rgba(0,0,0,.28)"/>
   <rect x="166" y="121" width="68" height="88" rx="11" fill="url(#gInv)" stroke="rgba(255,255,255,.4)" stroke-width="1"/>
   <rect id="scr" x="175" y="131" width="50" height="31" rx="5" fill="#0b1220" stroke="#34d399" stroke-width="1.5"/>
   <text id="iMode" class="scrt" x="200" y="145">—</text>
   <text id="iPct" class="scrs" x="200" y="156"></text>
   <circle id="lAc" cx="181" cy="171" r="2.8"/><circle id="lInv" cx="194" cy="171" r="2.8"/>
   <circle id="lChg" cx="207" cy="171" r="2.8"/><circle id="lFlt" cx="220" cy="171" r="2.8"/>
   <text class="ledl" x="181" y="180">AC</text><text class="ledl" x="194" y="180">INV</text>
   <text class="ledl" x="207" y="180">CHG</text><text class="ledl" x="220" y="180">FLT</text>
   <path d="M177 189 H223 M177 195 H223 M177 201 H223" stroke="rgba(0,0,0,.22)" stroke-width="2" stroke-linecap="round"/>
  </g>
  <g class="nd" id="nPv" data-e="pv" transform="translate(200,52)">
   <circle class="bg" r="40" stroke="#fbbf24"/>
   <path transform="translate(-12,-30) scale(1)" fill="#fbbf24" d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0-5 1.4 3h-2.8L12 2zm0 20-1.4-3h2.8L12 22zM2 12l3-1.4v2.8L2 12zm20 0-3 1.4v-2.8L22 12zM4.9 4.9l3.1 1.1-2 2-1.1-3.1zm14.2 14.2-3.1-1.1 2-2 1.1 3.1zM4.9 19.1 6 16l2 2-3.1 1.1zM19.1 4.9 18 8l-2-2 3.1-1.1z"/>
   <text class="v" y="12" id="tPv"></text><text class="l" y="26">Słońce</text>
  </g>
  <g class="nd" id="nGr" data-e="grid" transform="translate(52,165)">
   <circle class="bg" r="40" stroke="#60a5fa"/>
   <path transform="translate(-12,-32)" fill="#60a5fa" d="M8.3 2 6 22h2.1l.7-3h6.4l.7 3H18L15.7 2H8.3zm1.6 2h4.2l.5 4H9.4l.5-4zm-.7 6h5.6l.6 4H8.6l.6-4zm-.9 6h7.4l.4 1H8.9l.4-1z"/>
   <text class="v" y="10" id="tGr"></text><text class="l" y="24">Sieć</text>
  </g>
  <g class="nd" id="nLd" data-e="load" transform="translate(348,165)">
   <circle class="bg" r="40" stroke="#a78bfa"/>
   <path transform="translate(-12,-32)" fill="#a78bfa" d="M12 3 2 12h3v8h5v-6h4v6h5v-8h3L12 3z"/>
   <text class="v" y="10" id="tLd"></text><text class="l" y="24">Dom</text>
  </g>
  <g class="nd" id="nBt" data-e="soc" transform="translate(200,278)">
   <circle class="bg" r="40" stroke="rgba(127,127,127,.25)"/>
   <circle id="ring" r="40" fill="none" stroke="#34d399" stroke-width="5" stroke-linecap="round" transform="rotate(-90)" stroke-dasharray="251.3" stroke-dashoffset="251.3" style="transition:stroke-dashoffset 1s,stroke .5s"/>
   <text class="v" y="-6" id="tSoc"></text><text class="sub" y="9" id="tBt"></text><text class="l" y="23" id="tBl">Bateria</text>
  </g>
  <g class="s2" id="gSoc2" data-e="soc2" style="display:none">
   <text class="sub" id="tSoc2l" x="248" y="274" text-anchor="start"></text>
   <text class="s2v" id="tSoc2" x="248" y="291" text-anchor="start"></text>
  </g>
  <text class="sub" x="52" y="222" text-anchor="middle" id="tGv"></text>
  <text class="sub" x="348" y="222" text-anchor="middle" id="tOv"></text>
  <g id="bPw" class="ctl" transform="translate(40,42)">
   <circle id="pwC" class="pwr" r="20" stroke="#6b7280"/>
   <path id="pwI" fill="#6b7280" transform="translate(-10.2,-10.2) scale(.85)" d="M16.56,5.44L15.11,6.89C16.84,7.94 18,9.83 18,12A6,6 0 0,1 12,18A6,6 0 0,1 6,12C6,9.83 7.16,7.94 8.88,6.88L7.44,5.44C5.36,6.88 4,9.28 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12C20,9.28 18.64,6.88 16.56,5.44M13,3H11V13H13V3Z"/>
   <text class="cl" id="tPw" x="-22" y="36" text-anchor="start"></text>
  </g>
  <g id="cCur" transform="translate(340,42)">
   <rect class="pill" x="-48" y="-17" width="96" height="34" rx="17"/>
   <g class="stp" id="cMn"><circle cx="-31" r="13"/><text x="-31" y="5.5">−</text></g>
   <text class="cv" id="tCur" y="4.5" data-e="chg_current">—</text>
   <g class="stp" id="cPl"><circle cx="31" r="13"/><text x="31" y="5.5">+</text></g>
   <text class="cl" x="48" y="36" text-anchor="end">⚡ Prąd ładowania</text>
  </g>
 </svg>
 <div class="ft">
  <div class="st" data-e="pv_today"><b id="fPv"></b><span>☀️ Słońce dziś</span></div>
  <div class="st" data-e="grid_today"><b id="fGr"></b><span>⚡ Z sieci dziś</span></div>
  <div class="st" data-e="out_today"><b id="fOut"></b><span>🏠 Zużyto dziś</span></div>
 </div>
</ha-card>`;
    r.querySelectorAll("[data-e]").forEach(el => el.addEventListener("click", () => {
      const ev = new Event("hass-more-info", { bubbles: true, composed: true });
      ev.detail = { entityId: this._c[el.dataset.e] }; this.dispatchEvent(ev);
    }));
    r.getElementById("bPw").addEventListener("click", () => this._togglePower());
    r.getElementById("cMn").addEventListener("click", e => { e.stopPropagation(); this._step(-1); });
    r.getElementById("cPl").addEventListener("click", e => { e.stopPropagation(); this._step(1); });
    this._flows = {};
    this._built = true;
  }
  _upd() { if (this._h) this.hass = this._h; }
  // Outage schedule, two sources:
  // - Svitlo Yeah: planned = DTEK's confirmed outages for the published days,
  //   scheduled = the weekly queue schedule, used only after the last confirmed outage ("probable").
  // - DTEK KREM Outages (`outage` = its *_address_status sensor): one calendar holding the schedule,
  //   possible outages (uid "-possible-") and outages DTEK reports for the house (uid "-address-").
  async _outFetch(ids, sig, krem) {
    this._oBusy = true;
    try {
      const a = new Date(Date.now() - 86400000).toISOString(), b = new Date(Date.now() + 2 * 86400000).toISOString();
      const get = id => this._h.states[id]
        ? this._h.callApi("GET", `calendars/${id}?start=${encodeURIComponent(a)}&end=${encodeURIComponent(b)}`)
        : Promise.resolve([]);
      const ts = x => x ? Date.parse(x.dateTime || x.date) : NaN;
      const map = (l, k) => (l || []).map(v => ({ s: ts(v.start), e: ts(v.end), k })).filter(v => v.s < v.e);
      if (krem) {
        const l = await get(ids[0]) || [], uid = v => v.uid || "";
        this._oP = map(l.filter(v => !uid(v).includes("-possible-") && !uid(v).includes("-address-")), "plan")
          .concat(map(l.filter(v => uid(v).includes("-address-")), "em"));
        this._oQ = map(l.filter(v => uid(v).includes("-possible-")), "prob");
      } else {
        const [p, q] = await Promise.all(ids.map(get));
        this._oP = map(p, "plan"); this._oQ = map(q, "prob");
      }
    } catch (e) { /* keep the last good schedule */ }
    this._oSig = sig; this._oAt = Date.now(); this._oBusy = false; this._upd();
  }
  _outRender(gridok, gridKnown) {
    const c = this._c, $ = id => this.shadowRoot.getElementById(id), box = $("out");
    const es = c.outage && this._h.states[c.outage];
    if (!es) { box.style.display = "none"; return; }
    box.style.display = "";
    const krem = (es.attributes.options || []).includes("stabilization");
    const cal = (k, re, suf) => c[k] || c.outage.replace(/^sensor\./, "calendar.").replace(re, suf);
    const ids = krem ? [cal("outage_calendar", /_address_status$/, "_outages")]
      : [cal("outage_planned", /_electricity$/, "_planned_outages"), cal("outage_scheduled", /_electricity$/, "_scheduled_outages")];
    const now = Date.now(), H = 3600000;
    const sig = [c.outage, ...ids].map(i => { const s = this._h.states[i]; return s ? s.last_updated : ""; }).join("|");
    if (!this._oBusy && (sig !== this._oSig || now - (this._oAt || 0) > 15 * 60000)) this._outFetch(ids, sig, krem);
    const P = this._oP || [], Q = this._oQ || [], A = Object.assign({}, es.attributes);
    // KREM: an outage DTEK reports for the house overrides the schedule; a stabilization one is the schedule itself.
    const st = !krem ? es.state : !A.active || es.state === "none" ? "normal"
      : es.state === "stabilization" ? "planned_outage" : "emergency";
    if (krem) { A.event_start = A.start; A.event_end = A.end; }
    let cov = -Infinity;
    P.forEach(v => { cov = Math.max(cov, v.e); });
    const segs = Q.filter(v => v.s >= cov).concat(P);
    const emEnd = Date.parse(A.event_end);
    if (st === "emergency") segs.push({ s: Math.min(Date.parse(A.event_start) || now, now), e: emEnd > now ? emEnd : now + H, k: "em" });
    const rank = { prob: 0, plan: 1, em: 2 }, m = [];
    segs.slice().sort((x, y) => x.s - y.s).forEach(v => {
      const l = m[m.length - 1];
      if (l && v.s <= l.e + 60000) { l.e = Math.max(l.e, v.e); if (rank[v.k] > rank[l.k]) l.k = v.k; } else m.push(Object.assign({}, v));
    });
    const p2 = n => String(n).padStart(2, "0");
    const day0 = new Date(now).setHours(0, 0, 0, 0);
    const fmt = t => {
      const d = new Date(t), dd = Math.round((new Date(t).setHours(0, 0, 0, 0) - day0) / 864e5), hm = p2(d.getHours()) + ":" + p2(d.getMinutes());
      if (hm === "00:00" && dd >= 1) return dd === 1 ? "24:00" : "jutro 24:00";
      return dd === 0 ? hm : dd === 1 ? "jutro " + hm : d.toLocaleDateString("pl-PL", { day: "numeric", month: "short" }) + " " + hm;
    };
    const dur = ms => { const mi = Math.max(0, Math.round(ms / 60000)), h = Math.floor(mi / 60), r = mi % 60; return h ? (r ? `${h} godz. ${r} min` : `${h} godz.`) : `${r} min`; };
    const cur = m.find(v => v.s <= now && v.e > now), nxt = m.find(v => v.s > now);
    const maybe = v => v && v.k === "prob" ? " (prawdopodobnie)" : "";
    let cls, icon, title, sub, warn = "";
    if (st === "emergency") {
      cls = "em"; icon = "🚨";
      title = krem ? ({ emergency: "Awaryjne wyłączenie teraz", planned: "Planowane prace teraz" }[es.state] || "Awaryjne wyłączenie teraz") : "Awaryjne wyłączenie teraz";
      sub = emEnd > now ? `orientacyjnie do ${fmt(emEnd)} · jeszcze ${dur(emEnd - now)}` : "czas przywrócenia nieznany";
    } else if (cur || st === "planned_outage") {
      const end = cur ? cur.e : emEnd, after = isFinite(end) ? m.find(v => v.s > end) : null;
      cls = "off"; icon = "🕯️";
      title = isFinite(end) ? `Prądu nie ma do ${fmt(end)}${maybe(cur)}` : "Teraz wyłączenie zgodnie z harmonogramem";
      sub = isFinite(end) ? `jeszcze ${dur(end - now)}` + (after ? ` · potem prąd do ${fmt(after.s)}${maybe(after)}` : " · potem prąd") : "";
      if (gridKnown && gridok) warn = "W rzeczywistości prąd już jest";
    } else {
      cls = "on"; icon = "💡";
      title = nxt ? `Prąd jest do ${fmt(nxt.s)}${maybe(nxt)}` : "Prąd jest";
      sub = nxt ? `jeszcze ${dur(nxt.s - now)} · potem nie ma do ${fmt(nxt.e)}` : "brak wyłączeń w harmonogramie";
      if (gridKnown && !gridok) warn = "⚠️ Według harmonogramu prąd powinien być, ale go nie ma — możliwe, że to awaria";
    }
    box.className = "out " + cls;
    $("oI").textContent = icon; $("oT").textContent = title; $("oS").textContent = sub;
    $("oW").textContent = warn; $("oW").style.display = warn ? "" : "none";
    // 24-hour strip from now: green = power, red = outage, hatched = probable (weekly schedule).
    const W = 24 * H, pc = t => (Math.max(0, Math.min(W, t - now)) / W * 100).toFixed(1);
    let bar = "";
    segs.slice().sort((x, y) => rank[x.k] - rank[y.k]).forEach(v => {
      if (v.e <= now || v.s >= now + W) return;
      bar += `<i class="${v.k}" style="left:${pc(v.s)}%;width:${(pc(v.e) - pc(v.s)).toFixed(1)}%"></i>`;
    });
    let tk = '<s class="l0" style="left:0">teraz</s>';
    const d = new Date(now); d.setMinutes(0, 0, 0);
    do d.setHours(d.getHours() + 1); while (d.getHours() % 3);
    for (; d.getTime() < now + W; d.setHours(d.getHours() + 3)) {
      const x = +pc(d.getTime());
      if (x > 10 && x < 95) tk += `<s style="left:${x}%">${p2(d.getHours())}:00</s>`;
    }
    if (bar !== this._oBar) { $("oTl").innerHTML = bar; this._oBar = bar; }
    if (tk !== this._oTk) { $("oTk").innerHTML = tk; this._oTk = tk; }
  }
  _togglePower() {
    const id = this._c.power, s = this._s(id);
    if (s === "off") { this._h.callService("switch", "turn_on", { entity_id: id }); return; }
    if (s !== "on") return;
    clearTimeout(this._armT);
    if (!this._armed) {
      this._armed = true; this._upd();
      this._armT = setTimeout(() => { this._armed = false; this._upd(); }, 4000);
      return;
    }
    this._armed = false;
    this._h.callService("switch", "turn_off", { entity_id: id });
    this._upd();
  }
  _step(d) {
    const id = this._c.chg_current, s = this._h && this._h.states[id];
    if (!s) return;
    const o = s.attributes.options || [];
    if (!o.length) return;
    let i = o.indexOf(this._curPend || s.state); if (i < 0) i = 0;
    i = Math.max(0, Math.min(o.length - 1, i + d));
    this._curPend = o[i]; this._curSent = false; this._upd();
    clearTimeout(this._curT); clearTimeout(this._curX);
    this._curT = setTimeout(() => {
      this._curSent = true;
      this._h.callService("select", "select_option", { entity_id: id, option: this._curPend });
      this._curX = setTimeout(() => { this._curPend = null; this._upd(); }, 10000);
    }, 1200);
  }
  _flow(key, pathId, color, watts, reverse) {
    const g = this.shadowRoot.getElementById("dots");
    const path = this.shadowRoot.getElementById(pathId);
    const active = Math.abs(watts) >= 5;
    path.classList.toggle("on", active);
    path.style.stroke = active ? color + "66" : "";
    const dur = active ? Math.max(0.6, Math.min(4, 3.2 - Math.log10(Math.abs(watts) + 1) * 0.8)) : 0;
    const sig = active ? `${dur.toFixed(1)}|${reverse}` : "off";
    const f = this._flows[key];
    if (f && f.sig === sig) return;
    if (f) f.els.forEach(e => e.remove());
    const els = [];
    if (active) {
      for (let i = 0; i < 3; i++) {
        const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        c.setAttribute("r", "4"); c.setAttribute("fill", color); c.setAttribute("class", "dot"); c.style.color = color;
        const m = document.createElementNS("http://www.w3.org/2000/svg", "animateMotion");
        m.setAttribute("dur", dur + "s"); m.setAttribute("repeatCount", "indefinite");
        m.setAttribute("begin", (-(dur / 3) * i).toFixed(2) + "s");
        if (reverse) { m.setAttribute("keyPoints", "1;0"); m.setAttribute("keyTimes", "0;1"); m.setAttribute("calcMode", "linear"); }
        const mp = document.createElementNS("http://www.w3.org/2000/svg", "mpath");
        mp.setAttributeNS("http://www.w3.org/1999/xlink", "href", "#" + pathId); mp.setAttribute("href", "#" + pathId);
        m.appendChild(mp); c.appendChild(m); g.appendChild(c); els.push(c);
      }
    }
    this._flows[key] = { sig, els };
  }
  set hass(h) {
    this._h = h;
    if (!this._built) this._build();
    const c = this._c, $ = id => this.shadowRoot.getElementById(id);
    const pv = this._n(c.pv), grid = this._n(c.grid), load = this._n(c.load);
    let bat = this._n(c.batt); if (c.battery_invert) bat = -bat;
    const soc = this._n(c.soc), online = this._s(c.online) === "on", gridok = this._s(c.gridok) === "on";
    $("tPv").textContent = this._w(pv);
    $("tGr").textContent = gridok ? this._w(grid) : "brak";
    $("tLd").textContent = this._w(load);
    $("tSoc").textContent = Math.round(soc) + "%";
    $("tBt").textContent = this._w(bat);
    $("tBl").textContent = Math.abs(bat) < 5 ? "Oczekiwanie" : bat > 0 ? "Rozładowanie" : "Ładowanie";
    const g2 = $("gSoc2");
    if (c.soc2) {
      const v2 = parseFloat(this._s(c.soc2));
      g2.style.display = "";
      $("tSoc2l").textContent = c.soc2_label;
      $("tSoc2").textContent = isNaN(v2) ? "b/d" : Math.round(v2) + "%";
    } else g2.style.display = "none";
    const ring = $("ring");
    ring.setAttribute("stroke-dashoffset", (251.3 * (1 - Math.max(0, Math.min(100, soc)) / 100)).toFixed(1));
    const sc = soc <= 20 ? "#f87171" : soc <= 45 ? "#fbbf24" : "#34d399";
    ring.setAttribute("stroke", sc);
    $("nPv").classList.toggle("dim", pv < 5);
    $("nGr").classList.toggle("dim", !gridok);
    const gv = this._n(c.gv), ov = this._n(c.ov), pct = this._n(c.pct);
    $("tGv").textContent = gridok ? gv.toFixed(0) + " V" : "";
    $("tOv").textContent = ov.toFixed(0) + " V · " + pct.toFixed(0) + "%";
    // Inverter body: screen shows mode + load, LEDs mirror the front panel.
    const st = this._s(c.status), prob = this._s(c.problem) === "on";
    const modes = { grid_mode: "SIEĆ", battery_mode: "BATERIA", solar_mode: "SŁOŃCE", standby: "OCZEK.", fault: "AWARIA",
      power_off: "WYŁ.", generator_mode: "GENER.", initialization: "START", power_on: "START", upgrade: "AKTUAL." };
    const scol = (prob || st === "fault") ? "#f87171" : !online ? "#6b7280" : "#34d399";
    $("iMode").textContent = modes[st] || (online ? "ONLINE" : "OFFLINE");
    $("iMode").style.fill = scol;
    $("iPct").textContent = online ? this._w(load) : "";
    $("scr").setAttribute("stroke", scol);
    // LEDs follow the inverter manual's front-panel table:
    // AC  green : solid = mains OK and in mains mode, flashing = mains OK but not in mains mode
    // INV yellow: solid = output powered by battery/PV (battery mode)
    // CHG yellow: solid = float charging, flashing = constant-voltage charging
    // FLT red   : solid = fault, flashing = warning
    const cnt = id => { const s = this._h && this._h.states[id]; return s && s.attributes ? Number(s.attributes.count) || 0 : 0; };
    const led = (id, mode, col) => {
      const e = $(id), on = mode !== "off";
      e.style.fill = on ? col : "rgba(0,0,0,.28)";
      e.style.filter = on ? `drop-shadow(0 0 3px ${col})` : "";
      e.classList.toggle("blink", mode === "blink");
    };
    const GREEN = "#22c55e", YELLOW = "#fbbf24", RED = "#ef4444";
    led("lAc", st === "grid_mode" ? "on" : gridok ? "blink" : "off", GREEN);
    led("lInv", (st === "battery_mode" || st === "solar_mode") ? "on" : "off", YELLOW);
    const stage = this._s(c.stage);
    const chg = stage === "float" ? "on"
      : (stage === "constant_voltage" || stage === "equalize") ? "blink"
      : (stage === "unavailable" || stage === "unknown") ? (bat < -5 ? "on" : "off")
      : "off";
    led("lChg", chg, YELLOW);
    led("lFlt", (cnt(c.faults) > 0 || st === "fault") ? "on" : cnt(c.alarms) > 0 ? "blink" : "off", RED);
    const t = this.shadowRoot.querySelector(".tt"); t.textContent = c.title;
    const co = $("cOn"); co.className = "chip " + (online ? "ok" : "bad"); co.querySelector("span").textContent = online ? "Online" : "Offline";
    const cg = $("cGr"); cg.className = "chip " + (gridok ? "ok" : "bad"); cg.querySelector("span").textContent = gridok ? "Prąd jest" : "Brak prądu";
    const kwh = id => { const v = this._n(id); return v.toFixed(v >= 10 ? 1 : 2) + " kWh"; };
    $("fPv").textContent = kwh(c.pv_today); $("fGr").textContent = kwh(c.grid_today); $("fOut").textContent = kwh(c.out_today);
    // Corner controls: inverter power (top-left) and AC charging current (top-right).
    const pwSt = c.power && h.states[c.power], pwS = this._s(c.power);
    $("bPw").style.display = pwSt ? "" : "none";
    const armed = this._armed && pwS === "on";
    const pcol = armed ? "#f87171" : pwS === "on" ? "#34d399" : pwS === "off" ? "#f87171" : "#6b7280";
    $("bPw").classList.toggle("armed", armed);
    $("pwC").setAttribute("stroke", pcol); $("pwI").setAttribute("fill", pcol);
    $("tPw").textContent = armed ? "Jeszcze raz — wyłącz" : pwS === "on" ? "Zasilanie: wł." : pwS === "off" ? "Zasilanie: wył." : "Zasilanie: b/d";
    const cuSt = c.chg_current && h.states[c.chg_current];
    $("cCur").style.display = cuSt ? "" : "none";
    if (cuSt) {
      if (this._curPend && this._curSent && cuSt.state === this._curPend) { this._curPend = null; clearTimeout(this._curX); }
      const val = this._curPend || cuSt.state, o = cuSt.attributes.options || [], i = o.indexOf(val);
      $("tCur").textContent = val === "unavailable" ? "b/d" : val;
      $("tCur").classList.toggle("pend", !!this._curPend);
      $("cMn").classList.toggle("dis", i <= 0);
      $("cPl").classList.toggle("dis", i < 0 || i >= o.length - 1);
    }
    const gs = this._s(c.gridok);
    this._outRender(gridok, online && (gs === "on" || gs === "off"));
    this._flow("pv", "pPv", "#fbbf24", pv, false);
    this._flow("gr", "pGr", "#60a5fa", gridok ? grid : 0, grid < 0);
    this._flow("ld", "pLd", "#a78bfa", load, false);
    this._flow("bt", "pBt", sc, bat, bat > 0);
  }
}
if (!customElements.get("wattseek-flow-card")) customElements.define("wattseek-flow-card-pl", WattseekFlowCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: "wattseek-flow-card-pl", name: "WattSeek Flow Card PL", description: "Animowany przepływ energii dla falownika WattSeek", preview: false });
