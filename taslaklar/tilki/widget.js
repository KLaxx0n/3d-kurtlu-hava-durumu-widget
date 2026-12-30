// Weather with a 3D clay fox. The fox dresses for the weather now: raincoat, scarf, sunglasses, asleep at night.
const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([key, s]) => [key, s.default]));
const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, LEFT = { maxWidth: "infinity", frameAlign: "leading" }, HOUR = 3600000;
const P = (light, dark) => ({ light, dark });

// 1. Colors: one sky for each kind of weather, dark ink by day and pale ink at night.
const SKIES = { clear: P("#8FD0F5", "#12304A"), cloudy: P("#B9D3E6", "#22343F"), rain: P("#9DBBD3", "#1B2E40"), snow: P("#D5E6F3", "#26384A"), night: "#1A2350" };
const DAYINK = P("#0F2C44", "#F2F7FB"), DAYSOFT = P("#0F2C44D0", "#F2F7FBC8"), NIGHTINK = "#F4F5FF", NIGHTSOFT = "#F4F5FFC8";
const wet = c => (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95, white = c => (c >= 71 && c <= 77) || c === 85 || c === 86;
const word = c => (c === 0 ? "Açık" : c === 1 ? "Az bulutlu" : c === 2 ? "Parçalı bulutlu" : c === 3 ? "Bulutlu" : c <= 48 ? "Sisli" : c <= 57 ? "Çiseliyor" : c <= 67 ? "Yağmurlu" : c <= 77 ? "Karlı" : c <= 82 ? "Sağanak" : c <= 86 ? "Kar sağanağı" : "Fırtına");
const glyph = (c, day) => (c === 0 ? (day ? "sun" : "moon") : c <= 2 ? (day ? "cloud-sun" : "cloud-moon") : c === 3 ? "cloud" : c <= 48 ? "cloud-fog" : white(c) ? "cloud-snow" : c >= 95 ? "cloud-lightning" : "cloud-rain");
const deg = v => Math.round(v) + "°";

// 2. The fox, on a grid of 100 x 100. Light comes from the top left: each form has a light side, a dark side and a soft shine.
const fox = (s, { night, rain, cold, hot, label }) => {
  const u = s / 100, lit = (a, b, c) => ({ linear: [a, b, c], from: "topLeading", to: "bottomTrailing" });
  const el = (cx, cy, rx, ry, fill, o = {}) => Ellipse({ fill, width: rx * 2 * u, height: ry * 2 * u, offset: { x: (cx - rx) * u, y: (cy - ry) * u }, ...o });
  const shape = (x, y, w, h, d, paint) => Path({ d: d.match(/[A-Z][^A-Z]*/g).map(c => [c[0], ...(c.slice(1).match(/-?[\d.]+/g) || []).map((v, i) => (i % 2 ? (v - y) / h : (v - x) / w))]), width: w * u, height: h * u, offset: { x: x * u, y: y * u }, ...paint });
  const shine = (cx, cy, rx, ry, a = 0.5) => el(cx, cy, rx, ry, "#FFFFFF", { opacity: a, blur: 2.6 * u });
  const ORANGE = lit("#FFB067", "#F2802F", "#B94A12"), CREAM = lit("#FFFFFF", "#FFF0DC", "#E3BF98"), BROWN = lit("#7A4A34", "#4A2618", "#2A130B"), RED = lit("#FF7A70", "#DB3A3A", "#8F1B26"), YELLOW = lit("#FFE88A", "#FFC527", "#C98A00"), DARK = "#24120C";
  const ear = k => { const m = v => (k ? 100 - v : v), f = pts => pts.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => m(+a) + " " + b);
    return [shape(k ? 58 : 14, 1, 28, 32, f("M18 33 C13 17 15 3 21 1.5 C28 0 38 9 42 18 Z"), { fill: ORANGE }), shape(k ? 64 : 19, 7, 17, 22, f("M21 27 C18 18 19 9 22 8 C27 7 32 13 35 19 Z"), { fill: BROWN })]; };
  const eye = x => night ? shape(x - 5, 36, 10, 5, `M${x - 4.5} 37 Q${x} 42 ${x + 4.5} 37`, { stroke: DARK, lineWidth: Math.max(1.4, 1.9 * u), lineCap: "round" }) : [el(x, 37, 3.8, 4.8, DARK), el(x - 1.2, 35.2, 1.4, 1.6, "#FFFFFF")];
  return ZStack({ align: "topLeading", width: s, height: s, frameAlign: "topLeading", label },
    el(52, 95, 36, 4.5, "#04121F", { opacity: 0.28, blur: 2 * u }),
    shape(58, 42, 41, 51, "M58 90 C80 98 100 84 99 62 C98 47 86 38 78 47 C85 58 78 70 60 74 Z", { fill: ORANGE }),
    shape(77, 42, 22.1, 23, "M99 63 C98 47 86 38 78 47 C81.500 52 82 57 80.500 61.500 C86 58 93 59 99 63 Z", { fill: CREAM }), shine(88, 49, 4, 3, 0.8),
    shape(25, 48, 50, 48, "M50 48 C67 48 75 70 75 84 C75 94 64 96 50 96 C36 96 25 94 25 84 C25 70 33 48 50 48 Z", { fill: rain ? YELLOW : ORANGE }),
    rain ? [66, 75, 84].map(y => el(50, y, 1.8, 1.8, BROWN)) : el(50, 75, 13, 16, CREAM), shine(35, 73, 4, 9, 0.35),
    [38, 62].map(x => [el(x, 91.500, 10, 6, BROWN), shine(x - 3, 88.500, 4, 1.6, 0.45)]),
    cold ? [shape(56, 62, 13, 23, "M57 63 L67 62 C68 70 69 77 68 84 L58 85 C59 77 58 70 57 63 Z", { fill: RED }), el(50, 61, 25, 7.5, RED)] : null,
    ear(0), ear(1),
    el(50, 60, 24, 4, "#5A1E06", { opacity: 0.35, blur: 2 * u }),
    shape(15, 12, 70, 49, "M50 12 C69 12 83 22 85 38 C86 51 68 61 50 61 C32 61 14 51 15 38 C17 22 31 12 50 12 Z", { fill: ORANGE }),
    shape(15, 38, 70, 23, "M15 41 C26 36 40 40 50 51 C60 40 74 36 85 41 C84 53 67 61 50 61 C33 61 16 53 15 41 Z", { fill: CREAM }),
    el(50, 51, 10.500, 7.500, CREAM), shine(38, 20, 11, 4.500, 0.6),
    el(24, 47, 4.500, 3, "#FF8A7A", { opacity: 0.55, blur: 1.2 * u }), el(76, 47, 4.500, 3, "#FF8A7A", { opacity: 0.55, blur: 1.2 * u }),
    hot ? [RoundedRectangle({ radius: 5 * u, fill: lit("#51617A", "#1B2230", "#0A0D14"), width: 21 * u, height: 13 * u, offset: { x: 24 * u, y: 31 * u } }), RoundedRectangle({ radius: 5 * u, fill: lit("#51617A", "#1B2230", "#0A0D14"), width: 21 * u, height: 13 * u, offset: { x: 55 * u, y: 31 * u } }), Capsule({ fill: "#1B2230", width: 14 * u, height: 3 * u, offset: { x: 43 * u, y: 33 * u } }), shine(30, 34.500, 3, 1.6, 0.8), shine(61, 34.500, 3, 1.6, 0.8)] : [eye(34), eye(66)],
    el(50, 46.500, 4.800, 3.400, lit("#6B4A40", "#2A130B", "#120704")), el(48.600, 45.300, 1.500, 0.900, "#FFFFFF", { opacity: 0.85 }),
    shape(44, 50, 12, 6, "M45 52 Q47.500 55.500 50 52 Q52.500 55.500 55 52", { stroke: DARK, lineWidth: Math.max(1, 1.3 * u), lineCap: "round" }),
    rain ? [shape(25, 2, 50, 24, "M25 25 C25 9 36 2 50 2 C64 2 75 9 75 25 Z", { fill: YELLOW }), el(50, 24, 34, 5.500, YELLOW), shine(39, 11, 7, 3.500, 0.7)] : null);
};
// The sky behind the fox: sun or moon, drops or flakes.
const scene = (s, c, day, mood) => {
  const at = (x, y, node) => ZStack({ offset: { x: x * s, y: y * s } }, node), spots = [[0.03, 0.05], [0.9, 0.02], [0.02, 0.42], [0.95, 0.3], [0.06, 0.74]];
  return ZStack({ align: "topLeading", width: s, height: s, frameAlign: "topLeading" },
    c <= 2 ? Circle({ fill: day ? { linear: ["#FFE79A", "#FFC23C"] } : { linear: ["#FFFFFF", "#C9D0F2"] }, width: s * 0.36, height: s * 0.36, offset: { x: s * 0.62, y: s * 0.02 } }) : null,
    c === 3 || (c > 3 && c <= 48) ? Path({ d: [["M", 0.2, 1], ["C", -0.05, 1, -0.05, 0.55, 0.2, 0.55], ["C", 0.22, 0.05, 0.62, -0.05, 0.7, 0.4], ["C", 1.05, 0.35, 1.08, 1, 0.8, 1], ["Z"]], fill: { linear: ["#FFFFFF", "#C4D3DF"] }, width: s * 0.44, height: s * 0.28, offset: { x: s * 0.54, y: s * 0.04 } }) : null,
    wet(c) ? spots.map(([x, y]) => at(x, y, Capsule({ fill: { linear: ["#E4F4FF", "#3F8FD0"] }, width: s * 0.032, height: s * 0.11, rotation: 14 }))) : null,
    white(c) ? spots.map(([x, y]) => at(x, y, Circle({ fill: { linear: ["#FFFFFF", "#D7E6F4"] }, width: s * 0.065, height: s * 0.065 }))) : null,
    fox(s, mood));
};

