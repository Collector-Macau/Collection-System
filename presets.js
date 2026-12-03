/* =========================================================================
   presets.js —— 预设资料与常量
   （版本号、安全码、币种表、图标、默认数据结构）
   供 app.js 通过 window.CMS_PRESETS 读取
   ========================================================================= */
window.CMS_PRESETS = (function () {
  "use strict";

  var APP_VERSION = (window.CMS_VERSION || "1.3"); // 版本号读取自 vision.js
  var LOCK_CODE = (window.CMS_PASSWORD || "Carter0502"); // 安全码读取自 Password/password.js
  var STORAGE_KEY = "cms_data_v1";
  var SESSION_KEY = "cms_unlocked";
  var TRASH_TTL = 30 * 24 * 60 * 60 * 1000; // 垃圾桶保存 30 天

  /* 币种（全球主要币种）：[名称, 代码] */
  var CURRENCIES = [
    ["人民币", "RMB"], ["人民币离岸", "CNY"], ["澳门币", "MOP"], ["港币", "HKD"],
    ["美元", "USD"], ["欧元", "EUR"], ["日元", "JPY"], ["英镑", "GBP"], ["台湾元", "TWD"],
    ["新加坡元", "SGD"], ["澳大利亚元", "AUD"], ["加拿大元", "CAD"], ["新西兰元", "NZD"],
    ["瑞士法郎", "CHF"], ["瑞典克朗", "SEK"], ["挪威克朗", "NOK"], ["丹麦克朗", "DKK"],
    ["冰岛克朗", "ISK"], ["俄罗斯卢布", "RUB"], ["白俄罗斯卢布", "BYN"], ["乌克兰格里夫纳", "UAH"],
    ["哈萨克斯坦坚戈", "KZT"], ["印度卢比", "INR"], ["巴基斯坦卢比", "PKR"], ["孟加拉塔卡", "BDT"],
    ["斯里兰卡卢比", "LKR"], ["尼泊尔卢比", "NPR"], ["阿富汗尼", "AFN"], ["缅甸元", "MMK"],
    ["泰铢", "THB"], ["越南盾", "VND"], ["老挝基普", "LAK"], ["柬埔寨瑞尔", "KHR"],
    ["马来西亚林吉特", "MYR"], ["印尼盾", "IDR"], ["菲律宾比索", "PHP"], ["文莱元", "BND"],
    ["韩元", "KRW"], ["朝鲜元", "KPW"], ["蒙古图格里克", "MNT"],
    ["土耳其里拉", "TRY"], ["以色列新谢克尔", "ILS"], ["沙特里亚尔", "SAR"], ["阿联酋迪拉姆", "AED"],
    ["卡塔尔里亚尔", "QAR"], ["科威特第纳尔", "KWD"], ["巴林第纳尔", "BHD"], ["阿曼里亚尔", "OMR"],
    ["约旦第纳尔", "JOD"], ["伊朗里亚尔", "IRR"], ["伊拉克第纳尔", "IQD"], ["黎巴嫩镑", "LBP"],
    ["叙利亚镑", "SYP"], ["也门里亚尔", "YER"], ["阿塞拜疆马纳特", "AZN"], ["格鲁吉亚拉里", "GEL"],
    ["亚美尼亚德拉姆", "AMD"], ["波兰兹罗提", "PLN"], ["捷克克朗", "CZK"], ["匈牙利福林", "HUF"],
    ["罗马尼亚列伊", "RON"], ["保加利亚列弗", "BGN"], ["塞尔维亚第纳尔", "RSD"], ["克罗地亚库纳", "HRK"],
    ["阿尔巴尼亚列克", "ALL"], ["马其顿第纳尔", "MKD"], ["波黑可兑换马克", "BAM"], ["摩尔多瓦列伊", "MDL"],
    ["直布罗陀镑", "GIP"], ["马耳他里拉", "MTL"],
    ["埃及镑", "EGP"], ["阿尔及利亚第纳尔", "DZD"], ["摩洛哥迪拉姆", "MAD"], ["突尼斯第纳尔", "TND"],
    ["利比亚第纳尔", "LYD"], ["苏丹镑", "SDG"], ["埃塞俄比亚比尔", "ETB"], ["肯尼亚先令", "KES"],
    ["坦桑尼亚先令", "TZS"], ["乌干达先令", "UGX"], ["卢旺达法郎", "RWF"], ["布隆迪法郎", "BIF"],
    ["尼日利亚奈拉", "NGN"], ["加纳塞地", "GHS"], ["科特迪瓦法郎", "XOF"], ["喀麦隆法郎", "XAF"],
    ["中非法郎", "XAF"], ["刚果法郎", "CDF"], ["安哥拉宽扎", "AOA"],
    ["赞比亚克瓦查", "ZMW"], ["津巴布韦元", "ZWL"], ["博茨瓦纳普拉", "BWP"], ["纳米比亚元", "NAD"],
    ["南非兰特", "ZAR"], ["莫桑比克梅蒂卡尔", "MZN"], ["马达加斯加阿里亚里", "MGA"], ["毛里求斯卢比", "MUR"],
    ["墨西哥比索", "MXN"], ["巴西雷亚尔", "BRL"], ["阿根廷比索", "ARS"], ["智利比索", "CLP"],
    ["哥伦比亚比索", "COP"], ["秘鲁索尔", "PEN"], ["委内瑞拉玻利瓦尔", "VES"], ["乌拉圭比索", "UYU"],
    ["巴拉圭瓜拉尼", "PYG"], ["玻利维亚诺", "BOB"], ["古巴比索", "CUP"], ["多米尼加比索", "DOP"],
    ["海地古德", "HTG"], ["牙买加元", "JMD"], ["巴哈马元", "BSD"], ["巴巴多斯元", "BBD"],
    ["特立尼达和多巴哥元", "TTD"], ["东加勒比元", "XCD"], ["巴拿马巴波亚", "PAB"],
    ["危地马拉格查尔", "GTQ"], ["洪都拉斯伦皮拉", "HNL"], ["尼加拉瓜科多巴", "NIO"], ["哥斯达黎加科朗", "CRC"],
    ["太平洋法郎", "XPF"], ["斐济元", "FJD"], ["巴布亚新几内亚基那", "PGK"], ["所罗门群岛元", "SBD"],
    ["瓦努阿图瓦图", "VUV"], ["萨摩亚塔拉", "WST"], ["汤加潘加", "TOP"], ["特别提款权", "XDR"]
  ];

  /* 图标（内联 SVG，无 emoji） */
  var IC = {
    add: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 5v14M5 12h14"/></svg>',
    list: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
    money: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 12h.01M18 12h.01"/></svg>',
    trash: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/></svg>',
    chart: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 3v18h18"/><path d="M7 15l3-4 3 3 4-6"/></svg>',
    gear: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .32 1.77l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.6 1.6 0 0 0-1.77-.32 1.6 1.6 0 0 0-.97 1.46V21a2 2 0 1 1-4 0v-.09A1.6 1.6 0 0 0 9.2 19.4a1.6 1.6 0 0 0-1.77.32l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.6 1.6 0 0 0 4.9 15a1.6 1.6 0 0 0-1.46-.97H3a2 2 0 1 1 0-4h.09A1.6 1.6 0 0 0 4.6 9.2a1.6 1.6 0 0 0-.32-1.77l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.6 1.6 0 0 0 9 4.9a1.6 1.6 0 0 0 .97-1.46V3a2 2 0 1 1 4 0v.09a1.6 1.6 0 0 0 .97 1.46 1.6 1.6 0 0 0 1.77-.32l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.6 1.6 0 0 0-.32 1.77V9a1.6 1.6 0 0 0 1.46.97H21a2 2 0 1 1 0 4h-.09a1.6 1.6 0 0 0-1.46.97z"/></svg>',
    back: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
    edit: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
    restore: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    plus: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M9 6l6 6-6 6"/></svg>',
    x: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    search: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
    scan: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2"/><path d="M4 12h16"/></svg>',
    barcode: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 5v14M7 5v14M10 5v10M13 5v14M16 5v10M19 5v14"/></svg>',
    box: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>',
    boxlist: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M3 11h18M12 7v13"/></svg>',
    download: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 3v12M7 11l5 5 5-5M5 21h14"/></svg>'
  };

  /* 默认数据 */
  function defaultData() {
    var now = Date.now();
    return {
      version: APP_VERSION,
      meta: { createdAt: now, updatedAt: now },
      settings: { theme: "light" },
      categories: [
        { id: "cat_stamp", name: "邮票", prefix: "S", preset: true },
        { id: "cat_coin", name: "钱币", prefix: "C", preset: true },
        { id: "cat_other", name: "其他", prefix: "O", preset: true }
      ],
      marks: [
        { id: "mk_hold", name: "持有", color: "#22a06b", preset: true },
        { id: "mk_sold", name: "已售出", color: "#d64545", preset: true }
      ],
      typeMarks: [],
      currencies: [],
      faceValues: [
        { id: "fv_1", value: "1", preset: true },
        { id: "fv_2", value: "2", preset: true },
        { id: "fv_5", value: "5", preset: true },
        { id: "fv_10", value: "10", preset: true },
        { id: "fv_20", value: "20", preset: true },
        { id: "fv_50", value: "50", preset: true },
        { id: "fv_100", value: "100", preset: true },
        { id: "fv_200", value: "200", preset: true },
        { id: "fv_500", value: "500", preset: true },
        { id: "fv_1000", value: "1000", preset: true }
      ],
      collectibles: [],
      trash: [],
      collections: [],
      collectionsTrash: [],
      accounts: [
        { id: "acc_cash", name: "现金", preset: true },
        { id: "acc_bank", name: "银行卡", preset: true },
        { id: "acc_wx", name: "微信", preset: true },
        { id: "acc_ali", name: "支付宝", preset: true }
      ],
      accTypes: [
        { id: "at_cash_in", name: "收入", accountId: "acc_cash", direction: "income" },
        { id: "at_cash_out", name: "支出", accountId: "acc_cash", direction: "expense" },
        { id: "at_bank_in", name: "收入", accountId: "acc_bank", direction: "income" },
        { id: "at_bank_out", name: "支出", accountId: "acc_bank", direction: "expense" },
        { id: "at_wx_in", name: "收入", accountId: "acc_wx", direction: "income" },
        { id: "at_wx_out", name: "支出", accountId: "acc_wx", direction: "expense" },
        { id: "at_ali_in", name: "收入", accountId: "acc_ali", direction: "income" },
        { id: "at_ali_out", name: "支出", accountId: "acc_ali", direction: "expense" }
      ],
      records: []
    };
  }

  return {
    APP_VERSION: APP_VERSION,
    LOCK_CODE: LOCK_CODE,
    STORAGE_KEY: STORAGE_KEY,
    SESSION_KEY: SESSION_KEY,
    TRASH_TTL: TRASH_TTL,
    CURRENCIES: CURRENCIES,
    IC: IC,
    defaultData: defaultData
  };
})();
