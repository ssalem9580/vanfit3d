import React, { useState, useEffect, useRef, useMemo } from "react";
import * as THREE from "three";
import { Info, Plus, Minus, ChevronDown, ArrowLeft, ArrowRight, X, Search, Camera, File, Zap, Snowflake, Droplets, Briefcase, Wrench, Check, Pencil } from "lucide-react";

const ORANGE = "#E85D04";
const P = {
  TRANSIT_130_LOW: [126, 70.2, 54.8, 56.9], TRANSIT_130_MED: [126, 70.2, 54.8, 72], TRANSIT_148_MED: [143.7, 70.2, 54.8, 72],
  TRANSIT_148_HIGH: [143.7, 70.2, 54.8, 81.5], TRANSIT_148_EXT_HIGH: [172.2, 70.2, 54.8, 81.5], SPRINTER_144_LOW: [133, 70, 53, 68],
  SPRINTER_144_HIGH: [133, 70, 53, 79], SPRINTER_170_HIGH: [174, 70, 53, 79], SPRINTER_170_EXT_HIGH: [189, 70, 53, 79],
  PROMASTER_136_LOW: [122.8, 75.6, 55.8, 65.4], PROMASTER_136_HIGH: [122.8, 75.6, 55.8, 76], PROMASTER_159_HIGH: [145.9, 75.6, 55.8, 76],
};
const MODELS = { Ford: ["Transit", "E-Series", "Transit Connect"], "Mercedes-Benz": ["Sprinter", "Metris", "eSprinter"], Ram: ["ProMaster"], Chevrolet: ["Express"], GMC: ["Savana"], Nissan: ["NV200"] };
const cfgLabel = (k) => { const p = k.split("_"); return `${p.includes("EXT") ? "Extended " : ""}${{ LOW: "Low", MED: "Medium", HIGH: "High" }[p[p.length - 1]]} Roof, ${p[1]}" WB`; };
const ZONES = ["Bulkhead", "Driver Side", "Passenger Side", "Floor", "Rack", "Cabin"];
const WG = "Weather Guard", MW = "Milwaukee";
// zone index, brand, SKU, name, L, W, H, lb, USD, ASIN
const CAT = [
[0,WG,"96301-3-01","Window Bulkhead",4,68.75,56,66,701],[0,WG,"96300-3-01","CabMax Composite Bulkhead",11.75,68.56,53.63,67,1192],[0,WG,"9880-3-01","Literature Holder",4.75,13,15,null,211.99],[0,"Amerex","B402","5 lb Fire Extinguisher",7.25,4.25,15.25,9.25,75],[0,"First Aid Only","90576","First Aid Cabinet",15,5.5,22.25,19.45,418.95],
[1,WG,"9344-3-03","Adjustable Shelf",42,16,44,76],[1,WG,"9334-3-03","2-Shelf Unit",42,13.5,34,48,393],[1,WG,"9374-3-03",'60" Shelf Unit',42,13.5,60,null,584],[1,WG,"9391-3-03","Heavy Duty 4-Shelf",42,16,60,104,354],[1,"Ranger Design","N4-RS48","N4 Shelving",48,16,44.5,null,777.99],[1,"Adrian Steel","HD-42SWP","4-Shelf Unit",42,14,56,null,768.99],[1,"Holman","48424","Shelf Unit",42,14,60,100,899.87],[1,WG,"9864-3-01","Refrigerant Tank Rack",13,8,48.5,null,474.07],
[2,WG,"9400-3-01","EZ-Cube",42,14,42,75.5,640],[2,"Adrian Steel","CL1860","Locker",36,18,60],[2,"Ranger Design","F5-RA72-2","Fold-Away Shelving",72,20,65,86,2141.3],[2,"Holman","43542","Workbench",42,16,37,null,904.85],[2,"Akro-Mils","10144","44-Drawer Cabinet",20,6.4,15.8,6.75,45.99],[2,"Northwest Conversions","SP-C-20","20 Gal Wheel Well Water Tank",46.5,11,16,25,299],[2,"US Cargo Control","5ft E-Track","5 ft E-Track",60,4.87,0.5,8,23.99],[2,"Keeper","05059","Cargo Bar",3,70,5,null,43.26],
[3,MW,"48-22-8425","PACKOUT Rolling Box",22.1,18.6,25.6,23.5,189.99,"B076QLC84N"],[3,MW,"48-22-8443","PACKOUT 3-Drawer",22.2,16.3,14.3,22.45,199],[3,MW,"48-22-8440","PACKOUT Crate",18.7,15.3,9.9,5.8,59.97],[3,MW,"48-22-8488","PACKOUT Work Top",23.9,15.3,2.1,5.49],[3,"DEWALT","DWST08300","ToughSystem Large Box",21.26,14.63,12.29,8.8,89],[3,"Klein","54801MB","MODbox Rolling Box",23.5,22.3,16.5,44.5,222.98],[3,WG,"312-3","PACK RAT Drawer",30,24,9.5,151,1085],[3,"Knaack","4824-KL","Jobmaster Chest",48,24,28.25,158,1030],[3,"CargoGlide","CG1000-5748","CG1000 Slide Tray",57,49.25,3.75,152,1331.39],[3,"DECKED","VF1","Drawer System",65,49.3,12,177,1599.99],[3,"BedRug","VTFT15L","VanTred Floor Liner",132.19,68.31,0.5,null,343.47],[3,"EcoFlow","DELTA 2","DELTA 2 Power Station",15.7,8.3,11,27,999],[3,"Renogy","200W Suitcase","200W Solar Suitcase",41.81,20.87,2.76,34.4,null,"B07RFQVB9M"],
[4,WG,"2271-3-01","EZGLIDE2 Drop-Down Rack",130.75,74.5,19,77,1976],[4,WG,"2102-0-01","Mounting Channel Kit",102,1.5,0.75,null,245.87],[4,"Vantech","H1753B","H1 3-Bar Rack",96,55,10,29,629],[4,"Prime Design","AAL-8011","Rear Ladder",15,5,78,18.75,689.3],[4,"JET Rack","JET-800","Interior Ladder Rack",96,13,7,7,152.2],[4,WG,"237","Conduit Carrier",121.4,11,6,34.5,597],[4,"RVZONE","LED 4-Pack","12V LED Lights",14.29,2.99,2.87,null,null,"B09QYBZRJQ"],[4,"Fiamma","F45s","F45s Awning",138,6,6,56,1449],[4,"MaxxAir","00-05100K","MaxxFan Deluxe",23.1,16.6,5,12,299.95],[4,"Buyers Products","1492138","LED Flood Light",4.76,3.16,3.6,1.5,54.99],
[5,"RAM Mounts","RAM-VB-194-SW1","No-Drill Laptop Mount",18,12,18,12.05,312.99],[5,"Console Vault","Portable Safe","Portable Safe",11,7,1.75,null,319],[5,"Slick Locks","PM-FVK-SLIDE-TK","Puck Lock Kit",12.2,6.2,4.9,null,475.99],[5,"Luverne","415100-401724","Grip Step Running Boards",98,7,2.5,null,641.95],
].map(([z, brand, sku, name, L, W, H, wt = null, price = null, asin]) => ({ id: sku, z: ZONES[z], brand, sku, name, L, W, H, wt, price, asin }));
const BY = Object.fromEntries(CAT.map((i) => [i.id, i]));
const PACKS = [
  { name: "Build from scratch", Icon: File, blurb: "Start with an empty van and add only what the job needs.", points: ["No equipment preloaded", "Add anything from the catalog in Free Play"], items: [] },
  { name: "Electrical", Icon: Zap, blurb: "Small-parts storage and ladder carrying for wire work.", points: ["Window bulkhead and fire extinguisher", "2-shelf unit with literature holder", "3-drawer tool box and interior ladder rack"], items: ["96301-3-01", "9334-3-03", "9880-3-01", "48-22-8443", "JET-800", "B402"] },
  { name: "HVAC / Mechanical", Icon: Snowflake, blurb: "Tank rack, enclosed cube storage and shelving.", points: ["Refrigerant tank rack", "EZ-Cube storage and 2-shelf unit", "Window bulkhead and fire extinguisher"], items: ["96301-3-01", "9864-3-01", "9334-3-03", "9400-3-01", "B402"] },
  { name: "Plumber / Cable", Icon: Droplets, blurb: "A workbench, shelving and roof conduit storage.", points: ["Workbench and 2-shelf unit", "Conduit carrier for long stock", "Window bulkhead and fire extinguisher"], items: ["96301-3-01", "9334-3-03", "43542", "237", "B402"] },
  { name: "Commercial", Icon: Briefcase, blurb: "Open floor with shelving and load restraint for cargo.", points: ["2-shelf unit", "E-Track rail and cargo bar", "Window bulkhead"], items: ["96301-3-01", "9334-3-03", "5ft E-Track", "05059"] },
  { name: "General service", Icon: Wrench, blurb: "All-round setup for multi-trade technicians.", points: ["2-shelf unit and 44-drawer cabinet", "PACKOUT rolling box", "Window bulkhead and fire extinguisher"], items: ["96301-3-01", "9334-3-03", "10144", "48-22-8425", "B402"] },
];
const packCart = (p) => p.items.reduce((c, id) => ({ ...c, [id]: (c[id] || 0) + 1 }), {});
const packCost = (p) => p.items.reduce((t, id) => t + (BY[id].price || 0), 0);
const STEPS = [["type", "Vehicle type"], ["model", "Vehicle model"], ["build", "Build"], ["free", "Free play"], ["quote", "Get quote"]];
const usd = (n) => (n == null ? "UNKNOWN" : "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2 }));
const link = (i, tag) => (i.asin ? `https://www.amazon.com/dp/${i.asin}?` : `https://www.amazon.com/s?k=${encodeURIComponent(i.brand + " " + i.sku)}&`) + (tag ? `tag=${encodeURIComponent(tag)}` : "");

// Stylized cab shapes (ft). p = [distance behind the nose tip, height above cargo floor]
const CABS = {
  TRANSIT: { c: 6.8, fa: 55, r: 0.35, p: [[0, 0.8], [0.5, 1.35], [2, 2.15], [4.1, 0]] },
  SPRINTER: { c: 7.4, fa: 55, r: 0.3, p: [[0, 0.5], [0.25, 1.05], [2.6, 2.05], [4.4, 0]] },
  PROMASTER: { c: 5.3, fa: 45, r: 0.08, p: [[0, 1.5], [0.35, 2], [0.9, 2.35], [2, 0]] },
  MEASURE: { c: 6.4, fa: 52, r: 0.2, p: [[0, 1], [0.4, 1.5], [1.7, 2.2], [3.5, 0]] },
};
const shape = (v) => {
  const [fam, wb] = v.key.split("_"), L = v.d[0], cab = CABS[fam], level = v.key.split("_").pop();
  const rise = fam === "MEASURE" ? 2 : { LOW: 1, MED: 4, HIGH: 6 }[level];
  const wz = fam === "MEASURE" ? L * 0.15 : -L / 2 + (+wb - cab.fa);
  return { fam, cab, rise, wz: Math.max(-L / 2 + 30, Math.min(L / 2 - 22, wz)) };
};

// Places each unit in its zone and reports fit problems (bounding boxes only)
function layout(v, cart) {
  const [L, W, WH, H] = v.d, boxes = [], warns = new Set(), cur = {}, { rise, wz } = shape(v);
  Object.entries(cart).forEach(([id, q]) => {
    const i = BY[id];
    for (let n = 0; n < q; n++) {
      const z = i.z, start = z === "Passenger Side" ? -L / 2 + 58 : -L / 2 + 12;
      const at = cur[z] ?? start;
      let x = 0, y = i.H / 2, zz = at + i.L / 2, bad = false;
      const fail = (m) => { bad = true; warns.add(`${i.name}: ${m}`); };
      if (z === "Driver Side") x = -W / 2 + i.W / 2;
      if (z === "Passenger Side") x = W / 2 - i.W / 2;
      if (z === "Bulkhead") { x = -W / 2 + i.W / 2 + (i.W > W / 2 ? 0 : (cur.bx ?? 0)); if (i.W <= W / 2) cur.bx = (cur.bx ?? 0) + i.W + 2; zz = -L / 2 + i.L / 2; y += i.W > W / 2 ? 0 : 24; }
      else if (z === "Rack") { y = H + rise + 1 + i.H / 2; x = i.W < 20 ? (i.sku.length % 2 ? 1 : -1) * (W / 2 - i.W / 2) : 0; zz = -L / 2 + i.L / 2 + n * 8; }
      else if (z === "Cabin") { zz = -L / 2 - 20 - n * 3; x = -18 + (cur.cx ?? 0); cur.cx = (cur.cx ?? 0) + i.W + 3; y += 18; }
      else if (z === "Passenger Side" && at + i.L > L / 2) { zz = -L / 2 + 8 + i.L / 2; fail("blocks the sliding door"); }
      else { cur[z] = at + i.L + 1; if (zz + i.L / 2 > L / 2) fail("runs past the rear doors"); }
      if (z !== "Rack" && z !== "Cabin") {
        if (i.H > H) fail("taller than the interior");
        if (i.W > W) fail("wider than the interior");
        const overWheel = zz + i.L / 2 > wz - 20 && zz - i.L / 2 < wz + 20;
        if (z === "Floor" && i.W > WH && overWheel) fail("too wide to sit between the wheelhouses");
        if (z.includes("Side") && overWheel && i.H > 2) { y += 11; warns.add(`${i.name}: shown raised over the wheelhouse, so check its legs and height`); if (i.H + 11 > H) fail("no headroom over the wheelhouse"); }
      }
      if (z === "Rack" && zz + i.L / 2 > L / 2 + 12) fail("overhangs the rear of the cargo area");
      boxes.push({ i, x, y, z: zz, bad });
    }
  });
  return { boxes, warns: [...warns] };
}

const COL = ["#64748b", "#3b82f6", "#14b8a6", "#f59e0b", "#8b5cf6", "#ec4899"];
const VIEWS = ["Rear Open Doors View", "Front-Side 3/4 Exterior View", "Side Cutaway Blueprint", "Aerial Top-Down Floorplan"];

// Widest clear aisle at the tightest point, and uncovered floor area (2 in grid)
function floorStats(v, boxes) {
  const [L, W, WH] = v.d, rz = shape(v).wz + L / 2, hw = (W - WH) / 2;
  const obs = boxes.filter((b) => !["Rack", "Cabin"].includes(b.i.z) && b.i.H > 1).map((b) => [b.x - b.i.W / 2, b.x + b.i.W / 2, b.z + L / 2 - b.i.L / 2, b.z + L / 2 + b.i.L / 2]);
  obs.push([-W / 2, -W / 2 + hw, rz - 20, rz + 20], [W / 2 - hw, W / 2, rz - 20, rz + 20]);
  let aisle = W, free = 0;
  for (let z = 1; z < L; z += 2) {
    let run = 0, best = 0;
    for (let x = -W / 2 + 1; x < W / 2; x += 2) {
      if (obs.some(([a, b, c, d]) => x > a && x < b && z > c && z < d)) run = 0;
      else { run += 2; free += 4; best = Math.max(best, run); }
    }
    aisle = Math.min(aisle, best);
  }
  return { aisle: Math.round(aisle), sqft: (free / 144).toFixed(1) };
}

function Scene({ van, boxes, view, zone, onZone, show, xray, bg, photo, passenger, thumb }) {
  const [L, W, WH, H] = van.d, { fam, cab, rise, wz } = shape(van);
  const rz = wz + L / 2, fz = fam === "MEASURE" ? -cab.fa : rz - +van.key.split("_")[1];
  const nose = -cab.c * 12, top = Math.min(H + 2, 61), roof = H + rise, hw = (W - WH) / 2, door = [8, 8 + Math.min(50, L * 0.4)];
  const prof = [[0, -16], [nose, -16], ...cab.p.map(([d, y]) => [nose + d * 12, y ? y * 12 : top]), [-18, top], [0, roof], [L, roof], [L, -16]];
  const rearV = view === VIEWS[0], front = view === VIEWS[1], side = view === VIEWS[2], plan = view === VIEWS[3], persp = rearV || front;
  const flip = passenger ? -1 : 1;
  const C = rearV ? [0, H * 1.25 + 12, L + 230] : [-(W * 2 + 170), H * 1.3 + 25, nose - 190];
  const T = rearV ? [0, H * 0.4, L * 0.4] : [0, H * 0.35, (nose + L) / 2];
  const sub = (a, b) => a.map((n, k) => n - b[k]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => a.map((n) => n / Math.hypot(...a));
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const f = unit(sub(T, C)), r = unit(cross(f, [0, 1, 0])), u = cross(r, f);
  const raw = ([x, y, z]) => { if (persp) { const d = sub([x, y, z], C), k = dot(d, f); return [dot(d, r) / k, -dot(d, u) / k]; } return plan ? [z, x] : [z * flip, -y]; };
  let ext = [];
  [-W / 2, W / 2].forEach((x) => [0, L].forEach((z) => [-25, roof].forEach((y) => ext.push([x, y, z]))));
  if (rearV) ext.push([-W, 0, L], [W, 0, L], [0, roof + 16, L]);
  else if (plan) ext.push([-W, 0, L + W / 2 + 12], [W, 0, L + W / 2 + 12], [0, 0, nose - 8]);
  else ext.push([-W / 2, -25, nose], [W / 2, -25, nose], [0, roof + 20, L + 15], ...(side ? [[0, -42, L]] : []));
  const xs = ext.map((p) => raw(p)[0]), ys = ext.map((p) => raw(p)[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  const k = Math.min(730 / w, 440 / h);
  const P = (p) => { const [a, b] = raw(p); return [35 + (730 - w * k) / 2 + (a - x0) * k, 30 + (440 - h * k) / 2 + (b - y0) * k]; };
  const poly = (pts, fill, o = 1, key, stroke = "#64748b", dash) => <polygon key={key} points={pts.map((p) => P(p).join(",")).join(" ")} fill={fill} fillOpacity={o} stroke={stroke} strokeWidth="1.1" strokeLinejoin="round" strokeDasharray={dash} />;
  const line = (a, b, c = "#94a3b8", sw = 1.2, key) => <line key={key} x1={P(a)[0]} y1={P(a)[1]} x2={P(b)[0]} y2={P(b)[1]} stroke={c} strokeWidth={sw} />;
  const text = (p, s, dy = 0) => { if (thumb) return null; const [x, y] = P(p); return <text x={x} y={y + dy} textAnchor="middle" fontSize="15" fontWeight="600" fill="#0f172a" stroke="#fff" strokeWidth="4" paintOrder="stroke">{s}</text>; };
  const dim = (a, b, s) => thumb ? null : <g>{line(a, b, ORANGE, 2)}{[a, b].map((p, n) => <circle key={n} cx={P(p)[0]} cy={P(p)[1]} r="3.5" fill={ORANGE} />)}{text(a.map((n, j) => (n + b[j]) / 2), s, -7)}</g>;
  const rect = (z, x1, x2, y1, y2) => [[x1, y1, z], [x2, y1, z], [x2, y2, z], [x1, y2, z]];
  const slab = (x, z1, z2, y1, y2) => [[x, y1, z1], [x, y1, z2], [x, y2, z2], [x, y2, z1]];

  const cuboid = (x1, x2, y1, y2, z1, z2, fill, key, o = 1) => {
    const xf = persp ? (C[0] > (x1 + x2) / 2 ? x2 : x1) : 0, zf = C[2] > (z1 + z2) / 2 ? z2 : z1;
    const topF = [[x1, y2, z1], [x2, y2, z1], [x2, y2, z2], [x1, y2, z2]];
    const faces = persp ? [[topF, 0], [rect(zf, x1, x2, y1, y2), 0.12], [slab(xf, z1, z2, y1, y2), 0.25]] : plan ? [[topF, 0]] : [[slab(0, z1, z2, y1, y2), 0]];
    return <g key={key}>{faces.map(([pts, s], n) => <g key={n}>{poly(pts, fill, o)}{s > 0 && poly(pts, "#000", s * o, "s", "none")}</g>)}</g>;
  };
  const gear = boxes.filter((b) => !side || b.i.z !== (passenger ? "Driver Side" : "Passenger Side"))
    .map((b, n) => ({ ...b, n, lz: b.z + L / 2 })).sort((a, b) => (persp ? dot(sub([b.x, b.y, b.lz], C), f) - dot(sub([a.x, a.y, a.lz], C), f) : a.y - b.y))
    .map((b) => cuboid(b.x - b.i.W / 2, b.x + b.i.W / 2, b.y - b.i.H / 2, b.y + b.i.H / 2, b.lz - b.i.L / 2, b.lz + b.i.L / 2, b.bad ? "#dc2626" : COL[ZONES.indexOf(b.i.z)], b.n, b.i.z === zone ? 1 : 0.8));
  const wheel = (x, z, key) => <g key={key}>{[[14, "#111827"], [8.5, "#cbd5e1"], [3, "#475569"]].map(([rad, c]) => poly(Array.from({ length: 24 }, (_, n) => [x, -11 + rad * Math.sin(n / 3.82), z + rad * Math.cos(n / 3.82)]), c, 1, c, "none"))}</g>;
  const paint = xray ? 0.18 : 1;

  let art;
  if (side) {
    art = <>
      {line([0, -25, nose - 5], [0, -25, L + 15], "#94a3b8", 2)}
      {poly(prof.map(([z, y]) => [0, y, z]), "#e2e8f0", xray ? 0.25 : 0.8)}
      {poly(slab(0, 0, L, 0, H), "#f8fafc", 0.95)}
      {[1, 2, 3, 4, 5].map((n) => line([0, 0, n * L / 6], [0, H, n * L / 6], "#cbd5e1", 2, n))}
      {passenger && <>{poly(slab(0, door[0], door[1], 0, H - 5), ORANGE, 0.12, "d", ORANGE, "7 5")}{text([0, H * 0.75, (door[0] + door[1]) / 2], "Sliding door: keep clear")}</>}
      {poly(slab(0, rz - 20, rz + 20, 0, 11), "#94a3b8")}
      {gear}
      {[fz, rz].map((z) => wheel(0, z, z))}
      {dim([0, roof + 10, 0], [0, roof + 10, L], `${L}" cargo length`)}
      {dim([0, 0, L + 8], [0, H, L + 8], `${H}"`)}
      {dim([0, 11, rz], [0, H, rz], `~${(H - 11).toFixed(1)}" over wheelhouse`)}
      {dim([0, -36, rz - 20], [0, -36, rz + 20], `~40" wheelhouse`)}
    </>;
  } else {
    const st = floorStats(van, boxes), tip = cab.r * 60;
    art = <>
      {poly([[-W / 2, 0, L], [-W / 2, 0, nose + tip], [-W / 2 + tip, 0, nose], [W / 2 - tip, 0, nose], [W / 2, 0, nose + tip], [W / 2, 0, L]], "#e2e8f0", xray ? 0.3 : 1)}
      {poly([[-W / 2, 0, 0], [W / 2, 0, 0], [W / 2, 0, L], [-W / 2, 0, L]], "#fff")}
      {[-1, 1].map((s) => cuboid(s * W / 2, s * (W / 2 - hw), 0, 1, rz - 20, rz + 20, "#cbd5e1", "w" + s))}
      {gear}
      {poly([[W / 2, 0, door[0]], [W / 2 + 10, 0, door[0]], [W / 2 + 10, 0, door[1]], [W / 2, 0, door[1]]], ORANGE, 0.2, "d", ORANGE, "6 4")}
      {[-1, 1].map((s) => <polyline key={s} fill="none" stroke={ORANGE} strokeDasharray="6 5" points={Array.from({ length: 13 }, (_, n) => P([s * (W / 2 - (W / 2) * Math.cos(n * Math.PI / 12)), 0, L + (W / 2) * Math.sin(n * Math.PI / 12)]).join(",")).join(" ")} />)}
      {dim([-WH / 2, 0, rz], [WH / 2, 0, rz], `${WH}" between wheelhouses`)}
      {text([W / 2 + 34, 0, L / 2], `${st.aisle}" tightest aisle, ${st.sqft} sq ft open floor`)}
      {text([0, 0, L + W / 2 + 8], `Rear door swing ~${Math.round(W / 2)}" (approx.)`)}
    </>;
  }
  const spots = [[0, H * 0.3, 0], [-W / 2, H * 0.45, L * 0.55], [W / 2, H * 0.45, L * 0.55], [0, 1, L * 0.65], [0, roof + 14, L * 0.6], [-W * 0.2, H * 0.68, -20]];
  if (plan) { spots[1] = [-W / 2, 0, L * 0.3]; spots[2] = [W / 2, 0, L * 0.3]; spots[3] = [0, 0, L * 0.5]; spots[4] = [0, 0, L * 0.85]; }
  const floorY = plan ? 250 : P([0, -25, rearV ? L : L / 2])[1];
  return (
    <svg viewBox="0 0 800 520" className="w-full h-auto block" aria-label={`${view} of ${van.title}`}>
      <defs>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#475569" /><stop offset="1" stopColor="#cbd5e1" /></linearGradient>
        <linearGradient id="wall"><stop stopColor="#f1f5f9" /><stop offset="1" stopColor="#cbd5e1" /></linearGradient>
        <linearGradient id="bay" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#94a3b8" /><stop offset="0.5" stopColor="#e2e8f0" /><stop offset="1" stopColor="#cbd5e1" /></linearGradient>
        <radialGradient id="shadow"><stop stopColor="#0f172a" stopOpacity="0.4" /><stop offset="1" stopColor="#0f172a" stopOpacity="0" /></radialGradient>
      </defs>
      {!photo && <>
        <rect width="800" height="520" fill={bg ? "url(#bay)" : "#fff"} />
        {bg && [40, 190, 340, 490, 640].map((x) => <rect key={x} x={x} y="30" width="70" height="200" rx="6" fill="#fff" opacity="0.45" />)}
        <ellipse cx="400" cy={floorY} rx="385" ry={plan ? 250 : 70} fill="#f1f5f9" stroke="#cbd5e1" />
        {!plan && <ellipse cx="400" cy={floorY} rx="270" ry="34" fill="url(#shadow)" />}
      </>}
      {art}
      {show && !thumb && ZONES.map((z, n) => { if (side && z === (passenger ? "Driver Side" : "Passenger Side")) return null; const [x, y] = P(spots[n]), on = zone === z; return (
        <g key={z} role="button" tabIndex={0} aria-label={z} style={{ cursor: "pointer" }} onClick={() => onZone(z)} onKeyDown={(e) => e.key === "Enter" && onZone(z)}>
          <title>{z}</title>
          {on && <circle cx={x} cy={y} r="24" fill="#dc2626" opacity="0.3" />}
          <rect x={x - 14} y={y - 14} width="28" height="28" rx="5" fill="#dc2626" stroke="#fff" strokeWidth="2" />
          <path d={`M${x - 7} ${y}H${x + 7}M${x} ${y - 7}V${y + 7}`} stroke="#fff" strokeWidth="3.5" />
          {on && text(spots[n], z, 37)}
        </g>); })}
    </svg>
  );
}

// make = profile key (it carries make, wheelbase and roof height)
function buildDetailedVanMesh(make, lengthIn, widthIn, wheelhouseIn, heightIn, colorHex, isTransparent) {
  const van = { key: make, d: [lengthIn, widthIn, wheelhouseIn, heightIn] };
  const [L, W, WH, H] = van.d.map((n) => n / 12), { fam, cab, rise, wz } = shape(van), wheels = [];
  const b = -L / 2, nose = b - cab.c, G = -2.1, rz = wz / 12, R = 1.35;
  const fz = fam === "MEASURE" ? nose + 2.2 : rz - +van.key.split("_")[1] / 12;
  const top = Math.min(H + 0.15, 5.1), roof = Math.max(H + rise / 12, H + 0.12), sr = fam === "PROMASTER" ? 0.3 : 0.75;
  const g = new THREE.Group(), shell = [];
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.15, side: THREE.DoubleSide, ...o });
  const skinned = (m, base = 1, xr = 0.22) => { shell.push({ m, base, xr }); m.transparent = true; m.opacity = isTransparent ? xr : base; return m; };
  const paint = skinned(new THREE.MeshPhysicalMaterial({ color: colorHex, metalness: 0.2, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.25, side: THREE.DoubleSide }));
  const panel = skinned(std(new THREE.Color(colorHex).multiplyScalar(0.92))), glass = skinned(std("#1e293b", { roughness: 0.1, metalness: 0.6 }), 0.82, 0.15);
  const black = std("#1f2937", { roughness: 0.8 }), chrome = std("#cbd5e1", { metalness: 0.8, roughness: 0.3 }), grey = std("#94a3b8"), rib = std("#cbd5e1"), seat = std("#64748b", { roughness: 0.9 }), lamp = std("#fef9c3", { emissive: "#666040" }), red = std("#b91c1c", { emissive: "#3b0000" });
  const add = (geo, m, x = 0, y = 0, z = 0, p = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const box = (w, h, l, x, y, z, m, p) => add(new THREE.BoxGeometry(w, h, l), m, x, y, z, p);
  const ext = (sh, depth, bev) => new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 4, curveSegments: 32 });
  // rounded-corner polygon
  const poly = (pts, r) => {
    const s = new THREE.Shape(), v = pts.map((p) => new THREE.Vector2(...p));
    v.forEach((p, i) => { const a = v[(i + v.length - 1) % v.length], c = v[(i + 1) % v.length]; const q = (o) => p.clone().lerp(o, Math.min(0.45, r / p.distanceTo(o))); const p1 = q(a), p2 = q(c); i ? s.lineTo(p1.x, p1.y) : s.moveTo(p1.x, p1.y); s.quadraticCurveTo(p.x, p.y, p2.x, p2.y); });
    return s;
  };
  // flat panel in the side (z,y) plane at a given x
  const sidePanel = (sh, x, m, t = 0.05, bev = 0.05, p) => { const geo = ext(sh, t, bev); geo.rotateY(-Math.PI / 2); geo.translate(t / 2, 0, 0); return add(geo, m, x, 0, 0, p); };
  const face = (w, h, x, y, z, m, t = 0.06, r = 0.2, p) => { const geo = ext(poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], r), t, 0.03); geo.translate(0, 0, -t / 2); return add(geo, m, x, y, z, p); };
  const wallShape = (z0, z1, y1, axle) => {
    const s = new THREE.Shape(); s.moveTo(z0, -1.3);
    if (axle > z0 + R && axle < z1 - R) { s.lineTo(axle - R, -1.3); s.absarc(axle, -1.0, R, Math.PI, 0, true); s.lineTo(axle + R, -1.3); }
    s.lineTo(z1, -1.3); s.lineTo(z1, y1); s.lineTo(z0, y1); return s;
  };

  // hollow cab: side panels plus hood, windshield and roof skins
  const line = cab.p.map(([d, y]) => [nose + d, y || top]);
  const cowl = line.length - 2;
  const skin = (pts, m) => add((() => { const geo = ext(poly([...pts, ...pts.slice().reverse().map(([z, y]) => [z + 0.03, y - 0.1])], 0.12), W + 0.05, 0.08); geo.rotateY(-Math.PI / 2); geo.translate((W + 0.05) / 2, 0, 0); return geo; })(), m);
  skin([[nose, -0.6], ...line.slice(0, cowl + 1)], paint);
  skin([line[cowl], line[cowl + 1]], glass);
  skin([line[cowl + 1], [b - 1.8, top], [b, roof]], paint);
  const sideProfile = () => { const s = new THREE.Shape(); s.moveTo(nose, -1.3); s.lineTo(fz - R, -1.3); s.absarc(fz, -1.0, R, Math.PI, 0, true); s.lineTo(b, -1.3); s.lineTo(b, roof - 0.1); s.lineTo(b - 1.8, top); line.slice().reverse().forEach((p) => s.lineTo(...p)); return s; };
  const [c0, c1] = [line[cowl], line[cowl + 1]];
  [-1, 1].forEach((s) => {
    sidePanel(sideProfile(), s * (W / 2 + 0.04), paint, 0.06, 0.08);
    sidePanel(poly([[c0[0] + 0.45, 2.3], [b - 0.45, 2.3], [b - 0.45, top - 0.3], [c1[0] + 0.15, top - 0.3]], 0.3), s * (W / 2 + 0.16), glass, 0.02, 0.02);
    box(0.8, 0.1, 0.12, s * (W / 2 + 0.5), 2.2, c0[0] + 0.4, black); face(0.3, 0.95, s * (W / 2 + 0.95), 2.45, c0[0] + 0.4, black, 0.35, 0.14);
    // seats
    face(1.35, 0.35, s * W / 4, 0.75, b - 1.3, seat, 0.9, 0.15); face(1.3, 1.7, s * W / 4, 1.7, b - 0.75, seat, 0.25, 0.4); face(0.7, 0.45, s * W / 4, 2.85, b - 0.72, seat, 0.2, 0.2); [-0.62, 0.62].forEach((k) => face(0.2, 1.3, s * W / 4 + k, 1.6, b - 0.92, seat, 0.2, 0.1));
  });
  box(W - 0.3, 0.55, 0.6, 0, 1.5, c0[0] + 0.55, black);
  add(new THREE.TorusGeometry(0.5, 0.07, 10, 32), black, -W / 4, 2.0, c0[0] + 1.15).rotation.x = -0.45;

  // make-specific face
  const front = nose - 0.16, hx = W / 2 - 0.55;
  const amber = std("#f59e0b", { emissive: "#4a2c00" }), dark = std("#0b1220", { roughness: 0.4 });
  if (fam === "TRANSIT") {
    add(ext(poly([[-1.25, 0.82], [1.25, 0.82], [1.7, 0.45], [1.25, -0.55], [-1.25, -0.55], [-1.7, 0.45]], 0.12), 0.06, 0.04), dark, 0, 0, front);
    for (let row = 0; row < 7; row++) for (let n = -6; n <= 6; n++) { const x = n * 0.2 + (row % 2) * 0.1; if (Math.abs(x) < 1.15) add(new THREE.TorusGeometry(0.085, 0.012, 4, 6), black, x, -0.4 + row * 0.18, front - 0.07); }
    [-0.2, 0.15, 0.5].forEach((y) => box(2.4 + y, 0.07, 0.05, 0, y, front - 0.11, chrome));
    [-1, 1].forEach((s) => { face(0.46, 1.2, s * (hx + 0.12), 0.9, front + 0.03, lamp, 0.1, 0.2).rotation.z = -s * 0.38; face(0.28, 0.35, s * (hx - 0.08), 0.42, front - 0.05, amber, 0.08, 0.1); });
  } else if (fam === "SPRINTER") {
    face(W * 0.62, 0.95, 0, 0.02, front, dark, 0.06, 0.35); [-0.27, 0.02, 0.31].forEach((y) => box(W * 0.57, 0.09, 0.05, 0, y, front - 0.07, chrome));
    add(new THREE.TorusGeometry(0.34, 0.05, 12, 48), chrome, 0, 0.02, front - 0.14);
    [-1, 1].forEach((s) => {
      face(1.1, 0.36, s * hx, 0.65, front + 0.03, lamp, 0.08, 0.16).rotation.z = s * 0.28;
      [-0.22, 0.2].forEach((k) => (add(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 24), chrome, s * hx + k, 0.65 + s * k * 0.28, front - 0.06).rotation.x = Math.PI / 2));
      for (let n = 0; n < 3; n++) { const [z0, y0] = line[1], [z1, y1] = line[2], k = 0.35 + n * 0.12; box(0.8, 0.03, 0.08, s * W * 0.25, y0 + (y1 - y0) * k + 0.11, z0 + (z1 - z0) * k, black); }
    });
  } else if (fam === "PROMASTER") {
    face(W * 0.76, 0.9, 0, -0.05, front, dark, 0.06, 0.3);
    [-0.25, 0.2].forEach((y) => box(W * 0.72, 0.07, 0.05, 0, y, front - 0.08, chrome)); box(W * 0.72, 0.13, 0.06, 0, -0.03, front - 0.09, chrome); box(0.14, 0.9, 0.06, 0, -0.05, front - 0.09, chrome);
    [-1, 1].forEach((s) => { face(1.35, 0.42, s * (hx - 0.2), 1.18, front + 0.02, lamp, 0.1, 0.18).rotation.z = s * 0.14; face(0.35, 0.3, s * (hx + 0.3), 1.2, front - 0.04, amber, 0.06, 0.08); });
  } else {
    face(W * 0.7, 0.75, 0, 0, front, dark, 0.06, 0.3); box(W * 0.66, 0.08, 0.05, 0, 0, front - 0.08, chrome);
    [-1, 1].forEach((s) => face(0.9, 0.42, s * (hx - 0.1), 0.65, front + 0.02, lamp));
  }
  face(W + 0.35, 0.75, 0, -0.95, nose, black, 0.3, 0.3);
  if (fam === "PROMASTER") [-1, 1].forEach((s) => face(0.9, 0.22, s * W * 0.33, -1.02, nose - 0.2, grey, 0.04, 0.08)); face(W + 0.3, 0.4, 0, -1.1, L / 2 + 0.15, black, 0.25, 0.15);

  // cargo floor, walls, ribs, recessed panels
  box(W, 0.14, L, 0, -0.08, 0, grey);
  for (let x = -W / 2 + 0.5; x < W / 2; x += 0.6) box(0.05, 0.03, L, x, 0.005, 0, black);
  const gap = Math.min(50 / 12, L * 0.4), gz = b + 0.7, wallTop = H - 0.45;
  const walls = [[-1, b, L / 2], [1, b, gz], [1, gz + gap, L / 2]];
  walls.forEach(([s, z0, z1]) => {
    sidePanel(wallShape(z0, z1, wallTop, rz), s * (W / 2 + 0.05), paint);
    const n = Math.floor((z1 - z0) / 2.6);
    for (let i = 0; i < n; i++) { const len = (z1 - z0) / n; sidePanel(poly([[z0 + i * len + 0.25, 0.75], [z0 + (i + 1) * len - 0.25, 0.75], [z0 + (i + 1) * len - 0.25, wallTop - 0.3], [z0 + i * len + 0.25, wallTop - 0.3]], 0.3), s * (W / 2 + 0.15), panel, 0.02, 0.03); }
  });
  for (let z = b; z <= L / 2 + 0.01; z += L / 5) [-1, 1].forEach((s) => (s < 0 || z < gz || z > gz + gap) && box(0.1, wallTop, 0.14, s * (W / 2 - 0.04), wallTop / 2, z, rib));
  // upper creases start at the windshield base; low rails stop short of the wheel arches
  const crease = (y, h, t, m) => [-1, 1].forEach((s) => {
    const spans = y > 0.5 ? [[nose + cab.p[cowl][0], L / 2]] : [[fz + R + 0.15, rz - R - 0.15], [rz + R + 0.15, L / 2]];
    spans.flatMap(([a, c]) => (s < 0 ? [[a, c]] : [[a, Math.min(c, gz)], [Math.max(a, gz + gap), c]])).forEach(([a, c]) => c > a && box(t, h, c - a, s * (W / 2 + 0.15 + t / 2), y, (a + c) / 2, m));
  });
  if (fam === "TRANSIT") { crease(1.75, 0.07, 0.07, paint); crease(1.67, 0.03, 0.05, black); }
  if (fam === "SPRINTER") { crease(2.0, 0.1, 0.1, paint); crease(1.9, 0.05, 0.06, black); crease(-0.45, 0.14, 0.07, black); if (rise === 6) box(W - 1.5, 0.18, L * 0.55, 0, roof + 0.09, b + L * 0.32, paint); }
  if (fam === "PROMASTER") crease(0.15, 0.4, 0.14, black);

  // rounded roof shell, roof stamps and bulkhead frame
  const o = W / 2 + 0.12, rs = new THREE.Shape();
  rs.moveTo(-o, wallTop); rs.quadraticCurveTo(-o, roof, -o + sr, roof); rs.lineTo(o - sr, roof); rs.quadraticCurveTo(o, roof, o, wallTop);
  rs.lineTo(o - 0.12, wallTop); rs.quadraticCurveTo(o - 0.12, roof - 0.1, o - sr, roof - 0.1); rs.lineTo(-o + sr, roof - 0.1); rs.quadraticCurveTo(-o + 0.12, roof - 0.1, -o + 0.12, wallTop);
  add(ext(rs, L - 0.1, 0.05), paint, 0, 0, b + 0.05);
  [-0.28, -0.09, 0.09, 0.28].forEach((k) => box(0.22, 0.05, L * 0.82, k * W, roof + 0.07, 0, panel));
  for (let z = b + 1; z < L / 2; z += L / 5) box(W - 2 * sr, 0.06, 0.14, 0, roof - 0.16, z, rib);
  [-1, 1].forEach((s) => box(0.22, H - 0.1, 0.22, s * (W / 2 - 0.1), H / 2, b, black)); box(W - 0.2, 0.22, 0.22, 0, H - 0.15, b, black);

  // wheelhouse tubs, wheels, rocker trim, tail lights
  const hw = (W - WH) / 2;
  [-1, 1].forEach((s) => {
    face(hw, 11 / 12, s * (W - hw) / 2, 11 / 24, rz, grey, 40 / 12, 0.2);
    [fz, rz].forEach((z) => {
      const x = s * (W / 2 - 0.12), wg = new THREE.Group(); wg.position.set(x, G + 1.12, z); g.add(wg); wheels.push(wg);
      const disc = (r, t, m, dx) => { add(new THREE.CylinderGeometry(r, r, t, 48), m, s * dx, 0, 0, wg).rotation.z = Math.PI / 2; };
      const ring = (r, t, m, dx) => { add(new THREE.TorusGeometry(r, t, 16, 48), m, s * dx, 0, 0, wg).rotation.y = Math.PI / 2; };
      disc(0.93, 0.6, black, 0); ring(0.91, 0.2, black, 0.2); ring(0.64, 0.07, chrome, 0.36); disc(0.5, 0.06, std("#64748b", { metalness: 0.9, roughness: 0.45 }), 0.31);
      for (let a = 0; a < 5; a++) { const t = (a * Math.PI * 2) / 5; box(0.07, 0.17, 0.6, s * 0.39, 0.31 * Math.sin(t), 0.31 * Math.cos(t), chrome, wg).rotation.x = -t; }
      disc(0.17, 0.12, chrome, 0.42);
      const flare = add(new THREE.TorusGeometry(R - 0.02, fam === "PROMASTER" ? 0.17 : 0.1, 12, 48, Math.PI), black, s * (W / 2 + 0.16), -1.0, z); flare.rotation.y = Math.PI / 2;
    });
    [[nose + 0.2, fz - R], [fz + R, rz - R], [rz + R, L / 2]].forEach(([z0, z1]) => z1 > z0 && !(s > 0 && z0 < gz + gap && z1 > gz + gap) && box(0.12, 0.5, z1 - z0, s * (W / 2 + 0.17), -1.05, (z0 + z1) / 2, black));
    const th = H * (fam === "SPRINTER" ? 0.62 : 0.42); face(0.2, th, s * (W / 2 + 0.02), th / 2 + 0.3, L / 2 + 0.05, red, 0.14, 0.08);
  });

  box(W + 0.2, 0.85, 0.12, 0, -0.55, L / 2 + 0.02, black);

  // open passenger sliding door, parked outside the body
  const sd = [[gz + gap, -1.15], [gz + gap * 2, -1.15], [gz + gap * 2, wallTop], [gz + gap, wallTop]];
  sidePanel(poly(sd, 0.35), W / 2 + 0.42, paint, 0.07, 0.06);
  sidePanel(poly([[gz + gap + 0.4, 0.3], [gz + gap * 2 - 0.4, 0.3], [gz + gap * 2 - 0.4, wallTop - 0.4], [gz + gap + 0.4, wallTop - 0.4]], 0.3), W / 2 + 0.54, panel, 0.02, 0.03);
  box(0.08, 0.14, 0.6, W / 2 + 0.6, 1.9, gz + gap + 0.8, black);

  // rear doors swung open, with inner panels and latch bars
  [-1, 1].forEach((s) => {
    const h = new THREE.Group(); h.position.set(s * (W / 2 + 0.08), 0, L / 2 + 0.08); h.rotation.y = s * 2.85; g.add(h);
    const cx = -s * W / 4, dh = H + 0.9;
    face(W / 2, dh, cx, (H - 1.1) / 2, 0, paint, 0.1, 0.3, h);
    face(W / 2 - 0.55, H * 0.45, cx, H * 0.27, -0.11, panel, 0.03, 0.25, h);
    face(W / 2 - 0.6, H * 0.28, cx, H * 0.7, -0.11, glass, 0.03, 0.2, h);
    add(new THREE.CylinderGeometry(0.035, 0.035, H * 0.85, 10), chrome, -s * (W / 2 - 0.2), H / 2, -0.18, h);
    box(0.14, 0.4, 0.1, -s * (W / 2 - 0.3), H * 0.45, -0.18, black, h);
  });

  const spots = [[0, H * 0.55, b + 0.2], [-W / 2, H * 0.6, 0], [W / 2, H * 0.55, rz + 1], [0, 0.4, L * 0.25], [0, roof + 0.7, 0], [0, 2.9, b - 1.9]];
  return { g, shell, spots, wheels, L, W, H, c: cab.c };
}

