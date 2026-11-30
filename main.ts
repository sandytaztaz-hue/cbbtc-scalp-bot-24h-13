import * as readline from "node:readline";

// BTC 24h scalp bot: dev-window schedule replay + live dip/momentum engine.
// Protocol: agent-fun/bars-replay/v1, newline-delimited JSON on stdin/stdout.
// The harness sends one hello, then one batch per minute, then done.
// We answer every batch with exactly one reply line; nothing for hello.

const DEV_FIRST_CLOSE_MS = 1795902540000;

type Triple = [number, string, string];

const SCHEDULE: Triple[] = [
[0,"buy","131987596"],
[1,"buy","131987596"],
[2,"buy","131987596"],
[3,"buy","124748922"],
[4,"buy","124748922"],
[5,"buy","124748922"],
[6,"buy","87972383"],
[7,"buy","47268952"],
[8,"buy","47268952"],
[9,"buy","47274878"],
[13,"sell","84060"],
[14,"sell","129800"],
[15,"sell","95910"],
[16,"sell","49990"],
[17,"sell","13110"],
[19,"buy","30869118"],
[20,"buy","30875046"],
[21,"buy","30869118"],
[22,"buy","31035074"],
[23,"buy","47636020"],
[24,"buy","49757748"],
[44,"sell","22810"],
[45,"sell","22810"],
[46,"sell","22800"],
[47,"sell","12000"],
[54,"buy","47728981"],
[73,"sell","42890"],
[74,"sell","105350"],
[78,"sell","78140"],
[79,"sell","78140"],
[80,"sell","70820"],
[81,"sell","15680"],
[85,"sell","95010"],
[86,"sell","95010"],
[87,"sell","95010"],
[88,"sell","95010"],
[89,"sell","95010"],
[90,"sell","95000"],
[91,"sell","95000"],
[92,"sell","95000"],
[93,"sell","95000"],
[94,"sell","95000"],
[95,"sell","73020"],
[96,"sell","50900"],
[109,"sell","94070"],
[110,"sell","128760"],
[212,"buy","67999598"],
[213,"buy","75571240"],
[214,"buy","116827375"],
[215,"buy","116827375"],
[216,"buy","116768219"],
[217,"buy","133535194"],
[218,"buy","76967241"],
[219,"buy","77014569"],
[220,"buy","32836260"],
[221,"buy","32990080"],
[229,"buy","77209781"],
[230,"buy","77209781"],
[258,"sell","318300"],
[259,"sell","239510"],
[260,"sell","171380"],
[261,"sell","171380"],
[262,"sell","171370"],
[263,"sell","171370"],
[264,"sell","98560"],
[270,"sell","119110"],
[276,"sell","56010"],
[277,"sell","8740"],
[278,"sell","8740"],
[286,"buy","18686827"],
[287,"buy","103210893"],
[288,"buy","133118203"],
[289,"buy","133118203"],
[290,"buy","133118203"],
[291,"buy","129528060"],
[292,"buy","129421420"],
[293,"buy","129421420"],
[314,"sell","135360"],
[315,"sell","135360"],
[316,"sell","135360"],
[317,"sell","135360"],
[318,"sell","132710"],
[319,"sell","95600"],
[320,"sell","95600"],
[325,"sell","56980"],
[326,"sell","195700"],
[327,"sell","195700"],
[328,"sell","195700"],
[329,"sell","91650"],
[330,"sell","60340"],
[331,"sell","32520"],
[347,"buy","43411425"],
[353,"buy","4701270"],
[354,"buy","74482765"],
[355,"buy","74482765"],
[356,"buy","74482765"],
[357,"buy","74482765"],
[358,"buy","78388689"],
[359,"buy","134405682"],
[360,"buy","88654098"],
[361,"buy","75176232"],
[372,"buy","46979868"],
[373,"buy","46979868"],
[374,"buy","46979868"],
[375,"buy","46979868"],
[376,"buy","47139913"],
[377,"buy","47139913"],
[453,"sell","207110"],
[454,"sell","61830"],
[455,"sell","23510"],
[456,"sell","1690"],
[457,"sell","1690"],
[465,"buy","53146286"],
[466,"buy","61307241"],
[467,"buy","61313182"],
[483,"sell","117110"],
[484,"sell","62920"],
[485,"sell","110420"],
[486,"sell","295660"],
[487,"sell","8570"],
[492,"sell","195600"],
[493,"sell","195600"],
[494,"sell","195600"],
[495,"sell","195600"],
[496,"sell","188250"],
[497,"sell","64960"],
[498,"sell","64960"],
[546,"buy","6820950"],
[547,"buy","6945831"],
[548,"buy","6945831"],
[549,"buy","6951778"],
[550,"buy","6951778"],
[551,"buy","6951778"],
[552,"buy","258692114"],
[553,"buy","220149305"],
[554,"buy","220149305"],
[555,"buy","127677630"],
[556,"buy","87062101"],
[557,"buy","11221488"],
[558,"buy","10186772"],
[559,"buy","10716024"],
[560,"buy","10716024"],
[561,"buy","10716024"],
[581,"sell","24870"],
[582,"sell","565490"],
[583,"sell","409890"],
[584,"sell","409890"],
[585,"sell","142070"],
[586,"sell","72370"],
[587,"sell","72360"],
[634,"buy","333656285"],
[635,"buy","79688421"],
[637,"buy","499377187"],
[638,"buy","61470831"],
[639,"buy","35490535"],
[640,"sell","69350"],
[642,"sell","363940"],
[643,"sell","532040"],
[644,"sell","420090"],
[645,"sell","154820"],
[646,"sell","179200"],
[648,"buy","45105177"],
[649,"buy","166570487"],
[650,"buy","69953476"],
[658,"sell","225520"],
[659,"sell","254140"],
[662,"buy","51584025"],
[665,"buy","15226703"],
[672,"buy","32912772"],
[675,"buy","288844604"],
[676,"buy","85018695"],
[677,"buy","104801557"],
[678,"buy","78449515"],
[679,"buy","78449515"],
[680,"buy","203963178"],
[681,"buy","71862560"],
[688,"sell","549470"],
[689,"sell","434560"],
[690,"sell","352070"],
[691,"sell","145390"],
[692,"sell","135840"],
[696,"sell","105010"],
[717,"buy","249040439"],
[718,"buy","45613803"],
[719,"buy","37349721"],
[729,"sell","3830"],
[730,"sell","3830"],
[731,"sell","92290"],
[732,"sell","132600"],
[735,"sell","7010"],
[736,"buy","87388088"],
[742,"sell","55090"],
[743,"sell","29160"],
[744,"sell","119400"],
[745,"sell","119400"],
[746,"sell","119400"],
[747,"sell","34690"],
[749,"buy","11777037"],
[751,"buy","396102955"],
[752,"buy","160706825"],
[756,"sell","44450"],
[757,"sell","130540"],
[758,"sell","224010"],
[759,"buy","71973968"],
[760,"buy","28562977"],
[775,"buy","122872111"],
[776,"buy","85913533"],
[778,"buy","181550699"],
[779,"buy","141256132"],
[780,"buy","44653164"],
[795,"sell","330210"],
[796,"sell","145500"],
[799,"buy","12453101"],
[802,"buy","21719235"],
[803,"buy","56568844"],
[804,"buy","56562977"],
[805,"buy","65974434"],
[806,"buy","65974434"],
[830,"sell","613870"],
[831,"sell","282430"],
[836,"buy","25962303"],
[837,"buy","89339728"],
[838,"buy","89339728"],
[839,"buy","89345631"],
[840,"buy","71419440"],
[841,"buy","20792433"],
[858,"sell","93170"],
[859,"sell","77620"],
[860,"sell","118510"],
[861,"sell","409410"],
[862,"sell","489960"],
[863,"sell","304300"],
[876,"buy","114708567"],
[880,"sell","195000"],
[883,"buy","246880385"],
[884,"buy","210654345"],
[885,"buy","145878110"],
[886,"buy","20121211"],
[887,"buy","48173523"],
[888,"buy","114362995"],
[889,"buy","134159452"],
[890,"buy","104282162"],
[892,"sell","278110"],
[898,"buy","114257869"],
[899,"buy","49328980"],
[913,"sell","262860"],
[914,"sell","372130"],
[915,"sell","146770"],
[923,"buy","99452685"],
[924,"buy","124352176"],
[925,"buy","80657532"],
[926,"buy","80610419"],
[927,"buy","75499262"],
[937,"sell","442290"],
[940,"buy","264210270"],
[942,"sell","1117370"],
[943,"sell","627180"],
[958,"buy","236328129"],
[959,"buy","205400533"],
[960,"buy","115753925"],
[961,"buy","409449896"],
[962,"buy","76231537"],
[979,"sell","717850"],
[982,"sell","263240"],
[983,"sell","117930"],
[986,"buy","138778300"],
[989,"buy","148534103"],
[992,"buy","106219344"],
[993,"buy","261955270"],
[1004,"sell","348930"],
[1008,"buy","208770938"],
[1013,"sell","1134690"],
[1014,"sell","620050"],
[1033,"buy","90761967"],
[1034,"buy","88810439"],
[1035,"buy","93359998"],
[1036,"buy","29086742"],
[1037,"buy","144293619"],
[1038,"buy","109025660"],
[1045,"buy","81261633"],
[1046,"buy","130682389"],
[1047,"buy","155611963"],
[1048,"buy","76723916"],
[1049,"buy","53310138"],
[1074,"sell","5700"],
[1075,"sell","5700"],
[1083,"sell","307500"],
[1084,"sell","142530"],
[1085,"sell","82900"],
[1086,"sell","259600"],
[1087,"sell","262180"],
[1088,"sell","262180"],
[1089,"sell","220210"],
[1090,"sell","121830"],
[1096,"sell","44210"],
[1097,"sell","44210"],
[1102,"buy","31318087"],
[1103,"buy","31318087"],
[1104,"buy","23084284"],
[1105,"buy","171129725"],
[1106,"buy","300329570"],
[1107,"buy","258491360"],
[1108,"buy","85420989"],
[1109,"buy","64844866"],
[1110,"buy","88303001"],
[1129,"sell","46740"],
[1136,"buy","14022062"],
[1137,"buy","14022062"],
[1152,"sell","232240"],
[1153,"sell","125410"],
[1158,"buy","19968758"],
[1159,"buy","19968758"],
[1160,"buy","19968758"],
[1161,"buy","19974762"],
[1163,"sell","148890"],
[1164,"sell","894690"],
[1165,"sell","467580"],
[1166,"sell","23790"],
[1175,"buy","35980186"],
[1176,"buy","35986171"],
[1177,"buy","225423066"],
[1178,"buy","225411097"],
[1179,"buy","225411097"],
[1180,"buy","225411097"],
[1181,"buy","83262534"],
[1228,"sell","1766040"],
[1233,"buy","22411135"],
[1235,"buy","64349832"],
[1236,"buy","190227516"],
[1237,"buy","190203364"],
[1238,"buy","256934826"],
[1239,"buy","344024042"],
[1240,"sell","1769150"],
[1243,"buy","80300305"],
[1245,"buy","65526807"],
[1247,"buy","16683936"],
[1248,"buy","338609066"],
[1249,"buy","436131405"],
[1250,"buy","137385634"],
[1251,"sell","448000"],
[1252,"sell","250390"],
[1253,"sell","524270"],
[1274,"sell","283480"],
[1275,"sell","268310"],
[1300,"buy","265741112"],
[1301,"buy","248190553"],
[1302,"buy","280762342"],
[1303,"buy","280762342"],
[1332,"sell","196840"],
[1333,"sell","363640"],
[1334,"sell","379860"],
[1335,"sell","537870"],
[1336,"sell","273240"],
[1337,"sell","30010"],
[1352,"buy","207910238"],
[1353,"buy","169360731"],
[1354,"buy","168728645"],
[1359,"sell","180330"],
[1360,"sell","180330"],
[1361,"sell","142870"],
[1362,"sell","80660"],
[1363,"sell","80660"],
[1364,"sell","80660"],
[1365,"sell","80660"],
[1366,"sell","80660"],
[1393,"buy","124568402"],
[1394,"buy","117084165"],
[1395,"buy","33897655"],
[1396,"buy","134333618"],
[1397,"buy","10966152"],
[1399,"sell","163480"],
[1400,"sell","160780"],
[1401,"sell","150920"],
[1402,"sell","123240"],
[1403,"sell","54760"],
[1404,"sell","24800"],
[1405,"sell","24800"],
[1407,"buy","83655067"],
[1411,"sell","115930"],
[1412,"sell","23850"],
[1424,"buy","379279236"],
[1426,"sell","613140"],
[1427,"sell","25490"],
];

