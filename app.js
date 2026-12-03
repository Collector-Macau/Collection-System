/* =========================================================================
   app.js —— 收藏品管理系统主逻辑
   依赖 presets.js（window.CMS_PRESETS）
   ========================================================================= */
"use strict";
(function () {
  var P = window.CMS_PRESETS;
  var APP_VERSION = P.APP_VERSION;
  var LOCK_CODE = P.LOCK_CODE;
  var STORAGE_KEY = P.STORAGE_KEY;
  var SESSION_KEY = P.SESSION_KEY;
  var TRASH_TTL = P.TRASH_TTL;
  var CURRENCIES = P.CURRENCIES;
  var IC = P.IC;
  var defaultData = P.defaultData;

  /* =====================================================================
     样式注入
     全部 CSS 集中维护在本文件，入口 HTML 仅作固定骨架，
     以后更新界面 / 逻辑只需替换 JS 文件，无需改动 HTML。
  ===================================================================== */
  var STYLE_CSS = `:root{
  --bg:#f2f2f7; --bg-2:#ececf0; --panel:#ffffff; --panel-2:#f7f7fa; --fill:#ececf0;
  --primary:#007aff; --primary-d:#0066d6; --primary-soft:#e6f1ff;
  --text:#1c1c1e; --muted:#8e8e93; --border:#e5e5ea; --sep:#e8e8ed;
  --shadow:0 1px 2px rgba(0,0,0,.05);
  --green:#34c759; --red:#ff3b30; --amber:#ff9500;
  --radius:10px; --radius-s:10px;
}
[data-theme="dark"]{
  --bg:#000000; --bg-2:#2c2c2e; --panel:#1c1c1e; --panel-2:#2c2c2e; --fill:#2c2c2e;
  --primary:#0a84ff; --primary-d:#3b9bff; --primary-soft:#0a2a4d;
  --text:#f2f2f7; --muted:#98989d; --border:#38383a; --sep:#38383a;
  --shadow:0 1px 2px rgba(0,0,0,.5);
}
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
html,body{height:100%}
body{
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei","Helvetica Neue",Arial,sans-serif;
  background:var(--bg); color:var(--text); font-size:15px; line-height:1.5;
  -webkit-font-smoothing:antialiased;
  transition:background .35s ease,color .35s ease; overflow:hidden;
}
button,input,select,textarea{font-family:inherit;font-size:inherit;color:inherit}
button{cursor:pointer;border:none;background:none}
::-webkit-scrollbar{width:8px;height:8px}
::-webkit-scrollbar-thumb{background:var(--border);border-radius:8px}
::-webkit-scrollbar-track{background:transparent}

/* ---------- Lock screen ---------- */
#lock{position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;
  background:var(--bg);
  transition:opacity .5s ease,visibility .5s ease}
#lock.hide{opacity:0;visibility:hidden;pointer-events:none}
.lock-box{width:320px;max-width:88vw;background:var(--panel);border:1px solid var(--border);border-radius:14px;
  padding:30px 24px;box-shadow:var(--shadow);text-align:center;animation:pop .5s ease}
.lock-logo{width:58px;height:58px;margin:0 auto 16px;border-radius:14px;
  background:var(--primary);position:relative}
.lock-logo::after{content:"";position:absolute;inset:16px;border-radius:7px;border:3px solid #fff;opacity:.92}
.lock-box h1{font-size:17px;font-weight:600;margin-bottom:6px}
.lock-box p{color:var(--muted);font-size:13px;margin-bottom:18px}
.lock-input{width:100%;padding:12px 16px;border-radius:10px;border:1px solid transparent;
  background:var(--fill);text-align:center;letter-spacing:2px;outline:none;transition:.25s}
.lock-input:focus{border-color:var(--primary)}
.lock-btn{width:100%;margin-top:14px;padding:12px;border-radius:10px;background:var(--primary);
  color:#fff;font-weight:600;letter-spacing:.5px;transition:.25s}
.lock-btn:hover{background:var(--primary-d)}
.lock-btn:active{transform:scale(.98)}
.lock-err{color:var(--red);font-size:12.5px;height:18px;margin-top:8px;opacity:0;transition:.2s}
.lock-err.on{opacity:1}
.lock-scan{margin-top:14px;width:100%;display:flex;align-items:center;justify-content:center;gap:8px;
  padding:11px;border-radius:10px;background:var(--fill);color:var(--text);font-size:14px;transition:.25s}
.lock-scan:hover{background:var(--primary-soft);color:var(--primary)}
.lock-scan:active{transform:scale(.98)}
.lock-scan .ic{width:18px;height:18px}
.shake{animation:shake .4s}

/* ---------- Layout ---------- */
#app{display:flex;height:100vh;width:100vw;opacity:0;transition:opacity .5s ease}
#app.ready{opacity:1}
#sidebar{width:236px;flex:none;background:var(--panel);border-right:1px solid var(--border);
  display:flex;flex-direction:column;padding:14px 10px;z-index:60;
  transition:transform .38s cubic-bezier(.22,.61,.36,1),background .35s}
.brand{display:flex;align-items:center;gap:10px;padding:6px 10px 16px}
.brand-mark{width:32px;height:32px;border-radius:9px;background:var(--primary);position:relative;flex:none}
.brand-mark::after{content:"";position:absolute;inset:9px;border-radius:5px;border:2.5px solid #fff;opacity:.92}
.brand-txt b{display:block;font-size:15px;font-weight:600;line-height:1.2}
.brand-txt span{font-size:11px;color:var(--muted)}
.nav{display:flex;flex-direction:column;gap:2px;flex:1;overflow-y:auto}
.nav-item{display:flex;align-items:center;gap:12px;padding:11px 12px;border-radius:9px;color:var(--text);
  font-weight:400;font-size:15px;transition:background .2s,color .2s;position:relative;text-align:left;width:100%}
.nav-item:hover{background:var(--panel-2)}
.nav-item.active{background:var(--primary-soft);color:var(--primary);font-weight:500}
.ic{width:20px;height:20px;flex:none;opacity:.9}
.nav-item.active .ic{opacity:1}
.nav-item .badge{margin-left:auto;background:var(--red);color:#fff;font-size:11px;border-radius:9px;
  padding:1px 7px;min-width:19px;text-align:center;font-weight:600}
.nav-group{padding:14px 12px 5px;font-size:11.5px;font-weight:600;color:var(--muted);letter-spacing:.6px}
.side-foot{border-top:1px solid var(--sep);padding-top:8px;margin-top:8px}

#main{flex:1;display:flex;flex-direction:column;min-width:0;position:relative}
.topbar{height:52px;flex:none;display:flex;align-items:center;gap:12px;padding:0 14px;
  background:var(--panel);border-bottom:1px solid var(--sep);transition:background .35s}
.topbar h2{font-size:17px;font-weight:600;flex:1;display:flex;align-items:center;gap:9px;justify-content:center}
.hamb{display:none;width:36px;height:36px;border-radius:9px;align-items:center;justify-content:center;
  background:transparent;transition:.2s}
.hamb:hover{background:var(--panel-2)}
.icon-btn{width:36px;height:36px;border-radius:9px;display:flex;align-items:center;justify-content:center;
  background:transparent;transition:.2s;color:var(--primary)}
.icon-btn:hover{background:var(--primary-soft)}
.content{flex:1;overflow-y:auto;overflow-x:hidden;padding:18px;position:relative}

/* ---------- Views / transitions ---------- */
.view{animation:viewIn .42s cubic-bezier(.22,.61,.36,1)}
@keyframes viewIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes pop{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}
@keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-5px)}80%{transform:translateX(5px)}}
@keyframes slideInRight{from{opacity:0;transform:translateX(30px)}to{opacity:1;transform:none}}
@keyframes slideInLeft{from{opacity:0;transform:translateX(-30px)}to{opacity:1;transform:none}}
@keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}

/* ---------- Cards ---------- */
.card{background:var(--panel);border:1px solid var(--border);border-radius:var(--radius);box-shadow:var(--shadow);
  padding:18px;margin-bottom:16px;transition:background .35s,box-shadow .35s}
.card-h{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;flex-wrap:wrap}
.card-h h3{font-size:15px;font-weight:600;letter-spacing:-.2px}
.sub{color:var(--muted);font-size:12.5px;margin-top:2px}

/* ---------- Forms ---------- */
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.grid3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px}
.field{margin-bottom:16px}
.field label{display:block;font-size:13px;font-weight:500;margin-bottom:6px;color:var(--muted)}
.field label .req{color:var(--red);margin-left:3px}
.field .hint{font-size:11.5px;color:var(--muted);margin-top:5px}
.inp,select.inp,textarea.inp{width:100%;padding:11px 13px;border-radius:10px;
  border:1px solid transparent;background:var(--fill);outline:none;transition:.2s}
.inp:focus{border-color:var(--primary);box-shadow:0 0 0 3px var(--primary-soft)}
textarea.inp{resize:vertical;min-height:76px}
select.inp{appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238e8e93' stroke-width='2.5'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-position:right 13px center;padding-right:34px}
.inp.err{border-color:var(--red)!important}
.err-msg{color:var(--red);font-size:11.5px;margin-top:5px;display:none}
.err-msg.on{display:block}

.btn{padding:9px 18px;border-radius:10px;font-weight:500;font-size:14px;transition:.2s;
  background:var(--fill);color:var(--text);display:inline-flex;align-items:center;gap:7px;border:none}
.btn:hover{filter:brightness(.97)}
.btn:active{transform:scale(.97)}
.btn.primary{background:var(--primary);color:#fff}
.btn.primary:hover{background:var(--primary-d);filter:none}
.btn.danger{background:rgba(255,59,48,.12);color:var(--red)}
.btn.danger:hover{background:var(--red);color:#fff;filter:none}
.btn.sm{padding:6px 12px;font-size:13px}
.btn.ghost{background:transparent;color:var(--primary);border:none}
.btn.ghost:hover{background:var(--primary-soft);filter:none}
.btn[disabled]{opacity:.5;cursor:not-allowed}
.btn-row{display:flex;gap:9px;flex-wrap:wrap}

/* chips */
.chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.chip{padding:6px 13px;border-radius:16px;background:var(--fill);border:none;
  font-size:13px;transition:.2s;color:var(--text)}
.chip:hover{background:var(--primary-soft);color:var(--primary)}
.chip.on{background:var(--primary);color:#fff}

/* category tabs (horizontal scroll) */
.cat-bar{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 12px;scroll-behavior:smooth;
  -webkit-overflow-scrolling:touch;scrollbar-width:thin}
.cat-bar::-webkit-scrollbar{height:0}
.cat-tab{flex:none;padding:7px 16px;border-radius:16px;background:var(--fill);border:none;
  font-size:14px;color:var(--text);transition:.2s;white-space:nowrap}
.cat-tab:hover{color:var(--primary)}
.cat-tab.on{background:var(--primary);color:#fff}
.cat-tab .cnt{opacity:.65;font-size:12px;margin-left:5px}

/* ---------- Table ---------- */
.table-wrap{overflow-x:auto;border-radius:var(--radius);border:1px solid var(--border);background:var(--panel)}
table{width:100%;border-collapse:collapse;min-width:840px}
th,td{padding:12px 14px;text-align:left;border-bottom:1px solid var(--sep);white-space:nowrap;font-size:14px}
th{background:var(--panel-2);font-weight:500;color:var(--muted);font-size:12.5px;position:sticky;top:0;z-index:2}
tbody tr{cursor:pointer;transition:background .18s}
tbody tr:hover{background:var(--panel-2)}
tbody tr:last-child td{border-bottom:none}
.thumb{width:42px;height:42px;border-radius:9px;object-fit:cover;border:1px solid var(--border);background:var(--bg-2)}
.thumb-ph{width:42px;height:42px;border-radius:9px;background:var(--bg-2);border:1px solid var(--border);
  display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:11px}
/* 合集：勾选收藏品列表 */
.box-pick{max-height:330px;overflow:auto;border:1px solid var(--border);border-radius:10px;background:var(--panel-2);padding:6px}
.pick-item{display:flex;align-items:center;gap:11px;padding:8px 10px;border-radius:8px;cursor:pointer}
.pick-item:hover{background:var(--fill)}
.pick-item + .pick-item{border-top:1px solid var(--sep)}
.pick-item input{width:18px;height:18px;flex:none;accent-color:var(--primary);cursor:pointer}
.pick-item .thumb,.pick-item .thumb-ph{width:36px;height:36px}
.pick-txt{display:flex;flex-direction:column;gap:1px;min-width:0}
.pick-txt b{font-size:13.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pick-txt small{font-size:11.5px;color:var(--muted)}
.pick-empty{padding:20px;text-align:center;color:var(--muted);font-size:13px}
.dot{width:11px;height:11px;border-radius:50%;display:inline-block;flex:none}
.status-cell{display:flex;align-items:center;gap:7px}
.tag{display:inline-block;padding:2px 9px;border-radius:7px;background:var(--primary-soft);
  color:var(--primary);font-size:12px;font-weight:500}
.empty{text-align:center;padding:56px 20px;color:var(--muted)}
.empty .big{font-size:15px;font-weight:600;color:var(--text);margin-bottom:6px}

/* ---------- Image upload ---------- */
.img-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px;margin-top:10px}
.img-cell{position:relative;aspect-ratio:1;border-radius:10px;overflow:hidden;border:1px solid var(--border);
  background:var(--bg-2);animation:pop .3s ease}
.img-cell img{width:100%;height:100%;object-fit:cover;display:block}
.img-cell .rm{position:absolute;top:4px;right:4px;width:22px;height:22px;border-radius:50%;
  background:rgba(0,0,0,.55);color:#fff;display:flex;align-items:center;justify-content:center;font-size:14px;line-height:1;transition:.2s}
.img-cell .rm:hover{background:var(--red)}
.add-img{aspect-ratio:1;border-radius:10px;border:1.5px dashed var(--border);background:transparent;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;color:var(--primary);transition:.22s}
.add-img:hover{background:var(--primary-soft)}

/* ---------- Stats ---------- */
.stat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px;margin-bottom:16px}
.stat-card{background:var(--panel);border:1px solid var(--border);border-radius:var(--radius);padding:16px 18px;box-shadow:var(--shadow);
  position:relative;overflow:hidden;transition:transform .25s}
.stat-card:hover{transform:translateY(-2px)}
.stat-card::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--primary)}
.stat-card.g::before{background:var(--green)} .stat-card.r::before{background:var(--red)} .stat-card.a::before{background:var(--amber)}
.stat-card .k{color:var(--muted);font-size:12.5px;margin-bottom:6px}
.stat-card .v{font-size:24px;font-weight:700;letter-spacing:-.5px}
.stat-card .u{font-size:13px;font-weight:500;color:var(--muted);margin-left:4px}
.chart-box{width:100%;overflow-x:auto}
.chart-box svg{display:block;max-width:100%}

/* ---------- Modal (iOS alert) ---------- */
.mask{position:fixed;inset:0;background:rgba(0,0,0,.3);backdrop-filter:blur(2px);z-index:240;
  display:flex;align-items:center;justify-content:center;padding:20px;opacity:0;visibility:hidden;transition:.28s}
.mask.on{opacity:1;visibility:visible}
.modal{background:var(--panel);border-radius:14px;width:420px;max-width:92vw;max-height:86vh;overflow-y:auto;
  padding:22px;box-shadow:0 16px 44px rgba(0,0,0,.22);transform:scale(.94);transition:transform .3s cubic-bezier(.22,.61,.36,1)}
.mask.on .modal{transform:scale(1)}
.modal h3{font-size:16px;font-weight:600;margin-bottom:14px;text-align:center}
.modal-foot{display:flex;justify-content:flex-end;gap:9px;margin-top:20px}

/* ---------- Toast ---------- */
#toast{position:fixed;left:50%;bottom:32px;transform:translate(-50%,20px);z-index:300;
  background:rgba(30,30,32,.92);color:#fff;padding:11px 20px;border-radius:16px;font-size:13.5px;
  opacity:0;visibility:hidden;transition:.32s;box-shadow:0 8px 26px rgba(0,0,0,.28);max-width:86vw;text-align:center}
[data-theme="dark"] #toast{background:rgba(240,240,245,.94);color:#1c1c1e}
#toast.on{opacity:1;visibility:visible;transform:translate(-50%,0)}

/* ---------- Detail ---------- */
.detail-head{display:flex;gap:18px;flex-wrap:wrap;align-items:flex-start}
.detail-thumb{width:116px;height:116px;border-radius:var(--radius);object-fit:cover;border:1px solid var(--border);background:var(--bg-2);flex:none}
.info-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:0;margin-top:6px;flex:1;
  border:1px solid var(--border);border-radius:var(--radius);overflow:hidden}
.info-row{padding:11px 14px;border-bottom:1px solid var(--sep)}
.info-row:nth-last-child(-n+1){border-bottom:none}
.info-row .k{font-size:12px;color:var(--muted);margin-bottom:2px}
.info-row .v{font-size:14px;font-weight:500;word-break:break-all}
.gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px;margin-top:12px}
.gallery img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;border:1px solid var(--border);cursor:zoom-in;transition:.25s}
.gallery img:hover{transform:scale(1.03);box-shadow:var(--shadow)}
#lightbox{position:fixed;inset:0;background:rgba(0,0,0,.92);z-index:250;display:none;align-items:center;justify-content:center;padding:30px}
#lightbox.on{display:flex;animation:pop .3s}
#lightbox img{max-width:92vw;max-height:88vh;border-radius:12px}

/* ---------- iOS grouped list ---------- */
.ios-group{margin-bottom:16px}
.ios-list{background:var(--panel);border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;margin-bottom:16px}
.ios-group>.ios-list:last-child{margin-bottom:0}
.ios-row{display:flex;align-items:center;gap:10px;width:100%;padding:12px 15px;text-align:left;
  background:var(--panel);border-bottom:1px solid var(--sep);transition:background .16s}
.ios-row:last-child{border-bottom:none}
.ios-row:hover{background:var(--panel-2)}
.ios-row:active{background:var(--primary-soft)}
.ios-row .lbl{flex:1;font-size:15px;color:var(--text)}
.ios-row .val{font-size:14px;color:var(--muted);margin-right:2px}
.ios-row .grow{flex:1;min-width:0}
.ios-row .nm{font-weight:500;font-size:14.5px}
.ios-row .meta{font-size:12px;color:var(--muted);margin-top:2px}
.chev{width:15px;height:15px;flex:none;color:var(--muted);opacity:.6}

/* list rows used inside .ios-list (compat with old .row-item markup) */
.ios-list .row-item{background:transparent;border:none;border-bottom:1px solid var(--sep);border-radius:0;padding:12px 15px;gap:12px}
.ios-list .row-item:last-child{border-bottom:none}
.ios-list .row-item:hover{background:var(--panel-2);border-color:transparent}

/* generic row list (kept for compatibility) */
.row-list{display:flex;flex-direction:column;gap:9px}
.row-item{display:flex;align-items:center;gap:12px;padding:11px 14px;border-radius:10px;
  background:var(--panel-2);border:1px solid var(--border);transition:.2s}
.row-item:hover{border-color:var(--primary)}
.row-item .grow{flex:1;min-width:0}
.row-item .nm{font-weight:500;font-size:14px}
.row-item .meta{font-size:12px;color:var(--muted);margin-top:2px}
.preset-tag{font-size:12px;color:var(--muted);background:var(--fill);
  padding:2px 9px;border-radius:8px;flex:none}
.mini-del{width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;
  background:var(--fill);color:var(--muted);transition:.2s;flex:none}
.mini-del:hover{background:rgba(255,59,48,.14);color:var(--red)}

/* iOS navbar (settings sub pages) */
.ios-navbar{position:relative;display:flex;align-items:center;height:32px;margin-bottom:14px}
.ios-back{display:inline-flex;align-items:center;gap:1px;font-size:15px;color:var(--primary);
  padding:4px 8px 4px 2px;border-radius:8px;transition:background .16s;z-index:1}
.ios-back:hover{background:var(--primary-soft)}
.ios-navtitle{position:absolute;left:0;right:0;text-align:center;font-size:15px;font-weight:600;
  color:var(--text);pointer-events:none}
.ios-foot{text-align:center;color:var(--muted);font-size:12px;padding:8px 0 22px}

/* ---------- Segmented control ---------- */
.seg{display:inline-flex;background:var(--fill);border-radius:9px;padding:2px;gap:2px}
.seg-item{padding:7px 26px;border-radius:7px;font-size:14px;color:var(--text);font-weight:500;transition:.2s}
.seg-item.on{background:var(--panel);color:var(--text);box-shadow:0 1px 3px rgba(0,0,0,.12);font-weight:600}

/* mobile scrim */
#scrim{position:fixed;inset:0;background:rgba(0,0,0,.32);z-index:55;opacity:0;visibility:hidden;transition:.35s}
#scrim.on{opacity:1;visibility:visible}

@media(max-width:820px){
  #sidebar{position:fixed;top:0;bottom:0;left:0;transform:translateX(-100%);box-shadow:var(--shadow)}
  #sidebar.open{transform:translateX(0)}
  .hamb{display:flex}
  .content{padding:15px}
  .grid2,.grid3{grid-template-columns:1fr}
  .modal{padding:20px}
  .brand{padding-bottom:12px}
  .topbar h2{font-size:16px}
  .info-list{grid-template-columns:1fr}
}
/* ---------- 本地存储状态 ---------- */
.store-bar{display:flex;align-items:center;gap:9px;padding:9px 16px;font-size:12.5px;flex:none;
  border-bottom:1px solid var(--border);background:var(--panel-2);color:var(--text);transition:background .3s}
.store-bar.warn{background:rgba(255,149,0,.13)}
.store-bar.ok{background:rgba(52,199,89,.13)}
.store-dot{width:8px;height:8px;border-radius:50%;flex:none;background:var(--muted)}
.store-bar.ok .store-dot,.store-inline.ok .store-dot,.store-foot.ok .store-dot{background:var(--green)}
.store-bar.warn .store-dot,.store-inline.warn .store-dot,.store-foot.warn .store-dot{background:var(--amber)}
.store-text{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.store-act{flex:none;padding:5px 12px;border-radius:8px;background:var(--primary);color:#fff;font-size:12px;font-weight:600;transition:.2s}
.store-act:hover{background:var(--primary-d)}
.store-act:active{transform:scale(.97)}
.store-inline{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:9px;background:var(--fill);font-size:13px}
.store-foot{display:flex;align-items:center;gap:8px;margin:6px;padding:8px 10px;border-radius:9px;font-size:11.5px;color:var(--muted);cursor:pointer;transition:background .25s}
.store-foot:hover{background:var(--fill)}
.store-foot span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* ---------- 顶栏 搜索 / 扫描 ---------- */
.topsearch{display:flex;align-items:center;gap:6px;flex:0 1 auto;min-width:0}
.search-input{width:220px;max-width:38vw;padding:7px 12px;border-radius:9px;border:1px solid var(--border);
  background:var(--fill);outline:none;font-size:14px;transition:border-color .2s,background .35s}
.search-input:focus{border-color:var(--primary)}
.search-input::-webkit-search-cancel-button{-webkit-appearance:none}
.scan-btn{width:34px;height:34px;flex:none;border-radius:9px;display:flex;align-items:center;justify-content:center;
  background:var(--fill);color:var(--text);transition:background .2s,transform .15s}
.scan-btn:hover{background:var(--primary-soft);color:var(--primary)}
.scan-btn:active{transform:scale(.94)}

/* ---------- 类型标记 ---------- */
.chip.tmark{display:inline-flex;align-items:center;gap:7px}
.chip-dot{width:9px;height:9px;border-radius:50%;flex:none}
.tm-tags{display:flex;flex-wrap:wrap;gap:5px}
.tm-tag{display:inline-flex;align-items:center;gap:5px;padding:2px 9px;border-radius:7px;
  background:var(--fill);font-size:12px;white-space:nowrap}

/* ---------- 识别码（条码 / 二维码） ---------- */
.code-wrap{display:flex;gap:18px;flex-wrap:wrap;align-items:stretch;margin-top:12px}
.code-box{flex:1;min-width:230px;border:1px solid var(--border);border-radius:var(--radius);padding:14px;
  background:#fff;display:flex;flex-direction:column;align-items:center;gap:10px}
.code-cap{font-size:12.5px;color:#8e8e93}
.code-scroll{width:100%;display:flex;justify-content:center;overflow-x:auto}
.code-scroll img{max-width:100%;height:auto;display:block}
.qr-box{width:150px;height:150px;display:flex;align-items:center;justify-content:center;overflow:hidden}
.qr-box img,.qr-box canvas{display:block;max-width:100%}
.uuid-line{margin-top:12px;font-size:12.5px;color:var(--muted);word-break:break-all;text-align:center}

/* ---------- 扫描弹窗 ---------- */
.scan-opts{display:flex;flex-direction:column;gap:10px;margin-top:16px}
.scan-opt{display:flex;align-items:center;gap:13px;padding:14px 16px;border-radius:12px;
  background:var(--fill);border:1px solid var(--border);transition:.2s;text-align:left;width:100%}
.scan-opt:hover{border-color:var(--primary);background:var(--primary-soft)}
.scan-opt .ic{width:24px;height:24px;color:var(--primary);flex:none}
.scan-opt .txt{display:flex;flex-direction:column;gap:1px;min-width:0}
.scan-opt .txt b{font-size:15px;font-weight:600}
.scan-opt .txt small{font-size:12px;color:var(--muted)}
.scan-file{display:none}
.scan-view{position:relative;width:100%;aspect-ratio:4/3;background:#000;border-radius:12px;overflow:hidden;margin-top:14px}
.scan-view video{width:100%;height:100%;object-fit:cover;display:block}
.scan-frame{position:absolute;inset:16% 10%;border:2px solid rgba(255,255,255,.85);border-radius:12px}
.scan-tip{text-align:center;font-size:13px;color:var(--muted);margin-top:12px}
@media(max-width:820px){
  .search-input{width:132px}
  .scan-view{aspect-ratio:3/4}
}
.hide{display:none!important}`;
  (function injectStyle() {
    var s = document.createElement("style");
    s.id = "cms-style";
    s.textContent = STYLE_CSS;
    (document.head || document.documentElement).appendChild(s);
  })();

  /* =====================================================================
     工具函数
  ===================================================================== */
  var $ = function (s) { return document.querySelector(s); };
  function uid(p) { return (p || "id") + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function uuid4() {
    try { if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID(); } catch (e) { }
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
      var r = (Math.random() * 16) | 0, v = c === "x" ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
  function esc(s) {
    if (s == null) return "";
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pad(n, l) { n = String(n); while (n.length < (l || 4)) n = "0" + n; return n; }
  function fmtDateTime(ts) {
    var d = new Date(ts); var p = function (n) { return String(n).padStart(2, "0"); };
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }
  function fmtDateInput(ts) {
    var d = new Date(ts); var p = function (n) { return String(n).padStart(2, "0"); };
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "T" + p(d.getHours()) + ":" + p(d.getMinutes());
  }
  function fmtNum(n) { if (n == null || n === "" || isNaN(n)) return "0"; return Number(n).toLocaleString("zh-CN"); }
  function money(n) { return fmtNum(Math.round((Number(n) || 0) * 100) / 100); }
  function catById(id) { return state.categories.find(function (c) { return c.id === id; }); }
  function markById(id) { return state.marks.find(function (m) { return m.id === id; }); }
  function typeMarkById(id) { return (state.typeMarks || []).find(function (m) { return m.id === id; }); }
  /* 合集 */
  function collectionById(id) { return (state.collections || []).find(function (b) { return b.id === id; }); }
  function collectiblesOfBox(id) { return state.collectibles.filter(function (c) { return c.collectionId === id; }); }
  function nextBoxSeq() {
    var n = (state.collections || []).length + (state.collectionsTrash || []).length;
    return n + 1;
  }
  function autoBoxCode() {
    var seq = nextBoxSeq(), code;
    do { code = "EX" + pad(seq, 6); seq++; }
    while ((state.collections || []).some(function (b) { return b.code === code; }) ||
      (state.collectionsTrash || []).some(function (b) { return b.code === code; }));
    return code;
  }
  /* 币种：预设（世界币种，不可删除）+ 自定义（state.currencies，可增删） */
  function allCurrencies() {
    var list = CURRENCIES.map(function (c) { return { name: c[0], code: c[1], preset: true }; });
    (state.currencies || []).forEach(function (c) { list.push({ id: c.id, name: c.name, code: c.code, preset: false }); });
    return list;
  }
  function curVal(c) { return c.code + "/" + c.name; }
  function curLabel(v) { var p = String(v == null ? "" : v).split("/"); return p.length === 2 ? (p[1] + "（" + p[0] + "）") : String(v || ""); }
  function accById(id) { return state.accounts.find(function (a) { return a.id === id; }); }
  function accTypeById(id) { return state.accTypes.find(function (t) { return t.id === id; }); }
  function isValidHex(c) { return /^#[0-9a-fA-F]{6}$/.test(c); }
  function monthKey(ts) { var d = new Date(ts); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); }

  /* =====================================================================
     状态与持久化
  ===================================================================== */
  var state = null;

  function loadState() {
    var rawStr = null;
    try { rawStr = localStorage.getItem(STORAGE_KEY); } catch (e) { rawStr = null; }
    if (!rawStr) { state = defaultData(); saveState(); return { migrated: false, failed: false }; }
    var raw;
    try { raw = JSON.parse(rawStr); } catch (e) { return { migrated: false, failed: true }; }
    var res = migrate(raw);
    if (res.failed || !res.data) return { migrated: false, failed: true };
    state = res.data;
    if (res.migrated) saveState();
    return res;
  }
  function saveState() {
    state.meta = state.meta || {}; state.meta.updatedAt = Date.now();
    // 兜底写入 localStorage（同步、瞬时），保证任何浏览器都能留存
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (e) { toast("本地存储空间可能已满"); }
    // 同时异步写入主力存储（本地文件夹 / 浏览器 IndexedDB）
    if (typeof store !== "undefined" && store) store.persist();
  }
  function migrate(raw) {
    try {
      var base = defaultData();
      var d = Object.assign({}, base, raw || {});
      d.settings = Object.assign({}, base.settings, raw.settings || {});
      var keys = ["categories", "marks", "typeMarks", "currencies", "faceValues", "collectibles", "trash", "collections", "collectionsTrash", "accounts", "accTypes", "records"];
      var migrated = false;
      keys.forEach(function (k) { if (!Array.isArray(d[k])) { d[k] = base[k]; migrated = true; } });
      var from = raw.version || "1.0";
      if (from !== APP_VERSION) {
        d.collectibles = d.collectibles.map(function (c) {
          return Object.assign({
            id: uid("col"), categoryId: "cat_other", code: "", name: "", images: [],
            faceValue: "", estimatedValue: "", customContent: "", coinSelfCode: "",
            coinSystemCode: "", currency: "", recordDate: Date.now(), statusId: "mk_hold",
            createdAt: Date.now(), updatedAt: Date.now()
          }, c);
        });
        d.trash = d.trash.map(function (it) { return Object.assign({ deletedAt: Date.now() }, it); });
        d.version = APP_VERSION;
        migrated = true;
      }
      // 保障：每件收藏品（含垃圾桶）都拥有唯一且终身不变的 UUID，并补齐类型标记字段（仅在缺失时生成）
      var ensureCol = function (c) {
        if (!c.uuid) { c.uuid = uuid4(); migrated = true; }
        if (!Array.isArray(c.typeMarkIds)) { c.typeMarkIds = []; migrated = true; }
        if (typeof c.collectionId !== "string") { c.collectionId = ""; migrated = true; }
        return c;
      };
      d.collectibles = d.collectibles.map(ensureCol);
      d.trash = d.trash.map(ensureCol);
      // 合集：补齐字段（UUID 系统自动生成、唯一且终身不变，仅在缺失时生成）
      var ensureBox = function (b) {
        if (typeof b.uuid !== "string" || !b.uuid) { b.uuid = uuid4(); migrated = true; }
        if (typeof b.name !== "string") { b.name = ""; migrated = true; }
        return b;
      };
      d.collections = d.collections.map(ensureBox);
      d.collectionsTrash = d.collectionsTrash.map(ensureBox);
      if (["light", "dark"].indexOf(d.settings.theme) < 0) d.settings.theme = "light";
      return { data: d, migrated: migrated, failed: false };
    } catch (e) {
      return { data: null, migrated: false, failed: true };
    }
  }
  function importData(obj) {
    var res = migrate(obj);
    if (res.failed || !res.data) throw new Error("bad");
    state = res.data;
    saveState();
  }

  /* =====================================================================
     路由
  ===================================================================== */
  var route = { view: "list", params: {} };
  function navigate(view, params) {
    route = { view: view, params: params || {} };
    closeSidebar();
    render();
    $("#content").scrollTop = 0;
  }

  /* =====================================================================
     渲染入口
  ===================================================================== */
  function render() {
    renderNav();
    var map = {
      list: { title: "查看收藏品", fn: viewList },
      add: { title: "新增收藏品", fn: viewAdd },
      edit: { title: "编辑收藏品", fn: viewAdd },
      detail: { title: "收藏品详情", fn: viewDetail },
      addBox: { title: "新增合集", fn: viewAddBox },
      editBox: { title: "编辑合集", fn: viewAddBox },
      boxes: { title: "查看合集", fn: viewBoxList },
      boxDetail: { title: "合集详情", fn: viewBoxDetail },
      trash: { title: "垃圾桶", fn: viewTrash },
      settings: { title: "设置", fn: viewSettings },
      setCollections: { title: "设置 · 收藏品管理", fn: viewSetCollections },
      setFace: { title: "设置 · 面值管理", fn: viewSetFace },
      setCat: { title: "设置 · 分类管理", fn: viewSetCat },
      setMark: { title: "设置 · 状态标记", fn: viewSetMark },
      setTypeMarks: { title: "设置 · 类型标记", fn: viewSetTypeMarks },
      setCurrency: { title: "设置 · 币种管理", fn: viewSetCurrency },
      setBoxes: { title: "设置 · 合集管理", fn: viewSetBoxes },
      setAccounts: { title: "设置 · 记账账户", fn: viewSetAccounts },
      setTypes: { title: "设置 · 收支类型", fn: viewSetTypes },
      setAppearance: { title: "设置 · 外观", fn: viewSetAppearance },
      setData: { title: "设置 · 数据管理", fn: viewSetData },
      setAbout: { title: "设置 · 关于系统", fn: viewSetAbout },
      stats: { title: "收藏品统计", fn: viewStats },
      statsYear: { title: "年度分析", fn: viewStatsYear },
      statsLive: { title: "实时统计", fn: viewStatsLive },
      account: { title: "记账功能", fn: viewAccounting },
      accountSet: { title: "记账设置", fn: viewAccSettings }
    };
    var cfg = map[route.view] || map.list;
    $("#pageTitle").textContent = cfg.title;
    ensureListSearch(true);
    var c = $("#content");
    c.innerHTML = '<div class="view">' + cfg.fn() + "</div>";
    if (afterRender[route.view]) afterRender[route.view]();
  }

  /* 顶栏「搜索栏 + 扫描按钮」：所有界面常驻显示 */
  function ensureListSearch(show) {
    var topbar = document.querySelector(".topbar");
    if (!topbar) return;
    var wrap = document.getElementById("listSearchWrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "listSearchWrap";
      wrap.className = "topsearch";
      wrap.innerHTML =
        '<input id="listSearch" class="search-input" type="search" placeholder="搜索名称或内容…" value="' + esc(listQuery) + '" autocomplete="off">' +
        '<button class="scan-btn" data-scan title="扫描识别" aria-label="扫描识别">' + IC.scan + "</button>";
      var gear = document.getElementById("settingsBtn");
      if (gear) topbar.insertBefore(wrap, gear); else topbar.appendChild(wrap);
      var inp = wrap.querySelector("#listSearch");
      inp.addEventListener("input", function () {
        listQuery = inp.value;
        if (route.view === "list") {
          var c = document.getElementById("content");
          if (c) c.innerHTML = '<div class="view">' + viewList() + "</div>";
        } else {
          // 在其他界面输入搜索时，自动跳转到「查看收藏品」并按关键字筛选
          navigate("list");
          var box = wrap.querySelector("#listSearch");
          if (box) { box.focus(); try { box.setSelectionRange(box.value.length, box.value.length); } catch (e) { } }
        }
      });
    }
    wrap.classList.toggle("hide", !show);
  }

  /* =====================================================================
     侧边栏
  ===================================================================== */
  function renderNav() {
    var items = [
      { view: "add", label: "新增收藏品", icon: IC.add },
      { view: "list", label: "查看收藏品", icon: IC.list },
      { group: "合集" },
      { view: "addBox", label: "新增合集", icon: IC.box },
      { view: "boxes", label: "查看合集", icon: IC.boxlist },
      { view: "account", label: "记账功能", icon: IC.money },
      { view: "trash", label: "垃圾桶", icon: IC.trash, badge: (state.trash.length || 0) + ((state.collectionsTrash || []).length || 0) },
      { view: "stats", label: "收藏品统计", icon: IC.chart }
    ];
    var activeView = route.view;
    if (activeView === "edit" || activeView === "detail") activeView = "list";
    if (activeView === "editBox" || activeView === "boxDetail") activeView = "boxes";
    $("#nav").innerHTML = items.map(function (it) {
      if (it.group) return '<div class="nav-group">' + esc(it.group) + "</div>";
      var on = (activeView === it.view || (it.view === "stats" && ["statsYear", "statsLive"].indexOf(route.view) >= 0)) ? " active" : "";
      var b = it.badge ? '<span class="badge">' + it.badge + "</span>" : "";
      return '<button class="nav-item' + on + '" data-nav="' + it.view + '">' + it.icon + "<span>" + it.label + "</span>" + b + "</button>";
    }).join("");
    $("#sideFoot").innerHTML =
      '<button class="nav-item' + (route.view === "settings" ? " active" : "") + '" data-nav="settings">' + IC.gear + "<span>设置</span></button>" +
      (function () { var si = store.infoText(); return '<div class="store-foot ' + si.cls + '" data-nav="setData"><span class="store-dot"></span><span>' + esc(si.text) + "</span></div>"; })() +
      '<div style="font-size:11px;color:var(--muted);text-align:center;padding:8px 0 2px">版本 V' + APP_VERSION + "</div>";
  }
  function openSidebar() { $("#sidebar").classList.add("open"); $("#scrim").classList.add("on"); }
  function closeSidebar() { $("#sidebar").classList.remove("open"); $("#scrim").classList.remove("on"); }

  /* =====================================================================
     通用 UI
  ===================================================================== */
  var toastTimer = null;
  function toast(msg) {
    var t = $("#toast"); t.textContent = msg; t.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("on"); }, 2200);
  }
  function openModal(html) { $("#modal").innerHTML = html; $("#mask").classList.add("on"); }
  function closeModal() { $("#mask").classList.remove("on"); stopScan(); }
  function confirmDialog(title, text, onOk) {
    window.__confirmOk = onOk;
    openModal(
      "<h3>" + esc(title) + "</h3>" +
      '<p style="color:var(--muted);font-size:13px;line-height:1.7">' + text + "</p>" +
      '<div class="modal-foot"><button class="btn ghost" data-close>取消</button>' +
      '<button class="btn danger" data-confirm-ok>确定</button></div>'
    );
  }

  /* =====================================================================
     视图：查看收藏品
  ===================================================================== */
  var listFilter = { cat: "all" };
  var listQuery = "";
  function matchQuery(c, q) {
    var fields = [c.name, c.customContent, c.code, c.coinSelfCode, c.coinSystemCode];
    for (var i = 0; i < fields.length; i++) {
      if (String(fields[i] == null ? "" : fields[i]).toLowerCase().indexOf(q) >= 0) return true;
    }
    return false;
  }
  function typeMarkTags(ids) {
    var arr = (ids || []).map(function (id) { return typeMarkById(id); }).filter(function (m) { return m; });
    if (!arr.length) return '<span style="color:var(--muted)">-</span>';
    return '<div class="tm-tags">' + arr.map(function (m) {
      return '<span class="tm-tag"><span class="dot" style="background:' + esc(m.color) + '"></span>' + esc(m.name) + "</span>";
    }).join("") + "</div>";
  }
  function viewList() {
    var cats = state.categories;
    var cntOf = function (id) { return state.collectibles.filter(function (c) { return c.categoryId === id; }).length; };
    var bar = '<button class="cat-tab' + (listFilter.cat === "all" ? " on" : "") + '" data-cat="all">全部' +
      '<span class="cnt">' + state.collectibles.length + "</span></button>";
    bar += cats.map(function (c) {
      return '<button class="cat-tab' + (listFilter.cat === c.id ? " on" : "") + '" data-cat="' + c.id + '">' +
        esc(c.name) + '<span class="cnt">' + cntOf(c.id) + "</span></button>";
    }).join("");

    var items = state.collectibles.slice();
    if (listFilter.cat !== "all") items = items.filter(function (c) { return c.categoryId === listFilter.cat; });
    var q = listQuery.trim().toLowerCase();
    if (q) items = items.filter(function (c) { return matchQuery(c, q); });
    items.sort(function (a, b) { return b.createdAt - a.createdAt; });

    var rows = items.length ? items.map(function (c) {
      var m = markById(c.statusId) || { name: "-", color: "#999" };
      var cat = catById(c.categoryId);
      var thumb = (c.images && c.images[0])
        ? '<img class="thumb" src="' + esc(c.images[0]) + '" alt="">'
        : '<div class="thumb-ph">无图</div>';
      return '<tr data-detail="' + c.id + '">' +
        "<td>" + thumb + "</td>" +
        "<td>" + esc(c.code || "-") + "</td>" +
        '<td><span class="tag">' + esc(cat ? cat.name : "未分类") + "</span></td>" +
        "<td>" + esc(c.name || "-") + "</td>" +
        "<td>" + esc(c.faceValue || "-") + (c.currency ? " " + esc(c.currency) : "") + "</td>" +
        "<td>" + esc(c.estimatedValue || "-") + "</td>" +
        "<td>" + esc(c.currency || "-") + "</td>" +
        "<td>" + fmtDateTime(c.recordDate) + "</td>" +
        "<td>" + typeMarkTags(c.typeMarkIds) + "</td>" +
        '<td><div class="status-cell"><span class="dot" style="background:' + esc(m.color) + '"></span>' + esc(m.name) + "</div></td>" +
        "</tr>";
    }).join("") : "";

    var countText = (q ? "找到 " + items.length + " 件" : "共 " + items.length + " 件") + " · 点击行查看详情";
    var emptyHtml = q
      ? '<div class="card empty"><div class="big">没有找到匹配的收藏品</div><div>试试更换关键词，或检查名称与自定义内容</div></div>'
      : '<div class="card empty"><div class="big">暂无收藏品</div><div>点击右上角「新增」开始录入你的第一件藏品</div></div>';

    return "" +
      '<div class="card-h" style="margin-bottom:14px">' +
      '<div><h3 style="font-size:16px">收藏品列表</h3><div class="sub">' + countText + "</div></div>" +
      '<div class="btn-row">' +
      '<button class="btn ghost sm" data-nav="stats">' + IC.chart + "统计总览</button>" +
      '<button class="btn primary sm" data-nav="add">' + IC.plus + "新增</button>" +
      "</div></div>" +
      '<div class="cat-bar">' + bar + "</div>" +
      (items.length
        ? '<div class="table-wrap"><table><thead><tr>' +
          "<th>图片</th><th>编号</th><th>分类</th><th>名称</th><th>面值</th><th>估值</th><th>币种</th><th>录入日期</th><th>类型</th><th>状态</th>" +
          "</tr></thead><tbody>" + rows + "</tbody></table></div>"
        : emptyHtml);
  }

  /* =====================================================================
     视图：合集（盒子）
  ===================================================================== */
  function boxPickRows(box) {
    var all = state.collectibles.slice().sort(function (a, c) { return c.createdAt - a.createdAt; });
    if (!all.length) return '<div class="pick-empty">暂无收藏品，请先新增收藏品</div>';
    return all.map(function (c) {
      var checked = box && c.collectionId === box.id;
      var cat = catById(c.categoryId);
      var thumb = (c.images && c.images[0]) ? '<img class="thumb" src="' + esc(c.images[0]) + '" alt="">' : '<div class="thumb-ph">无图</div>';
      var owner = c.collectionId ? collectionById(c.collectionId) : null;
      var where = (owner && (!box || owner.id !== box.id)) ? " · 现属 " + owner.name : "";
      return '<label class="pick-item"><input type="checkbox" class="pick-chk" value="' + c.id + '"' + (checked ? " checked" : "") + ">" +
        thumb +
        '<span class="pick-txt"><b>' + esc(c.code || "-") + " " + esc(c.name || "") + "</b>" +
        "<small>" + esc(cat ? cat.name : "未分类") + esc(where) + "</small></span></label>";
    }).join("");
  }
  function viewAddBox() {
    var editing = route.view === "editBox" && route.params.id;
    var box = editing ? collectionById(route.params.id) : null;
    if (editing && !box) { navigate("boxes"); return ""; }
    var code = box ? box.code : autoBoxCode();
    var uuid = box ? box.uuid : uuid4();
    var recVal = fmtDateInput(box ? box.recordDate : Date.now());
    return "" +
      '<input type="hidden" id="b_id" value="' + (box ? box.id : "") + '">' +
      '<div class="card">' +
      '<div class="card-h"><h3>' + (editing ? "编辑合集" : "新增合集") + "</h3>" +
      (editing ? '<button class="btn ghost sm" data-nav="boxes">返回列表</button>' : "") + "</div>" +
      '<div class="grid2">' +
      '<div class="field"><label>合集编号</label>' +
      '<input class="inp" id="b_code" value="' + esc(code) + '" readonly>' +
      '<div class="hint">编号以 EX 开头，自动递增（EX000001 起）</div></div>' +
      '<div class="field"><label>新增日期</label>' +
      '<input class="inp" type="datetime-local" id="b_date" value="' + recVal + '">' +
      '<div class="hint">默认当前时间，可手动修改</div></div>' +
      "</div>" +
      '<div class="field"><label>合集名称<span class="req">*</span></label>' +
      '<input class="inp" id="b_name" placeholder="例如：京剧纪念币 A 盒" value="' + esc(box ? box.name : "") + '"></div>' +
      '<div class="field"><label>合集 UUID</label>' +
      '<input class="inp" id="b_uuid" value="' + esc(uuid) + '" readonly>' +
      '<div class="hint">系统自动生成，唯一且不可修改。用于生成合集的条码 / 二维码，贴在盒子上，扫描后可直接查看盒内全部收藏品</div></div>' +
      '<div class="field"><label>选择收藏品（勾选放入该盒子）</label>' +
      '<div class="box-pick" id="b_pickList">' + boxPickRows(box) + "</div>" +
      '<div class="hint">勾选要放入本合集的收藏品；取消勾选会将该收藏品移出本盒子（收藏品本身不会被删除）</div></div>' +
      "</div>" +
      '<div class="btn-row" style="justify-content:flex-end;margin-bottom:30px">' +
      '<button class="btn ghost" data-nav="boxes">取消</button>' +
      '<button class="btn primary" data-save-box>' + (editing ? "保存修改" : "保存合集") + "</button>" +
      "</div>";
  }
  function applyBoxPicks(boxId, picks) {
    state.collectibles.forEach(function (c) {
      if (picks.indexOf(c.id) >= 0) c.collectionId = boxId;
      else if (c.collectionId === boxId) c.collectionId = "";
    });
  }
  function saveBox() {
    var id = $("#b_id").value;
    var name = $("#b_name").value.trim();
    if (!name) { toast("请填写合集名称"); return; }
    var when = $("#b_date").value ? new Date($("#b_date").value).getTime() : Date.now();
    var picks = [];
    document.querySelectorAll("#b_pickList .pick-chk").forEach(function (el) { if (el.checked) picks.push(el.value); });
    if (id) {
      var box = collectionById(id);
      if (!box) return;
      box.name = name; box.recordDate = when; box.updatedAt = Date.now();
      // UUID 系统自动生成，唯一且不可修改，保持原值
      applyBoxPicks(box.id, picks);
      toast("已保存修改");
    } else {
      var newId = uid("box");
      state.collections.push({
        id: newId, code: $("#b_code").value.trim() || autoBoxCode(), name: name, uuid: uuid4(),
        recordDate: when, createdAt: Date.now(), updatedAt: Date.now()
      });
      applyBoxPicks(newId, picks);
      toast("合集已保存");
    }
    saveState(); navigate("boxes");
  }

  function viewBoxList() {
    var boxes = (state.collections || []).slice().sort(function (a, b) { return b.createdAt - a.createdAt; });
    var rows = boxes.length ? boxes.map(function (b) {
      var cnt = collectiblesOfBox(b.id).length;
      return '<tr data-box="' + b.id + '">' +
        "<td>" + esc(b.code || "-") + "</td>" +
        "<td>" + esc(b.name || "-") + "</td>" +
        '<td><span class="tag">' + cnt + " 件</span></td>" +
        "<td>" + fmtDateTime(b.recordDate) + "</td>" +
        '<td style="font-size:12px;color:var(--muted);word-break:break-all">' + esc(b.uuid || "-") + "</td>" +
        "</tr>";
    }).join("") : "";
    return "" +
      '<div class="card-h" style="margin-bottom:14px">' +
      '<div><h3 style="font-size:16px">合集列表</h3><div class="sub">共 ' + boxes.length + " 个合集 · 点击行查看盒内存放情况</div></div>" +
      '<div class="btn-row"><button class="btn primary sm" data-nav="addBox">' + IC.plus + "新增合集</button></div></div>" +
      (boxes.length
        ? '<div class="table-wrap"><table><thead><tr><th>编号</th><th>名称</th><th>内含</th><th>新增日期</th><th>UUID</th></tr></thead><tbody>' + rows + "</tbody></table></div>"
        : '<div class="card empty"><div class="big">暂无合集</div><div>点击「新增合集」创建你的第一个盒子</div></div>');
  }

  function boxCollectibleRows(items) {
    if (!items.length) return "";
    return items.map(function (c) {
      var m = markById(c.statusId) || { name: "-", color: "#999" };
      var cat = catById(c.categoryId);
      var thumb = (c.images && c.images[0]) ? '<img class="thumb" src="' + esc(c.images[0]) + '" alt="">' : '<div class="thumb-ph">无图</div>';
      return '<tr data-detail="' + c.id + '">' +
        "<td>" + thumb + "</td>" +
        "<td>" + esc(c.code || "-") + "</td>" +
        '<td><span class="tag">' + esc(cat ? cat.name : "未分类") + "</span></td>" +
        "<td>" + esc(c.name || "-") + "</td>" +
        "<td>" + typeMarkTags(c.typeMarkIds) + "</td>" +
        '<td><div class="status-cell"><span class="dot" style="background:' + esc(m.color) + '"></span>' + esc(m.name) + "</div></td>" +
        "</tr>";
    }).join("");
  }

  function viewBoxDetail() {
    var b = collectionById(route.params.id);
    if (!b) { navigate("boxes"); return ""; }
    var items = collectiblesOfBox(b.id).sort(function (a, c) { return c.createdAt - a.createdAt; });
    var rows = boxCollectibleRows(items);
    return "" +
      '<div class="card">' +
      '<div class="card-h">' +
      '<button class="btn ghost sm" data-nav="boxes">' + IC.back + "返回合集列表</button>" +
      '<div class="btn-row">' +
      '<button class="btn sm" data-edit-box="' + b.id + '">' + IC.edit + "编辑</button>" +
      '<button class="btn danger sm" data-del-box="' + b.id + '">删除</button>' +
      "</div></div>" +
      '<div class="info-list" style="margin-top:8px">' +
      infoRow("合集编号", b.code || "-") +
      infoRow("合集名称", b.name || "-") +
      infoRow("新增日期", fmtDateTime(b.recordDate)) +
      infoRow("内含收藏品", items.length + " 件") +
      infoRow("UUID", b.uuid || "-") +
      "</div></div>" +
      '<div class="card"><div class="card-h"><h3>识别码</h3><div class="sub">条码 / 二维码内容即合集 UUID，贴在盒子上，用「扫描合集」扫描</div></div>' +
      '<div class="code-wrap">' +
      '<div class="code-box"><div class="code-cap">条码（CODE128）</div><div class="code-scroll"><img id="boxBcImg" alt="条码"></div></div>' +
      '<div class="code-box"><div class="code-cap">二维码（SVG）</div><div id="boxQrBox" class="qr-box"></div>' +
      '<button class="btn ghost sm" data-dl-svg="#boxQrBox" data-dl-name="' + esc(b.code || "box") + '">' + IC.download + "下载 SVG</button></div>" +
      "</div>" +
      '<div class="uuid-line">UUID：' + esc(b.uuid || "-") + "</div>" +
      "</div>" +
      '<div class="card"><div class="card-h"><h3>盒内收藏品（' + items.length + "）</h3><div class=\"sub\">点击行查看收藏品详情</div></div>" +
      (items.length
        ? '<div class="table-wrap"><table><thead><tr><th>图片</th><th>编号</th><th>分类</th><th>名称</th><th>类型</th><th>状态</th></tr></thead><tbody>' + rows + "</tbody></table></div>"
        : '<div class="empty" style="padding:26px"><div>这个合集里还没有收藏品</div><div style="margin-top:6px;color:var(--muted)">在「新增收藏品」中选择所属合集即可放入</div></div>') +
      "</div>";
  }

  var formImages = [];
  var formTypeMarks = [];
  function viewAdd() {
    var editing = route.view === "edit" && route.params.id;
    var col = editing ? state.collectibles.find(function (c) { return c.id === route.params.id; }) : null;
    if (editing && !col) { navigate("list"); return ""; }
    formImages = col ? (col.images || []).slice() : [];
    formTypeMarks = col ? (col.typeMarkIds || []).slice() : [];

    var cats = state.categories;
    var selCat = col ? col.categoryId : (cats[0] ? cats[0].id : "");
    var catOpts = cats.map(function (c) { return '<option value="' + c.id + '"' + (c.id === selCat ? " selected" : "") + ">" + esc(c.name) + "</option>"; }).join("");
    var markOpts = state.marks.map(function (m) { return '<option value="' + m.id + '"' + ((col ? col.statusId : "mk_hold") === m.id ? " selected" : "") + ">" + esc(m.name) + "</option>"; }).join("");
    var curOpts = '<option value="">请选择币种</option>' + allCurrencies().map(function (c) {
      var v = curVal(c);
      return '<option value="' + esc(v) + '"' + ((col && col.currency === v) ? " selected" : "") + ">" + esc(c.name + " " + c.code) + "</option>";
    }).join("");
    var fvChips = state.faceValues.map(function (f) { return '<button type="button" class="chip" data-fv="' + esc(f.value) + '">' + esc(f.value) + "</button>"; }).join("");
    var tmList = state.typeMarks || [];
    var tmChips = tmList.length
      ? tmList.map(function (m) {
          var on = formTypeMarks.indexOf(m.id) >= 0 ? " on" : "";
          return '<button type="button" class="chip tmark' + on + '" data-tmark="' + m.id + '">' +
            '<span class="chip-dot" style="background:' + esc(m.color) + '"></span>' + esc(m.name) + "</button>";
        }).join("")
      : '<span class="sub">暂无类型标记，可到「设置 · 类型标记」中新增</span>';
    var recVal = fmtDateInput(col ? col.recordDate : Date.now());
    var boxOpts = '<option value="">不放入合集</option>' + (state.collections || []).map(function (b) {
      return '<option value="' + b.id + '"' + ((col && col.collectionId === b.id) ? " selected" : "") + ">" + esc(b.code + " " + b.name) + "</option>";
    }).join("");

    return "" +
      '<input type="hidden" id="f_id" value="' + (col ? col.id : "") + '">' +
      '<div class="card">' +
      '<div class="card-h"><h3>' + (editing ? "编辑收藏品" : "新增收藏品") + "</h3>" +
      (editing ? '<button class="btn ghost sm" data-nav="list">返回列表</button>' : "") + "</div>" +
      '<div class="grid2">' +
      '<div class="field"><label>收藏品分类<span class="req">*</span></label>' +
      '<select class="inp" id="f_cat">' + catOpts + "</select>" +
      '<div class="hint">确定分类后，编号前缀与钱币字段将自动适配</div></div>' +
      '<div class="field"><label>编号</label>' +
      '<input class="inp" id="f_code" placeholder="留空则自动分配" value="' + esc(col ? col.code : "") + '">' +
      '<div class="hint" id="codeHint"></div></div>' +
      "</div>" +
      '<div class="field"><label>名称</label>' +
      '<input class="inp" id="f_name" placeholder="藏品名称" value="' + esc(col ? col.name : "") + '"></div>' +
      '<div class="field"><label>所属合集</label>' +
      '<select class="inp" id="f_collection">' + boxOpts + "</select>" +
      '<div class="hint">选择后该收藏品将归入对应盒子，扫描盒子的二维码即可看到它</div></div>' +
      "</div>" +

      '<div class="card">' +
      '<div class="card-h"><h3>图片录入</h3><div class="sub" id="imgCount"></div></div>' +
      '<div class="btn-row">' +
      '<button type="button" class="btn ghost sm" id="btnUpload">上传图片文件</button>' +
      '<input type="file" id="fileInput" accept="image/*" multiple class="hide">' +
      "</div>" +
      '<div class="field" style="margin-top:12px"><label>图片 URL</label>' +
      '<div style="display:flex;gap:8px"><input class="inp" id="imgUrl" placeholder="https://...">' +
      '<button type="button" class="btn" id="btnAddUrl">添加</button></div>' +
      '<div class="hint">支持上传文件或填写 URL，单条收藏品最多 25 张图片</div></div>' +
      '<div class="img-grid" id="imgGrid"></div>' +
      "</div>" +

      '<div class="card">' +
      '<div class="card-h"><h3>价值信息</h3></div>' +
      '<div class="grid3">' +
      '<div class="field"><label>面值</label>' +
      '<input class="inp" id="f_face" inputmode="numeric" placeholder="仅可输入数字" value="' + esc(col ? col.faceValue : "") + '">' +
      '<div class="err-msg" id="faceErr">面值仅允许输入数字</div>' +
      '<div class="chips">' + fvChips + "</div></div>" +
      '<div class="field"><label>估值</label>' +
      '<input class="inp" id="f_est" placeholder="估值" value="' + esc(col ? col.estimatedValue : "") + '"></div>' +
      '<div class="field"><label>币种</label>' +
      '<select class="inp" id="f_cur">' + curOpts + "</select></div>" +
      "</div>" +
      '<div id="coinExtra" class="grid2 hide">' +
      '<div class="field"><label>钱币本身自带编号</label>' +
      '<input class="inp" id="f_coinSelf" placeholder="钱币币面编号" value="' + esc(col ? col.coinSelfCode : "") + '"></div>' +
      '<div class="field"><label>本系统录入编号</label>' +
      '<input class="inp" id="f_coinSys" placeholder="本系统编号" value="' + esc(col ? col.coinSystemCode : "") + '"></div>' +
      "</div>" +
      '<div class="field"><label>自定义内容</label>' +
      '<textarea class="inp" id="f_custom" placeholder="备注、来源、品相等自定义内容">' + esc(col ? col.customContent : "") + "</textarea></div>" +
      "</div>" +

      '<div class="card">' +
      '<div class="grid2">' +
      '<div class="field"><label>状态标记</label><select class="inp" id="f_mark">' + markOpts + "</select></div>" +
      '<div class="field"><label>录入日期</label>' +
      '<input class="inp" type="datetime-local" id="f_date" value="' + recVal + '">' +
      '<div class="hint">默认当前日期时间，可手动修改</div></div>' +
      "</div>" +
      '<div class="field" style="margin-top:14px"><label>类型标记（可多选）</label>' +
      '<div class="chips" id="tmarkChips">' + tmChips + "</div>" +
      '<div class="hint">可同时选择多个类型标记，用于给收藏品分类归档</div></div>' +
      "</div>" +

      '<div class="btn-row" style="justify-content:flex-end;margin-bottom:30px">' +
      '<button class="btn ghost" data-nav="list">取消</button>' +
      '<button class="btn primary" data-save-col>' + (editing ? "保存修改" : "保存收藏品") + "</button>" +
      "</div>";
  }
  function renderImages() {
    var grid = $("#imgGrid"); if (!grid) return;
    $("#imgCount").textContent = formImages.length + " / 25 张";
    grid.innerHTML = formImages.map(function (src, i) {
      return '<div class="img-cell"><img src="' + esc(src) + '" alt=""><button type="button" class="rm" data-rmimg="' + i + '">' + IC.x + "</button></div>";
    }).join("") + (formImages.length < 25
      ? '<button type="button" class="add-img" id="addImgCell"><span style="font-size:22px;line-height:1">+</span><span style="font-size:11.5px">添加</span></button>'
      : "");
  }
  function updateCoinUI() {
    var cat = catById($("#f_cat").value);
    var isCoin = cat && ((cat.preset && cat.id === "cat_coin") || cat.name === "钱币");
    $("#coinExtra").classList.toggle("hide", !isCoin);
    var prefix = cat ? cat.prefix : "";
    $("#codeHint").textContent = "自动编号前缀：" + (prefix ? prefix + " xxxx" : "-") + "（留空自动分配）";
    var codeInp = $("#f_code");
    if (codeInp && !codeInp.value) {
      codeInp.placeholder = prefix ? ("自动：" + prefix + pad(nextSeq(cat.id), 4)) : "留空则自动分配";
    }
  }
  function nextSeq(catId) {
    var n = state.collectibles.filter(function (c) { return c.categoryId === catId; }).length +
      state.trash.filter(function (c) { return c.categoryId === catId; }).length;
    return n + 1;
  }
  function autoCode(cat) {
    var prefix = cat ? cat.prefix : "O";
    var seq = nextSeq(cat ? cat.id : "");
    var code;
    do { code = prefix + pad(seq, 4); seq++; }
    while (state.collectibles.some(function (c) { return c.code === code; }) || state.trash.some(function (c) { return c.code === code; }));
    return code;
  }
  function saveCollectible() {
    var id = $("#f_id").value;
    var catId = $("#f_cat").value;
    var cat = catById(catId);
    var code = $("#f_code").value.trim();
    if (!code) code = autoCode(cat);
    var dup = state.collectibles.find(function (c) { return c.code === code && c.id !== id; });
    if (dup) { toast("编号已存在，请更换或留空自动分配"); return; }

    var face = $("#f_face").value.trim();
    if (face && !/^\d+$/.test(face)) { $("#f_face").classList.add("err"); $("#faceErr").classList.add("on"); toast("面值仅允许输入数字"); return; }
    $("#f_face").classList.remove("err"); $("#faceErr").classList.remove("on");

    var data = {
      categoryId: catId, code: code, name: $("#f_name").value.trim(),
      images: formImages.slice(),
      faceValue: face, estimatedValue: $("#f_est").value.trim(),
      currency: $("#f_cur").value,
      coinSelfCode: $("#coinExtra").classList.contains("hide") ? "" : $("#f_coinSelf").value.trim(),
      coinSystemCode: $("#coinExtra").classList.contains("hide") ? "" : $("#f_coinSys").value.trim(),
      customContent: $("#f_custom").value.trim(),
      statusId: $("#f_mark").value,
      typeMarkIds: formTypeMarks.slice(),
      collectionId: $("#f_collection") ? $("#f_collection").value : "",
      recordDate: $("#f_date").value ? new Date($("#f_date").value).getTime() : Date.now(),
      updatedAt: Date.now()
    };
    if (id) {
      // 编辑：保留原 UUID（终身不变），不写入 data.uuid
      var c = state.collectibles.find(function (x) { return x.id === id; });
      Object.assign(c, data);
      if (!c.uuid) c.uuid = uuid4();
      toast("已保存修改");
    } else {
      data.id = uid("col");
      data.uuid = uuid4();
      data.createdAt = Date.now();
      state.collectibles.push(data);
      toast("收藏品已保存");
    }
    saveState();
    navigate("list");
  }

  /* =====================================================================
     视图：详情
  ===================================================================== */
  function infoRow(k, v, raw) {
    return '<div class="info-row"><div class="k">' + esc(k) + '</div><div class="v">' + (raw ? v : esc(v)) + "</div></div>";
  }
  function viewDetail() {
    var c = state.collectibles.find(function (x) { return x.id === route.params.id; });
    if (!c) { navigate("list"); return ""; }
    var cat = catById(c.categoryId);
    var m = markById(c.statusId) || { name: "-", color: "#999" };
    var isCoin = cat && ((cat.preset && cat.id === "cat_coin") || cat.name === "钱币");
    var gallery = (c.images && c.images.length)
      ? '<div class="gallery">' + c.images.map(function (s) { return '<img src="' + esc(s) + '" data-zoom="' + esc(s) + '" alt="">'; }).join("") + "</div>"
      : '<div class="empty" style="padding:26px"><div>暂无图片</div></div>';

    return "" +
      '<div class="card">' +
      '<div class="card-h">' +
      '<button class="btn ghost sm" data-nav="list">' + IC.back + "返回列表</button>" +
      '<div class="btn-row">' +
      '<button class="btn sm" data-edit="' + c.id + '">' + IC.edit + "编辑</button>" +
      '<button class="btn danger sm" data-del-col="' + c.id + '">删除</button>' +
      "</div></div>" +
      '<div class="detail-head">' +
      ((c.images && c.images[0])
        ? '<img class="detail-thumb" src="' + esc(c.images[0]) + '" data-zoom="' + esc(c.images[0]) + '" alt="">'
        : '<div class="detail-thumb" style="display:flex;align-items:center;justify-content:center;color:var(--muted)">无图</div>') +
      '<div class="info-list">' +
      infoRow("编号", c.code || "-") +
      infoRow("名称", c.name || "-") +
      infoRow("分类", cat ? cat.name : "未分类") +
      infoRow("面值", (c.faceValue || "-") + (c.currency ? " (" + c.currency + ")" : "")) +
      infoRow("估值", c.estimatedValue || "-") +
      infoRow("币种", c.currency || "-") +
      (isCoin ? infoRow("钱币自带编号", c.coinSelfCode || "-") : "") +
      (isCoin ? infoRow("本系统录入编号", c.coinSystemCode || "-") : "") +
      infoRow("录入日期", fmtDateTime(c.recordDate)) +
      infoRow("状态标记", '<span class="status-cell"><span class="dot" style="background:' + esc(m.color) + '"></span>' + esc(m.name) + "</span>", true) +
      infoRow("类型标记", typeMarkTags(c.typeMarkIds), true) +
      infoRow("UUID", c.uuid || "-") +
      "</div></div>" +
      '<div class="field" style="margin-top:20px;margin-bottom:0"><label>自定义内容</label>' +
      '<div style="padding:12px 14px;background:var(--bg-2);border-radius:var(--radius-s);min-height:60px;white-space:pre-wrap">' + esc(c.customContent || "无") + "</div></div>" +
      "</div>" +
      '<div class="card"><div class="card-h"><h3>全部图片（' + (c.images ? c.images.length : 0) + "）</h3></div>" + gallery + "</div>" +
      '<div class="card"><div class="card-h"><h3>识别码</h3><div class="sub">条码 / 二维码内容即收藏品 UUID，可用扫描功能快速定位</div></div>' +
      '<div class="code-wrap">' +
      '<div class="code-box"><div class="code-cap">条码（CODE128）</div><div class="code-scroll"><img id="bcImg" alt="条码"></div></div>' +
      '<div class="code-box"><div class="code-cap">二维码（SVG）</div><div id="qrBox" class="qr-box"></div>' +
      '<button class="btn ghost sm" data-dl-svg="#qrBox" data-dl-name="' + esc(c.code || "collectible") + '">' + IC.download + "下载 SVG</button></div>" +
      "</div>" +
      '<div class="uuid-line">UUID：' + esc(c.uuid || "-") + "</div>" +
      "</div>";
  }

  /* =====================================================================
     识别码：条码 / 二维码（详情页）
  ===================================================================== */
  var scriptLoading = {};
  /* 先尝试本地 vendor/ 目录（离线可用），失败再回退 CDN */
  function loadScriptOnce(key, urls) {
    if (window[key]) return Promise.resolve(true);
    if (scriptLoading[key]) return scriptLoading[key];
    var list = Array.isArray(urls) ? urls.slice() : [urls];
    scriptLoading[key] = new Promise(function (resolve) {
      var i = 0;
      (function next() {
        if (i >= list.length) { resolve(false); return; }
        var s = document.createElement("script");
        s.src = list[i++];
        s.onload = function () { resolve(!!window[key]); };
        s.onerror = function () { next(); };
        document.head.appendChild(s);
      })();
    });
    return scriptLoading[key];
  }
  var LIB = {
    JsBarcode: ["vendor/JsBarcode.min.js", "https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js"],
    qrcode: ["vendor/qrcodegen.js", "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js"],
    ZXing: ["vendor/zxing.min.js", "https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js"]
  };
  function loadJsBarcode() { return loadScriptOnce("JsBarcode", LIB.JsBarcode); }
  function loadQrCode() { return loadScriptOnce("qrcode", LIB.qrcode); }
  function loadZXing() { return loadScriptOnce("ZXing", LIB.ZXing); }

  function renderCodes(uuid, ids) {
    ids = ids || {};
    var bcEl = document.getElementById(ids.bc || "bcImg");
    if (bcEl && uuid) {
      loadJsBarcode().then(function (ok) {
        if (!ok || !window.JsBarcode) { if (bcEl.parentNode) bcEl.parentNode.innerHTML = '<span class="sub">条码组件加载失败</span>'; return; }
        try {
          window.JsBarcode(bcEl, uuid, { format: "CODE128", width: 1.7, height: 66, displayValue: true, fontSize: 13, margin: 8, textMargin: 2 });
        } catch (e) { if (bcEl.parentNode) bcEl.parentNode.innerHTML = '<span class="sub">条码生成失败</span>'; }
      });
    }
    var qrEl = document.getElementById(ids.qr || "qrBox");
    if (qrEl) {
      if (!uuid) { qrEl.innerHTML = '<span class="sub">未填写 UUID</span>'; return; }
      loadQrCode().then(function (ok) {
        if (!ok || typeof window.qrcode !== "function") { qrEl.innerHTML = '<span class="sub">二维码组件加载失败</span>'; return; }
        try {
          var qr = window.qrcode(0, "M");
          qr.addData(uuid);
          qr.make();
          qrEl.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 8, scalable: true });
        } catch (e) { qrEl.innerHTML = '<span class="sub">二维码生成失败</span>'; }
      });
    }
  }

  /* 下载二维码 SVG */
  function downloadSvg(sel, name) {
    var box = document.querySelector(sel);
    var svg = box ? box.querySelector("svg") : null;
    if (!svg) { toast("二维码尚未生成"); return; }
    var txt = '<?xml version="1.0" encoding="UTF-8"?>\n' + svg.outerHTML;
    saveBlob((name || "qrcode") + ".svg", new Blob([txt], { type: "image/svg+xml;charset=utf-8" }));
    toast("已下载 SVG");
  }

  /* =====================================================================
     扫描识别（条码 / 二维码）
  ===================================================================== */
  var scanStream = null;
  var scanTimer = null;
  var liveDecoding = false;
  var liveBusy = false;

  function stopScan() {
    liveDecoding = false;
    liveBusy = false;
    if (scanTimer) { clearTimeout(scanTimer); scanTimer = null; }
    if (scanStream) {
      try { scanStream.getTracks().forEach(function (tr) { tr.stop(); }); } catch (e) { }
      scanStream = null;
    }
  }

  var scanMode = "col";
  var scanPreview = false; // true：登录前扫描，识别后仅只读预览，不进入系统
  function isLocked() { var l = $("#lock"); return !!l && !l.classList.contains("hide"); }
  function openScanModal(preview) {
    loadZXing();
    scanMode = "col";
    scanPreview = !!preview;
    openModal(
      "<h3>扫描识别</h3>" +
      '<p style="color:var(--muted);font-size:13px;line-height:1.7;text-align:center">对准收藏品详情页中的条码或二维码进行扫描，识别成功后将自动打开对应收藏品。</p>' +
      '<div class="scan-opts">' +
      '<button class="scan-opt" data-scan-live>' + IC.scan + '<span class="txt"><b>拍照扫描</b><small>使用摄像头实时识别</small></span></button>' +
      '<button class="scan-opt" data-scan-album>' + IC.barcode + '<span class="txt"><b>从相册选择</b><small>选择已有图片进行识别</small></span></button>' +
      '<button class="scan-opt" data-scan-manual>' + IC.search + '<span class="txt"><b>手动输入 UUID</b><small>直接输入识别码进行比对</small></span></button>' +
      "</div>" +
      '<input type="file" id="scanCamInput" class="scan-file" accept="image/*" capture="environment">' +
      '<input type="file" id="scanAlbumInput" class="scan-file" accept="image/*">' +
      '<div class="modal-foot"><button class="btn ghost" data-scan-box>' + IC.box + "扫描合集</button>" +
      '<button class="btn ghost" data-close>取消</button></div>'
    );
    var cam = $("#scanCamInput"), alb = $("#scanAlbumInput");
    if (cam) cam.addEventListener("change", function () { if (cam.files && cam.files[0]) handleScanFile(cam.files[0]); });
    if (alb) alb.addEventListener("change", function () { if (alb.files && alb.files[0]) handleScanFile(alb.files[0]); });
  }

  function openBoxScanModal(preview) {
    loadZXing();
    scanMode = "box";
    scanPreview = !!preview;
    openModal(
      "<h3>扫描合集</h3>" +
      '<p style="color:var(--muted);font-size:13px;line-height:1.7;text-align:center">对准贴在盒子上的合集条码或二维码进行扫描，识别成功后将自动打开该合集并显示盒内收藏品。</p>' +
      '<div class="scan-opts">' +
      '<button class="scan-opt" data-scan-live>' + IC.scan + '<span class="txt"><b>拍照扫描合集</b><small>使用摄像头实时识别</small></span></button>' +
      '<button class="scan-opt" data-scan-album>' + IC.barcode + '<span class="txt"><b>从相册选择</b><small>选择已有图片进行识别</small></span></button>' +
      '<button class="scan-opt" data-scan-manual>' + IC.search + '<span class="txt"><b>手动输入合集 UUID</b><small>直接输入合集识别码进行比对</small></span></button>' +
      "</div>" +
      '<input type="file" id="scanCamInput" class="scan-file" accept="image/*" capture="environment">' +
      '<input type="file" id="scanAlbumInput" class="scan-file" accept="image/*">' +
      '<div class="modal-foot"><button class="btn ghost" data-scan>' + IC.barcode + "扫描收藏品</button>" +
      '<button class="btn ghost" data-close>取消</button></div>'
    );
    var cam = $("#scanCamInput"), alb = $("#scanAlbumInput");
    if (cam) cam.addEventListener("change", function () { if (cam.files && cam.files[0]) handleScanFile(cam.files[0]); });
    if (alb) alb.addEventListener("change", function () { if (alb.files && alb.files[0]) handleScanFile(alb.files[0]); });
  }

  function openManualScan(box) {
    openModal(
      "<h3>" + (box ? "手动输入合集 UUID" : "手动输入 UUID") + "</h3>" +
      '<p style="color:var(--muted);font-size:13px;line-height:1.7;text-align:center">输入' + (box ? "合集的" : "收藏品的") + " UUID，系统将在本地库中比对，命中后自动打开。</p>" +
      '<div class="field" style="margin-top:14px"><label>UUID</label>' +
      '<input class="inp" id="scanManualInput" type="text" placeholder="粘贴或输入 UUID" autocomplete="off"></div>' +
      '<div class="modal-foot"><button class="btn primary" data-scan-ok>确认比对</button>' +
      '<button class="btn ghost" data-close>取消</button></div>'
    );
    var mi = $("#scanManualInput"); if (mi) mi.focus();
  }

  function pickCameraFallback() {
    var inp = $("#scanCamInput");
    if (inp) { inp.value = ""; inp.click(); return; }
    var f = document.createElement("input");
    f.type = "file"; f.accept = "image/*"; f.setAttribute("capture", "environment");
    f.addEventListener("change", function () { if (f.files && f.files[0]) handleScanFile(f.files[0]); });
    document.body.appendChild(f); f.click();
  }

  function startLiveScan() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { pickCameraFallback(); return; }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false })
      .then(function (stream) { scanStream = stream; showLiveScan(stream); })
      .catch(function () { pickCameraFallback(); });
  }

  function showLiveScan(stream) {
    openModal(
      "<h3>拍照扫描</h3>" +
      '<div class="scan-view"><video id="scanVideo" autoplay playsinline muted></video><div class="scan-frame"></div></div>' +
      '<div class="scan-tip" id="scanTip">正在识别条码 / 二维码…</div>' +
      '<div class="modal-foot"><button class="btn primary" id="scanShot">手动拍照识别</button>' +
      '<button class="btn ghost" data-close>关闭</button></div>'
    );
    var video = $("#scanVideo");
    if (video) { video.srcObject = stream; var p = video.play(); if (p && p.catch) p.catch(function () { }); }
    liveDecoding = true;
    loopScan();
  }

  function loopScan() {
    if (!liveDecoding) return;
    var video = $("#scanVideo");
    if (!video || !video.videoWidth) { scanTimer = setTimeout(loopScan, 320); return; }
    if (liveBusy) { scanTimer = setTimeout(loopScan, 120); return; }
    liveBusy = true;
    decodeAny(video).then(function (text) {
      liveBusy = false;
      if (!liveDecoding) return;
      if (text) { resolveScan(text); return; }
      scanTimer = setTimeout(loopScan, 260);
    }).catch(function () {
      liveBusy = false;
      if (liveDecoding) scanTimer = setTimeout(loopScan, 260);
    });
  }

  function captureFromLive() {
    var video = $("#scanVideo");
    if (!video || !video.videoWidth) { toast("摄像头尚未就绪，请稍候"); return; }
    decodeAny(video).then(function (text) { resolveScan(text); });
  }

  function pickAlbumScan() {
    var inp = $("#scanAlbumInput");
    if (inp) { inp.value = ""; inp.click(); return; }
    var f = document.createElement("input");
    f.type = "file"; f.accept = "image/*";
    f.addEventListener("change", function () { if (f.files && f.files[0]) handleScanFile(f.files[0]); });
    document.body.appendChild(f); f.click();
  }

  /* 图片 / 视频 → canvas（限制最大边，避免过大） */
  function sourceToCanvas(src) {
    if (!src) return null;
    if (src.tagName === "CANVAS") return src;
    var w = src.videoWidth || src.naturalWidth || src.width || 0;
    var h = src.videoHeight || src.naturalHeight || src.height || 0;
    if (!w || !h) return null;
    var maxW = 1600;
    var scale = Math.min(1, maxW / Math.max(w, h));
    var cv = document.createElement("canvas");
    cv.width = Math.max(1, Math.round(w * scale));
    cv.height = Math.max(1, Math.round(h * scale));
    try { cv.getContext("2d").drawImage(src, 0, 0, cv.width, cv.height); } catch (e) { return null; }
    return cv;
  }

  function handleScanFile(file) {
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      var cv = sourceToCanvas(img);
      try { URL.revokeObjectURL(url); } catch (e) { }
      if (!cv) { resolveScan(null); return; }
      ensureScanEngine().then(function (ok) {
        if (!ok) { resolveScan(null, { engine: false }); return; }
        decodeAny(cv).then(function (text) { resolveScan(text); });
      });
    };
    img.onerror = function () { try { URL.revokeObjectURL(url); } catch (e) { } resolveScan(null); };
    img.src = url;
  }

  /* 原生 BarcodeDetector（Chrome / Edge 可用，无需网络） */
  var nativeDetectorPromise = null;
  function getNativeDetector() {
    if (!("BarcodeDetector" in window)) return Promise.resolve(null);
    if (nativeDetectorPromise) return nativeDetectorPromise;
    var fmts = ["qr_code", "code_128", "code_39", "code_93", "ean_13", "ean_8", "upc_a", "upc_e", "itf", "codabar", "data_matrix", "aztec", "pdf417"];
    try {
      nativeDetectorPromise = window.BarcodeDetector.getSupportedFormats()
        .then(function (sup) {
          var use = fmts.filter(function (f) { return sup.indexOf(f) >= 0; });
          try { return new window.BarcodeDetector({ formats: use.length ? use : fmts }); } catch (e) { return null; }
        })
        .catch(function () { try { return new window.BarcodeDetector(); } catch (e) { return null; } });
    } catch (e) { nativeDetectorPromise = Promise.resolve(null); }
    return nativeDetectorPromise;
  }

  function decodeZXing(source) {
    var Z = window.ZXing;
    if (!Z || !Z.BinaryBitmap || !Z.HTMLCanvasElementLuminanceSource) return null;
    var cv = sourceToCanvas(source);
    if (!cv) return null;
    try {
      var reader = new Z.MultiFormatReader();
      var lum = new Z.HTMLCanvasElementLuminanceSource(cv);
      var bmp = new Z.BinaryBitmap(new Z.HybridBinarizer(lum));
      var hints = null;
      if (Z.DecodeHintType) { hints = new Map(); hints.set(Z.DecodeHintType.TRY_HARDER, true); }
      var res = reader.decode(bmp, hints);
      return res ? res.getText() : null;
    } catch (e) { return null; }
  }

  /* 依次尝试：原生识别器 → ZXing */
  function decodeAny(source) {
    return getNativeDetector().then(function (det) {
      if (!det) return decodeZXing(source);
      var p;
      try { p = det.detect(source); } catch (e) { return decodeZXing(source); }
      return Promise.resolve(p).then(function (codes) {
        if (codes && codes.length) {
          for (var i = 0; i < codes.length; i++) { if (codes[i] && codes[i].rawValue) return codes[i].rawValue; }
        }
        return decodeZXing(source);
      }).catch(function () { return decodeZXing(source); });
    }).catch(function () { return decodeZXing(source); });
  }

  function ensureScanEngine() {
    return getNativeDetector().then(function (det) {
      if (det) return true;
      return loadZXing().then(function (ok) { return !!ok; });
    }).catch(function () { return false; });
  }

  function scanNotFound(code, isBox) {
    var again = isBox ? "data-scan-box" : "data-scan";
    openModal(
      "<h3>" + (isBox ? "合集不存在或 UUID 错误" : "收藏品不存在或 UUID 错误") + "</h3>" +
      '<p style="color:var(--muted);font-size:13px;line-height:1.7;text-align:center">识别到的内容：<br>' +
      '<span style="word-break:break-all;color:var(--text)">' + esc(code) + "</span><br>本地未找到与之匹配的" + (isBox ? "合集" : "收藏品") + "。</p>" +
      '<div class="modal-foot"><button class="btn primary" ' + again + '>重新扫描</button>' +
      '<button class="btn ghost" data-close>关闭</button></div>'
    );
  }

  /* 普通扫描扫到合集码时提示改用「扫描合集」 */
  function boxScanHint() {
    openModal(
      "<h3>请使用合集扫描来扫描该合集</h3>" +
      '<p style="color:var(--muted);font-size:13px;line-height:1.7;text-align:center">识别到的是一个合集（盒子）的识别码。<br>请点击下方「扫描合集」进行扫描。</p>' +
      '<div class="modal-foot"><button class="btn primary" data-scan-box>扫描合集</button>' +
      '<button class="btn ghost" data-close>关闭</button></div>'
    );
  }

  /* 登录前只读预览：收藏品 */
  function previewCollectible(c) {
    var cat = catById(c.categoryId);
    var m = markById(c.statusId) || { name: "-", color: "#999" };
    var isCoin = cat && ((cat.preset && cat.id === "cat_coin") || cat.name === "钱币");
    var thumb = (c.images && c.images[0])
      ? '<img class="detail-thumb" src="' + esc(c.images[0]) + '" alt="">'
      : '<div class="detail-thumb" style="display:flex;align-items:center;justify-content:center;color:var(--muted)">无图</div>';
    openModal(
      "<h3>收藏品信息（仅查看）</h3>" +
      '<div class="detail-head" style="margin-top:6px">' + thumb +
      '<div class="info-list">' +
      infoRow("编号", c.code || "-") +
      infoRow("名称", c.name || "-") +
      infoRow("分类", cat ? cat.name : "未分类") +
      infoRow("面值", (c.faceValue || "-") + (c.currency ? " (" + c.currency + ")" : "")) +
      infoRow("估值", c.estimatedValue || "-") +
      infoRow("币种", c.currency || "-") +
      (isCoin ? infoRow("钱币自带编号", c.coinSelfCode || "-") : "") +
      (isCoin ? infoRow("本系统录入编号", c.coinSystemCode || "-") : "") +
      infoRow("状态标记", '<span class="status-cell"><span class="dot" style="background:' + esc(m.color) + '"></span>' + esc(m.name) + "</span>", true) +
      infoRow("类型标记", typeMarkTags(c.typeMarkIds), true) +
      infoRow("UUID", c.uuid || "-") +
      "</div></div>" +
      '<div class="modal-foot"><button class="btn primary" data-scan>继续扫描</button>' +
      '<button class="btn ghost" data-close>关闭</button></div>'
    );
  }

  /* 登录前只读预览：合集 */
  function previewBox(b) {
    var items = collectiblesOfBox(b.id).sort(function (a, c) { return c.createdAt - a.createdAt; });
    var rows = items.length ? items.map(function (c) {
      var cat = catById(c.categoryId);
      var thumb = (c.images && c.images[0]) ? '<img class="thumb" src="' + esc(c.images[0]) + '" alt="">' : '<div class="thumb-ph">无图</div>';
      return '<div class="pick-item" style="cursor:default">' + thumb +
        '<span class="pick-txt"><b>' + esc(c.code || "-") + " " + esc(c.name || "") + "</b>" +
        "<small>" + esc(cat ? cat.name : "未分类") + "</small></span></div>";
    }).join("") : '<div class="pick-empty">该合集内暂无收藏品</div>';
    openModal(
      "<h3>合集信息（仅查看）</h3>" +
      '<div class="info-list" style="margin-top:6px">' +
      infoRow("合集编号", b.code || "-") +
      infoRow("合集名称", b.name || "-") +
      infoRow("新增日期", fmtDateTime(b.recordDate)) +
      infoRow("内含收藏品", items.length + " 件") +
      infoRow("UUID", b.uuid || "-") +
      "</div>" +
      '<div class="box-pick" style="margin-top:12px">' + rows + "</div>" +
      '<div class="modal-foot"><button class="btn primary" data-scan-box>继续扫描</button>' +
      '<button class="btn ghost" data-close>关闭</button></div>'
    );
  }

  function resolveScan(text, opts) {
    stopScan();
    if (!text) {
      var engineFail = opts && opts.engine === false;
      var isBox = scanMode === "box";
      openModal(
        "<h3>" + (engineFail ? "识别引擎不可用" : "未识别到识别码") + "</h3>" +
        '<p style="color:var(--muted);font-size:13px;line-height:1.7;text-align:center">' +
        (engineFail
          ? "识别组件未能加载，无法读取图片中的条码或二维码。请确认程序目录下存在 vendor 文件夹（内含 zxing.min.js），或检查网络后重试。"
          : "未能从图片中识别出条码或二维码，请确保识别码清晰、完整、居中后重试。") +
        "</p>" +
        '<div class="modal-foot"><button class="btn primary" ' + (isBox ? "data-scan-box" : "data-scan") + '>重新扫描</button>' +
        '<button class="btn ghost" data-close>关闭</button></div>'
      );
      return;
    }
    var code = String(text).trim();
    if (scanMode === "box") {
      var boxHit = (state.collections || []).find(function (b) { return b.uuid === code; });
      if (boxHit) {
        if (scanPreview) { toast("识别成功"); previewBox(boxHit); }
        else { closeModal(); toast("识别成功"); navigate("boxDetail", { id: boxHit.id }); }
        return;
      }
      var colAsBox = state.collectibles.find(function (c) { return c.uuid === code; });
      if (colAsBox) {
        openModal(
          "<h3>这是一件收藏品</h3>" +
          '<p style="color:var(--muted);font-size:13px;line-height:1.7;text-align:center">识别到的是收藏品「' + esc(colAsBox.name || colAsBox.code || "") + '」的识别码，请使用普通扫描来打开该收藏品。</p>' +
          '<div class="modal-foot"><button class="btn primary" data-scan>扫描收藏品</button>' +
          '<button class="btn ghost" data-close>关闭</button></div>'
        );
        return;
      }
      scanNotFound(code, true);
      return;
    }
    var hit = state.collectibles.find(function (c) { return c.uuid === code; });
    if (hit) {
      if (scanPreview) { toast("识别成功"); previewCollectible(hit); }
      else { closeModal(); toast("识别成功"); navigate("detail", { id: hit.id }); }
      return;
    }
    var boxOnly = (state.collections || []).find(function (b) { return b.uuid === code; })
      || (state.collectionsTrash || []).find(function (b) { return b.uuid === code; });
    if (boxOnly) { boxScanHint(); return; }
    scanNotFound(code);
  }

  /* =====================================================================
     视图：垃圾桶
  ===================================================================== */
  function purgeTrash() {
    var now = Date.now();
    var before = (state.trash || []).length + (state.collectionsTrash || []).length;
    state.trash = state.trash.filter(function (it) { return now - (it.deletedAt || now) < TRASH_TTL; });
    state.collectionsTrash = (state.collectionsTrash || []).filter(function (it) { return now - (it.deletedAt || now) < TRASH_TTL; });
    if ((state.trash.length + state.collectionsTrash.length) !== before) saveState();
  }
  function daysLeft(it) { return Math.max(0, Math.ceil((TRASH_TTL - (Date.now() - (it.deletedAt || Date.now()))) / (24 * 60 * 60 * 1000))); }
  var trashTab = "col";
  function viewTrash() {
    var isBox = trashTab === "box";
    var tabs = '<div class="seg" style="margin-bottom:14px">' +
      '<button class="seg-item' + (!isBox ? " on" : "") + '" data-trash-tab="col">收藏品</button>' +
      '<button class="seg-item' + (isBox ? " on" : "") + '" data-trash-tab="box">合集</button>' +
      "</div>";

    var list, rows, cols, empty;
    if (isBox) {
      list = (state.collectionsTrash || []).slice().sort(function (a, b) { return b.deletedAt - a.deletedAt; });
      rows = list.map(function (b) {
        return "<tr>" +
          "<td>" + esc(b.code || "-") + "</td>" +
          "<td>" + esc(b.name || "-") + "</td>" +
          '<td><span class="tag">' + collectiblesOfBox(b.id).length + " 件</span></td>" +
          "<td>" + fmtDateTime(b.deletedAt) + "</td>" +
          '<td style="color:' + (daysLeft(b) <= 3 ? "var(--red)" : "var(--muted)") + '">' + daysLeft(b) + " 天后清除</td>" +
          '<td><div class="btn-row">' +
          '<button class="btn sm" data-restore-box="' + b.id + '">' + IC.restore + "恢复</button>" +
          '<button class="btn danger sm" data-purge-box="' + b.id + '">永久删除</button>' +
          "</div></td></tr>";
      }).join("");
      cols = "<th>编号</th><th>名称</th><th>内含</th><th>删除时间</th><th>剩余保留</th><th>操作</th>";
      empty = '<div class="card empty"><div class="big">垃圾桶是空的</div><div>被删除的合集会出现在这里</div></div>';
    } else {
      list = state.trash.slice().sort(function (a, b) { return b.deletedAt - a.deletedAt; });
      rows = list.map(function (c) {
        var cat = catById(c.categoryId);
        var thumb = (c.images && c.images[0]) ? '<img class="thumb" src="' + esc(c.images[0]) + '" alt="">' : '<div class="thumb-ph">无图</div>';
        return "<tr>" +
          "<td>" + thumb + "</td>" +
          "<td>" + esc(c.code || "-") + "</td>" +
          '<td><span class="tag">' + esc(cat ? cat.name : "未分类") + "</span></td>" +
          "<td>" + esc(c.name || "-") + "</td>" +
          "<td>" + fmtDateTime(c.deletedAt) + "</td>" +
          '<td style="color:' + (daysLeft(c) <= 3 ? "var(--red)" : "var(--muted)") + '">' + daysLeft(c) + " 天后清除</td>" +
          '<td><div class="btn-row">' +
          '<button class="btn sm" data-restore="' + c.id + '">' + IC.restore + "恢复</button>" +
          '<button class="btn danger sm" data-purge="' + c.id + '">永久删除</button>' +
          "</div></td></tr>";
      }).join("");
      cols = "<th>图片</th><th>编号</th><th>分类</th><th>名称</th><th>删除时间</th><th>剩余保留</th><th>操作</th>";
      empty = '<div class="card empty"><div class="big">垃圾桶是空的</div><div>被删除的收藏品会出现在这里</div></div>';
    }

    return "" +
      '<div class="card-h" style="margin-bottom:14px">' +
      '<div><div style="font-size:16px;font-weight:600">垃圾桶</div>' +
      '<div class="sub">删除的' + (isBox ? "合集" : "收藏品") + "会在此保留 30 天，过期后系统自动永久清除</div></div>" +
      (list.length ? '<button class="btn danger sm" data-empty-trash>清空' + (isBox ? "合集" : "收藏品") + "</button>" : "") +
      "</div>" +
      tabs +
      (list.length
        ? '<div class="table-wrap"><table><thead><tr>' + cols + "</tr></thead><tbody>" + rows + "</tbody></table></div>"
        : empty);
  }

  /* =====================================================================
     视图：设置（iOS 分组列表 + 下钻子页）
  ===================================================================== */
  function iosRow(nav, label, value) {
    return '<button class="ios-row" data-nav="' + nav + '">' +
      '<span class="lbl">' + esc(label) + "</span>" +
      (value ? '<span class="val">' + esc(value) + "</span>" : "") +
      IC.chev + "</button>";
  }
  function subHeader(title) {
    return '<div class="ios-navbar">' +
      '<button class="ios-back" data-nav="settings">' +
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M15 6l-6 6 6 6"/></svg>设置</button>' +
      '<span class="ios-navtitle">' + esc(title) + "</span></div>";
  }

  function viewSettings() {
    var themeName = state.settings.theme === "dark" ? "深色" : "浅色";
    return "" +
      '<div class="ios-group"><div class="ios-list">' +
      iosRow("setCollections", "收藏品管理", state.collectibles.length + " 件") +
      iosRow("setBoxes", "合集管理", (state.collections || []).length + " 个") +
      iosRow("setFace", "面值管理", state.faceValues.length + " 项") +
      iosRow("setCat", "分类管理", state.categories.length + " 个") +
      iosRow("setMark", "状态标记", state.marks.length + " 个") +
      iosRow("setTypeMarks", "类型标记", (state.typeMarks || []).length + " 个") +
      iosRow("setCurrency", "币种管理", (state.currencies || []).length + " 个自定义") +
      "</div></div>" +
      '<div class="ios-group"><div class="ios-list">' +
      iosRow("setAccounts", "记账账户", state.accounts.length + " 个") +
      iosRow("setTypes", "收支类型", state.accTypes.length + " 项") +
      "</div></div>" +
      '<div class="ios-group"><div class="ios-list">' +
      iosRow("setAppearance", "外观", themeName + "模式") +
      iosRow("setData", "数据管理", "导出 / 导入") +
      "</div></div>" +
      '<div class="ios-group"><div class="ios-list">' +
      iosRow("setAbout", "关于系统", "V" + APP_VERSION) +
      "</div></div>" +
      '<div class="ios-foot">收藏品管理系统 · V' + APP_VERSION + "</div>";
  }

  function viewSetCollections() {
    var cols = state.collectibles.slice().sort(function (a, b) { return b.createdAt - a.createdAt; });
    var list = cols.length ? cols.map(function (c) {
      var cat = catById(c.categoryId);
      var m = markById(c.statusId) || { color: "#999" };
      return '<div class="row-item"><span class="dot" style="background:' + esc(m.color) + '"></span>' +
        '<div class="grow"><div class="nm">' + esc(c.code || "-") + " " + esc(c.name || "") + "</div>" +
        '<div class="meta">' + esc(cat ? cat.name : "未分类") + " · " + fmtDateTime(c.recordDate) + "</div></div>" +
        '<button class="btn sm ghost" data-edit="' + c.id + '">' + IC.edit + "</button>" +
        '<button class="mini-del" data-del-col="' + c.id + '">' + IC.x + "</button></div>";
    }).join("") : '<div class="empty" style="padding:24px">暂无收藏品</div>';
    return subHeader("收藏品管理") +
      '<div class="sub" style="margin-bottom:10px">编辑或删除（删除后进入垃圾桶）</div>' +
      (cols.length
        ? '<div class="ios-group"><div class="ios-list" style="max-height:560px;overflow-y:auto">' + list + "</div></div>"
        : '<div class="card empty"><div>暂无收藏品</div></div>');
  }

  function viewSetBoxes() {
    var boxes = (state.collections || []).slice().sort(function (a, b) { return b.createdAt - a.createdAt; });
    var list = boxes.length ? boxes.map(function (b) {
      return '<div class="row-item">' +
        '<div class="grow"><div class="nm">' + esc(b.code || "-") + " " + esc(b.name || "") + "</div>" +
        '<div class="meta">内含 ' + collectiblesOfBox(b.id).length + " 件 · " + fmtDateTime(b.recordDate) + "</div></div>" +
        '<button class="btn sm ghost" data-edit-box="' + b.id + '">' + IC.edit + "</button>" +
        '<button class="mini-del" data-del-box="' + b.id + '">' + IC.x + "</button></div>";
    }).join("") : '<div class="empty" style="padding:24px">暂无合集</div>';
    return subHeader("合集管理") +
      '<div class="sub" style="margin-bottom:10px">编辑或删除合集（删除后进入垃圾桶，盒内收藏品将移出合集）</div>' +
      '<div class="btn-row" style="margin-bottom:12px;justify-content:flex-end"><button class="btn primary sm" data-nav="addBox">' + IC.plus + "新增合集</button></div>" +
      (boxes.length
        ? '<div class="ios-group"><div class="ios-list" style="max-height:560px;overflow-y:auto">' + list + "</div></div>"
        : '<div class="card empty"><div>暂无合集</div></div>');
  }

  function viewSetFace() {
    var list = state.faceValues.map(function (f) {
      return '<div class="row-item"><div class="grow"><div class="nm">' + esc(f.value) + "</div></div>" +
        (f.preset ? '<span class="preset-tag">预设</span>' : '<button class="mini-del" data-del-fv="' + f.id + '">' + IC.x + "</button>") +
        "</div>";
    }).join("");
    return subHeader("面值管理") +
      '<div class="ios-group"><div class="ios-list">' + list + "</div></div>" +
      '<div class="card"><div class="card-h"><h3>新增面值</h3><div class="sub">预设面值不可编辑或删除</div></div>' +
      '<div class="btn-row"><input class="inp" id="newFv" inputmode="numeric" placeholder="新增面值（数字）" style="width:170px">' +
      '<button class="btn primary sm" data-add-fv>新增</button></div></div>';
  }

  function viewSetCat() {
    var list = state.categories.map(function (c) {
      var cnt = state.collectibles.filter(function (x) { return x.categoryId === c.id; }).length;
      return '<div class="row-item"><div class="grow"><div class="nm">' + esc(c.name) + "</div>" +
        '<div class="meta">编号前缀 ' + esc(c.prefix || "-") + " · 共 " + cnt + " 件</div></div>" +
        (c.preset ? '<span class="preset-tag">预设</span>' : '<button class="mini-del" data-del-cat="' + c.id + '">' + IC.x + "</button>") +
        "</div>";
    }).join("");
    return subHeader("分类管理") +
      '<div class="ios-group"><div class="ios-list">' + list + "</div></div>" +
      '<div class="card"><div class="card-h"><h3>新增分类</h3><div class="sub">新增分类的编号将跟随其前缀规则生成</div></div>' +
      '<div class="btn-row"><input class="inp" id="newCatName" placeholder="分类名称" style="width:130px">' +
      '<input class="inp" id="newCatPrefix" placeholder="编号前缀" style="width:100px" maxlength="3">' +
      '<button class="btn primary sm" data-add-cat>新增</button></div></div>';
  }

  function viewSetMark() {
    var list = state.marks.map(function (m) {
      return '<div class="row-item"><span class="dot" style="background:' + esc(m.color) + '"></span>' +
        '<div class="grow"><div class="nm">' + esc(m.name) + "</div><div class=\"meta\">" + esc(m.color) + "</div></div>" +
        (m.preset ? '<span class="preset-tag">预设</span>' : '<button class="mini-del" data-del-mark="' + m.id + '">' + IC.x + "</button>") +
        "</div>";
    }).join("");
    return subHeader("状态标记") +
      '<div class="ios-group"><div class="ios-list">' + list + "</div></div>" +
      '<div class="card"><div class="card-h"><h3>新增标记</h3><div class="sub">用于标记持有 / 已售出等状态，颜色可自定义</div></div>' +
      '<div class="btn-row"><input class="inp" id="newMarkName" placeholder="标记名称" style="width:130px">' +
      '<input class="inp" type="color" id="newMarkColor" value="#007aff" style="width:52px;padding:3px">' +
      '<button class="btn primary sm" data-add-mark>新增</button></div></div>';
  }

  function viewSetTypeMarks() {
    var tm = state.typeMarks || [];
    var list = tm.map(function (m) {
      return '<div class="row-item"><span class="dot" style="background:' + esc(m.color) + '"></span>' +
        '<div class="grow"><div class="nm">' + esc(m.name) + '</div><div class="meta">' + esc(m.color) + "</div></div>" +
        (m.preset ? '<span class="preset-tag">预设</span>' : '<button class="mini-del" data-del-typeMark="' + m.id + '">' + IC.x + "</button>") +
        "</div>";
    }).join("");
    return subHeader("类型标记") +
      (tm.length
        ? '<div class="ios-group"><div class="ios-list">' + list + "</div></div>"
        : '<div class="card empty" style="padding:26px"><div class="big">暂无类型标记</div><div>新增后可在收藏品中多选</div></div>') +
      '<div class="card"><div class="card-h"><h3>新增类型标记</h3><div class="sub">用于给收藏品分类归档，录入时可多选，颜色可自定义</div></div>' +
      '<div class="btn-row"><input class="inp" id="newTypeMarkName" placeholder="标记名称" style="width:130px">' +
      '<input class="inp" type="color" id="newTypeMarkColor" value="#ff9500" style="width:52px;padding:3px">' +
      '<button class="btn primary sm" data-add-typeMark>新增</button></div></div>';
  }

  function viewSetCurrency() {
    var presetList = CURRENCIES.map(function (c) {
      return '<div class="row-item"><div class="grow"><div class="nm">' + esc(c[0]) + '</div><div class="meta">' + esc(c[1]) + "</div></div>" +
        '<span class="preset-tag">预设</span></div>';
    }).join("");
    var custom = state.currencies || [];
    var customList = custom.length
      ? custom.map(function (c) {
          return '<div class="row-item"><div class="grow"><div class="nm">' + esc(c.name) + '</div><div class="meta">' + esc(c.code) + "</div></div>" +
            '<button class="mini-del" data-del-currency="' + c.id + '">' + IC.x + "</button></div>";
        }).join("")
      : '<div class="sub" style="padding:8px 2px">暂无自定义币种</div>';
    return subHeader("币种管理") +
      '<div class="sub" style="margin-bottom:10px">预设币种（世界币种）不可删除，仅可新增自定义币种</div>' +
      '<div class="card"><div class="card-h"><h3>自定义币种</h3></div>' +
      '<div class="ios-list" style="border:none;margin:0">' + customList + "</div></div>" +
      '<div class="card"><div class="card-h"><h3>新增币种</h3><div class="sub">名称与代码均可自定义</div></div>' +
      '<div class="btn-row"><input class="inp" id="newCurName" placeholder="币种名称" style="width:140px">' +
      '<input class="inp" id="newCurCode" placeholder="代码，如 RMB" style="width:120px" maxlength="6">' +
      '<button class="btn primary sm" data-add-currency>新增</button></div></div>' +
      '<div class="card"><div class="card-h"><h3>预设币种（' + CURRENCIES.length + '）</h3></div>' +
      '<div class="ios-list" style="border:none;margin:0;max-height:360px;overflow-y:auto">' + presetList + "</div></div>";
  }

  function viewSetAccounts() {
    var list = state.accounts.map(function (a) {
      return '<div class="row-item"><div class="grow"><div class="nm">' + esc(a.name) + "</div>" +
        '<div class="meta">' + state.records.filter(function (r) { return r.accountId === a.id; }).length + " 条记录</div></div>" +
        (a.preset ? '<span class="preset-tag">预设</span>' : '<button class="mini-del" data-del-acc="' + a.id + '">' + IC.x + "</button>") +
        "</div>";
    }).join("");
    return subHeader("记账账户") +
      '<div class="ios-group"><div class="ios-list">' + list + "</div></div>" +
      '<div class="card"><div class="card-h"><h3>新增账户</h3><div class="sub">删除账户会同时删除其下的收支类型与记录</div></div>' +
      '<div class="btn-row"><input class="inp" id="newAccName" placeholder="账户名称" style="width:150px">' +
      '<button class="btn primary sm" data-add-acc>新增</button></div></div>';
  }

  function viewSetTypes() {
    var rows = state.accTypes.map(function (t) {
      var a = accById(t.accountId);
      return '<div class="row-item"><span class="dot" style="background:' + (t.direction === "income" ? "var(--green)" : "var(--red)") + '"></span>' +
        '<div class="grow"><div class="nm">' + esc(t.name) + "</div>" +
        '<div class="meta">' + esc(a ? a.name : "未知账户") + " · " + (t.direction === "income" ? "收入" : "支出") + "</div></div>" +
        '<button class="mini-del" data-del-accType="' + t.id + '">' + IC.x + "</button></div>";
    }).join("");
    var accs = state.accounts;
    return subHeader("收支类型") +
      (rows.length
        ? '<div class="ios-group"><div class="ios-list" style="max-height:480px;overflow-y:auto">' + rows + "</div></div>"
        : '<div class="card empty"><div>暂无收支类型</div></div>') +
      '<div class="card"><div class="card-h"><h3>新增类型</h3><div class="sub">收支类型按账户区分，删除后使用该类型的记账记录也会移除</div></div>' +
      '<div class="btn-row">' +
      '<select class="inp" id="setTypeAcc" style="width:130px">' + accs.map(function (a) { return '<option value="' + a.id + '">' + esc(a.name) + "</option>"; }).join("") + "</select>" +
      '<input class="inp" id="setTypeName" placeholder="类型名称" style="width:130px">' +
      '<select class="inp" id="setTypeDir" style="width:104px"><option value="income">收入</option><option value="expense">支出</option></select>' +
      '<button class="btn primary sm" data-add-setType>新增</button></div></div>';
  }

  function viewSetAppearance() {
    var theme = state.settings.theme;
    return subHeader("外观") +
      '<div class="card"><div class="card-h"><h3>主题模式</h3></div>' +
      '<div class="seg">' +
      '<button class="seg-item' + (theme === "light" ? " on" : "") + '" data-theme-set="light">浅色</button>' +
      '<button class="seg-item' + (theme === "dark" ? " on" : "") + '" data-theme-set="dark">深色</button>' +
      "</div>" +
      '<div class="sub" style="margin-top:12px">切换后立即生效并保存</div></div>';
  }

  function viewSetData() {
    var si = store.infoText();
    var canPick = store.supportsFSA();
    var isFolder = store.mode === "folder";
    return subHeader("数据管理") +
      '<div class="card"><div class="card-h"><h3>本地存储</h3></div>' +
      '<div class="store-inline ' + si.cls + '"><span class="store-dot"></span><span>' + esc(si.text) + "</span></div>" +
      '<div class="sub" style="margin:12px 0">' +
      (canPick
        ? "连接本地文件夹后，每次新增 / 编辑 / 删除都会实时写入该文件夹的 data.json 与 assets/ 目录；刷新页面后点击页面即可恢复读写权限，无需重选。"
        : "当前浏览器不支持直写本地文件夹，数据暂存于浏览器 IndexedDB。修改后请点击下方「导出完整数据包」，以免数据丢失。") +
      "</div>" +
      '<div class="btn-row">' +
      (canPick
        ? (isFolder
          ? '<button class="btn" data-pick-folder>更换文件夹</button>' +
            '<button class="btn ghost" data-disconnect-folder>断开连接</button>'
          : '<button class="btn primary" data-pick-folder>选择本地保存文件夹</button>')
        : "") +
      "</div></div>" +
      '<div class="card"><div class="card-h"><h3>导出</h3></div>' +
      '<div class="sub" style="margin-bottom:12px">「完整数据包」为 .zip，包含全部资料与图片，适合跨设备迁移；data / Excel 为轻量备份。</div>' +
      '<div class="btn-row">' +
      '<button class="btn primary" data-export-zip>导出完整数据包 (zip)</button>' +
      '<button class="btn" data-export="data">导出 data 文件</button>' +
      '<button class="btn" data-export="excel">导出 Excel 文件</button>' +
      "</div></div>" +
      '<div class="card"><div class="card-h"><h3>导入</h3></div>' +
      '<div class="sub" style="margin-bottom:12px">支持导入 .zip 完整数据包或 data / json 文件，导入时自动执行版本兼容迁移并覆盖更新；Excel 文件将被拒绝。</div>' +
      '<div class="btn-row">' +
      '<button class="btn ghost" data-import-pkg>导入数据包 (zip)</button>' +
      '<button class="btn ghost" data-import>导入 data 文件</button>' +
      '<input type="file" id="importFile" accept=".data,.json" class="hide">' +
      '<input type="file" id="importPkg" accept=".zip,.json,.data" class="hide"></div></div>';
  }

  function viewSetAbout() {
    return subHeader("关于系统") +
      '<div class="card" style="text-align:center">' +
      '<div style="font-size:13px;color:var(--muted)">系统版本</div>' +
      '<div style="font-size:22px;font-weight:700;margin-top:4px">V' + APP_VERSION + "</div>" +
      '<div class="sub" style="margin-top:6px">系统更新时自动兼容并迁移旧版本数据，原有数据不会丢失</div>' +
      '<div class="sub">数据最后更新：' + (state.meta && state.meta.updatedAt ? fmtDateTime(state.meta.updatedAt) : "-") + "</div>" +
      "</div>";
  }

  /* =====================================================================
     视图：统计
  ===================================================================== */
  function statCard(k, v, u, cls) {
    return '<div class="stat-card ' + (cls || "") + '"><div class="k">' + esc(k) + "</div>" +
      '<div class="v">' + esc(v) + (u ? '<span class="u">' + esc(u) + "</span>" : "") + "</div></div>";
  }
  function collectibleTotals() {
    var face = 0, est = 0;
    state.collectibles.forEach(function (c) { face += Number(c.faceValue) || 0; est += Number(c.estimatedValue) || 0; });
    return { face: face, est: est, count: state.collectibles.length };
  }
  function viewStats() {
    var t = collectibleTotals();
    var ym = monthKey(Date.now());
    var mCount = 0, mFace = 0, mEst = 0;
    state.collectibles.forEach(function (c) {
      if (monthKey(c.recordDate) === ym) { mCount++; mFace += Number(c.faceValue) || 0; mEst += Number(c.estimatedValue) || 0; }
    });
    var byCat = state.categories.map(function (c) { return { label: c.name, value: state.collectibles.filter(function (x) { return x.categoryId === c.id; }).length }; }).filter(function (x) { return x.value > 0; });
    var byMark = state.marks.map(function (m) { return { label: m.name, value: state.collectibles.filter(function (x) { return x.statusId === m.id; }).length, color: m.color }; }).filter(function (x) { return x.value > 0; });
    var byType = (state.typeMarks || []).map(function (m) { return { label: m.name, value: state.collectibles.filter(function (x) { return (x.typeMarkIds || []).indexOf(m.id) >= 0; }).length, color: m.color }; }).filter(function (x) { return x.value > 0; });
    var curMap = {};
    state.collectibles.forEach(function (c) { var v = (c.currency && String(c.currency).trim()) || "未设置"; curMap[v] = (curMap[v] || 0) + 1; });
    var byCur = Object.keys(curMap).map(function (k) { return { label: k, value: curMap[k] }; }).sort(function (a, b) { return b.value - a.value; });

    return "" +
      '<div class="stat-grid">' +
      statCard("收藏品总数", t.count, "件", "") +
      statCard("面值总和", money(t.face), "", "a") +
      statCard("估值总和", money(t.est), "", "g") +
      "</div>" +
      '<div class="stat-grid">' +
      statCard("本月新增", mCount, "件", "") +
      statCard("本月新增面值", money(mFace), "", "a") +
      statCard("本月新增估值", money(mEst), "", "g") +
      "</div>" +
      '<div class="card"><div class="card-h"><h3>分类分布</h3>' +
      '<div class="btn-row"><button class="btn sm ghost" data-nav="statsYear">年度分析</button>' +
      '<button class="btn sm ghost" data-nav="statsLive">实时统计</button></div></div>' +
      '<div class="chart-box">' + (byCat.length ? svgDonut(byCat) : emptyChart("暂无数据")) + "</div>" +
      '<div class="chips" style="justify-content:center">' + byCat.map(function (b, i) { return '<span class="chip on" style="background:' + chartColor(i) + ";border-color:" + chartColor(i) + '">' + esc(b.label) + " " + b.value + "</span>"; }).join("") + "</div></div>" +
      '<div class="card"><div class="card-h"><h3>状态分布</h3></div>' +
      '<div class="chart-box">' + (byMark.length ? svgDonut(byMark) : emptyChart("暂无数据")) + "</div>" +
      '<div class="chips" style="justify-content:center">' + byMark.map(function (b) { return '<span class="chip on" style="background:' + esc(b.color) + ";border-color:" + esc(b.color) + '">' + esc(b.label) + " " + b.value + "</span>"; }).join("") + "</div></div>" +
      '<div class="card"><div class="card-h"><h3>类型分布</h3></div>' +
      (byType.length
        ? '<div class="chart-box">' + svgDonut(byType) + "</div>" +
          '<div class="chips" style="justify-content:center">' + byType.map(function (b) { return '<span class="chip on" style="background:' + esc(b.color) + ";border-color:" + esc(b.color) + '">' + esc(b.label) + " " + b.value + "</span>"; }).join("") + "</div>"
        : emptyChart("暂无类型标记数据")) +
      "</div>" +
      '<div class="card"><div class="card-h"><h3>币种分布</h3></div>' +
      (byCur.length
        ? '<div class="ios-list" style="border:none;margin:0">' + byCur.map(function (b) {
            return '<div class="row-item"><div class="grow"><div class="nm">' + esc(curLabel(b.label)) + '</div></div><div style="font-weight:600">' + b.value + " 件</div></div>";
          }).join("") + "</div>"
        : emptyChart("暂无币种数据")) +
      "</div>";
  }
  function viewStatsYear() {
    var year = new Date().getFullYear();
    var labels = [];
    var counts = [], faces = [], ests = [];
    for (var i = 0; i < 12; i++) { labels.push((i + 1) + "月"); counts.push(0); faces.push(0); ests.push(0); }
    state.collectibles.forEach(function (c) {
      var d = new Date(c.recordDate);
      if (d.getFullYear() === year) {
        var m = d.getMonth();
        counts[m]++; faces[m] += Number(c.faceValue) || 0; ests[m] += Number(c.estimatedValue) || 0;
      }
    });
    var series = [
      { name: "藏品数量", color: "#007aff", values: counts, axis: "left" },
      { name: "估值变化", color: "#34c759", values: ests, axis: "right" },
      { name: "面值变化", color: "#ff9500", values: faces, axis: "right" }
    ];
    return "" +
      '<div class="card"><div class="card-h"><h3>' + year + " 年度分析</h3>" +
      '<button class="btn ghost sm" data-nav="stats">' + IC.back + "返回总览</button></div>" +
      '<div class="sub">折线图展示全年藏品数量、估值、面值的变化趋势</div>' +
      '<div class="chart-box" style="margin-top:14px">' + svgLine(labels, series) + "</div>" +
      '<div class="chips" style="justify-content:center;margin-top:10px">' +
      series.map(function (s) { return '<span class="chip on" style="background:' + s.color + ";border-color:" + s.color + '">' + esc(s.name) + "</span>"; }).join("") +
      "</div></div>" +
      '<div class="card"><div class="card-h"><h3>月度明细</h3></div>' +
      '<div class="table-wrap"><table style="min-width:520px"><thead><tr><th>月份</th><th>新增数量</th><th>新增面值</th><th>新增估值</th></tr></thead><tbody>' +
      labels.map(function (l, i) { return "<tr><td>" + l + "</td><td>" + counts[i] + "</td><td>" + money(faces[i]) + "</td><td>" + money(ests[i]) + "</td></tr>"; }).join("") +
      "</tbody></table></div></div>";
  }
  function viewStatsLive() {
    var t = collectibleTotals();
    var now = Date.now();
    var last7 = state.collectibles.filter(function (c) { return now - c.createdAt < 7 * 24 * 3600 * 1000; }).length;
    var holdMark = state.marks[0];
    var holdCount = holdMark ? state.collectibles.filter(function (c) { return c.statusId === holdMark.id; }).length : 0;
    var avgEst = t.count ? Math.round(t.est / t.count) : 0;
    var maxEst = state.collectibles.reduce(function (a, c) { return Math.max(a, Number(c.estimatedValue) || 0); }, 0);
    var labels = [], data = [];
    for (var i = 5; i >= 0; i--) {
      var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i);
      labels.push((d.getMonth() + 1) + "月");
      var ym = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
      data.push(state.collectibles.filter(function (c) { return monthKey(c.recordDate) === ym; }).length);
    }
    return "" +
      '<div class="card-h" style="margin-bottom:14px"><div style="font-size:16px;font-weight:600">藏品实时统计</div>' +
      '<button class="btn ghost sm" data-nav="stats">' + IC.back + "返回总览</button></div>" +
      '<div class="stat-grid">' +
      statCard("当前藏品总数", t.count, "件", "") +
      statCard("面值实时合计", money(t.face), "", "a") +
      statCard("估值实时合计", money(t.est), "", "g") +
      "</div>" +
      '<div class="stat-grid">' +
      statCard("近 7 天新增", last7, "件", "") +
      statCard("平均估值", money(avgEst), "", "") +
      statCard("最高单件估值", money(maxEst), "", "g") +
      statCard("持有中", holdCount, "件", "") +
      "</div>" +
      '<div class="card"><div class="card-h"><h3>近 6 个月新增趋势</h3></div>' +
      '<div class="chart-box">' + svgLine(labels, [{ name: "新增数量", color: "#007aff", values: data }]) + "</div></div>";
  }

  /* =====================================================================
     SVG 图表
  ===================================================================== */
  function chartColor(i) {
    var c = ["#007aff", "#34c759", "#ff9500", "#ff3b30", "#af52de", "#5ac8fa", "#ff9f0a", "#30d158"];
    return c[i % c.length];
  }
  function emptyChart(txt) { return '<div class="empty" style="padding:40px">' + esc(txt) + "</div>"; }
  function svgDonut(items) {
    var total = items.reduce(function (a, b) { return a + b.value; }, 0) || 1;
    var size = 200, cx = 100, cy = 100, r = 72, ir = 44;
    var ang = -Math.PI / 2;
    var paths = "";
    items.forEach(function (it, i) {
      var frac = it.value / total;
      var a2 = ang + frac * Math.PI * 2;
      var large = frac > 0.5 ? 1 : 0;
      var x1 = cx + r * Math.cos(ang), y1 = cy + r * Math.sin(ang);
      var x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
      var x3 = cx + ir * Math.cos(a2), y3 = cy + ir * Math.sin(a2);
      var x4 = cx + ir * Math.cos(ang), y4 = cy + ir * Math.sin(ang);
      var col = it.color || chartColor(i);
      if (frac >= 0.9999) {
        paths += '<circle cx="' + cx + '" cy="' + cy + '" r="' + ((r + ir) / 2) + '" fill="none" stroke="' + col + '" stroke-width="' + (r - ir) + '"/>';
      } else {
        paths += '<path d="M' + x1 + " " + y1 + " A" + r + " " + r + " 0 " + large + " 1 " + x2 + " " + y2 + " L" + x3 + " " + y3 + " A" + ir + " " + ir + " 0 " + large + " 0 " + x4 + " " + y4 + ' Z" fill="' + col + '" opacity="0.92"/>';
      }
      ang = a2;
    });
    return '<svg viewBox="0 0 ' + size + " " + size + '" width="200" height="200" style="margin:0 auto">' + paths +
      '<text x="100" y="96" text-anchor="middle" font-size="22" font-weight="700" fill="currentColor">' + total + "</text>" +
      '<text x="100" y="116" text-anchor="middle" font-size="11" fill="#8e8e93">合计</text></svg>';
  }
  function svgLine(labels, series) {
    var w = Math.max(560, labels.length * 70), h = 320, pl = 56, pr = series.some(function (s) { return s.axis === "right"; }) ? 56 : 20, pt = 24, pb = 44;
    var iw = w - pl - pr, ih = h - pt - pb, n = labels.length;
    var leftArr = [], rightArr = [];
    series.forEach(function (s) { (s.axis === "right" ? rightArr : leftArr).push.apply(s.axis === "right" ? rightArr : leftArr, s.values); });
    var leftMax = Math.max(1, Math.max.apply(null, leftArr.concat([1])));
    var rightMax = Math.max(1, Math.max.apply(null, rightArr.concat([1])));
    var X = function (i) { return pl + (n <= 1 ? iw / 2 : iw * i / (n - 1)); };
    var Y = function (v, s) { var mx = s.axis === "right" ? rightMax : leftMax; return pt + ih - ih * (v / mx); };
    var grid = "";
    for (var g = 0; g <= 4; g++) {
      var y = pt + ih * g / 4;
      grid += '<line x1="' + pl + '" y1="' + y + '" x2="' + (w - pr) + '" y2="' + y + '" stroke="#c7c7cc" stroke-width="1" stroke-dasharray="3 4" opacity=".6"/>';
      grid += '<text x="' + (pl - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="10" fill="#8e8e93">' + Math.round(leftMax * (1 - g / 4)) + "</text>";
      if (pr > 30) grid += '<text x="' + (w - pr + 8) + '" y="' + (y + 4) + '" text-anchor="start" font-size="10" fill="#8e8e93">' + Math.round(rightMax * (1 - g / 4)) + "</text>";
    }
    var xlab = "";
    labels.forEach(function (l, i) { xlab += '<text x="' + X(i) + '" y="' + (h - 16) + '" text-anchor="middle" font-size="10.5" fill="#8e8e93">' + esc(l) + "</text>"; });
    var lines = "", dots = "", legend = "";
    series.forEach(function (s, si) {
      var pts = s.values.map(function (v, i) { return X(i) + "," + Y(v, s); }).join(" ");
      lines += '<polyline points="' + pts + '" fill="none" stroke="' + s.color + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>';
      dots += s.values.map(function (v, i) { return '<circle cx="' + X(i) + '" cy="' + Y(v, s) + '" r="3.2" fill="#fff" stroke="' + s.color + '" stroke-width="2"/>'; }).join("");
      legend += '<circle cx="' + (16 + si * 110) + '" cy="12" r="5" fill="' + s.color + '"/><text x="' + (26 + si * 110) + '" y="16" font-size="11.5" fill="#8e8e93">' + esc(s.name) + "</text>";
    });
    return '<svg viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '">' + grid + xlab + lines + dots + legend + "</svg>";
  }
  function svgBar(items) {
    var w = Math.max(560, items.length * 70), h = 320, pl = 56, pr = 20, pt = 24, pb = 48;
    var iw = w - pl - pr, ih = h - pt - pb;
    var vals = [];
    items.forEach(function (it) { vals.push(it.a || 0, it.b || 0); });
    var max = Math.max(1, Math.max.apply(null, vals.concat([1])));
    var bw = iw / items.length;
    var grid = "";
    for (var g = 0; g <= 4; g++) {
      var y = pt + ih * g / 4;
      grid += '<line x1="' + pl + '" y1="' + y + '" x2="' + (w - pr) + '" y2="' + y + '" stroke="#c7c7cc" stroke-width="1" stroke-dasharray="3 4" opacity=".6"/>' +
        '<text x="' + (pl - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="10" fill="#8e8e93">' + Math.round(max * (1 - g / 4)) + "</text>";
    }
    var bars = "", labs = "";
    items.forEach(function (it, i) {
      var cx = pl + bw * i + bw / 2;
      var gw = Math.min(26, bw / 2.8);
      var ha = ih * (it.a || 0) / max;
      var hb = ih * (it.b || 0) / max;
      bars += '<rect x="' + (cx - gw - 2) + '" y="' + (pt + ih - ha) + '" width="' + gw + '" height="' + ha + '" rx="2" fill="#34c759"/>';
      bars += '<rect x="' + (cx + 2) + '" y="' + (pt + ih - hb) + '" width="' + gw + '" height="' + hb + '" rx="2" fill="#ff3b30"/>';
      labs += '<text x="' + cx + '" y="' + (h - 16) + '" text-anchor="middle" font-size="10.5" fill="#8e8e93">' + esc(it.label) + "</text>";
    });
    var legend = '<circle cx="16" cy="12" r="5" fill="#34c759"/><text x="26" y="16" font-size="11.5" fill="#8e8e93">收入</text>' +
      '<circle cx="96" cy="12" r="5" fill="#ff3b30"/><text x="106" y="16" font-size="11.5" fill="#8e8e93">支出</text>';
    return '<svg viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '">' + grid + bars + labs + legend + "</svg>";
  }

  /* =====================================================================
     视图：记账（独立页面）
  ===================================================================== */
  function viewAccounting() {
    var accs = state.accounts;
    var now = new Date();
    var items = [];
    for (var i = 5; i >= 0; i--) {
      var d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      var ym = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
      var inc = 0, exp = 0;
      state.records.forEach(function (r) {
        if (monthKey(r.date) === ym) { var t = accTypeById(r.typeId); if (t && t.direction === "income") inc += Number(r.amount) || 0; else exp += Number(r.amount) || 0; }
      });
      items.push({ label: (d.getMonth() + 1) + "月", a: Math.round(inc), b: Math.round(exp), inc: inc, exp: exp });
    }
    var totalInc = items.reduce(function (s, x) { return s + x.inc; }, 0);
    var totalExp = items.reduce(function (s, x) { return s + x.exp; }, 0);
    var thisYm = monthKey(now.getTime());
    var mInc = 0, mExp = 0;
    state.records.forEach(function (r) {
      if (monthKey(r.date) === thisYm) { var t = accTypeById(r.typeId); if (t && t.direction === "income") mInc += Number(r.amount) || 0; else mExp += Number(r.amount) || 0; }
    });
    var recent = state.records.slice().sort(function (a, b) { return b.date - a.date; }).slice(0, 12);
    var recRows = recent.length ? recent.map(function (r) {
      var acc = accById(r.accountId), t = accTypeById(r.typeId);
      var isInc = t && t.direction === "income";
      return '<div class="row-item"><div class="grow"><div class="nm">' + esc(t ? t.name : "未分类") +
        ' <span style="color:' + (isInc ? "var(--green)" : "var(--red)") + ';font-weight:600">' + (isInc ? "+" : "-") + money(r.amount) + "</span></div>" +
        '<div class="meta">' + esc(acc ? acc.name : "未知账户") + " · " + fmtDateTime(r.date) + (r.note ? " · " + esc(r.note) : "") + "</div></div>" +
        '<button class="mini-del" data-del-rec="' + r.id + '">' + IC.x + "</button></div>";
    }).join("") : '<div class="empty" style="padding:24px">暂无记账记录</div>';
    var accOpts = accs.map(function (a) { return '<option value="' + a.id + '">' + esc(a.name) + "</option>"; }).join("");

    return "" +
      '<div class="card-h" style="margin-bottom:14px">' +
      '<div><div style="font-size:16px;font-weight:600">记账功能</div><div class="sub">分析每月收入与支出情况</div></div>' +
      '<button class="btn ghost sm" data-nav="accountSet">' + IC.gear + "记账设置</button></div>" +
      '<div class="stat-grid">' +
      statCard("近 6 月收入", money(totalInc), "", "g") +
      statCard("近 6 月支出", money(totalExp), "", "r") +
      statCard("本月收入", money(mInc), "", "g") +
      statCard("本月支出", money(mExp), "", "r") +
      statCard("收藏品总值", money(collectibleTotals().face), "", "a") +
      "</div>" +
      '<div class="card"><div class="card-h"><h3>月度收入 / 支出</h3></div>' +
      '<div class="chart-box">' + svgBar(items) + "</div></div>" +
      '<div class="card"><div class="card-h"><h3>新增收支记录</h3></div>' +
      (accs.length ? "" : '<div class="sub" style="margin-bottom:10px;color:var(--red)">请先在记账设置中新增账户</div>') +
      '<div class="grid3">' +
      '<div class="field"><label>账户</label><select class="inp" id="recAcc">' + accOpts + "</select></div>" +
      '<div class="field"><label>收支类型</label><select class="inp" id="recType"></select></div>' +
      '<div class="field"><label>金额</label><input class="inp" id="recAmount" inputmode="decimal" placeholder="0.00">' +
      '<div class="err-msg" id="amtErr">请输入有效的金额</div></div>' +
      "</div>" +
      '<div class="grid2">' +
      '<div class="field"><label>日期</label><input class="inp" type="datetime-local" id="recDate" value="' + fmtDateInput(now.getTime()) + '"></div>' +
      '<div class="field"><label>备注</label><input class="inp" id="recNote" placeholder="可选"></div>' +
      "</div>" +
      '<div class="btn-row" style="justify-content:flex-end"><button class="btn primary" data-add-rec>添加记录</button></div>' +
      "</div>" +
      '<div class="card-h" style="margin-bottom:12px"><h3>最近记录</h3></div>' +
      (recent.length
        ? '<div class="ios-group"><div class="ios-list">' + recRows + "</div></div>"
        : '<div class="card empty"><div>暂无记账记录</div></div>');
  }
  function refreshRecTypes() {
    var sel = $("#recType"); if (!sel) return;
    var accId = $("#recAcc") ? $("#recAcc").value : "";
    var types = state.accTypes.filter(function (t) { return t.accountId === accId; });
    sel.innerHTML = types.length
      ? types.map(function (t) { return '<option value="' + t.id + '">' + esc(t.name) + "（" + (t.direction === "income" ? "收入" : "支出") + "）</option>"; }).join("")
      : '<option value="">该账户暂无收支类型</option>';
  }
  function viewAccSettings() {
    var accs = state.accounts;
    var accBlocks = accs.map(function (a) {
      var types = state.accTypes.filter(function (t) { return t.accountId === a.id; });
      var tlist = types.length ? types.map(function (t) {
        return '<div class="row-item" style="background:var(--panel)"><span class="dot" style="background:' + (t.direction === "income" ? "var(--green)" : "var(--red)") + '"></span>' +
          '<div class="grow"><div class="nm">' + esc(t.name) + '</div><div class="meta">' + (t.direction === "income" ? "收入" : "支出") + "</div></div>" +
          '<button class="mini-del" data-del-accType="' + t.id + '">' + IC.x + "</button></div>";
      }).join("") : '<div class="sub" style="padding:6px 0">该账户暂无收支类型</div>';
      return '<div style="margin-bottom:14px;border:1px solid var(--border);border-radius:var(--radius-s);padding:12px">' +
        '<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">' +
        '<div class="grow"><b>' + esc(a.name) + "</b>" + (a.preset ? ' <span class="preset-tag">预设</span>' : "") + "</div>" +
        (a.preset ? "" : '<button class="mini-del" data-del-acc="' + a.id + '">' + IC.x + "</button>") + "</div>" +
        '<div class="ios-list" style="border:none;border-radius:0;margin:0 0 12px">' + tlist + "</div>" +
        '<div class="btn-row">' +
        '<input class="inp" data-newtype-name="' + a.id + '" placeholder="新增收支类型" style="width:150px;padding:8px 11px">' +
        '<select class="inp" data-newtype-dir="' + a.id + '" style="width:110px;padding:8px 11px"><option value="income">收入</option><option value="expense">支出</option></select>' +
        '<button class="btn primary sm" data-add-accType="' + a.id + '">新增类型</button>' +
        "</div></div>";
    }).join("");
    var recs = state.records.slice().sort(function (a, b) { return b.date - a.date; });
    var recList = recs.length ? recs.map(function (r) {
      var acc = accById(r.accountId), t = accTypeById(r.typeId); var isInc = t && t.direction === "income";
      return '<div class="row-item"><div class="grow"><div class="nm">' + esc(t ? t.name : "未分类") +
        ' <span style="color:' + (isInc ? "var(--green)" : "var(--red)") + ';font-weight:600">' + (isInc ? "+" : "-") + money(r.amount) + "</span></div>" +
        '<div class="meta">' + esc(acc ? acc.name : "未知账户") + " · " + fmtDateTime(r.date) + "</div></div>" +
        '<button class="mini-del" data-del-rec="' + r.id + '">' + IC.x + "</button></div>";
    }).join("") : '<div class="empty" style="padding:24px">暂无记录</div>';

    return "" +
      '<div class="card-h" style="margin-bottom:14px">' +
      '<div><div style="font-size:16px;font-weight:600">记账设置</div><div class="sub">独立于收藏品设置的一套记账配置</div></div>' +
      '<button class="btn ghost sm" data-nav="account">' + IC.back + "返回记账</button></div>" +
      '<div class="card"><div class="card-h"><h3>账户</h3>' +
      '<div class="btn-row"><input class="inp" id="newAccName2" placeholder="账户名称" style="width:150px">' +
      '<button class="btn primary sm" data-add-acc>新增账户</button></div></div>' +
      '<div class="sub" style="margin-bottom:10px">收支类型按账户区分，删除账户将同时删除其下类型与记录</div>' +
      '<div class="chips">' + accs.map(function (a) { return '<span class="chip">' + esc(a.name) + (a.preset ? "（预设）" : "") + "</span>"; }).join("") + "</div></div>" +
      '<div class="card"><div class="card-h"><h3>收支类型（按账户）</h3></div>' + accBlocks + "</div>" +
      '<div class="card-h" style="margin-bottom:12px"><h3>删除记账记录</h3></div>' +
      (recs.length
        ? '<div class="ios-group"><div class="ios-list" style="max-height:400px;overflow-y:auto">' + recList + "</div></div>"
        : '<div class="card empty"><div>暂无记录</div></div>');
  }

  /* =====================================================================
     导出 / 导入
  ===================================================================== */
  function download(filename, content, mime) {
    var blob = new Blob(["\ufeff" + content], { type: mime || "application/octet-stream" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a"); a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 200);
  }
  function exportData() {
    download("collection_data_" + new Date().toISOString().slice(0, 10) + ".data", JSON.stringify(state, null, 2), "application/json");
    toast("已导出 data 文件");
  }
  function exportExcel() {
    var head = ["编号", "名称", "分类", "面值", "估值", "币种", "钱币自带编号", "本系统编号", "状态", "自定义内容", "录入日期"];
    var rows = state.collectibles.map(function (c) {
      var cat = catById(c.categoryId), m = markById(c.statusId) || { name: "" };
      return [c.code, c.name, cat ? cat.name : "", c.faceValue, c.estimatedValue, c.currency, c.coinSelfCode || "", c.coinSystemCode || "", m.name, c.customContent, fmtDateTime(c.recordDate)];
    });
    var html = '<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8"></head><body><table border="1">';
    html += "<tr>" + head.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") + "</tr>";
    html += rows.map(function (r) { return "<tr>" + r.map(function (v) { return "<td>" + esc(v == null ? "" : v) + "</td>"; }).join("") + "</tr>"; }).join("");
    html += "</table></body></html>";
    download("collection_" + new Date().toISOString().slice(0, 10) + ".xls", html, "application/vnd.ms-excel");
    toast("已导出 Excel 文件");
  }
  function handleImportFile(file) {
    if (!file) return;
    var nm = file.name.toLowerCase();
    if (nm.endsWith(".xls") || nm.endsWith(".xlsx")) { toast("导入仅支持 data 文件，已拒绝 Excel 文件"); return; }
    if (!nm.endsWith(".data") && !nm.endsWith(".json")) { toast("请上传合法的 data 文件"); return; }
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var obj = JSON.parse(reader.result);
        importData(obj);
        applyTheme();
        if (!started) { started = true; $("#app").classList.add("ready"); }
        toast("数据导入成功，已覆盖更新");
        navigate("list");
      } catch (e) { toast("导入失败：文件格式不正确"); }
    };
    reader.readAsText(file);
  }

  /* =====================================================================
     本地存储层
     ---------------------------------------------------------------------
     两种模式：
       · folder  —— 桌面版 Chrome / Edge，绑定本地文件夹，实时写入
                    data.json + assets/（图片单独存文件，避免 JSON 过大）
       · browser —— Safari / 移动端等不支持直写文件夹时，降级用 IndexedDB
     句柄缓存：把 DirectoryHandle 存入 IndexedDB，刷新后可恢复权限，无需重选。
  ===================================================================== */
  var README_TXT = "收藏品管理系统 · 本地数据仓库\r\n\r\n" +
    "- data.json ：主数据文件（图片以 asset:文件名 引用 assets/ 目录）\r\n" +
    "- assets/   ：图片附件目录\r\n\r\n" +
    "请勿手动修改本目录内的文件，以免数据损坏。\r\n" +
    "跨设备迁移请在系统「设置 · 数据管理」中导出 / 导入完整数据包。";

  var store = (function () {
    var IDB_NAME = "cms_store", IDB_VER = 1, HANDLE_KEY = "dirHandle", DATA_KEY = "browserData";
    var dbPromise = null;
    var mode = "browser";      // "browser" | "folder"
    var dirHandle = null;      // folder 模式的文件夹句柄
    var pendingRestore = false;// 存在句柄但缺权限，需用户点击恢复
    var lastSyncText = "";     // 最近一次保存提示
    var ready = false, dirty = false, timer = null;

    function supportsFSA() { return typeof window.showDirectoryPicker === "function"; }

    /* ---- IndexedDB 基础读写 ---- */
    function openDB() {
      if (dbPromise) return dbPromise;
      dbPromise = new Promise(function (resolve, reject) {
        var req = indexedDB.open(IDB_NAME, IDB_VER);
        req.onupgradeneeded = function () { var db = req.result; if (!db.objectStoreNames.contains("kv")) db.createObjectStore("kv"); };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
      });
      return dbPromise;
    }
    function idbGet(key) {
      return openDB().then(function (db) {
        return new Promise(function (res, rej) {
          var r = db.transaction("kv", "readonly").objectStore("kv").get(key);
          r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); };
        });
      });
    }
    function idbSet(key, val) {
      return openDB().then(function (db) {
        return new Promise(function (res, rej) {
          var tx = db.transaction("kv", "readwrite"); tx.objectStore("kv").put(val, key);
          tx.oncomplete = function () { res(); }; tx.onerror = function () { rej(tx.error); };
        });
      });
    }
    function idbDel(key) {
      return openDB().then(function (db) {
        return new Promise(function (res, rej) {
          var tx = db.transaction("kv", "readwrite"); tx.objectStore("kv").delete(key);
          tx.oncomplete = function () { res(); }; tx.onerror = function () { rej(tx.error); };
        });
      });
    }

    /* ---- 图片 dataURL ←→ 磁盘文件 ---- */
    function dataUrlExt(d) {
      var m = /^data:image\/([a-z0-9.+-]+);base64,/i.exec(d);
      if (!m) return null; var t = m[1].toLowerCase(); if (t === "jpeg") t = "jpg"; return t;
    }
    function hashStr(s) { var h = 5381, i = s.length; while (i) h = (h * 33) ^ s.charCodeAt(--i); return (h >>> 0).toString(36); }
    function dataUrlToBlob(d) {
      var p = d.split(","); var mime = /data:([^;]+)/.exec(p[0]);
      var bin = atob(p[1]), len = bin.length, u8 = new Uint8Array(len);
      for (var i = 0; i < len; i++) u8[i] = bin.charCodeAt(i);
      return new Blob([u8], { type: mime ? mime[1] : "application/octet-stream" });
    }
    function writeFile(dir, name, content) {
      return dir.getFileHandle(name, { create: true }).then(function (fh) {
        return fh.createWritable();
      }).then(function (w) {
        return w.write(content).then(function () { return w.close(); });
      });
    }
    function readText(dir, name) {
      return dir.getFileHandle(name).then(function (fh) { return fh.getFile(); }).then(function (f) { return f.text(); });
    }
    function readDataUrl(dir, name) {
      return dir.getFileHandle(name).then(function (fh) { return fh.getFile(); }).then(function (f) {
        return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsDataURL(f); });
      });
    }

    /* 写盘：把 data: 图片抽到 assets/，JSON 内改存 asset:文件名 */
    function folderWrite(stateObj) {
      return dirHandle.getDirectoryHandle("assets", { create: true }).then(function (assets) {
        var clone = JSON.parse(JSON.stringify(stateObj));
        var arr = (clone.collectibles || []).concat(clone.trash || []);
        var writes = {};
        arr.forEach(function (c) {
          if (!c.images) return;
          c.images = c.images.map(function (src) {
            var ext = dataUrlExt(src);
            if (!ext) return src; // 远程 http(s) 图片链接原样保留
            var name = "img_" + hashStr(src) + "." + ext;
            writes[name] = src; return "asset:" + name;
          });
        });
        var names = Object.keys(writes);
        var chain = Promise.resolve();
        names.forEach(function (nm) {
          chain = chain.then(function () {
            return assets.getFileHandle(nm).then(function () { /* 已存在，跳过 */ }, function () {
              return writeFile(assets, nm, dataUrlToBlob(writes[nm]));
            });
          });
        });
        return chain.then(function () { return writeFile(dirHandle, "data.json", JSON.stringify(clone, null, 2)); })
          .then(function () { return writeFile(dirHandle, "readme.txt", README_TXT); });
      });
    }
    /* 读盘：把 asset:文件名 还原为 dataURL */
    function folderRead() {
      return readText(dirHandle, "data.json").then(function (txt) {
        var obj = JSON.parse(txt);
        var arr = (obj.collectibles || []).concat(obj.trash || []);
        var chain = Promise.resolve();
        arr.forEach(function (c) {
          if (!c.images) return;
          c.images.forEach(function (s, j) {
            if (typeof s === "string" && s.indexOf("asset:") === 0) {
              chain = chain.then(function () {
                return dirHandle.getDirectoryHandle("assets").then(function (assets) {
                  return readDataUrl(assets, s.slice(6));
                }).then(function (d) { c.images[j] = d; }, function () { c.images[j] = ""; });
              });
            }
          });
        });
        return chain.then(function () { return obj; });
      });
    }

    /* 择优采用：哪边 updatedAt 更新用哪边 */
    function adoptIfNewer(obj) {
      var res = migrate(obj);
      if (res.failed || !res.data) return false;
      var diskAt = (res.data.meta && res.data.meta.updatedAt) || 0;
      var memAt = (state && state.meta && state.meta.updatedAt) || 0;
      if (diskAt > memAt) { state = res.data; applyTheme(); render(); return true; }
      return false;
    }

    /* ---- 对外操作 ---- */
    function pickFolder() {
      if (!supportsFSA()) { toast("当前浏览器不支持本地文件夹直写"); return Promise.resolve(); }
      return window.showDirectoryPicker({ mode: "readwrite" }).then(function (handle) {
        return (handle.queryPermission({ mode: "readwrite" }) || Promise.resolve("prompt")).then(function (perm) {
          if (perm === "granted") return handle;
          return handle.requestPermission({ mode: "readwrite" }).then(function (p2) {
            if (p2 !== "granted") throw new Error("未获得写入权限");
            return handle;
          });
        });
      }).then(function (handle) {
        dirHandle = handle; mode = "folder"; pendingRestore = false;
        return idbSet(HANDLE_KEY, handle).catch(function () { });
      }).then(function () {
        // 文件夹若已有数据且较新，则采用之；否则写入当前数据
        return folderRead().catch(function () { return null; });
      }).then(function (existing) {
        if (existing) adoptIfNewer(existing);
        return folderWrite(state);
      }).then(function () {
        ready = true; refreshUI();
        toast("已连接本地文件夹，自动保存已开启");
      }).catch(function (e) {
        if (e && e.name === "AbortError") return;
        toast("连接文件夹失败：" + (e && e.message ? e.message : e));
      });
    }

    function restoreFolder() {
      var handle = null;
      return idbGet(HANDLE_KEY).then(function (h) {
        handle = h; if (!handle) return Promise.reject(new Error("nohandle"));
        return handle.queryPermission({ mode: "readwrite" }).catch(function () { return "prompt"; });
      }).then(function (perm) {
        if (perm === "granted") return "granted";
        return handle.requestPermission({ mode: "readwrite" }).catch(function () { return "denied"; });
      }).then(function (perm) {
        if (perm !== "granted") throw new Error("denied");
        dirHandle = handle; mode = "folder"; pendingRestore = false;
        return folderRead().catch(function () { return null; });
      }).then(function (existing) {
        if (existing) { adoptIfNewer(existing); return folderWrite(state); }
        return folderWrite(state);
      }).then(function () {
        ready = true; refreshUI(); return true;
      }).catch(function () { refreshUI(); return false; });
    }

    function disconnect() {
      idbDel(HANDLE_KEY).catch(function () { });
      dirHandle = null; mode = "browser"; pendingRestore = false;
      ready = true; refreshUI(); render();
      toast("已断开本地文件夹连接，切换为浏览器模式");
    }

    /* ---- 异步落盘（防抖） ---- */
    function persist() {
      if (!ready) return;
      dirty = true; clearTimeout(timer);
      timer = setTimeout(flush, 350);
    }
    function flush() {
      if (!dirty) return; dirty = false;
      var task;
      if (mode === "folder" && dirHandle) task = folderWrite(state);
      else task = idbSet(DATA_KEY, JSON.parse(JSON.stringify(state)));
      task.then(function () { lastSyncText = "已保存 " + nowHM(); refreshUI(); })
        .catch(function (e) { lastSyncText = "保存失败"; refreshUI(); toast("保存到存储失败：" + (e && e.message ? e.message : e)); });
    }
    function nowHM() { var d = new Date(), p = function (n) { return String(n).padStart(2, "0"); }; return p(d.getHours()) + ":" + p(d.getMinutes()); }

    /* ---- 初始化 ---- */
    function init() {
      ready = true;
      refreshUI();
      if (!supportsFSA()) return Promise.resolve(); // 直接保持 browser 模式
      return idbGet(HANDLE_KEY).catch(function () { return null; }).then(function (h) {
        if (!h) return null;
        // 已有句柄：先尝试静默恢复（权限可能已保留）
        return restoreFolder().then(function (ok) {
          if (!ok) { pendingRestore = true; refreshUI(); }
        });
      }).then(function () {
        if (mode === "browser") {
          return idbGet(DATA_KEY).then(function (obj) { if (obj) adoptIfNewer(obj); }).catch(function () { });
        }
      }).catch(function () { });
    }

    /* ---- UI 状态 ---- */
    function infoText() {
      if (!supportsFSA()) return { cls: "warn", text: "浏览器临时模式 · 不支持直写文件夹，请记得导出备份" };
      if (mode === "folder" && dirHandle) return { cls: "ok", text: "已连接本地文件夹：" + (dirHandle.name || "已连接") + "（自动保存中）" };
      if (pendingRestore) return { cls: "warn", text: "点击恢复文件夹读写权限，即可继续自动保存" };
      return { cls: "warn", text: "浏览器临时模式 · 未连接本地文件夹，请记得导出备份" };
    }
    function ensureBar() {
      if (document.getElementById("storeBar")) return;
      var main = document.getElementById("main"), content = document.getElementById("content");
      if (!main || !content) return;
      var bar = document.createElement("div"); bar.id = "storeBar";
      main.insertBefore(bar, content);
    }
    function refreshUI() {
      ensureBar();
      var si = infoText();
      var bar = document.getElementById("storeBar");
      if (bar) {
        bar.className = "store-bar " + si.cls;
        var act = pendingRestore ? '<button class="store-act" data-restore-folder>恢复权限</button>'
          : (supportsFSA() && mode !== "folder" ? '<button class="store-act" data-pick-folder>连接文件夹</button>'
            : '<button class="store-act" data-nav="setData">管理</button>');
        bar.innerHTML = '<span class="store-dot"></span><span class="store-text">' + esc(si.text) +
          (lastSyncText ? " · " + esc(lastSyncText) : "") + "</span>" + act;
      }
      var foot = document.querySelector(".store-foot");
      if (foot) { foot.className = "store-foot " + si.cls; foot.innerHTML = '<span class="store-dot"></span><span>' + esc(si.text) + "</span>"; }
    }
    /* 页面首次点击时，若存在待恢复句柄则请求权限 */
    function armFirstClick() {
      var once = function () {
        document.removeEventListener("click", once, true);
        if (pendingRestore) restoreFolder();
      };
      document.addEventListener("click", once, true);
    }

    return {
      init: init, persist: persist, pick: pickFolder, restore: restoreFolder, disconnect: disconnect,
      refreshUI: refreshUI, armFirstClick: armFirstClick, ensureBar: ensureBar,
      infoText: infoText, supportsFSA: supportsFSA,
      get mode() { return mode; }
    };
  })();

  /* =====================================================================
     完整数据包导出 / 导入（zip，含图片）
  ===================================================================== */
  var jszipLoading = null;
  function loadJSZip() {
    if (window.JSZip) return Promise.resolve(true);
    if (jszipLoading) return jszipLoading;
    jszipLoading = new Promise(function (resolve) {
      var s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js";
      s.onload = function () { resolve(!!window.JSZip); };
      s.onerror = function () { resolve(false); };
      document.head.appendChild(s);
    });
    return jszipLoading;
  }
  function saveBlob(filename, blob) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a"); a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 200);
  }
  function exportZip() {
    loadJSZip().then(function (ok) {
      if (!ok) { toast("打包库加载失败，已改为导出 data 文件"); exportData(); return; }
      try {
        var zip = new window.JSZip();
        var clone = JSON.parse(JSON.stringify(state));
        var assets = zip.folder("assets");
        var arr = (clone.collectibles || []).concat(clone.trash || []);
        arr.forEach(function (c) {
          if (!c.images) return;
          c.images = c.images.map(function (src) {
            var m = /^data:image\/([a-z0-9.+-]+);base64,/i.exec(src);
            if (!m) return src;
            var ext = m[1].toLowerCase(); if (ext === "jpeg") ext = "jpg";
            var h = 5381, k = src.length; while (k) h = (h * 33) ^ src.charCodeAt(--k);
            var name = "img_" + (h >>> 0).toString(36) + "." + ext;
            assets.file(name, src.split(",")[1], { base64: true });
            return "asset:" + name;
          });
        });
        zip.file("data.json", JSON.stringify(clone, null, 2));
        zip.file("readme.txt", README_TXT);
        return zip.generateAsync({ type: "blob" });
      } catch (e) { toast("导出失败：" + (e && e.message ? e.message : e)); return null; }
    }).then(function (blob) {
      if (!blob) return;
      saveBlob("collection_backup_" + new Date().toISOString().slice(0, 10) + ".zip", blob);
      toast("已导出完整数据包（含图片）");
    });
  }
  function hydrateZip(obj, zip) {
    var arr = (obj.collectibles || []).concat(obj.trash || []);
    var chain = Promise.resolve();
    arr.forEach(function (c) {
      if (!c.images) return;
      c.images.forEach(function (s, j) {
        if (typeof s === "string" && s.indexOf("asset:") === 0) {
          chain = chain.then(function () {
            var f = zip.file("assets/" + s.slice(6));
            if (!f) { c.images[j] = ""; return; }
            return f.async("base64").then(function (b64) {
              var ext = s.slice(6).split(".").pop().toLowerCase();
              var mime = ext === "jpg" || ext === "jpeg" ? "image/jpeg" : ext === "png" ? "image/png"
                : ext === "gif" ? "image/gif" : ext === "webp" ? "image/webp" : "application/octet-stream";
              c.images[j] = "data:" + mime + ";base64," + b64;
            });
          });
        }
      });
    });
    return chain.then(function () { return obj; });
  }
  function importPackage(file) {
    if (!file) return;
    if (!/\.zip$/i.test(file.name)) { handleImportFile(file); return; }
    loadJSZip().then(function (ok) {
      if (!ok) { toast("打包库加载失败，无法读取 zip"); return; }
      return window.JSZip.loadAsync(file);
    }).then(function (zip) {
      if (!zip) return;
      var entry = zip.file("data.json");
      if (!entry) { toast("压缩包内缺少 data.json"); return; }
      return entry.async("string").then(function (txt) {
        var obj = JSON.parse(txt);
        return hydrateZip(obj, zip).then(function (full) {
          var res = migrate(full);
          if (res.failed || !res.data) { toast("数据格式不正确"); return; }
          state = res.data; saveState(); applyTheme();
          if (!started) { started = true; $("#app").classList.add("ready"); }
          toast("数据包导入成功，已覆盖更新");
          navigate("list");
        });
      });
    }).catch(function (e) { toast("导入失败：" + (e && e.message ? e.message : e)); });
  }

  /* =====================================================================
     主题
  ===================================================================== */
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.settings.theme === "dark" ? "dark" : "light");
  }
  /* 登录前扫描时需要先将本地数据读入内存（不改变锁屏状态） */
  function ensureStateLoaded() {
    if (state) return true;
    var res = loadState();
    if (res && res.failed) { showRecovery(); return false; }
    applyTheme();
    return true;
  }

  /* =====================================================================
     事件绑定（委托）
  ===================================================================== */
  var afterRender = {
    add: function () { renderImages(); updateCoinUI(); },
    edit: function () { renderImages(); updateCoinUI(); },
    detail: function () {
      var c = state.collectibles.find(function (x) { return x.id === route.params.id; });
      if (c) renderCodes(c.uuid);
    },
    boxDetail: function () {
      var b = collectionById(route.params.id);
      if (b) renderCodes(b.uuid, { bc: "boxBcImg", qr: "boxQrBox" });
    },
    account: function () { refreshRecTypes(); }
  };

  var CLICK_SEL = "[data-nav],[data-cat],[data-detail],[data-edit],[data-del-col],[data-rmimg],[data-fv],[data-tmark]," +
    "[data-restore],[data-purge],[data-empty-trash],[data-del-cat],[data-del-mark],[data-add-typeMark],[data-del-typeMark],[data-del-fv],[data-add-fv]," +
    "[data-box],[data-edit-box],[data-save-box],[data-del-box],[data-trash-tab],[data-restore-box],[data-purge-box],[data-dl-svg]," +
    "[data-add-cat],[data-add-mark],[data-add-acc],[data-del-acc],[data-theme-set],[data-export],[data-import],[data-save-col]," +
    "[data-add-currency],[data-del-currency]," +
    "[data-add-rec],[data-del-rec],[data-del-accType],[data-add-accType],[data-add-setType],[data-zoom]," +
    "[data-close],[data-confirm-ok],#addImgCell,#btnUpload,#btnAddUrl," +
    "[data-pick-folder],[data-restore-folder],[data-disconnect-folder],[data-export-zip],[data-import-pkg]," +
    "[data-scan],[data-scan-box],[data-scan-live],[data-scan-album],[data-scan-manual],[data-scan-ok],#scanShot";

  document.addEventListener("click", function (e) {
    var t = e.target.closest(CLICK_SEL);
    if (!t) return;

    if (t.hasAttribute("data-nav")) {
      var v = t.getAttribute("data-nav");
      if (v === "add") formImages = [];
      navigate(v); return;
    }
    if (t.hasAttribute("data-close")) { closeModal(); return; }
    if (t.hasAttribute("data-confirm-ok")) { var fn = window.__confirmOk; closeModal(); if (fn) fn(); return; }

    if (t.hasAttribute("data-cat")) {
      listFilter.cat = t.getAttribute("data-cat");
      var c = $("#content"); c.innerHTML = '<div class="view">' + viewList() + "</div>";
      var bar = c.querySelector(".cat-bar"); if (bar) bar.scrollLeft = 0;
      return;
    }
    if (t.hasAttribute("data-detail")) { navigate("detail", { id: t.getAttribute("data-detail") }); return; }
    if (t.hasAttribute("data-edit")) { navigate("edit", { id: t.getAttribute("data-edit") }); return; }

    /* 合集 */
    if (t.hasAttribute("data-box")) { navigate("boxDetail", { id: t.getAttribute("data-box") }); return; }
    if (t.hasAttribute("data-edit-box")) { navigate("editBox", { id: t.getAttribute("data-edit-box") }); return; }
    if (t.hasAttribute("data-save-box")) { saveBox(); return; }
    if (t.hasAttribute("data-del-box")) {
      var delBoxId = t.getAttribute("data-del-box");
      var bx = collectionById(delBoxId); if (!bx) return;
      var boxCnt = collectiblesOfBox(delBoxId).length;
      confirmDialog("删除合集", "删除后该合集将进入垃圾桶，盒内 " + boxCnt + " 件收藏品会被移出合集（收藏品本身保留）。确定删除吗？", function () {
        state.collectibles.forEach(function (c) { if (c.collectionId === delBoxId) c.collectionId = ""; });
        var idx = (state.collections || []).map(function (x) { return x.id; }).indexOf(delBoxId);
        if (idx >= 0) {
          var rm = state.collections.splice(idx, 1)[0];
          rm.deletedAt = Date.now();
          state.collectionsTrash = state.collectionsTrash || [];
          state.collectionsTrash.unshift(rm);
        }
        saveState(); toast("已删除合集");
        if (route.view === "boxDetail" || route.view === "editBox" || route.view === "setBoxes") navigate("boxes"); else render();
      });
      return;
    }
    if (t.hasAttribute("data-dl-svg")) { downloadSvg(t.getAttribute("data-dl-svg"), t.getAttribute("data-dl-name")); return; }

    if (t.hasAttribute("data-del-col")) {
      var id = t.getAttribute("data-del-col");
      var col = state.collectibles.find(function (x) { return x.id === id; });
      confirmDialog("删除收藏品", "确定要将「" + esc(col ? col.code + " " + (col.name || "") : "") + "」移入垃圾桶吗？垃圾桶内可恢复，30 天后自动清除。", function () {
        state.collectibles = state.collectibles.filter(function (x) { return x.id !== id; });
        state.trash.unshift(Object.assign({}, col, { deletedAt: Date.now() }));
        saveState(); toast("已移入垃圾桶");
        if (route.view === "detail" || route.view === "edit") navigate("list"); else render();
      });
      return;
    }

    if (t.hasAttribute("data-rmimg")) { formImages.splice(Number(t.getAttribute("data-rmimg")), 1); renderImages(); return; }
    if (t.id === "addImgCell") { $("#fileInput").click(); return; }
    if (t.id === "btnUpload") { $("#fileInput").click(); return; }
    if (t.id === "btnAddUrl") {
      var u = $("#imgUrl").value.trim();
      if (!u) { toast("请填写图片 URL"); return; }
      if (formImages.length >= 25) { toast("最多上传 25 张图片"); return; }
      formImages.push(u); $("#imgUrl").value = ""; renderImages(); return;
    }
    if (t.hasAttribute("data-fv")) { $("#f_face").value = t.getAttribute("data-fv"); $("#f_face").classList.remove("err"); $("#faceErr").classList.remove("on"); return; }
    if (t.hasAttribute("data-tmark")) {
      var tmid = t.getAttribute("data-tmark");
      var tio = formTypeMarks.indexOf(tmid);
      if (tio >= 0) formTypeMarks.splice(tio, 1); else formTypeMarks.push(tmid);
      t.classList.toggle("on");
      return;
    }

    if (t.hasAttribute("data-save-col")) { saveCollectible(); return; }

    if (t.hasAttribute("data-trash-tab")) { trashTab = t.getAttribute("data-trash-tab"); render(); return; }
    if (t.hasAttribute("data-restore")) {
      var rid = t.getAttribute("data-restore");
      var it = state.trash.find(function (x) { return x.id === rid; }); if (!it) return;
      var rest = Object.assign({}, it); delete rest.deletedAt;
      state.collectibles.push(rest);
      state.trash = state.trash.filter(function (x) { return x.id !== rid; });
      saveState(); toast("已恢复"); render(); return;
    }
    if (t.hasAttribute("data-restore-box")) {
      var rbid = t.getAttribute("data-restore-box");
      var bit = (state.collectionsTrash || []).find(function (x) { return x.id === rbid; }); if (!bit) return;
      var brest = Object.assign({}, bit); delete brest.deletedAt;
      state.collections.push(brest);
      state.collectionsTrash = (state.collectionsTrash || []).filter(function (x) { return x.id !== rbid; });
      saveState(); toast("已恢复合集"); render(); return;
    }
    if (t.hasAttribute("data-purge")) {
      var pid = t.getAttribute("data-purge");
      confirmDialog("永久删除", "该操作不可恢复，确定永久删除这条收藏品吗？", function () {
        state.trash = state.trash.filter(function (x) { return x.id !== pid; }); saveState(); toast("已永久删除"); render();
      });
      return;
    }
    if (t.hasAttribute("data-purge-box")) {
      var pbid = t.getAttribute("data-purge-box");
      confirmDialog("永久删除", "该操作不可恢复，确定永久删除这个合集吗？", function () {
        state.collectionsTrash = (state.collectionsTrash || []).filter(function (x) { return x.id !== pbid; }); saveState(); toast("已永久删除"); render();
      });
      return;
    }
    if (t.hasAttribute("data-empty-trash")) {
      var emptyBox = trashTab === "box";
      confirmDialog("清空" + (emptyBox ? "合集" : "收藏品"), "确定永久删除垃圾桶内的全部" + (emptyBox ? "合集" : "收藏品") + "吗？该操作不可恢复。", function () {
        if (emptyBox) state.collectionsTrash = []; else state.trash = [];
        saveState(); toast("已清空"); render();
      });
      return;
    }

    if (t.hasAttribute("data-add-fv")) {
      var fv = $("#newFv").value.trim();
      if (!/^\d+$/.test(fv)) { toast("面值仅允许输入数字"); return; }
      if (state.faceValues.some(function (f) { return f.value === fv; })) { toast("该面值已存在"); return; }
      state.faceValues.push({ id: uid("fv"), value: fv, preset: false }); saveState(); toast("已新增面值"); render(); return;
    }
    if (t.hasAttribute("data-del-fv")) {
      var fvid = t.getAttribute("data-del-fv");
      state.faceValues = state.faceValues.filter(function (f) { return f.id !== fvid || f.preset; }); saveState(); render(); return;
    }
    if (t.hasAttribute("data-add-cat")) {
      var cname = $("#newCatName").value.trim();
      var prefix = $("#newCatPrefix").value.trim().toUpperCase();
      if (!cname) { toast("请填写分类名称"); return; }
      if (state.categories.some(function (c) { return c.name === cname; })) { toast("该分类已存在"); return; }
      if (!prefix) prefix = (cname.match(/[A-Za-z]/) ? cname.match(/[A-Za-z]/)[0].toUpperCase() : "K");
      if (state.categories.some(function (c) { return c.prefix === prefix; })) { toast("编号前缀已被占用，请更换"); return; }
      state.categories.push({ id: uid("cat"), name: cname, prefix: prefix, preset: false }); saveState(); toast("已新增分类"); render(); return;
    }
    if (t.hasAttribute("data-del-cat")) {
      var cid = t.getAttribute("data-del-cat");
      var ccat = catById(cid); if (!ccat || ccat.preset) return;
      confirmDialog("删除分类", "删除后该分类下的收藏品将归入「其他」，确定删除吗？", function () {
        var other = state.categories.find(function (c) { return c.id === "cat_other"; }) || state.categories[0];
        state.collectibles.forEach(function (c) { if (c.categoryId === cid) c.categoryId = other ? other.id : "cat_other"; });
        state.trash.forEach(function (c) { if (c.categoryId === cid) c.categoryId = other ? other.id : "cat_other"; });
        state.categories = state.categories.filter(function (c) { return c.id !== cid; });
        if (listFilter.cat === cid) listFilter.cat = "all";
        saveState(); toast("已删除分类"); render();
      });
      return;
    }
    if (t.hasAttribute("data-add-mark")) {
      var mname = $("#newMarkName").value.trim();
      var mcolor = $("#newMarkColor").value;
      if (!mname) { toast("请填写标记名称"); return; }
      if (!isValidHex(mcolor)) { toast("标记颜色无效"); return; }
      state.marks.push({ id: uid("mk"), name: mname, color: mcolor, preset: false }); saveState(); toast("已新增标记"); render(); return;
    }
    if (t.hasAttribute("data-del-mark")) {
      var mkid = t.getAttribute("data-del-mark");
      var mk = markById(mkid); if (!mk || mk.preset) return;
      var used = state.collectibles.filter(function (c) { return c.statusId === mkid; }).length;
      confirmDialog("删除标记", "该标记当前被 " + used + " 件藏品使用，删除后这些藏品将回到第一个标记。确定删除吗？", function () {
        var fb = state.marks.find(function (x) { return x.id !== mkid; });
        state.collectibles.forEach(function (c) { if (c.statusId === mkid) c.statusId = fb ? fb.id : ""; });
        state.marks = state.marks.filter(function (x) { return x.id !== mkid; }); saveState(); toast("已删除标记"); render();
      });
      return;
    }
    if (t.hasAttribute("data-add-typeMark")) {
      var tmName = $("#newTypeMarkName").value.trim();
      var tmColor = $("#newTypeMarkColor").value;
      if (!tmName) { toast("请填写类型标记名称"); return; }
      if (!isValidHex(tmColor)) { toast("标记颜色无效"); return; }
      state.typeMarks.push({ id: uid("tm"), name: tmName, color: tmColor, preset: false }); saveState(); toast("已新增类型标记"); render(); return;
    }
    if (t.hasAttribute("data-del-typeMark")) {
      var dmId = t.getAttribute("data-del-typeMark");
      var dm = typeMarkById(dmId); if (!dm || dm.preset) return;
      var usedN = state.collectibles.filter(function (c) { return (c.typeMarkIds || []).indexOf(dmId) >= 0; }).length;
      confirmDialog("删除类型标记", "该类型标记当前被 " + usedN + " 件藏品使用，删除后将从这些藏品中移除。确定删除吗？", function () {
        state.collectibles.forEach(function (c) { if (c.typeMarkIds) c.typeMarkIds = c.typeMarkIds.filter(function (x) { return x !== dmId; }); });
        state.typeMarks = state.typeMarks.filter(function (x) { return x.id !== dmId; });
        saveState(); toast("已删除类型标记"); render();
      });
      return;
    }
    if (t.hasAttribute("data-add-currency")) {
      state.currencies = state.currencies || [];
      var cuName = $("#newCurName").value.trim();
      var cuCode = ($("#newCurCode").value || "").trim().toUpperCase();
      if (!cuName) { toast("请填写币种名称"); return; }
      if (!cuCode) { toast("请填写币种代码"); return; }
      if (allCurrencies().some(function (c) { return c.name === cuName || c.code === cuCode; })) { toast("该币种已存在"); return; }
      state.currencies.push({ id: uid("cur"), name: cuName, code: cuCode }); saveState(); toast("已新增币种"); render(); return;
    }
    if (t.hasAttribute("data-del-currency")) {
      var cuId = t.getAttribute("data-del-currency");
      state.currencies = (state.currencies || []).filter(function (c) { return c.id !== cuId; });
      saveState(); toast("已删除币种"); render(); return;
    }
    if (t.hasAttribute("data-add-acc")) {
      var el = $("#newAccName") || $("#newAccName2");
      var aname = el ? el.value.trim() : "";
      if (!aname) { toast("请填写账户名称"); return; }
      if (state.accounts.some(function (a) { return a.name === aname; })) { toast("该账户已存在"); return; }
      state.accounts.push({ id: uid("acc"), name: aname, preset: false }); saveState(); toast("已新增账户"); render(); return;
    }
    if (t.hasAttribute("data-del-acc")) {
      var aid = t.getAttribute("data-del-acc");
      var acc = accById(aid); if (!acc || acc.preset) return;
      confirmDialog("删除账户", "删除账户将同时删除其下的收支类型与全部记录，确定删除吗？", function () {
        state.accounts = state.accounts.filter(function (x) { return x.id !== aid; });
        var tids = state.accTypes.filter(function (x) { return x.accountId === aid; }).map(function (x) { return x.id; });
        state.accTypes = state.accTypes.filter(function (x) { return x.accountId !== aid; });
        state.records = state.records.filter(function (r) { return tids.indexOf(r.typeId) < 0 && r.accountId !== aid; });
        saveState(); toast("已删除账户"); render();
      });
      return;
    }
    if (t.hasAttribute("data-add-accType")) {
      var accId = t.getAttribute("data-add-accType");
      var nameEl = document.querySelector('[data-newtype-name="' + accId + '"]');
      var dirEl = document.querySelector('[data-newtype-dir="' + accId + '"]');
      var tname = nameEl ? nameEl.value.trim() : "";
      var tdir = dirEl ? dirEl.value : "income";
      if (!tname) { toast("请填写收支类型名称"); return; }
      state.accTypes.push({ id: uid("at"), name: tname, accountId: accId, direction: tdir }); saveState(); toast("已新增收支类型"); render(); return;
    }
    if (t.hasAttribute("data-add-setType")) {
      var sAcc = $("#setTypeAcc").value;
      var sName = $("#setTypeName").value.trim();
      var sDir = $("#setTypeDir").value;
      if (!sAcc) { toast("请先选择账户"); return; }
      if (!sName) { toast("请填写收支类型名称"); return; }
      state.accTypes.push({ id: uid("at"), name: sName, accountId: sAcc, direction: sDir }); saveState(); toast("已新增收支类型"); render(); return;
    }
    if (t.hasAttribute("data-del-accType")) {
      var tid = t.getAttribute("data-del-accType");
      confirmDialog("删除收支类型", "删除后使用该类型的记账记录也会被移除，确定删除吗？", function () {
        state.accTypes = state.accTypes.filter(function (x) { return x.id !== tid; });
        state.records = state.records.filter(function (r) { return r.typeId !== tid; });
        saveState(); toast("已删除收支类型"); render();
      });
      return;
    }
    if (t.hasAttribute("data-theme-set")) {
      state.settings.theme = t.getAttribute("data-theme-set"); saveState(); applyTheme(); render(); return;
    }
    if (t.hasAttribute("data-export")) {
      if (t.getAttribute("data-export") === "excel") exportExcel(); else exportData(); return;
    }
    if (t.hasAttribute("data-import")) { $("#importFile").click(); return; }

    /* 本地存储 / 数据包 */
    if (t.hasAttribute("data-pick-folder")) { store.pick(); return; }
    if (t.hasAttribute("data-restore-folder")) {
      store.restore().then(function (ok) { toast(ok ? "已恢复文件夹读写权限" : "恢复失败，请重新选择文件夹"); });
      return;
    }
    if (t.hasAttribute("data-disconnect-folder")) { store.disconnect(); return; }
    if (t.hasAttribute("data-export-zip")) { exportZip(); return; }
    if (t.hasAttribute("data-import-pkg")) { $("#importPkg").click(); return; }

    /* 扫描识别 */
    if (t.hasAttribute("data-scan")) {
      if (isLocked() && !ensureStateLoaded()) return;
      openScanModal(isLocked());
      return;
    }
    if (t.hasAttribute("data-scan-box")) {
      if (isLocked() && !ensureStateLoaded()) return;
      openBoxScanModal(isLocked());
      return;
    }
    if (t.hasAttribute("data-scan-live")) { startLiveScan(); return; }
    if (t.hasAttribute("data-scan-album")) { pickAlbumScan(); return; }
    if (t.hasAttribute("data-scan-manual")) { openManualScan(scanMode === "box"); return; }
    if (t.hasAttribute("data-scan-ok")) {
      var mv = $("#scanManualInput") ? $("#scanManualInput").value.trim() : "";
      if (!mv) { toast("请输入 UUID"); return; }
      resolveScan(mv); return;
    }
    if (t.id === "scanShot") { captureFromLive(); return; }

    if (t.hasAttribute("data-add-rec")) {
      var rAcc = $("#recAcc").value;
      var rType = $("#recType").value;
      var rAmt = $("#recAmount").value.trim();
      if (!rAcc) { toast("请先选择账户"); return; }
      if (!rType) { toast("该账户暂无收支类型，请先在记账设置中新增"); return; }
      if (!/^\d+(\.\d{1,2})?$/.test(rAmt) || Number(rAmt) <= 0) { $("#recAmount").classList.add("err"); $("#amtErr").classList.add("on"); toast("请输入有效的金额"); return; }
      $("#recAmount").classList.remove("err"); $("#amtErr").classList.remove("on");
      state.records.push({
        id: uid("rec"), accountId: rAcc, typeId: rType, amount: Number(rAmt),
        date: $("#recDate").value ? new Date($("#recDate").value).getTime() : Date.now(), note: $("#recNote").value.trim()
      });
      saveState(); toast("已添加记录"); render(); return;
    }
    if (t.hasAttribute("data-del-rec")) {
      var recid = t.getAttribute("data-del-rec");
      state.records = state.records.filter(function (r) { return r.id !== recid; }); saveState(); toast("已删除记录"); render(); return;
    }
    if (t.hasAttribute("data-zoom")) { $("#lightboxImg").src = t.getAttribute("data-zoom"); $("#lightbox").classList.add("on"); return; }
  });

  document.addEventListener("input", function (e) {
    var t = e.target;
    if (t.id === "f_face") {
      var cleaned = t.value.replace(/[^\d]/g, "");
      if (cleaned !== t.value) t.value = cleaned;
      var fe = $("#faceErr"); if (fe) fe.classList.remove("on");
      t.classList.remove("err");
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target && e.target.id === "imgUrl") {
      e.preventDefault();
      var btn = $("#btnAddUrl"); if (btn) btn.click();
    }
  });

  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.id === "f_cat") updateCoinUI();
    if (t.id === "recAcc") refreshRecTypes();
    if (t.id === "fileInput") {
      var files = Array.prototype.slice.call(t.files || []);
      t.value = "";
      files.forEach(function (f) {
        if (formImages.length >= 25) { toast("最多上传 25 张图片"); return; }
        compressImage(f, function (src) { formImages.push(src); renderImages(); });
      });
    }
    if (t.id === "importFile") { handleImportFile(t.files[0]); t.value = ""; }
    if (t.id === "importPkg") { importPackage(t.files[0]); t.value = ""; }
  });

  function compressImage(file, cb) {
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 1200, w = img.width, h = img.height;
        if (w > max || h > max) { var r = Math.min(max / w, max / h); w = Math.round(w * r); h = Math.round(h * r); }
        var cv = document.createElement("canvas"); cv.width = w; cv.height = h;
        cv.getContext("2d").drawImage(img, 0, 0, w, h);
        var out; try { out = cv.toDataURL("image/jpeg", 0.78); } catch (err) { out = reader.result; }
        cb(out);
      };
      img.onerror = function () { cb(reader.result); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  document.addEventListener("click", function (e) {
    if (e.target.closest("#hamb")) {
      if ($("#sidebar").classList.contains("open")) closeSidebar(); else openSidebar();
      return;
    }
    if (e.target.closest("#scrim")) { closeSidebar(); return; }
    if (e.target.closest("#settingsBtn")) { navigate("settings"); return; }
    if (e.target.closest("#lightbox")) { $("#lightbox").classList.remove("on"); return; }
    if (e.target.closest("#mask") && e.target.id === "mask") { closeModal(); return; }
  });

  /* 移动端滑动唤出侧边栏 */
  (function swipeSidebar() {
    var sx = 0, sy = 0, tracking = false;
    document.addEventListener("touchstart", function (e) {
      var t = e.touches[0]; sx = t.clientX; sy = t.clientY;
      tracking = sx < 26 && !$("#sidebar").classList.contains("open");
    }, { passive: true });
    document.addEventListener("touchmove", function (e) {
      if (!tracking) return;
      var t = e.touches[0];
      if (t.clientX - sx > 55 && Math.abs(t.clientY - sy) < 50) { openSidebar(); tracking = false; }
    }, { passive: true });
    var ex = 0;
    document.addEventListener("touchstart", function (e) { if ($("#sidebar").classList.contains("open")) ex = e.touches[0].clientX; }, { passive: true });
    document.addEventListener("touchend", function (e) {
      if ($("#sidebar").classList.contains("open") && e.changedTouches[0].clientX - ex < -60) closeSidebar();
    }, { passive: true });
  })();

  /* =====================================================================
     锁屏
  ===================================================================== */
  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { } }
  function initLock() {
    // 锁屏注入「扫码查看」按钮：登录前也能扫描，但仅只读查看
    (function injectLockScan() {
      var lockBox = document.getElementById("lockBox");
      if (!lockBox || document.getElementById("lockScanBtn")) return;
      var btn = document.createElement("button");
      btn.id = "lockScanBtn";
      btn.className = "lock-scan";
      btn.setAttribute("data-scan", "");
      btn.innerHTML = IC.scan + "<span>扫描查看收藏品 / 合集</span>";
      lockBox.appendChild(btn);
    })();
    var tryUnlock = function () {
      var v = $("#lockInput").value;
      if (v === LOCK_CODE) {
        ssSet(SESSION_KEY, "1");
        $("#lock").classList.add("hide");
        startApp();
      } else {
        var box = $("#lockBox"); box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake");
        $("#lockErr").classList.add("on");
        $("#lockInput").value = ""; $("#lockInput").focus();
      }
    };
    $("#lockBtn").addEventListener("click", tryUnlock);
    $("#lockInput").addEventListener("keydown", function (e) { if (e.key === "Enter") tryUnlock(); });
    $("#lockInput").addEventListener("input", function () { $("#lockErr").classList.remove("on"); });
    if (ssGet(SESSION_KEY) === "1") { $("#lock").classList.add("hide"); startApp(); }
    else setTimeout(function () { $("#lockInput").focus(); }, 300);
  }

  /* =====================================================================
     启动
  ===================================================================== */
  var started = false;
  function startApp() {
    if (started) return; started = true;
    var res = loadState();
    if (res && res.failed) { showRecovery(); return; }
    applyTheme();
    purgeTrash();
    render();
    $("#app").classList.add("ready");
    // 初始化本地存储层（异步）：恢复文件夹句柄 / 读取浏览器暂存
    store.init().then(function () { store.armFirstClick(); });
  }
  function showRecovery() {
    $("#app").classList.add("ready");
    openModal(
      "<h3>数据迁移失败</h3>" +
      '<p style="color:var(--muted);font-size:13px;line-height:1.7">系统检测到本地数据版本兼容迁移失败。为保障原有数据不丢失，请上传此前导出的 data 文件进行恢复。</p>' +
      '<div class="modal-foot"><button class="btn primary" id="recoverBtn">上传 data 文件恢复</button></div>'
    );
    var btn = $("#recoverBtn");
    if (btn) btn.addEventListener("click", function () {
      var inp = document.createElement("input");
      inp.type = "file"; inp.accept = ".data,.json";
      inp.addEventListener("change", function () { if (inp.files[0]) handleImportFile(inp.files[0]); });
      inp.click();
    });
  }

  document.addEventListener("dblclick", function (e) { e.preventDefault(); }, { passive: false });

  initLock();

  window.__cms = { get state() { return state; }, APP_VERSION: APP_VERSION };
})();