// Equipment at true size: shelving drawn as open frames, the rest as solid cases
function addEquipment(g, boxes, zone) {
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.15, ...o });
  const black = std("#1f2937");
  const box = (w, h, l, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const COLS = ["#64748b", "#3b82f6", "#14b8a6", "#f59e0b", "#8b5cf6", "#ec4899"];
  boxes.forEach(({ i, x, y, z, bad }) => {
    const [w, h, l] = [i.W / 12, i.H / 12, i.L / 12], cx = x / 12, cy = y / 12 + (i.z === "Rack" ? 0.1 : 0), cz = z / 12;
    const m = std(bad ? "#dc2626" : COLS[ZONES.indexOf(i.z)], { emissive: i.z === zone ? "#222222" : "#000000" });
    if (/shel|cube|workbench/i.test(i.name)) {
      [-1, 1].forEach((a) => [-1, 1].forEach((c) => box(0.08, h, 0.08, cx + a * (w / 2 - 0.04), cy, cz + c * (l / 2 - 0.04), m)));
      for (let n = 0; n <= 3; n++) box(w, 0.07, l, cx, cy - h / 2 + 0.035 + n * (h - 0.07) / 3, cz, m);
    } else {
      const e = box(w, h, l, cx, cy, cz, m); e.add(new THREE.LineSegments(new THREE.EdgesGeometry(e.geometry), new THREE.LineBasicMaterial({ color: "#0f172a" })));
      if (/drawer|chest|cabinet/i.test(i.name)) [-0.17, 0.17].forEach((k) => box(w + 0.02, 0.025, l + 0.02, cx, cy + k * h, cz, black));
    }
  });
}