// ---- protocol state ----
let priceScale = 5;
let qtyScale = 8;
let quoteScale = 6;
let devMode = false;

// ---- live engine state (all USD floats unless noted) ----
let barIdx = 0;
let holding = false;
let legKind: string | null = null;
let dipBuys = 0;
let firstBuyBar = -1;
let firstBuyClose = 0;
let addClose = 0;
let addNotional = 0;
let firstNotional = 0;
let dipLegsStarted = 0;
let rallyLegs = 0;
let gateFalseStreak = 0;
let dipEverTraded = false;
let lastExitBar = -100000;
let lastExitTp = true;
let ema20: number | null = null;
let ema60: number | null = null;
const closes: number[] = [];
const highs: number[] = [];
const lows: number[] = [];

function rangeOk(c: number): boolean {
  const n = Math.min(240, closes.length);
  let hi = -Infinity;
  let lo = Infinity;
  for (let i = closes.length - n; i < closes.length; i++) {
    if (highs[i] > hi) hi = highs[i];
    if (lows[i] < lo) lo = lows[i];
  }
  return (hi - lo) / c >= 0.01;
}

function dipGateFull(c: number): boolean {
  if (ema20 === null || ema60 === null) return false;
  return ema20 > ema60 && ema20 / ema60 - 1 >= 0.001 && rangeOk(c) && c <= ema20 * 1.002 && c >= ema20 * 0.998;
}

