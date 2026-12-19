// The iframe page's CSS (its own document): wide, narrow and short layouts
export const FRAME_CSS = `
:root{--paper:#f4f1ea;--card:#fffdf8;--ink:#1e2b24;--soft:#69756d;--line:#e1ddd0;--accent:#2f6b4f;--red:#c8472f}
html,body{height:100%}
body{margin:0;background:var(--paper);color:var(--ink);font:14px/1.45 ui-sans-serif,system-ui,'Helvetica Neue',sans-serif;overflow:hidden;-webkit-font-smoothing:antialiased}
.co{height:100vh;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);position:relative;overflow:hidden}
:where(.co) button,:where(.co) input{font:inherit;color:inherit}
:where(.co) button{cursor:pointer;background:none;border:0;padding:0;border-radius:0;text-align:inherit}
.co button:focus-visible,.co input:focus-visible,.step h2:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.step{outline:none}
::view-transition-group(.hero){z-index:4}

/* header and the step bar */
.top{display:flex;flex-wrap:wrap;align-items:center;gap:0 28px;padding:10px 18px 0}
.brand{font:700 20px/1 Georgia,'Times New Roman',serif;letter-spacing:-.01em;padding:8px 0}
.brand span{font-weight:400;font-style:italic;color:var(--accent);margin-left:5px}
.bar{flex:1 1 280px;min-width:0}
.bar ol{list-style:none;margin:0;padding:0;display:flex}
.bar li{position:relative;flex:1}
.bar li button{width:100%;display:flex;align-items:center;justify-content:center;gap:8px;padding:8px 4px 11px;color:var(--soft)}
.bar li b{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;border:1.5px solid var(--line);font-size:11px;background:var(--card)}
.bar li.done b{background:var(--accent);border-color:var(--accent);color:#fff}
.bar li button[aria-current='step']{color:var(--ink);font-weight:600}
.bar li button[aria-current='step'] b{border-color:var(--accent)}
.ind{position:absolute;left:6px;right:6px;bottom:0;height:3px;border-radius:3px;background:var(--accent)}

/* summary: a collapsed bar on top, a side column when wide */
.main{min-height:0;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}
.stage{min-height:0;overflow:auto;padding:12px 18px 16px;position:relative}
.sum{margin:8px 14px 0;border:1px solid var(--line);border-radius:14px;background:var(--card);overflow:hidden}
.sum-toggle{width:100%;display:flex;align-items:center;gap:8px;padding:9px 14px;font-weight:600}
.sum-toggle b{margin-left:auto;font-variant-numeric:tabular-nums}
.chev svg{width:18px;height:18px;display:block}
.sum-body{height:0;overflow:hidden}
.sum-lines{list-style:none;margin:0;padding:0 14px}
.sum-lines li{display:flex;gap:8px;padding:5px 0;border-top:1px solid var(--line)}
.sum-lines span{flex:1}
.sum-lines i{font-style:normal;color:var(--soft)}
.sum-lines b{font-weight:500;font-variant-numeric:tabular-nums}
.sum-rows{margin:0;padding:6px 14px 4px}
.sum-rows div{display:flex;justify-content:space-between;padding:3px 0}
.sum-rows dt{color:var(--soft)}
.sum-rows dd{margin:0;font-variant-numeric:tabular-nums}
.sum-rows .grand{border-top:1px solid var(--line);margin-top:4px;padding-top:8px;font-weight:700;font-size:16px}
.sum-rows .grand dt{color:var(--ink)}
.note{margin:0;padding:2px 14px 12px;color:var(--soft);font-size:12px}

/* shared step parts */
.step{display:flex;flex-direction:column;gap:14px;min-height:100%}
.head{display:flex;align-items:center;gap:14px}
.head h2,.done h2{margin:0;font:700 22px/1.15 Georgia,'Times New Roman',serif;letter-spacing:-.01em}
.sub{margin:2px 0 0;color:var(--soft)}
.thumb{display:block;width:52px;height:52px;border-radius:12px;overflow:hidden;flex:none;background:var(--line)}
.thumb svg{display:block;width:100%;height:100%}
.head .thumb{width:56px;height:56px}
.foot{margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:6px}
.tip{color:var(--soft);font-size:12px}
.cta{margin-left:auto;background:var(--accent)!important;color:#fff!important;border-radius:999px!important;padding:12px 22px!important;font-weight:600;box-shadow:0 8px 18px -10px rgba(47,107,79,.9)}
.cta:disabled{background:#b9c3bc!important;box-shadow:none;cursor:not-allowed}
.ghost{display:inline-flex;align-items:center;gap:6px;color:var(--soft);padding:10px 8px!important;border-radius:999px!important}
.ghost svg{width:18px;height:18px}
.link{color:var(--accent);text-decoration:underline;text-underline-offset:3px;font-size:13px}

/* cart rows: a red backing under a foreground you drag left */
.rows{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.row{position:relative;border-radius:16px;overflow:hidden}
.row-bg{position:absolute;inset:0;display:flex;align-items:center;justify-content:flex-end;gap:6px;padding-right:18px;background:var(--red);color:#fff;font-weight:600;opacity:0}
.row-bg svg{width:18px;height:18px}
.row-fg{position:relative;display:grid;grid-template-columns:52px minmax(0,1fr) auto auto;align-items:center;gap:12px;padding:10px 38px 10px 10px;background:var(--card);border:1px solid var(--line);border-radius:16px;touch-action:pan-y}
.info b{display:block}
.info small{display:block;color:var(--soft);font-size:12px}
.stepper{display:flex;align-items:center;gap:2px;background:var(--paper);border-radius:999px;padding:2px}
.stepper button{width:30px;height:30px;border-radius:50%!important;font-size:18px;line-height:1;display:grid;place-items:center;text-align:center!important}
.stepper button[aria-disabled='true']{opacity:.35}
.stepper output{display:inline-block;min-width:22px;text-align:center;font-variant-numeric:tabular-nums;font-weight:600}
.line-price{min-width:64px;text-align:right;font-variant-numeric:tabular-nums;font-weight:600}
.x{position:absolute;top:6px;right:8px;width:24px;height:24px;display:grid;place-items:center;color:var(--soft)}
.x svg{width:14px;height:14px}
.empty{display:grid;justify-items:center;gap:6px;padding:26px 0;color:var(--soft)}
.empty[hidden]{display:none}

/* delivery options and the sliding selection ring */
.opts{display:grid;gap:10px}
.opt{position:relative;display:grid;grid-template-columns:40px minmax(0,1fr) auto;grid-template-areas:'i t c' 'i w c';align-items:center;gap:0 12px;padding:12px 14px!important;border-radius:16px!important;background:var(--card)!important;border:1px solid var(--line)!important}
.opt>:not(.sel){position:relative}
.ico{grid-area:i;display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:var(--paper);color:var(--accent)}
.ico svg{width:22px;height:22px}
.txt{grid-area:t}
.txt b{display:block}
.txt small{color:var(--soft)}
.when{grid-area:w;font-size:12px;color:var(--soft)}
.cost{grid-area:c;font-weight:700;font-variant-numeric:tabular-nums}
.sel{position:absolute;inset:-1px;border:2px solid var(--accent);border-radius:16px;background:rgba(47,107,79,.07);pointer-events:none}

/* payment: the card, then the fields */
.pay{display:grid;gap:14px;grid-template-columns:minmax(0,1fr)}
.card-wrap{display:grid;gap:8px;justify-items:center}
.card-scene{perspective:900px;width:100%;max-width:250px;aspect-ratio:1.586}
.card-inner{position:relative;width:100%;height:100%;transform-style:preserve-3d}
.face{position:absolute;inset:0;border-radius:16px;backface-visibility:hidden;-webkit-backface-visibility:hidden;padding:14px 16px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;box-shadow:0 16px 28px -16px rgba(20,40,30,.6);background:linear-gradient(135deg,#34584a,#1e3a2f)}
.card-inner[data-brand='visa'] .face{background:linear-gradient(135deg,#27508c,#142e57)}
.card-inner[data-brand='mastercard'] .face{background:linear-gradient(135deg,#4a4358,#1f1c2a)}
.card-inner[data-brand='amex'] .face{background:linear-gradient(135deg,#2a7c90,#164b5a)}
.card-inner[data-brand='discover'] .face{background:linear-gradient(135deg,#8a5330,#3d2412)}
.back{transform:rotateY(180deg);justify-content:flex-start;gap:16px}
.mark{position:absolute;top:12px;right:14px;width:46px}
.mark svg{display:block;width:100%}
.chip{width:34px;height:25px;border-radius:5px;background:linear-gradient(135deg,#f2d38a,#c99a3c)}
.num{display:flex;gap:9px;font:600 15px ui-monospace,'SF Mono',Menlo,monospace;letter-spacing:.05em}
.num span[hidden]{display:none}
.meta{display:flex;justify-content:space-between;gap:8px;font-size:11px;letter-spacing:.08em;opacity:.92}
.holder{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.stripe{margin:6px -16px 0;height:34px;background:#12201a}
.sig{display:flex;align-items:center;justify-content:flex-end;gap:8px;background:#f1efe6;color:#14201a;border-radius:6px;padding:6px 10px;font:600 14px ui-monospace,Menlo,monospace}
.sig svg{width:14px;height:14px;display:block}
.fields{display:grid;gap:10px}
.fields label{display:grid;gap:4px;font-size:12px;color:var(--soft);font-weight:600}
.fields input{width:100%;min-width:0;font-size:16px;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink)}
.fields input:focus{border-color:var(--accent);outline:none;box-shadow:0 0 0 3px rgba(47,107,79,.18)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:10px}

/* confirmed */
.done{display:flex;align-items:center;gap:16px}
.badge{width:64px;height:64px;flex:none}
.badge svg{width:100%;height:100%;overflow:visible}
.ring,.tick{stroke:var(--accent)}
.ring{fill:rgba(47,107,79,.09)}
.tick{fill:none}
.receipt{display:flex;align-items:center;gap:16px;padding:14px;border-radius:16px;background:var(--card);border:1px solid var(--line)}
.receipt .thumb{width:72px;height:72px;border-radius:16px}
.receipt dl{margin:0;display:grid;gap:4px;flex:1;min-width:0}
.receipt dl div{display:flex;gap:10px}
.receipt dt{width:64px;flex:none;color:var(--soft)}
.receipt dd{margin:0;min-width:0}
.confetti{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:5}
.confetti i{position:absolute;opacity:0;border-radius:2px}
.is-card .stage{overflow:hidden}

/* narrow and tall: a row takes two lines */
@media (max-width:519px) and (min-height:421px){
  .row-fg{grid-template-columns:52px minmax(0,1fr) auto;grid-template-areas:'t i p' 't s s'}
  .row-fg .thumb{grid-area:t}.info{grid-area:i}.line-price{grid-area:p}.stepper{grid-area:s;justify-self:start}
  .receipt{flex-direction:column;align-items:flex-start}
}
/* two columns once the card has room */
@media (min-width:520px){
  .pay{grid-template-columns:minmax(190px,250px) minmax(0,1fr);align-items:start}
}
/* wide: the summary becomes a column beside the steps */
@media (min-width:760px){
  .top{padding:16px 40px 0}
  .main{grid-template-columns:minmax(0,1fr) 340px;grid-template-rows:minmax(0,1fr)}
  .stage{grid-column:1;grid-row:1;padding:24px 40px 28px}
  .sum{grid-column:2;grid-row:1;margin:0;border:0;border-left:1px solid var(--line);border-radius:0;background:#faf7f0;padding:30px 28px;overflow:auto}
  .sum-toggle{pointer-events:none;padding:0 0 12px;font:700 18px/1.2 Georgia,'Times New Roman',serif}
  .sum-toggle b,.chev{display:none}
  .sum-body{height:auto!important;overflow:visible}
  .sum-lines{padding:0}
  .sum-rows,.note{padding-left:0;padding-right:0}
  .head h2,.done h2{font-size:26px}
  .row-fg{grid-template-columns:64px minmax(0,1fr) auto auto;padding:12px 44px 12px 12px;gap:16px}
  .row-fg .thumb{width:64px;height:64px}
}
/* short (a gallery card, a phone on its side): everything tightens */
@media (max-height:420px){
  .top{padding-top:6px}
  .brand{padding:4px 0}
  .bar li button{padding:5px 4px 8px}
  .sum{margin-top:4px}
  .sum-toggle{padding:6px 12px}
  .stage{padding:8px 14px 10px}
  .step{gap:8px}
  .head{gap:10px}.head h2,.done h2{font-size:18px}.sub,.tip{display:none}
  .head .thumb{width:36px;height:36px;border-radius:9px}
  .rows,.opts{gap:6px}
  .row-fg{grid-template-columns:34px minmax(0,1fr) auto auto;gap:8px;padding:4px 32px 4px 4px}
  .row-fg .thumb{width:34px;height:34px;border-radius:9px}
  .info small{display:none}
  .stepper button{width:24px;height:24px;font-size:15px}
  .line-price{min-width:54px}
  .x{top:50%;margin-top:-12px}
  .opt{padding:5px 10px!important;grid-template-columns:28px minmax(0,1fr) auto auto;grid-template-areas:'i t w c';gap:0 10px}
  .ico{width:28px;height:28px;border-radius:8px}.ico svg{width:16px;height:16px}
  .txt small{display:none}
  .cta{padding:8px 18px!important}.ghost{padding:6px!important}
  .pay{gap:10px;grid-template-columns:minmax(150px,190px) minmax(0,1fr);align-items:start}
  .card-scene{max-width:190px}.face{padding:9px 11px}.num{font-size:12px;gap:6px}.chip{width:26px;height:19px}.mark{width:34px;top:8px;right:10px}
  .fields{gap:6px}.fields label span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
  .fields input{padding:7px 10px;font-size:14px}
  .done{gap:12px}.badge{width:44px;height:44px}
  .receipt{padding:8px 12px;gap:12px}.receipt .thumb{width:48px;height:48px;border-radius:12px}.receipt dl{gap:1px;font-size:13px}
}
`;