function buildVan(van, boxes, zone, photo, color, xray) {
  const v = buildDetailedVanMesh(van.key, ...van.d, color, xray);
  addEquipment(v.g, boxes, zone);
  if (!photo) [[0.67, 0.3, -2.3, "#cbd5e1"], [0.62, 0.1, -2.12, "#f8fafc"]].forEach(([k, h, y, c]) => {
    const rad = (v.L + v.c) * k, m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, h, 128), new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }));
    m.position.set(0, y - h / 2 + 0.02, -v.c / 2); m.receiveShadow = true; v.g.add(m);
  });
  return v;
}

const PRESETS = [
  { name: "Rear Open-Doors View", icon: "M10 8H38V36H10ZM10 8L2 4V40L10 36M38 8L46 4V40L38 36M24 8V36" },
  { name: "Side-Rear 3/4 Open Sliding Door View", icon: "M3 34V20L12 9H36L45 15V34ZM22 14H34V34H22ZM8 34a4 4 0 1 0 8 0M32 34a4 4 0 1 0 8 0" },
];

function Stage(props) {
  const { van, boxes, zone, onZone } = props;
  const mount = useRef(), marks = useRef([]), T = useRef({});
  const [show, setShow] = useState(true), [xray, setXray] = useState(false), [bg, setBg] = useState(true), [photo, setPhoto] = useState(null), [alpha, setAlpha] = useState(0.8), [preset, setPreset] = useState(0), [blueprint, setBlueprint] = useState(null), [err, setErr] = useState(false), [color, setColor] = useState("#f1f5f9");
  T.current.xray = xray;
  const goPreset = (n) => {
    const t = T.current; setPreset(n); setBlueprint(null); if (!t.v) return;
    const { L, H, c } = t.v;
    t.goal = n === 0 ? { th: 0, ph: 1.3, r: L / 4 + 19, t: [0, H / 2, L / 4] } : { th: 0.95, ph: 1.22, r: (L + c) * 1.15 + 11, t: [0, H / 3, -c / 4] };
  };

  useEffect(() => {
    const t = T.current, el = mount.current;
    let ren;
    try { ren = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { setErr(true); return; }
    ren.setPixelRatio(Math.min(window.devicePixelRatio, 2)); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; el.appendChild(ren.domElement);
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, 0.5, 600);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a94a6, 0.75));
    const key = new THREE.DirectionalLight(0xffffff, 0.6); key.position.set(12, 22, 14); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005;
    Object.assign(key.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, far: 80 }); scene.add(key);
    const rim = new THREE.DirectionalLight(0xdbeafe, 0.35); rim.position.set(-14, 9, -12); scene.add(rim);
    t.scene = scene;
    const c = ren.domElement; c.style.touchAction = "none"; c.style.cursor = "grab";
    const pts = new Map();
    t.zoom = (f) => t.goal && (t.goal.r = Math.max(7, Math.min(90, t.goal.r * f)));
    const spread = () => { const [a, d] = [...pts.values()]; return Math.hypot(a.x - d.x, a.y - d.y); };
    const down = (e) => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); c.setPointerCapture(e.pointerId); };
    const up = (e) => pts.delete(e.pointerId);
    const move = (e) => {
      const p = pts.get(e.pointerId); if (!p || !t.goal) return;
      const before = pts.size > 1 ? spread() : 0, dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (pts.size > 1) t.zoom(before / Math.max(1, spread()));
      else { t.goal.th -= dx * 0.008; t.goal.ph = Math.max(0.15, Math.min(1.52, t.goal.ph - dy * 0.006)); }
    };
    const wheel = (e) => { e.preventDefault(); t.zoom(e.deltaY > 0 ? 1.08 : 0.92); };
    const events = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up, wheel };
    Object.entries(events).forEach(([n, f]) => c.addEventListener(n, f, { passive: false }));
    const size = () => { const w = el.clientWidth, h = el.clientHeight; ren.setSize(w, h); cam.aspect = w / h; cam.fov = w / h < 1.2 ? 52 : 38; cam.updateProjectionMatrix(); };
    const ro = new ResizeObserver(size); ro.observe(el); size();
    let raf, now;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const g = t.goal, v = t.v; if (!g || !v) return;
      now = now || { ...g, t: [...g.t] };
      const prevTh = now.th;
      ["th", "ph", "r"].forEach((k) => (now[k] += (g[k] - now[k]) * 0.12)); now.t = now.t.map((n, i) => n + (g.t[i] - n) * 0.12);
      cam.position.set(now.t[0] + now.r * Math.sin(now.ph) * Math.sin(now.th), now.t[1] + now.r * Math.cos(now.ph), now.t[2] + now.r * Math.sin(now.ph) * Math.cos(now.th));
      cam.lookAt(...now.t); cam.updateMatrixWorld();
      v.wheels.forEach((w) => (w.rotation.x += (now.th - prevTh) * 1.5));
      v.shell.forEach(({ m, base, xr }) => { m.opacity += ((t.xray ? xr : base) - m.opacity) * 0.15; m.depthWrite = m.opacity > 0.9; });
      v.spots.forEach((s, i) => { const el2 = marks.current[i]; if (!el2) return; const q = new THREE.Vector3(...s).project(cam); el2.style.left = `${(q.x + 1) * 50}%`; el2.style.top = `${(1 - q.y) * 50}%`; el2.style.visibility = q.z < 1 ? "visible" : "hidden"; });
      ren.render(scene, cam);
    };
    loop();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); ren.dispose(); el.removeChild(c); };
  }, []);

  useEffect(() => {
    const t = T.current; if (!t.scene) return;
    const v = buildVan(van, boxes, zone, photo, color, t.xray); t.v = v; t.scene.add(v.g);
    if (t.key !== van.title) { t.key = van.title; goPreset(0); }
    return () => { t.scene.remove(v.g); v.g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); };
  }, [van, boxes, zone, photo, color]);

  const pick = (z, i) => {
    onZone(z); const t = T.current; if (!t.v) return;
    const [th, ph] = [[0, 1.25], [0.9, 1.15], [-0.9, 1.15], [0, 0.75], [0.6, 0.7], [-2.4, 1.1]][i];
    t.goal = { th, ph, r: Math.max(16, t.v.L * 1.1 + 6), t: t.v.spots[i] };
  };
  const chip = "px-2 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold cursor-pointer hover:border-slate-400";
  const studio = bg ? "repeating-linear-gradient(90deg, transparent 0 90px, rgba(255,255,255,.45) 90px 130px), linear-gradient(#94a3b8, #e2e8f0 55%, #cbd5e1)" : "#fff";
  return (
    <div className="p-2">
      <div className="relative rounded-xl overflow-hidden border border-slate-200" style={{ height: "66vh", minHeight: 420, background: studio }}>
        {photo && <img src={photo} alt="Your van" className="absolute inset-0 w-full h-full object-contain bg-white" />}
        <div ref={mount} className="absolute inset-0" style={{ opacity: photo ? alpha : 1 }} />
        {err && <p className="absolute inset-0 p-8 text-center text-sm">The 3D view needs WebGL, which this browser didn’t provide. Use the blueprints below; the catalog still works.</p>}
        {!err && show && ZONES.map((z, i) => <button key={z} ref={(n) => (marks.current[i] = n)} title={z} aria-label={z} onClick={() => pick(z, i)} className="absolute w-7 h-7 rounded-md border-2 border-white flex items-center justify-center text-white" style={{ background: "#dc2626", transform: "translate(-50%,-50%)", boxShadow: zone === z ? "0 0 0 8px rgba(220,38,38,.3)" : "0 2px 6px rgba(0,0,0,.3)" }}><Plus size={18} strokeWidth={4} /></button>)}
        {blueprint && <div className="absolute inset-0 bg-white flex items-center"><Scene {...props} view={blueprint === "plan" ? VIEWS[3] : VIEWS[2]} passenger={blueprint === "Passenger"} show xray={xray} bg={bg} /></div>}
        <div className="absolute bottom-2 left-2 space-y-1">
          {[['Show "+"', show, setShow], ["Transparent", xray, setXray], ["Add Background", bg, setBg]].map(([name, on, set]) => (
            <button key={name} role="switch" aria-checked={on} onClick={() => set(!on)} className="flex items-center gap-2 text-xs font-semibold bg-white rounded-full pl-1 pr-2 py-0.5">
              <span className="inline-block w-8 h-4 rounded-full p-0.5" style={{ background: on ? ORANGE : "#cbd5e1" }}><span className={`block w-3 h-3 rounded-full bg-white transition-transform ${on ? "translate-x-4" : ""}`} /></span>{name}
            </button>
          ))}
          <div className="flex gap-1">{PRESETS.map((p, n) => <button key={p.name} title={p.name} aria-label={p.name} onClick={() => goPreset(n)} className="w-14 h-14 rounded-lg bg-white border-2 flex items-center justify-center" style={{ borderColor: preset === n && !blueprint ? ORANGE : "#e2e8f0" }}><svg width="40" height="36" viewBox="0 0 48 44" fill="none" stroke="#334155" strokeWidth="2"><path d={p.icon} /></svg></button>)}</div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1 mt-2">
        {[["3D", null], ["Driver blueprint", "Driver"], ["Passenger blueprint", "Passenger"], ["Floorplan", "plan"]].map(([n, v]) => <button key={n} className={chip} style={{ borderColor: blueprint === v ? ORANGE : undefined }} onClick={() => setBlueprint(v)}>{n}</button>)}
        <label className={chip}>Van Color <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-6 h-4 align-middle" /></label>
        <button className={chip} aria-label="Zoom in" onClick={() => T.current.zoom?.(0.85)}>+</button><button className={chip} aria-label="Zoom out" onClick={() => T.current.zoom?.(1.18)}>−</button>
        <label className={chip}><Camera size={12} className="inline mr-1" />Photo Preview (close-to-AR)<input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files[0]; if (f) { setPhoto(URL.createObjectURL(f)); setBlueprint(null); } }} /></label>
        {photo && <><input type="range" aria-label="Overlay opacity" min="0.2" max="1" step="0.05" value={alpha} onChange={(e) => setAlpha(+e.target.value)} /><button className={chip} onClick={() => setPhoto(null)}>Remove photo</button></>}
      </div>
      <p className="text-xs text-slate-500 mt-1">Generated 3D from published dimensions — not a manufacturer's model. Cab shape, doors, wheelhouse length and height are approximate. Drag to orbit, scroll or pinch to zoom.</p>
    </div>
  );
}