widget = {
  layout: 2,
  settings: { location: { title: "Konum", type: "text", default: "", reload: true } },
  perSettings: ["w", "place", "err"],
  initialState: { w: null, place: "", err: "" },
  refreshMinutes: 30,
  async load(ctx) {
    const typed = String(settingsOf(ctx).location ?? "").trim(), s = ctx.state;
    let here, place;
    if (typed) {
      const find = async name => { const r = await fetch("https://geocoding-api.open-meteo.com/v1/search?count=1&language=tr&format=json&name=" + encodeURIComponent(name)); if (!r.ok) throw new Error("HTTP " + r.status + " for geocoding: " + (await r.text()).slice(0, 200)); return (await r.json()).results?.[0]; };
      const parts = typed.split(/\s+/), cut = n => parts.slice(0, -n).join(" ") + ", " + parts.slice(-n).join(" ");
      here = await find(typed);
      if (!here && !typed.includes(",") && parts.length > 1) here = (await Promise.all([1, 2].filter(n => n < parts.length).map(n => find(cut(n))))).find(Boolean);
      if (!here) { s.w = null; s.place = ""; s.err = "city"; return; }
      place = [here.name, ["US", "CA", "AU"].includes(here.country_code) ? here.admin1 : here.country].filter(Boolean).join(", ");
    } else {
      try { here = await location.current({ maxAge: 600, place: true }); } catch (e) { if (!s.w) throw e; s.w = null; s.place = ""; s.err = "location"; return; }
      place = here.place?.city ?? here.place?.name ?? "";
    }
    const us = ctx.units.system !== "metric";
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + here.latitude.toFixed(2) + "&longitude=" + here.longitude.toFixed(2)
      + "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&hourly=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,weather_code,sunrise,sunset"
      + "&forecast_days=7&forecast_hours=36&timezone=auto&timeformat=unixtime&temperature_unit=" + ctx.units.temperature + "&wind_speed_unit=" + (us ? "mph" : "kmh"));
    if (!r.ok) throw new Error("HTTP " + r.status + " for forecast: " + (await r.text()).slice(0, 200));
    const d = await r.json(), c = d.current, h = d.hourly, y = d.daily;
    s.w = { zone: d.timezone, unit: ctx.units.temperature === "fahrenheit" ? "°F" : "°C", at: c.time * 1000, temp: c.temperature_2m, code: c.weather_code, feels: c.apparent_temperature, hum: c.relative_humidity_2m, wind: c.wind_speed_10m, windUnit: us ? "mil/sa" : "km/sa",
      hours: h.time.map((t, i) => [t * 1000, h.temperature_2m[i], h.weather_code[i], h.is_day[i]]),
      days: y.time.map((t, i) => [t * 1000, y.temperature_2m_max[i], y.temperature_2m_min[i], y.weather_code[i], y.sunrise[i] * 1000, y.sunset[i] * 1000]) };
    s.place = place; s.err = "";
  },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  leftOut: { small: ["refresh"] },
  timeline(ctx) { const next = Math.ceil((ctx.now + 1000) / HOUR) * HOUR; return Array.from({ length: 5 }, (_, i) => ({ at: next + i * HOUR, state: {} })); },
  // What holds at ctx.now: between 2 loads the hour that has begun stands for "now".
  now(ctx) {
    const w = ctx.state.w; if (!w) return null;
    const hour = w.hours.filter(h => h[0] <= ctx.now).pop(), old = hour && ctx.now - w.at > HOUR, today = w.days.filter(d => d[0] <= ctx.now).pop() ?? w.days[0];
    return { temp: old ? hour[1] : w.temp, code: old ? hour[2] : w.code, today, day: ctx.now >= today[4] && ctx.now < today[5], next: w.hours.filter(h => h[0] > ctx.now) };
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.family, w = ctx.state.w, n = widget.now(ctx), code = n ? n.code : 0, day = n ? n.day : true;
    const sky = !day ? SKIES.night : white(code) ? SKIES.snow : wet(code) ? SKIES.rain : code >= 3 ? SKIES.cloudy : SKIES.clear, ink = day ? DAYINK : NIGHTINK, soft = day ? DAYSOFT : NIGHTSOFT, track = { color: ink, opacity: 0.18 };
    const t = (s, font, weight = "semibold", o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), g = (s, font = 15, o = {}) => t(s, font, "regular", { color: soft, ...o });
    const c10 = !n ? 15 : w.unit === "°F" ? (n.temp - 32) / 1.8 : n.temp;
    const mood = { night: !day, rain: wet(code), cold: !wet(code) && (white(code) || c10 < 10), hot: day && code <= 2 && c10 >= 25 };
    mood.label = mood.rain ? "Yağmurluklu tilki" : mood.cold ? "Atkılı tilki" : mood.hot ? "Güneş gözlüklü tilki" : mood.night ? "Uyuyan tilki" : "Tilki";
    const root = { containerBackground: { linear: [sky, sky] }, tint: ink, color: ink, design: "rounded", padding: 0, fullBleed: true, align: "topLeading", ...FULL, frameAlign: "topLeading" };
    const put = (x, y, node) => ZStack({ offset: { x, y } }, node);
    if (!w) { const s = Math.min(H - 76, 240);
      return ZStack(root, put((W - s) / 2, 16, scene(s, 0, true, mood)), VStack({ padding: 20, ...FULL }, Spacer(), t(ctx.state.err === "city" ? "Şehir bulunamadı" : ctx.loadError || ctx.state.err ? "Konum yok" : "Hava geliyor", 15, "semibold", { maxWidth: "infinity" }))); }
    const place = ctx.state.place || "Buradaki hava", temp = Math.round(n.temp) + w.unit, range = "↑" + deg(n.today[1]) + " ↓" + deg(n.today[2]);
    const big = (font = 34) => t(temp, font, "bold", { contentTransition: "numericText", accentable: true });
    if (f === "small") return ZStack(root, put(W - 88, H - 92, scene(80, code, day, mood)),
      VStack({ align: "leading", spacing: 0, padding: 20, ...FULL }, g(place, 15, { ...LEFT, minScale: 0.87 }), big(), Spacer({ minLength: 0 }), t(word(code), 13, "semibold", { lineLimit: 2, width: 72, frameAlign: "leading" }), g(range, 13, { margin: { top: 4 }, fixedSize: true })));
    const again = Button({ action: "refresh" }, Icon("arrow-clockwise", { label: "Yenile", font: 17, color: soft, width: 32, height: 32, frameAlign: "topTrailing" }));
    const is12 = ctx.units.hours === 12, clock = ms => new Intl.DateTimeFormat(is12 ? "en-US" : "en-GB", { ...(is12 ? { hour: "numeric", hour12: true } : { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }), timeZone: w.zone }).format(new Date(ms)).replace(" ", "");
    const strip = k => HStack({ spacing: 0, maxWidth: "infinity" }, n.next.slice(0, k).map((h, i) => [i ? Spacer({ minLength: 0 }) : null, VStack({ spacing: 3, width: 40 }, g(clock(h[0]), 13, { fixedSize: true }), Icon(glyph(h[2], h[3] === 1), { font: 17, style: "fill", label: word(h[2]) }), t(deg(h[1]), 13, "semibold", { fixedSize: true }))]));
    if (f === "medium") return ZStack(root, put(W - 116, H - 116, scene(104, code, day, mood)),
      VStack({ align: "leading", spacing: 0, padding: 20, ...FULL }, HStack({ align: "top", ...LEFT }, VStack({ align: "leading", spacing: 4, width: 206 }, g(place, 15, { ...LEFT, minScale: 0.87 }), HStack({ spacing: 8, ...LEFT }, big(28), VStack({ align: "leading", spacing: 6, ...LEFT }, t(word(code), 15, "semibold", { minScale: 0.87 }), g(range, 15)))), Spacer({ minLength: 0 }), again),
        Spacer({ minLength: 0 }), HStack({ width: 196 }, strip(4))));
    // Large and up: the hero with a large fox, then hours and days. Extra large adds how it feels.
    const hero = (s, wide, h) => ZStack({ align: "topLeading", width: wide, height: h, frameAlign: "topLeading" }, put(wide - s - (f === "large" ? 34 : 0), h - s, scene(s, code, day, mood)),
      VStack({ align: "leading", spacing: 4, width: wide - s - (f === "large" ? 40 : 8), height: h, frameAlign: "topLeading" }, g(place, 15, { ...LEFT, lineLimit: 2 }), big(48), Spacer({ minLength: 0 }), t(word(code), 17, "semibold", { ...LEFT, lineLimit: 2 }), g(range, 15)));
    const low = Math.min(...w.days.map(d => d[2])), high = Math.max(...w.days.map(d => d[1]));
    const list = (k, rowH, wide) => { const bar = wide - 48 - 24 - 40 - 40 - 32, x = v => bar * (v - low) / Math.max(1, high - low), num = { width: 40, frameAlign: "trailing", monospacedDigit: true };
      return List({ id: "days", spacing: 0 }, w.days.filter(d => d[0] >= n.today[0]).slice(0, k).map((d, i) => HStack({ spacing: 8, height: rowH, maxWidth: "infinity" },
        t(i === 0 ? "Bugün" : new Intl.DateTimeFormat("tr-TR", { weekday: "short", timeZone: w.zone }).format(new Date(d[0] + 12 * HOUR)), 15, "semibold", { width: 48, frameAlign: "leading" }), Icon(glyph(d[3], true), { font: 17, style: "fill", width: 24, label: word(d[3]) }), g(deg(d[2]), 15, num),
        ZStack({ align: "leading", width: bar, height: 8 }, Capsule({ fill: track, width: bar, height: 8 }), Capsule({ fill: { linear: ["#FFB067", "#E8701F"], from: "leading", to: "trailing" }, width: Math.max(8, x(d[1]) - x(d[2])), height: 8, offset: { x: Math.min(bar - 8, x(d[2])) } })), t(deg(d[1]), 15, "semibold", num)))); };
    const cell = (a, b) => VStack({ align: "leading", spacing: 4, ...LEFT }, g(a, 13), t(b, 15));
    const cells = HStack({ spacing: 8, maxWidth: "infinity" }, cell("Hissedilen", w.feels == null ? "–" : deg(w.feels)), cell("Rüzgar", w.wind == null ? "–" : Math.round(w.wind) + " " + w.windUnit), cell("Nem", w.hum == null ? "–" : "%" + Math.round(w.hum)));
    const corner = VStack({ align: "trailing", padding: 20, ...FULL, frameAlign: "topTrailing" }, again);
    if (f === "extraWide") { const c = (W - 72) / 2;
      return ZStack(root, HStack({ spacing: 32, padding: 20, ...FULL }, VStack({ spacing: 0, width: c, height: H - 40 }, hero(196, c, 250), Spacer({ minLength: 0 }), cells),
        VStack({ spacing: 12, width: c, height: H - 40 }, HStack({ maxWidth: "infinity", padding: { trailing: 36 } }, strip(6)), list(7, Math.floor((H - 40 - 74) / 7), c))), corner); }
    const xl = f === "extraLarge", top = xl ? 184 : 128, extra = xl ? 38 + 16 : 0, k = xl ? 7 : 4, gap = xl ? 16 : 10;
    return ZStack(root, VStack({ spacing: 0, padding: 20, ...FULL }, hero(xl ? 168 : 128, W - 40, top), Spacer({ height: gap }), xl ? [cells, Spacer({ height: gap })] : null, strip(6), Spacer({ height: gap }), list(k, Math.floor((H - 40 - top - extra - 62 - 2 * gap) / k), W - 40)), corner);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const n = widget.now(ctx); return n ? VStack({ spacing: 0 }, Icon(glyph(n.code, n.day), { font: 17, style: "fill", label: word(n.code) }), Text(deg(n.temp), { font: 17, weight: "semibold", lineLimit: 1, minScale: 0.6 })) : Icon("cloud-sun", { font: 28, style: "fill", label: "Hava" }); },
    rectangular: ctx => { const n = widget.now(ctx); return VStack({ align: "leading", spacing: 0, ...LEFT }, n ? [Text(Math.round(n.temp) + ctx.state.w.unit + " " + word(n.code), { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.8 }), Text("↑" + deg(n.today[1]) + " ↓" + deg(n.today[2]), { font: 15, lineLimit: 1 }), Text(ctx.state.place || "Buradaki hava", { font: 15, color: "secondary", lineLimit: 1 })] : Text("Hava geliyor", { font: 15, weight: "semibold", lineLimit: 1 })); },
    inline: ctx => { const n = widget.now(ctx); return Text(n ? Math.round(n.temp) + ctx.state.w.unit + " " + word(n.code) : "Hava geliyor", { lineLimit: 1 }); },
  },
};