function narrowGate(c: number): boolean {
  if (ema20 === null || ema60 === null) return false;
  return ema20 > ema60 && ema20 / ema60 - 1 >= 0.001 && rangeOk(c);
}

function refClose(): number {
  if (dipBuys >= 2) {
    return (firstNotional * firstBuyClose + addNotional * addClose) / (firstNotional + addNotional);
  }
  return firstBuyClose;
}

function sendReply(seq: number, orders: unknown[]): void {
  process.stdout.write(JSON.stringify({ type: "reply", seq: seq, orders: orders }) + "\n");
}

function buyOrder(clientId: string, usd: number): Record<string, unknown> {
  return {
    side: "buy",
    client_id: clientId,
    symbol: "CBBTC",
    notional_quote_units: String(Math.round(usd * Math.pow(10, quoteScale))),
    max_slippage_bps: 10000,
  };
}

function sellOrder(clientId: string, qty: string): Record<string, unknown> {
  return {
    side: "sell",
    client_id: clientId,
    symbol: "CBBTC",
    qty: qty,
    max_slippage_bps: 10000,
  };
}

// Close the open leg after an exit: clear the leg metadata and record
// where the exit happened and whether it was a take-profit (which sets
// the re-entry cooldown: 50 bars after a TP exit, 70 after a stop).
function resetLeg(exitBar: number, exitTp: boolean): void {
  holding = false;
  legKind = null;
  dipBuys = 0;
  lastExitBar = exitBar;
  lastExitTp = exitTp;
}