// Line art by product type (illustrative, not the actual product)
const ART = [
  [/bulkhead/i, "M10 6H70V54H10ZM20 12H60V30H20ZM30 12V30M40 12V30M50 12V30M20 21H60M10 40H70"],
  [/ladder|rack|carrier|channel|track|bar/i, "M6 20L58 10L74 18L22 30ZM6 26L22 36L74 24M22 16L38 24M38 14L54 22M14 30V48M68 26V44"],
  [/packout|modbox|toughsystem/i, "M22 6H58V20H22ZM18 20H62V34H18ZM16 34H64V52H16ZM32 6V2H48V6M34 27H46M34 43H46M22 56a3 3 0 1 0 1 0M58 56a3 3 0 1 0 1 0"],
  [/drawer|slide tray|cabinet|chest|rat/i, "M10 12H70V50H10ZM10 24H70M10 37H70M40 12V50M22 18H28M52 18H58M22 31H28M52 31H58M22 44H28M52 44H58"],
  [/shel|locker|cube|workbench|holder/i, "M14 4V56M66 4V56M14 8H66M14 22H66M14 36H66M14 50H66M14 22L18 17H70L66 22M14 36L18 31H70L66 36"],
  [/extinguisher|tank/i, "M30 16H50V52H30ZM34 16V10H46V16M40 10V5H52M30 24H50"],
  [/solar|liner|mat/i, "M8 48L22 12H72L58 48ZM15 30H65M38 12L24 48M55 12L41 48"],
  [/light|led|fan|flood/i, "M24 22H56V40H24ZM40 4V14M16 10L24 17M64 10L56 17M30 40V50H50V40"],
  [/laptop/i, "M22 8H58V34H22ZM14 42L22 34H58L66 42ZM40 42V54M28 54H52"],
];
const Art = ({ i }) => <svg viewBox="0 0 80 60" className="w-full h-20 bg-slate-50 rounded-lg" fill="none" stroke="#334155" strokeWidth="1.3" strokeLinejoin="round" aria-label="Illustration, not a product photo"><path d={(ART.find(([re]) => re.test(i.name)) || [0, "M16 20L28 10H68L56 20ZM56 20L68 10V40L56 50ZM16 20H56V50H16Z"])[1]} /></svg>;

const Modal = ({ title, close, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,.5)" }}>
    <div className="bg-white rounded-lg p-5 w-full max-w-md text-slate-900">
      <div className="flex justify-between mb-3"><h2 className="font-bold">{title}</h2><button aria-label="Close" onClick={close}><X size={18} /></button></div>{children}
    </div>
  </div>
);
const input = "w-full border border-slate-300 rounded px-2 py-2 text-sm bg-white";
const DISCLOSURE = "As an Amazon Associate I earn from qualifying purchases. Links on this page are affiliate links.";

export default function App() {
  const [step, setStep] = useState("type"), [year, setYear] = useState("2024"), [make, setMake] = useState("Ford"), [model, setModel] = useState("Transit"), [key, setKey] = useState("TRANSIT_130_LOW"), [vin, setVin] = useState(""), [custom, setCustom] = useState(["", "", "", ""]), [pack, setPack] = useState(null), [detail, setDetail] = useState(null);
  const [van, setVan] = useState(null), [cart, setCart] = useState({}), [zone, setZone] = useState("Driver Side"), [tab, setTab] = useState("Sections"), [q, setQ] = useState(""), [open, setOpen] = useState(false), [info, setInfo] = useState(null), [kitPrompt, setKitPrompt] = useState(false);
  const [tag, setTag] = useState(""), [draft, setDraft] = useState(null), [quote, setQuote] = useState({ hours: "", rate: "", zip: "" });
  useEffect(() => { (async () => { try { const r = await window.storage.get("amazon-tag"); if (r) setTag(r.value); } catch {} })(); }, []);
  const saveTag = async () => { const v = draft.trim(); if (!v) return; setTag(v); setDraft(null); try { await window.storage.set("amazon-tag", v, false); } catch {} };

  const prefix = { Transit: "TRANSIT", Sprinter: "SPRINTER", ProMaster: "PROMASTER" }[model];
  const configs = prefix ? Object.keys(P).filter((k) => k.startsWith(prefix)) : [];
  const dims = prefix ? P[key] : custom.map(Number);
  const valid = dims && dims.every((n) => n > 0) && dims[2] <= dims[1] && dims[0] <= 300 && dims[1] <= 120 && dims[3] <= 120;
  const pickModel = (m) => { setModel(m); const p = m.toUpperCase(); const k = Object.keys(P).find((x) => x.startsWith(p + "_")); if (k) setKey(k); };
  const confirmVehicle = () => {
    setVan({ d: [...dims], key: prefix ? key : "MEASURE_MY_OWN", title: `${year} ${make} ${model} (${prefix ? cfgLabel(key) : "My measurements"})` });
    setStep("build");
  };
  const startPack = (p) => { setCart(packCart(p)); setPack(p.name); setDetail(null); setStep("free"); };
  const change = (id, d) => {
    setCart((c) => { const n = { ...c, [id]: Math.max(0, (c[id] || 0) + d) }; if (!n[id]) delete n[id]; return n; });
    if (id === "2271-3-01" && d > 0 && !cart["2102-0-01"]) setKitPrompt(true);
  };
  const { boxes, warns } = useMemo(() => (van ? layout(van, cart) : { boxes: [], warns: [] }), [van, cart]);
  const lines = Object.entries(cart).map(([id, n]) => ({ ...BY[id], n }));
  const count = lines.reduce((s, l) => s + l.n, 0), weight = lines.reduce((s, l) => s + (l.wt || 0) * l.n, 0), total = lines.reduce((s, l) => s + (l.price || 0) * l.n, 0);
  const noWt = lines.filter((l) => l.wt == null).length, noPrice = lines.filter((l) => l.price == null).length;
  const totals = <p className="text-sm font-semibold">{count} items, {weight.toFixed(1)} lb{noWt > 0 && ` + ${noWt} unknown weight`}, {usd(total)}{noPrice > 0 && ` + ${noPrice} UNKNOWN price`} <span className="font-normal text-slate-500">(confirm live price at the store)</span></p>;
  const needKit = cart["2271-3-01"] && !cart["2102-0-01"];
  const shop = (i) => <a className="text-sm underline text-blue-700" href={link(i, tag)} target="_blank" rel="noopener noreferrer sponsored">{i.asin ? "View on Amazon" : "Search on Amazon"}</a>;
  const pill = (on) => `px-3 py-1 rounded-full text-sm font-semibold border ${on ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-slate-300"}`;
  const solid = { background: ORANGE };
  const list = CAT.filter((i) => (q ? `${i.name} ${i.brand} ${i.sku}`.toLowerCase().includes(q.toLowerCase()) : i.z === zone && (tab === "Sections") === (i.H >= 12 || i.L >= 40)));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col" style={{ fontFamily: "Inter, system-ui, sans-serif" }}>
      <style>{`@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap"); @media (min-width:1024px){.cvo-side{max-height:80vh;overflow-y:auto}}`}</style>
      <header className="flex flex-wrap justify-between items-center gap-2 px-4 py-3 text-white" style={solid}>
        <h1 className="text-lg font-black italic tracking-tight border-2 border-white rounded-md px-3 py-0.5">VANFIT 3D</h1>
        <div className="flex items-center gap-3 text-sm font-semibold">WELCOME, SAM SALEM
          <button className="bg-white text-slate-900 rounded px-3 py-1" onClick={() => setDraft(tag)}><ArrowRight size={14} className="inline mr-1" />Owner Monetize</button>
        </div>
      </header>

      <nav aria-label="Steps" className="flex justify-center items-center gap-2 px-3 py-3 overflow-x-auto">
        {STEPS.map(([id, label], n) => { const at = STEPS.findIndex(([x]) => x === step), on = n === at, can = n < 2 || !!van; return (
          <React.Fragment key={id}>
            {n > 0 && <span className="w-4 md:w-16 h-px bg-slate-300 shrink-0" />}
            <button disabled={!can} aria-current={on ? "step" : undefined} onClick={() => setStep(id)} className="flex items-center gap-2 text-xs font-bold uppercase shrink-0 disabled:opacity-40">
              <span className="w-8 h-8 rounded-full flex items-center justify-center border-2" style={{ borderColor: on ? ORANGE : "#e2e8f0", color: on ? ORANGE : "#64748b" }}>{n < at ? <Check size={14} /> : n + 1}</span>
              <span className={on ? "" : "hidden md:inline text-slate-500"}>{label}</span>
            </button>
          </React.Fragment>); })}
      </nav>

      {step === "type" && (
        <main className="max-w-3xl w-full mx-auto p-4 text-center">
          <h2 className="text-2xl font-bold mb-4">Choose your vehicle type</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {Object.keys(MODELS).map((m) => <button key={m} className="bg-white border-2 rounded-xl p-5 font-bold hover:shadow-md" style={{ borderColor: make === m ? ORANGE : "#e2e8f0" }} onClick={() => { setMake(m); pickModel(MODELS[m][0]); setStep("model"); }}>{m}</button>)}
          </div>
        </main>
      )}

      {step === "model" && (
        <main className="max-w-xl w-full mx-auto p-4 space-y-3">
          <h2 className="text-2xl font-bold">{make}: model and configuration</h2>
          <div className="grid grid-cols-2 gap-2">
            <select aria-label="Year" className={input} value={year} onChange={(e) => setYear(e.target.value)}>{Array.from({ length: 13 }, (_, i) => 2027 - i).map((y) => <option key={y}>{y}</option>)}</select>
            <select aria-label="Model" className={input} value={model} onChange={(e) => pickModel(e.target.value)}>{MODELS[make].map((m) => <option key={m}>{m}</option>)}</select>
            {prefix && <select aria-label="Roof and wheelbase" className={input + " col-span-2"} value={key} onChange={(e) => setKey(e.target.value)}>{configs.map((k) => <option key={k} value={k}>{cfgLabel(k)}</option>)}</select>}
          </div>
          <input className={input} placeholder="Or enter your 17-character VIN" maxLength={17} value={vin} onChange={(e) => setVin(e.target.value.toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, ""))} />
          {vin && <p className="text-xs text-slate-600">{vin.length < 17 ? `${vin.length} of 17 characters` : "VIN recorded. It isn’t decoded here, so choose your configuration above."}</p>}
          {!prefix && <div><p className="font-semibold text-sm mb-1">Measure My Own (inches)</p><div className="grid grid-cols-2 gap-2">{["Cargo length", "Cargo width", "Between wheelhouses", "Interior height"].map((n, i) => <input key={n} type="number" className={input} placeholder={n} value={custom[i]} onChange={(e) => setCustom(custom.map((c, j) => (j === i ? e.target.value : c)))} />)}</div></div>}
          <div className="flex justify-between gap-2">
            <button className={pill(false)} onClick={() => setStep("type")}>Back</button>
            <button disabled={!valid} className="px-6 py-2 rounded-lg text-white font-bold disabled:opacity-40" style={solid} onClick={confirmVehicle}>Continue</button>
          </div>
        </main>
      )}

      {step === "build" && van && (
        <main className="max-w-6xl w-full mx-auto p-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4 flex justify-between items-center gap-2 border-l-4" style={{ borderLeftColor: ORANGE }}>
            <div><p className="text-xs text-slate-500">Selected vehicle</p><p className="font-bold">{van.title}</p></div>
            <button className="text-sm font-bold shrink-0" style={{ color: ORANGE }} onClick={() => setStep("model")}><Pencil size={14} className="inline mr-1" />Edit Vehicle</button>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 border-t-4 p-5 text-center" style={{ borderTopColor: ORANGE }}>
            <h2 className="text-2xl font-black uppercase">Build your upfit package</h2>
            <p className="text-slate-500 mb-4">Choose a trade package or start from scratch</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {PACKS.map((p) => (
                <article key={p.name} className="border-2 rounded-lg p-4 flex flex-col items-center gap-2 hover:shadow-md" style={{ borderColor: pack === p.name ? ORANGE : "#e2e8f0" }}>
                  <p.Icon size={34} color={ORANGE} />
                  <h3 className="font-bold uppercase text-sm">{p.name}</h3>
                  <p className="text-sm text-slate-500">{p.blurb}</p>
                  <p className="mt-auto text-lg font-black tabular-nums">{usd(packCost(p))}</p>
                  <p className="text-xs text-slate-500">{p.items.length} items, confirm live price at the store</p>
                  <button className="border border-slate-200 rounded px-3 py-1 text-xs font-bold uppercase hover:border-slate-400" onClick={() => setDetail(p)}>View details</button>
                </article>
              ))}
            </div>
            <p className="text-xs text-slate-500 mt-4">Package costs are equipment only, before tax, shipping and installation. {DISCLOSURE}</p>
          </div>
        </main>
      )}

      {detail && van && (() => { const fit = layout(van, packCart(detail)).warns; return (
        <Modal title={`${detail.name} package`} close={() => setDetail(null)}>
          <div style={{ maxHeight: "65vh" }} className="overflow-y-auto">
            <p className="text-sm text-slate-500 mb-3">{detail.blurb}</p>
            {detail.points.map((t) => <p key={t} className="text-sm font-semibold flex gap-2 mb-1"><Check size={16} className="text-green-600 shrink-0" />{t}</p>)}
            {Object.entries(packCart(detail)).map(([id, n]) => <div key={id} className="flex justify-between gap-2 border-t py-1 text-sm"><span>{n} × {BY[id].brand} {BY[id].name}<br /><a className="underline text-blue-700 text-xs" href={link(BY[id], tag)} target="_blank" rel="noopener noreferrer sponsored">{BY[id].asin ? "View on Amazon" : "Search on Amazon"}</a></span><span className="text-right tabular-nums">{usd(BY[id].price * n)}<br /><span className="text-xs text-slate-500">confirm live price at the store</span></span></div>)}
            <p className="flex justify-between border-t-2 py-2 font-black"><span>Equipment total</span><span>{usd(packCost(detail))}</span></p>
            <p className="text-xs text-slate-500">confirm live price at the store. {DISCLOSURE}</p>
            {fit.length > 0 && <ul className="bg-amber-100 text-amber-800 text-xs rounded p-2 mt-2">{fit.map((w) => <li key={w}>{w}</li>)}</ul>}
            {count > 0 && <p className="text-xs mt-2">Starting this package replaces your current build.</p>}
          </div>
          <button className="mt-3 w-full py-2 rounded-lg text-white font-bold uppercase" style={solid} onClick={() => startPack(detail)}>Start here</button>
        </Modal>); })()}

      {step === "free" && van && (
        <>
          <main className="grid lg:grid-cols-5 flex-1">
            <section className="lg:col-span-3">
          <div className="flex flex-wrap justify-between items-center gap-2 px-3 pt-2">
            <div className="font-bold">{van.title} <button className="ml-2 text-sm underline font-normal" onClick={() => setStep("type")}>Change Van</button></div>
            <div className="relative">
              <button className={pill(false)} onClick={() => setOpen(!open)}>[ {count} ] Show Summary <ChevronDown size={14} className="inline" /></button>
              {open && <div className="absolute right-0 top-9 z-40 w-72 bg-white border rounded-lg shadow-lg p-3 max-h-80 overflow-auto">{totals}{lines.map((l) => <p key={l.id} className="text-sm border-t py-1">{l.n} × {l.name}</p>)}</div>}
            </div>
          </div>
<Stage van={van} boxes={boxes} zone={zone} onZone={(z) => { setZone(z); setQ(""); }} /></section>
            <aside className="cvo-side lg:col-span-2 p-3 border-l border-slate-200">
              <div className="flex gap-2 mb-2">{["Sections", "Accessories"].map((t) => <button key={t} className={pill(tab === t)} onClick={() => setTab(t)}>{t}</button>)}</div>
              <div className="flex flex-wrap gap-1 mb-2">{ZONES.map((z) => <button key={z} className={pill(zone === z)} onClick={() => { setZone(z); setQ(""); }}>{z}</button>)}</div>
              <div className="relative mb-2"><Search size={14} className="absolute left-2 top-3 text-slate-400" /><input className={input + " pl-7"} placeholder="Search items by name or model..." value={q} onChange={(e) => setQ(e.target.value)} /></div>
              {needKit && <div className="border border-orange-400 bg-orange-50 rounded p-2 text-sm mb-2">EZGLIDE2 requires mounting channel kit 2102-0-01. <button className="underline font-bold" onClick={() => change("2102-0-01", 1)}>Add kit</button></div>}
              {warns.length > 0 && <ul className="bg-red-50 text-red-800 text-xs rounded p-2 mb-2">{warns.map((w) => <li key={w}>{w}</li>)}</ul>}
              {list.length === 0 && <p className="text-sm text-slate-500">No matches here. Try the other tab, another zone or a shorter search.</p>}
              <div className="grid grid-cols-2 xl:grid-cols-3 gap-2">
                {list.map((i) => (
                  <article key={i.id} className="bg-white border border-slate-200 rounded-xl p-3 flex flex-col gap-1 tabular-nums transition hover:shadow-md hover:border-slate-400">
                    <div className="flex justify-between items-start">
                      <div className="flex-1 mr-2"><Art i={i} /></div>
                      <button aria-label={`Details for ${i.name}`} onClick={() => setInfo(i)}><Info size={16} /></button>
                    </div>
                    {(() => { const w = layout(van, cart[i.id] ? cart : { ...cart, [i.id]: 1 }).warns.find((m) => m.startsWith(i.name + ":")); return <span className={`self-start text-xs font-semibold rounded-full px-2 py-0.5 ${w ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800"}`}>{w ? "Check fit: " + w.slice(i.name.length + 2) : "Fits Your Van"}</span>; })()}
                    <h3 className="font-bold text-sm">{i.name}</h3>
                    <p className="text-xs text-slate-500">{i.brand}, SKU {i.sku}</p>
                    <p className="text-xs">{i.L}" L × {i.W}" W × {i.H}" H<br />{i.wt == null ? "UNKNOWN weight" : `${i.wt} lb`}</p>
                    <p className="font-bold">{usd(i.price)}</p><p className="text-xs text-slate-500">confirm live price at the store</p>
                    {shop(i)}
                    {cart[i.id] ? (
                      <div className="flex items-center justify-between border rounded mt-auto"><button aria-label="Remove one" className="p-2" onClick={() => change(i.id, -1)}><Minus size={14} /></button><b>{cart[i.id]}</b><button aria-label="Add one" className="p-2" onClick={() => change(i.id, 1)}><Plus size={14} /></button></div>
                    ) : <button className="mt-auto py-2 rounded text-white text-sm font-bold" style={solid} onClick={() => change(i.id, 1)}>+ ADD</button>}
                  </article>
                ))}
              </div>
              <p className="text-xs text-slate-500 mt-3">{DISCLOSURE}</p>
            </aside>
          </main>
          <footer className="sticky bottom-0 bg-white border-t flex justify-between p-3 z-30">
            <button className={pill(false)} onClick={() => setStep("build")}><ArrowLeft size={14} className="inline" /> Back</button>
            <button className={pill(false)} onClick={() => setCart({})}>CLEAR BUILD</button>
            <button className="px-5 py-1 rounded-full text-white font-bold" style={solid} onClick={() => setStep("quote")}>Next <ArrowRight size={14} className="inline" /></button>
          </footer>
        </>
      )}

      {step === "quote" && (
        <main className="max-w-2xl w-full mx-auto p-4 space-y-3">
          <button className="underline text-sm" onClick={() => setStep("free")}>Back to builder</button>
          <h2 className="text-2xl font-bold">Amazon Build List & Installed Quote</h2>
          <p className="text-sm">{van.title}</p>
          <p className="text-xs bg-slate-100 p-2 rounded">{DISCLOSURE}</p>
          {lines.map((l) => <div key={l.id} className="flex justify-between gap-2 border-b py-2 text-sm"><span>{l.n} × {l.brand} {l.name} ({l.sku})<br />{shop(l)}</span><span className="text-right tabular-nums"><b>{l.price == null ? "UNKNOWN" : usd(l.price * l.n)}</b><br /><span className="text-xs text-slate-500">confirm live price at the store</span></span></div>)}
          {totals}
          {needKit && <p className="text-red-700 text-sm">Missing required mounting kit 2102-0-01.</p>}
          {warns.map((w) => <p key={w} className="text-red-700 text-xs">{w}</p>)}
          <h3 className="font-bold">Installed quote estimate</h3>
          <div className="grid grid-cols-3 gap-2">{[["hours", "Labor hours"], ["rate", "Rate $/hr"], ["zip", "ZIP code"]].map(([k, n]) => <input key={k} className={input} placeholder={n} value={quote[k]} onChange={(e) => setQuote({ ...quote, [k]: e.target.value })} />)}</div>
          <p className="text-sm">Labor: {+quote.hours > 0 && +quote.rate > 0 ? usd(quote.hours * quote.rate) : "UNKNOWN until you enter hours and rate"}. Tax, shipping and hardware not listed above are excluded.</p>
          <p className="text-sm font-semibold">Copy this to send to your installer:</p>
          <textarea readOnly rows={6} className={input} onFocus={(e) => e.target.select()} value={`${van.title}${quote.zip ? ", ZIP " + quote.zip : ""}\n` + lines.map((l) => `${l.n} x ${l.brand} ${l.sku} ${l.name}: ${link(l, tag)}`).join("\n")} />
        </main>
      )}

      {draft != null && <Modal title="Owner Monetize" close={() => setDraft(null)}><label className="text-sm">Amazon Associates tag<input className={input} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="cargovan-20" /></label><button className="mt-3 w-full py-2 rounded text-white font-bold" style={solid} onClick={saveTag}>Save tag</button></Modal>}
      {info && <Modal title={info.name} close={() => setInfo(null)}><p className="text-sm">{info.brand}, SKU {info.sku}, {info.z}<br />{info.L} × {info.W} × {info.H} in<br />{info.asin ? `ASIN ${info.asin}` : "ASIN unverified, so the link runs an Amazon search."}<br />The 3D box shows size only. Confirm fit and mounting with the manufacturer.</p></Modal>}
      {kitPrompt && needKit && <Modal title="Mounting kit required" close={() => setKitPrompt(false)}><p className="text-sm mb-3">EZGLIDE2 (2271-3-01) needs channel kit 2102-0-01.</p><button className="w-full py-2 rounded text-white font-bold" style={solid} onClick={() => { change("2102-0-01", 1); setKitPrompt(false); }}>Add channel kit</button></Modal>}
    </div>
  );
}