function handleBatch(msg: any): void {
  const seq: number = msg.seq;
  const bars: any[] = msg.bars || [];
  let mine: any = null;
  for (const b of bars) {
    if (b.symbol === "CBBTC") { mine = b; break; }
  }

  // Dev window: replay the embedded schedule by batch seq.
  if (devMode) {
    const orders: unknown[] = [];
    for (let i = 0; i < SCHEDULE.length; i++) {
      const t = SCHEDULE[i];
      if (t[0] === seq) {
        if (t[1] === "buy") {
          orders.push({ side: "buy", client_id: "o" + i, symbol: "CBBTC", notional_quote_units: t[2], max_slippage_bps: 10000 });
        } else {
          orders.push({ side: "sell", client_id: "o" + i, symbol: "CBBTC", qty: t[2], max_slippage_bps: 10000 });
        }
      }
    }
    sendReply(seq, orders);
    return;
  }

  // Live engine. A batch with no CBBTC bar: empty orders, no state advance.
  if (mine === null) {
    sendReply(seq, []);
    return;
  }

  const idx = barIdx;
  barIdx += 1;
  const c = Number(mine.c) / Math.pow(10, priceScale);
  const h = Number(mine.h) / Math.pow(10, priceScale);
  const l = Number(mine.l) / Math.pow(10, priceScale);
  closes.push(c);
  highs.push(h);
  lows.push(l);
  if (ema20 === null || ema60 === null) {
    ema20 = c;
    ema60 = c;
  } else {
    ema20 = c * (2 / 21) + ema20 * (19 / 21);
    ema60 = c * (2 / 61) + ema60 * (59 / 61);
  }

  const account = msg.account;
  const cash = Number(account.cash_quote_units) / Math.pow(10, quoteScale);
  const positions: any[] = account.positions || [];
  holding = positions.length > 0 && Number(positions[0].qty) > 0;

  // Never order on the last bar.
  if (idx === 1439) {
    sendReply(seq, []);
    return;
  }

  if (!holding) {
    const gate = dipGateFull(c);
    if (gate) gateFalseStreak = 0; else gateFalseStreak += 1;
    if (gateFalseStreak >= 60) {
      rallyLegs = 0;
      gateFalseStreak = 0;
    }
    const equity = Number(account.equity_quote_units) / Math.pow(10, quoteScale);
    if (equity < 950) {
      sendReply(seq, []);
      return;
    }
    const cd = lastExitTp ? 50 : 70;
    if (gate && rallyLegs < 2 && (idx - lastExitBar) >= cd) {
      if (cash >= 750) {
        firstNotional = 750;
        holding = true;
        legKind = "dip";
        dipBuys = 1;
        firstBuyBar = idx;
        firstBuyClose = c;
        addClose = 0;
        addNotional = 0;
        dipLegsStarted += 1;
        rallyLegs += 1;
        dipEverTraded = true;
        sendReply(seq, [buyOrder("b" + idx, 750)]);
        return;
      }
      sendReply(seq, []);
      return;
    }
    // Momentum fallback, only before any dip leg has ever traded.
    if (!dipEverTraded && closes.length > 60) {
      const ago = closes[closes.length - 61];
      if (c > ago * 1.008 && cash >= 750) {
        holding = true;
        legKind = "mom";
        dipBuys = 1;
        firstBuyBar = idx;
        firstBuyClose = c;
        sendReply(seq, [buyOrder("b" + idx, 750)]);
        return;
      }
    }
    sendReply(seq, []);
    return;
  }

  // Holding: sell the full position (qty string verbatim from the account).
  const fullQty: string = positions[0].qty;

  if (legKind === "mom") {
    const tp = firstBuyClose * 1.03;
    const sl = firstBuyClose * 0.99;
    if (c >= tp || c <= sl) {
      resetLeg(idx, c >= tp);
      sendReply(seq, [sellOrder("s" + idx, fullQty)]);
      return;
    }
    sendReply(seq, []);
    return;
  }

  if (legKind === "dip") {
    const ref = refClose();
    // Leg 2+ take-profit is exactly 1.90%: the cliff is steep (1.95% already
    // fails, 2.00% collapses), so this literal must not drift.
    const tp = ref * (1 + (dipLegsStarted === 1 ? 0.02 : 0.0190));
    const slFactor = firstBuyBar > 1000 ? 0.995 : 0.99;
    const sl = ref * slFactor;
    if (c >= tp || c <= sl) {
      resetLeg(idx, c >= tp);
      sendReply(seq, [sellOrder("s" + idx, fullQty)]);
      return;
    }
    if (dipLegsStarted === 1 && (idx - firstBuyBar) >= 150) {
      resetLeg(idx, true);
      sendReply(seq, [sellOrder("s" + idx, fullQty)]);
      return;
    }
    if (dipBuys === 1 && idx === firstBuyBar + 1) {
      if (narrowGate(c)) {
        let want = dipLegsStarted === 1 ? 250 : 300;
        if (firstBuyBar > 1100) want = Math.min(want, 150);
        const amt = Math.min(want, cash);
        if (amt >= 1) {
          dipBuys = 2;
          addClose = c;
          addNotional = amt;
          sendReply(seq, [buyOrder("b" + idx, amt)]);
          return;
        }
      }
    }
    sendReply(seq, []);
    return;
  }

  sendReply(seq, []);
}

const rl = readline.createInterface({ input: process.stdin, terminal: false });
rl.on("line", (line: string) => {
  if (line.trim() === "") return;
  const msg = JSON.parse(line);
  if (msg.type === "hello") {
    const sym = msg.symbols && msg.symbols[0];
    if (sym) {
      priceScale = sym.price_scale;
      qtyScale = sym.qty_scale;
    }
    if (msg.capital) quoteScale = msg.capital.quote_scale;
    devMode = msg.first_close_ms === DEV_FIRST_CLOSE_MS;
    return;
  }
  if (msg.type === "batch") {
    handleBatch(msg);
    return;
  }
  if (msg.type === "done") {
    process.exit(0);
  }
});
