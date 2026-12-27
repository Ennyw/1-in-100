{
  /*SHARED*/
  const BANK_TEXT = document.getElementById("bank").textContent.trim(),
    SEAL = "__SEAL__",
    BANK = JSON.parse(BANK_TEXT);
  const API = "__URL__" || location.origin,
    KEY = "__KEY__",
    SITE = "__SITE__";
  const QSECS = 12,
    CYCLE = 19000,
    READY = 5000,
    BYID = Object.fromEntries(BANK.q.map((q) => [q[0], q]));
  const FL = Object.fromEntries(BANK.flags.map((f) => [f[1], f]));
  const CAT = { flags: "Flags", history: "History", sports: "Sport", general: "General", logic: "Think it through" };
  const $ = (i) => document.getElementById(i),
    esc = (s) =>
      String(s).replace(
        /[&<>"']/g,
        (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
      );
  const sha = async (s) => {
    if (!crypto.subtle) return sha256(s); // http on the home network
    return [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))]
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("");
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------- flags ----------
  const GROUP = { v: "v", h: "h", h2: "h", t: "h", b: "b", n: "n", n2: "n", d: "d", do: "d", x: "d" };
  function drawFlag(t, a, b, c, label) {
    const R = (x, y, w, h, col) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}"/>`;
    let s = "";
    if (t === "v") s = R(0, 0, 10, 20, a) + R(10, 0, 10, 20, b) + R(20, 0, 10, 20, c);
    else if (t === "h") s = R(0, 0, 30, 6.67, a) + R(0, 6.67, 30, 6.67, b) + R(0, 13.33, 30, 6.67, c);
    else if (t === "h2") s = R(0, 0, 30, 10, a) + R(0, 10, 30, 5, b) + R(0, 15, 30, 5, c);
    else if (t === "b") s = R(0, 0, 30, 10, a) + R(0, 10, 30, 10, b);
    else if (t === "n") s = R(0, 0, 30, 20, a) + R(9, 0, 4, 20, b) + R(0, 8, 30, 4, b);
    else if (t === "n2")
      s = R(0, 0, 30, 20, a) + R(8, 0, 6, 20, b) + R(0, 7, 30, 6, b) + R(9.5, 0, 3, 20, c) + R(0, 8.5, 30, 3, c);
    else if (t === "d") s = R(0, 0, 30, 20, a) + `<circle cx="15" cy="10" r="6" fill="${b}"/>`;
    else if (t === "do") s = R(0, 0, 30, 20, a) + `<circle cx="13.5" cy="10" r="6" fill="${b}"/>`;
    else if (t === "t") s = R(0, 0, 30, 20, a) + R(0, 3.33, 30, 13.34, b) + R(0, 6.67, 30, 6.66, c);
    else if (t === "x")
      return `<svg viewBox="0 0 20 20" role="img" aria-label="${label}">${R(0, 0, 20, 20, a)}${R(8, 4, 4, 12, b)}${R(4, 8, 12, 4, b)}</svg>`;
    return `<svg viewBox="0 0 30 20" role="img" aria-label="${label}">${s}</svg>`;
  }
  const ISO = {
    Afghanistan: "AF",
    "Åland Islands": "AX",
    Albania: "AL",
    Algeria: "DZ",
    "American Samoa": "AS",
    Andorra: "AD",
    Angola: "AO",
    Anguilla: "AI",
    "Antigua and Barbuda": "AG",
    Argentina: "AR",
    Armenia: "AM",
    Aruba: "AW",
    Australia: "AU",
    Austria: "AT",
    Azerbaijan: "AZ",
    Bahamas: "BS",
    Bahrain: "BH",
    Bangladesh: "BD",
    Barbados: "BB",
    Belarus: "BY",
    Belgium: "BE",
    Belize: "BZ",
    Benin: "BJ",
    Bermuda: "BM",
    Bhutan: "BT",
    Bolivia: "BO",
    "Bosnia and Herzegovina": "BA",
    Botswana: "BW",
    Brazil: "BR",
    "British Virgin Islands": "VG",
    Brunei: "BN",
    Bulgaria: "BG",
    "Burkina Faso": "BF",
    Burundi: "BI",
    Cambodia: "KH",
    Cameroon: "CM",
    Canada: "CA",
    "Cape Verde": "CV",
    "Caribbean Netherlands": "BQ",
    "Cayman Islands": "KY",
    "Central African Republic": "CF",
    Chad: "TD",
    Chile: "CL",
    China: "CN",
    "Christmas Island": "CX",
    "Cocos (Keeling) Islands": "CC",
    Colombia: "CO",
    Comoros: "KM",
    Congo: "CG",
    "Cook Islands": "CK",
    "Costa Rica": "CR",
    "Côte d’Ivoire": "CI",
    Croatia: "HR",
    Cuba: "CU",
    Curaçao: "CW",
    Cyprus: "CY",
    Czechia: "CZ",
    Denmark: "DK",
    Djibouti: "DJ",
    Dominica: "DM",
    "Dominican Republic": "DO",
    "DR Congo": "CD",
    Ecuador: "EC",
    Egypt: "EG",
    "El Salvador": "SV",
    "Equatorial Guinea": "GQ",
    Eritrea: "ER",
    Estonia: "EE",
    Eswatini: "SZ",
    Ethiopia: "ET",
    "Falkland Islands": "FK",
    "Faroe Islands": "FO",
    Fiji: "FJ",
    Finland: "FI",
    France: "FR",
    "French Guiana": "GF",
    "French Polynesia": "PF",
    Gabon: "GA",
    Gambia: "GM",
    Georgia: "GE",
    Germany: "DE",
    Ghana: "GH",
    Gibraltar: "GI",
    Greece: "GR",
    Greenland: "GL",
    Grenada: "GD",
    Guadeloupe: "GP",
    Guam: "GU",
    Guatemala: "GT",
    Guernsey: "GG",
    Guinea: "GN",
    "Guinea-Bissau": "GW",
    Guyana: "GY",
    Haiti: "HT",
    Honduras: "HN",
    "Hong Kong": "HK",
    Hungary: "HU",
    Iceland: "IS",
    India: "IN",
    Indonesia: "ID",
    Iran: "IR",
    Iraq: "IQ",
    Ireland: "IE",
    "Isle of Man": "IM",
    Israel: "IL",
    Italy: "IT",
    Jamaica: "JM",
    Japan: "JP",
    Jersey: "JE",
    Jordan: "JO",
    Kazakhstan: "KZ",
    Kenya: "KE",
    Kiribati: "KI",
    Kosovo: "XK",
    Kuwait: "KW",
    Kyrgyzstan: "KG",
    Laos: "LA",
    Latvia: "LV",
    Lebanon: "LB",
    Lesotho: "LS",
    Liberia: "LR",
    Libya: "LY",
    Liechtenstein: "LI",
    Lithuania: "LT",
    Luxembourg: "LU",
    Macao: "MO",
    Madagascar: "MG",
    Malawi: "MW",
    Malaysia: "MY",
    Maldives: "MV",
    Mali: "ML",
    Malta: "MT",
    "Marshall Islands": "MH",
    Martinique: "MQ",
    Mauritania: "MR",
    Mauritius: "MU",
    Mayotte: "YT",
    Mexico: "MX",
    Micronesia: "FM",
    Moldova: "MD",
    Monaco: "MC",
    Mongolia: "MN",
    Montenegro: "ME",
    Montserrat: "MS",
    Morocco: "MA",
    Mozambique: "MZ",
    Myanmar: "MM",
    Namibia: "NA",
    Nauru: "NR",
    Nepal: "NP",
    Netherlands: "NL",
    "New Caledonia": "NC",
    "New Zealand": "NZ",
    Nicaragua: "NI",
    Niger: "NE",
    Nigeria: "NG",
    Niue: "NU",
    "Norfolk Island": "NF",
    "North Korea": "KP",
    "North Macedonia": "MK",
    "Northern Mariana Islands": "MP",
    Norway: "NO",
    Oman: "OM",
    Pakistan: "PK",
    Palau: "PW",
    Palestine: "PS",
    Panama: "PA",
    "Papua New Guinea": "PG",
    Paraguay: "PY",
    Peru: "PE",
    Philippines: "PH",
    "Pitcairn Islands": "PN",
    Poland: "PL",
    Portugal: "PT",
    "Puerto Rico": "PR",
    Qatar: "QA",
    Réunion: "RE",
    Romania: "RO",
    Russia: "RU",
    Rwanda: "RW",
    "Saint Barthélemy": "BL",
    "Saint Helena": "SH",
    "Saint Kitts and Nevis": "KN",
    "Saint Lucia": "LC",
    "Saint Martin": "MF",
    "Saint Pierre and Miquelon": "PM",
    "Saint Vincent and the Grenadines": "VC",
    Samoa: "WS",
    "San Marino": "SM",
    "São Tomé and Príncipe": "ST",
    "Saudi Arabia": "SA",
    Senegal: "SN",
    Serbia: "RS",
    Seychelles: "SC",
    "Sierra Leone": "SL",
    Singapore: "SG",
    "Sint Maarten": "SX",
    Slovakia: "SK",
    Slovenia: "SI",
    "Solomon Islands": "SB",
    Somalia: "SO",
    "South Africa": "ZA",
    "South Korea": "KR",
    "South Sudan": "SS",
    Spain: "ES",
    "Sri Lanka": "LK",
    Sudan: "SD",
    Suriname: "SR",
    "Svalbard and Jan Mayen": "SJ",
    Sweden: "SE",
    Switzerland: "CH",
    Syria: "SY",
    Taiwan: "TW",
    Tajikistan: "TJ",
    Tanzania: "TZ",
    Thailand: "TH",
    "Timor-Leste": "TL",
    Togo: "TG",
    Tokelau: "TK",
    Tonga: "TO",
    "Trinidad and Tobago": "TT",
    Tunisia: "TN",
    Turkey: "TR",
    Turkmenistan: "TM",
    "Turks and Caicos Islands": "TC",
    Tuvalu: "TV",
    Uganda: "UG",
    Ukraine: "UA",
    "United Arab Emirates": "AE",
    "United Kingdom": "GB",
    "United States": "US",
    Uruguay: "UY",
    "US Virgin Islands": "VI",
    Uzbekistan: "UZ",
    Vanuatu: "VU",
    "Vatican City": "VA",
    Venezuela: "VE",
    Vietnam: "VN",
    "Wallis and Futuna": "WF",
    "Western Sahara": "EH",
    Yemen: "YE",
    Zambia: "ZM",
    Zimbabwe: "ZW",
  };
  const COUNTRIES = Object.keys(ISO);
  const emo = (name) =>
    ISO[name] ? String.fromCodePoint(...[...ISO[name]].map((c) => 0x1f1a5 + c.charCodeAt(0))) : "🌍";
  const whoLine = (n) =>
    `<svg class="pic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a4 4 0 1 0 0 8a4 4 0 1 0 0-8M9.5 11.5L7 19h10l-2.5-7.5M5 21.5h14"/></svg>${n} real ${n === 1 ? "person" : "people"} · <svg class="pic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14v11H5zM12 8V4M9 12.5v1.500M15 12.500v1.500M9.500 16.500h5M2.500 12v4M21.500 12v4"/></svg>${Math.max(0, ROOM - n)} bot${ROOM - n === 1 ? "" : "s"}`;
  const ord = (n) => (n % 100 >= 11 && n % 100 <= 13 ? "th" : { 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th");
  const EMOJI_FLAGS = (() => {
    try {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 32;
      const c = cv.getContext("2d", { willReadFrequently: true });
      c.font = "28px sans-serif";
      c.textBaseline = "top";
      c.fillText("\u{1F1EF}\u{1F1F5}", 0, 0);
      const d = c.getImageData(0, 0, 32, 32).data;
      for (let p = 0; p < d.length; p += 4)
        if (d[p + 3] > 100 && d[p] > 150 && d[p + 1] < 90 && d[p + 2] < 90) return true;
      return false;
    } catch {
      return false;
    }
  })(); // true only where the Japan flag emoji draws in red
  function flag(name) {
    const f = FL[name];
    if (f) return drawFlag(f[2], f[3], f[4], f[5], esc(name));
    if (name && ISO[name] && EMOJI_FLAGS)
      return `<svg viewBox="0 0 30 20" role="img" aria-label="${esc(name)}"><text x="15" y="17.5" font-size="21" text-anchor="middle">${emo(name)}</text></svg>`;
    const ab = name
      ? esc(
          name
            .replace(/[^A-Za-z ]/g, "")
            .split(" ")
            .map((w) => w[0])
            .join("")
            .slice(0, 3)
            .toUpperCase() || "–"
        )
      : "";
    return `<svg viewBox="0 0 30 20" role="img" aria-label="${name ? esc(name) : "no country"}"><rect width="30" height="20" rx="1" fill="#3a4a7a"/><text x="15" y="13.2" font-size="${ab.length > 2 ? 6 : 7.5}" font-weight="700" text-anchor="middle" fill="#fff" font-family="Archivo,sans-serif">${ab}</text></svg>`;
  }

  // ---------- guess the player's country on their own device (time zone, then language). Nothing is sent anywhere for this. ----------
  const TZ = {
    "Europe/Dublin": "Ireland",
    "Europe/London": "United Kingdom",
    "Europe/Belfast": "United Kingdom",
    "Europe/Paris": "France",
    "Europe/Berlin": "Germany",
    "Europe/Busingen": "Germany",
    "Europe/Rome": "Italy",
    "Europe/Madrid": "Spain",
    "Atlantic/Canary": "Spain",
    "Africa/Ceuta": "Spain",
    "Europe/Lisbon": "Portugal",
    "Atlantic/Madeira": "Portugal",
    "Atlantic/Azores": "Portugal",
    "Europe/Amsterdam": "Netherlands",
    "Europe/Brussels": "Belgium",
    "Europe/Luxembourg": "Luxembourg",
    "Europe/Zurich": "Switzerland",
    "Europe/Vienna": "Austria",
    "Europe/Prague": "Czechia",
    "Europe/Warsaw": "Poland",
    "Europe/Budapest": "Hungary",
    "Europe/Bucharest": "Romania",
    "Europe/Sofia": "Bulgaria",
    "Europe/Zagreb": "Croatia",
    "Europe/Athens": "Greece",
    "Europe/Istanbul": "Turkey",
    "Asia/Istanbul": "Turkey",
    "Europe/Kiev": "Ukraine",
    "Europe/Kyiv": "Ukraine",
    "Europe/Tallinn": "Estonia",
    "Europe/Vilnius": "Lithuania",
    "Europe/Helsinki": "Finland",
    "Europe/Stockholm": "Sweden",
    "Europe/Oslo": "Norway",
    "Europe/Copenhagen": "Denmark",
    "Atlantic/Reykjavik": "Iceland",
    "America/New_York": "United States",
    "America/Chicago": "United States",
    "America/Denver": "United States",
    "America/Los_Angeles": "United States",
    "America/Phoenix": "United States",
    "America/Anchorage": "United States",
    "Pacific/Honolulu": "United States",
    "America/Detroit": "United States",
    "America/Boise": "United States",
    "America/Toronto": "Canada",
    "America/Vancouver": "Canada",
    "America/Edmonton": "Canada",
    "America/Winnipeg": "Canada",
    "America/Halifax": "Canada",
    "America/St_Johns": "Canada",
    "America/Regina": "Canada",
    "America/Montreal": "Canada",
    "America/Mexico_City": "Mexico",
    "America/Monterrey": "Mexico",
    "America/Cancun": "Mexico",
    "America/Tijuana": "Mexico",
    "America/Merida": "Mexico",
    "America/Chihuahua": "Mexico",
    "America/Sao_Paulo": "Brazil",
    "America/Manaus": "Brazil",
    "America/Fortaleza": "Brazil",
    "America/Recife": "Brazil",
    "America/Bahia": "Brazil",
    "America/Belem": "Brazil",
    "America/Buenos_Aires": "Argentina",
    "America/Santiago": "Chile",
    "America/Bogota": "Colombia",
    "America/Lima": "Peru",
    "Africa/Lagos": "Nigeria",
    "Africa/Accra": "Ghana",
    "Africa/Nairobi": "Kenya",
    "Africa/Johannesburg": "South Africa",
    "Africa/Cairo": "Egypt",
    "Africa/Casablanca": "Morocco",
    "Africa/Abidjan": "Côte d’Ivoire",
    "Africa/Bamako": "Mali",
    "Africa/Freetown": "Sierra Leone",
    "Africa/Libreville": "Gabon",
    "Asia/Kolkata": "India",
    "Asia/Calcutta": "India",
    "Asia/Karachi": "Pakistan",
    "Asia/Dhaka": "Bangladesh",
    "Asia/Shanghai": "China",
    "Asia/Urumqi": "China",
    "Asia/Tokyo": "Japan",
    "Asia/Seoul": "South Korea",
    "Asia/Manila": "Philippines",
    "Asia/Singapore": "Singapore",
    "Asia/Kuala_Lumpur": "Malaysia",
    "Asia/Kuching": "Malaysia",
    "Asia/Bangkok": "Thailand",
    "Asia/Ho_Chi_Minh": "Vietnam",
    "Asia/Saigon": "Vietnam",
    "Asia/Jakarta": "Indonesia",
    "Asia/Pontianak": "Indonesia",
    "Asia/Makassar": "Indonesia",
    "Asia/Jayapura": "Indonesia",
    "Asia/Dubai": "United Arab Emirates",
    "Asia/Riyadh": "Saudi Arabia",
    "Asia/Jerusalem": "Israel",
    "Asia/Tel_Aviv": "Israel",
    "Australia/Sydney": "Australia",
    "Australia/Melbourne": "Australia",
    "Australia/Brisbane": "Australia",
    "Australia/Perth": "Australia",
    "Australia/Adelaide": "Australia",
    "Australia/Hobart": "Australia",
    "Australia/Darwin": "Australia",
    "Pacific/Auckland": "New Zealand",
    "Europe/Moscow": "Russia",
    "Europe/Kaliningrad": "Russia",
    "Europe/Samara": "Russia",
    "Europe/Volgograd": "Russia",
    "Europe/Saratov": "Russia",
    "Europe/Ulyanovsk": "Russia",
    "Europe/Astrakhan": "Russia",
    "Europe/Kirov": "Russia",
    "Asia/Yekaterinburg": "Russia",
    "Asia/Omsk": "Russia",
    "Asia/Novosibirsk": "Russia",
    "Asia/Barnaul": "Russia",
    "Asia/Tomsk": "Russia",
    "Asia/Novokuznetsk": "Russia",
    "Asia/Krasnoyarsk": "Russia",
    "Asia/Irkutsk": "Russia",
    "Asia/Chita": "Russia",
    "Asia/Yakutsk": "Russia",
    "Asia/Khandyga": "Russia",
    "Asia/Vladivostok": "Russia",
    "Asia/Ust-Nera": "Russia",
    "Asia/Magadan": "Russia",
    "Asia/Sakhalin": "Russia",
    "Asia/Srednekolymsk": "Russia",
    "Asia/Kamchatka": "Russia",
    "Asia/Anadyr": "Russia",
    "Europe/Minsk": "Belarus",
    "Europe/Riga": "Latvia",
    "Europe/Chisinau": "Moldova",
    "Europe/Belgrade": "Serbia",
    "Europe/Sarajevo": "Bosnia and Herzegovina",
    "Europe/Skopje": "North Macedonia",
    "Europe/Podgorica": "Montenegro",
    "Europe/Tirane": "Albania",
    "Europe/Bratislava": "Slovakia",
    "Europe/Ljubljana": "Slovenia",
    "Europe/Malta": "Malta",
    "Asia/Nicosia": "Cyprus",
    "Asia/Famagusta": "Cyprus",
    "Europe/Monaco": "Monaco",
    "Europe/Andorra": "Andorra",
    "Europe/San_Marino": "San Marino",
    "Europe/Vaduz": "Liechtenstein",
    "Europe/Vatican": "Vatican City",
    "Europe/Gibraltar": "Gibraltar",
    "Europe/Isle_of_Man": "Isle of Man",
    "Europe/Jersey": "Jersey",
    "Europe/Guernsey": "Guernsey",
    "Atlantic/Faroe": "Faroe Islands",
    "Europe/Mariehamn": "Åland Islands",
    "Arctic/Longyearbyen": "Svalbard and Jan Mayen",
    "America/Nuuk": "Greenland",
    "America/Godthab": "Greenland",
    "America/Danmarkshavn": "Greenland",
    "America/Scoresbysund": "Greenland",
    "America/Thule": "Greenland",
    "Asia/Tbilisi": "Georgia",
    "Asia/Yerevan": "Armenia",
    "Asia/Baku": "Azerbaijan",
    "Asia/Tehran": "Iran",
    "Asia/Baghdad": "Iraq",
    "Asia/Damascus": "Syria",
    "Asia/Beirut": "Lebanon",
    "Asia/Amman": "Jordan",
    "Asia/Gaza": "Palestine",
    "Asia/Hebron": "Palestine",
    "Asia/Kuwait": "Kuwait",
    "Asia/Bahrain": "Bahrain",
    "Asia/Qatar": "Qatar",
    "Asia/Muscat": "Oman",
    "Asia/Aden": "Yemen",
    "Asia/Kabul": "Afghanistan",
    "Asia/Almaty": "Kazakhstan",
    "Asia/Qostanay": "Kazakhstan",
    "Asia/Aqtobe": "Kazakhstan",
    "Asia/Aqtau": "Kazakhstan",
    "Asia/Atyrau": "Kazakhstan",
    "Asia/Oral": "Kazakhstan",
    "Asia/Qyzylorda": "Kazakhstan",
    "Asia/Tashkent": "Uzbekistan",
    "Asia/Samarkand": "Uzbekistan",
    "Asia/Bishkek": "Kyrgyzstan",
    "Asia/Dushanbe": "Tajikistan",
    "Asia/Ashgabat": "Turkmenistan",
    "Asia/Ulaanbaatar": "Mongolia",
    "Asia/Hovd": "Mongolia",
    "Asia/Choibalsan": "Mongolia",
    "Asia/Colombo": "Sri Lanka",
    "Asia/Kathmandu": "Nepal",
    "Asia/Katmandu": "Nepal",
    "Asia/Thimphu": "Bhutan",
    "Indian/Maldives": "Maldives",
    "Asia/Yangon": "Myanmar",
    "Asia/Rangoon": "Myanmar",
    "Asia/Phnom_Penh": "Cambodia",
    "Asia/Vientiane": "Laos",
    "Asia/Brunei": "Brunei",
    "Asia/Dili": "Timor-Leste",
    "Asia/Taipei": "Taiwan",
    "Asia/Hong_Kong": "Hong Kong",
    "Asia/Macau": "Macao",
    "Asia/Pyongyang": "North Korea",
    "Africa/Addis_Ababa": "Ethiopia",
    "Africa/Dar_es_Salaam": "Tanzania",
    "Africa/Kampala": "Uganda",
    "Africa/Kigali": "Rwanda",
    "Africa/Bujumbura": "Burundi",
    "Africa/Mogadishu": "Somalia",
    "Africa/Djibouti": "Djibouti",
    "Africa/Asmara": "Eritrea",
    "Africa/Khartoum": "Sudan",
    "Africa/Juba": "South Sudan",
    "Africa/Tripoli": "Libya",
    "Africa/Tunis": "Tunisia",
    "Africa/Algiers": "Algeria",
    "Africa/El_Aaiun": "Western Sahara",
    "Africa/Nouakchott": "Mauritania",
    "Africa/Dakar": "Senegal",
    "Africa/Banjul": "Gambia",
    "Africa/Bissau": "Guinea-Bissau",
    "Africa/Conakry": "Guinea",
    "Africa/Monrovia": "Liberia",
    "Africa/Ouagadougou": "Burkina Faso",
    "Africa/Niamey": "Niger",
    "Africa/Ndjamena": "Chad",
    "Africa/Lome": "Togo",
    "Africa/Porto-Novo": "Benin",
    "Africa/Douala": "Cameroon",
    "Africa/Malabo": "Equatorial Guinea",
    "Africa/Bangui": "Central African Republic",
    "Africa/Brazzaville": "Congo",
    "Africa/Kinshasa": "DR Congo",
    "Africa/Lubumbashi": "DR Congo",
    "Africa/Luanda": "Angola",
    "Africa/Lusaka": "Zambia",
    "Africa/Harare": "Zimbabwe",
    "Africa/Maputo": "Mozambique",
    "Africa/Blantyre": "Malawi",
    "Africa/Gaborone": "Botswana",
    "Africa/Windhoek": "Namibia",
    "Africa/Maseru": "Lesotho",
    "Africa/Mbabane": "Eswatini",
    "Indian/Antananarivo": "Madagascar",
    "Indian/Mauritius": "Mauritius",
    "Indian/Mahe": "Seychelles",
    "Indian/Comoro": "Comoros",
    "Indian/Mayotte": "Mayotte",
    "Indian/Reunion": "Réunion",
    "Atlantic/Cape_Verde": "Cape Verde",
    "Africa/Sao_Tome": "São Tomé and Príncipe",
    "Atlantic/St_Helena": "Saint Helena",
    "America/Caracas": "Venezuela",
    "America/Guayaquil": "Ecuador",
    "Pacific/Galapagos": "Ecuador",
    "America/La_Paz": "Bolivia",
    "America/Asuncion": "Paraguay",
    "America/Montevideo": "Uruguay",
    "America/Guyana": "Guyana",
    "America/Paramaribo": "Suriname",
    "America/Cayenne": "French Guiana",
    "Atlantic/Stanley": "Falkland Islands",
    "America/Guatemala": "Guatemala",
    "America/El_Salvador": "El Salvador",
    "America/Tegucigalpa": "Honduras",
    "America/Managua": "Nicaragua",
    "America/Costa_Rica": "Costa Rica",
    "America/Panama": "Panama",
    "America/Belize": "Belize",
    "America/Havana": "Cuba",
    "America/Jamaica": "Jamaica",
    "America/Port-au-Prince": "Haiti",
    "America/Santo_Domingo": "Dominican Republic",
    "America/Puerto_Rico": "Puerto Rico",
    "America/Nassau": "Bahamas",
    "America/Barbados": "Barbados",
    "America/Port_of_Spain": "Trinidad and Tobago",
    "America/Grenada": "Grenada",
    "America/St_Lucia": "Saint Lucia",
    "America/St_Vincent": "Saint Vincent and the Grenadines",
    "America/Dominica": "Dominica",
    "America/Antigua": "Antigua and Barbuda",
    "America/St_Kitts": "Saint Kitts and Nevis",
    "America/Anguilla": "Anguilla",
    "America/Montserrat": "Montserrat",
    "America/Tortola": "British Virgin Islands",
    "America/St_Thomas": "US Virgin Islands",
    "America/Cayman": "Cayman Islands",
    "America/Grand_Turk": "Turks and Caicos Islands",
    "Atlantic/Bermuda": "Bermuda",
    "America/Aruba": "Aruba",
    "America/Curacao": "Curaçao",
    "America/Kralendijk": "Caribbean Netherlands",
    "America/Lower_Princes": "Sint Maarten",
    "America/Marigot": "Saint Martin",
    "America/St_Barthelemy": "Saint Barthélemy",
    "America/Guadeloupe": "Guadeloupe",
    "America/Martinique": "Martinique",
    "America/Miquelon": "Saint Pierre and Miquelon",
    "Pacific/Port_Moresby": "Papua New Guinea",
    "Pacific/Bougainville": "Papua New Guinea",
    "Pacific/Fiji": "Fiji",
    "Pacific/Guadalcanal": "Solomon Islands",
    "Pacific/Efate": "Vanuatu",
    "Pacific/Noumea": "New Caledonia",
    "Pacific/Apia": "Samoa",
    "Pacific/Tongatapu": "Tonga",
    "Pacific/Tarawa": "Kiribati",
    "Pacific/Kanton": "Kiribati",
    "Pacific/Kiritimati": "Kiribati",
    "Pacific/Funafuti": "Tuvalu",
    "Pacific/Nauru": "Nauru",
    "Pacific/Majuro": "Marshall Islands",
    "Pacific/Kwajalein": "Marshall Islands",
    "Pacific/Pohnpei": "Micronesia",
    "Pacific/Chuuk": "Micronesia",
    "Pacific/Kosrae": "Micronesia",
    "Pacific/Palau": "Palau",
    "Pacific/Guam": "Guam",
    "Pacific/Saipan": "Northern Mariana Islands",
    "Pacific/Pago_Pago": "American Samoa",
    "Pacific/Tahiti": "French Polynesia",
    "Pacific/Marquesas": "French Polynesia",
    "Pacific/Gambier": "French Polynesia",
    "Pacific/Rarotonga": "Cook Islands",
    "Pacific/Niue": "Niue",
    "Pacific/Fakaofo": "Tokelau",
    "Pacific/Wallis": "Wallis and Futuna",
    "Pacific/Norfolk": "Norfolk Island",
    "Pacific/Pitcairn": "Pitcairn Islands",
    "Indian/Christmas": "Christmas Island",
    "Indian/Cocos": "Cocos (Keeling) Islands",
    "America/Adak": "United States",
    "America/Juneau": "United States",
    "America/Metlakatla": "United States",
    "America/Nome": "United States",
    "America/Sitka": "United States",
    "America/Yakutat": "United States",
    "America/Menominee": "United States",
    "America/Indianapolis": "United States",
    "America/Louisville": "United States",
    "America/North_Dakota/Beulah": "United States",
    "America/North_Dakota/Center": "United States",
    "America/North_Dakota/New_Salem": "United States",
    "Pacific/Midway": "United States",
    "Pacific/Wake": "United States",
    "America/Blanc-Sablon": "Canada",
    "America/Cambridge_Bay": "Canada",
    "America/Coral_Harbour": "Canada",
    "America/Creston": "Canada",
    "America/Dawson": "Canada",
    "America/Dawson_Creek": "Canada",
    "America/Fort_Nelson": "Canada",
    "America/Glace_Bay": "Canada",
    "America/Goose_Bay": "Canada",
    "America/Inuvik": "Canada",
    "America/Iqaluit": "Canada",
    "America/Moncton": "Canada",
    "America/Rankin_Inlet": "Canada",
    "America/Resolute": "Canada",
    "America/Swift_Current": "Canada",
    "America/Whitehorse": "Canada",
    "America/Araguaina": "Brazil",
    "America/Boa_Vista": "Brazil",
    "America/Campo_Grande": "Brazil",
    "America/Cuiaba": "Brazil",
    "America/Eirunepe": "Brazil",
    "America/Maceio": "Brazil",
    "America/Noronha": "Brazil",
    "America/Porto_Velho": "Brazil",
    "America/Rio_Branco": "Brazil",
    "America/Santarem": "Brazil",
    "America/Bahia_Banderas": "Mexico",
    "America/Ciudad_Juarez": "Mexico",
    "America/Hermosillo": "Mexico",
    "America/Matamoros": "Mexico",
    "America/Mazatlan": "Mexico",
    "America/Ojinaga": "Mexico",
    "America/Catamarca": "Argentina",
    "America/Cordoba": "Argentina",
    "America/Jujuy": "Argentina",
    "America/Mendoza": "Argentina",
    "America/Coyhaique": "Chile",
    "America/Punta_Arenas": "Chile",
    "Pacific/Easter": "Chile",
    "Australia/Broken_Hill": "Australia",
    "Australia/Eucla": "Australia",
    "Australia/Lindeman": "Australia",
    "Australia/Lord_Howe": "Australia",
    "Antarctica/Macquarie": "Australia",
    "Pacific/Chatham": "New Zealand",
    "Africa/Asmera": "Eritrea",
    "Atlantic/Faeroe": "Faroe Islands",
    "Pacific/Enderbury": "Kiribati",
    "Pacific/Ponape": "Micronesia",
    "Pacific/Truk": "Micronesia",
  };
  const REGION = {
    IE: "Ireland",
    GB: "United Kingdom",
    UK: "United Kingdom",
    FR: "France",
    DE: "Germany",
    IT: "Italy",
    ES: "Spain",
    PT: "Portugal",
    NL: "Netherlands",
    BE: "Belgium",
    LU: "Luxembourg",
    CH: "Switzerland",
    AT: "Austria",
    CZ: "Czechia",
    PL: "Poland",
    HU: "Hungary",
    RO: "Romania",
    BG: "Bulgaria",
    HR: "Croatia",
    GR: "Greece",
    TR: "Turkey",
    UA: "Ukraine",
    EE: "Estonia",
    LT: "Lithuania",
    FI: "Finland",
    SE: "Sweden",
    NO: "Norway",
    DK: "Denmark",
    IS: "Iceland",
    CA: "Canada",
    MX: "Mexico",
    BR: "Brazil",
    AR: "Argentina",
    CL: "Chile",
    CO: "Colombia",
    PE: "Peru",
    NG: "Nigeria",
    GH: "Ghana",
    KE: "Kenya",
    ZA: "South Africa",
    EG: "Egypt",
    MA: "Morocco",
    CI: "Côte d’Ivoire",
    ML: "Mali",
    SL: "Sierra Leone",
    GA: "Gabon",
    IN: "India",
    PK: "Pakistan",
    BD: "Bangladesh",
    CN: "China",
    JP: "Japan",
    KR: "South Korea",
    PH: "Philippines",
    SG: "Singapore",
    MY: "Malaysia",
    TH: "Thailand",
    VN: "Vietnam",
    ID: "Indonesia",
    AE: "United Arab Emirates",
    SA: "Saudi Arabia",
    IL: "Israel",
    AU: "Australia",
    NZ: "New Zealand",
    AF: "Afghanistan",
    AX: "Åland Islands",
    AL: "Albania",
    DZ: "Algeria",
    AS: "American Samoa",
    AD: "Andorra",
    AO: "Angola",
    AI: "Anguilla",
    AG: "Antigua and Barbuda",
    AM: "Armenia",
    AW: "Aruba",
    AZ: "Azerbaijan",
    BS: "Bahamas",
    BH: "Bahrain",
    BB: "Barbados",
    BY: "Belarus",
    BZ: "Belize",
    BJ: "Benin",
    BM: "Bermuda",
    BT: "Bhutan",
    BO: "Bolivia",
    BA: "Bosnia and Herzegovina",
    BW: "Botswana",
    VG: "British Virgin Islands",
    BN: "Brunei",
    BF: "Burkina Faso",
    BI: "Burundi",
    KH: "Cambodia",
    CM: "Cameroon",
    CV: "Cape Verde",
    BQ: "Caribbean Netherlands",
    KY: "Cayman Islands",
    CF: "Central African Republic",
    TD: "Chad",
    CX: "Christmas Island",
    CC: "Cocos (Keeling) Islands",
    KM: "Comoros",
    CG: "Congo",
    CK: "Cook Islands",
    CR: "Costa Rica",
    CU: "Cuba",
    CW: "Curaçao",
    CY: "Cyprus",
    DJ: "Djibouti",
    DM: "Dominica",
    DO: "Dominican Republic",
    CD: "DR Congo",
    EC: "Ecuador",
    SV: "El Salvador",
    GQ: "Equatorial Guinea",
    ER: "Eritrea",
    SZ: "Eswatini",
    ET: "Ethiopia",
    FK: "Falkland Islands",
    FO: "Faroe Islands",
    FJ: "Fiji",
    GF: "French Guiana",
    PF: "French Polynesia",
    GM: "Gambia",
    GE: "Georgia",
    GI: "Gibraltar",
    GL: "Greenland",
    GD: "Grenada",
    GP: "Guadeloupe",
    GU: "Guam",
    GT: "Guatemala",
    GG: "Guernsey",
    GN: "Guinea",
    GW: "Guinea-Bissau",
    GY: "Guyana",
    HT: "Haiti",
    HN: "Honduras",
    HK: "Hong Kong",
    IR: "Iran",
    IQ: "Iraq",
    IM: "Isle of Man",
    JM: "Jamaica",
    JE: "Jersey",
    JO: "Jordan",
    KZ: "Kazakhstan",
    KI: "Kiribati",
    XK: "Kosovo",
    KW: "Kuwait",
    KG: "Kyrgyzstan",
    LA: "Laos",
    LV: "Latvia",
    LB: "Lebanon",
    LS: "Lesotho",
    LR: "Liberia",
    LY: "Libya",
    LI: "Liechtenstein",
    MO: "Macao",
    MG: "Madagascar",
    MW: "Malawi",
    MV: "Maldives",
    MT: "Malta",
    MH: "Marshall Islands",
    MQ: "Martinique",
    MR: "Mauritania",
    MU: "Mauritius",
    YT: "Mayotte",
    FM: "Micronesia",
    MD: "Moldova",
    MC: "Monaco",
    MN: "Mongolia",
    ME: "Montenegro",
    MS: "Montserrat",
    MZ: "Mozambique",
    MM: "Myanmar",
    NA: "Namibia",
    NR: "Nauru",
    NP: "Nepal",
    NC: "New Caledonia",
    NI: "Nicaragua",
    NE: "Niger",
    NU: "Niue",
    NF: "Norfolk Island",
    KP: "North Korea",
    MK: "North Macedonia",
    MP: "Northern Mariana Islands",
    OM: "Oman",
    PW: "Palau",
    PS: "Palestine",
    PA: "Panama",
    PG: "Papua New Guinea",
    PY: "Paraguay",
    PN: "Pitcairn Islands",
    PR: "Puerto Rico",
    QA: "Qatar",
    RE: "Réunion",
    RU: "Russia",
    RW: "Rwanda",
    BL: "Saint Barthélemy",
    SH: "Saint Helena",
    KN: "Saint Kitts and Nevis",
    LC: "Saint Lucia",
    MF: "Saint Martin",
    PM: "Saint Pierre and Miquelon",
    VC: "Saint Vincent and the Grenadines",
    WS: "Samoa",
    SM: "San Marino",
    ST: "São Tomé and Príncipe",
    SN: "Senegal",
    RS: "Serbia",
    SC: "Seychelles",
    SX: "Sint Maarten",
    SK: "Slovakia",
    SI: "Slovenia",
    SB: "Solomon Islands",
    SO: "Somalia",
    SS: "South Sudan",
    LK: "Sri Lanka",
    SD: "Sudan",
    SR: "Suriname",
    SJ: "Svalbard and Jan Mayen",
    SY: "Syria",
    TW: "Taiwan",
    TJ: "Tajikistan",
    TZ: "Tanzania",
    TL: "Timor-Leste",
    TG: "Togo",
    TK: "Tokelau",
    TO: "Tonga",
    TT: "Trinidad and Tobago",
    TN: "Tunisia",
    TM: "Turkmenistan",
    TC: "Turks and Caicos Islands",
    TV: "Tuvalu",
    UG: "Uganda",
    US: "United States",
    UY: "Uruguay",
    VI: "US Virgin Islands",
    UZ: "Uzbekistan",
    VU: "Vanuatu",
    VA: "Vatican City",
    VE: "Venezuela",
    WF: "Wallis and Futuna",
    EH: "Western Sahara",
    YE: "Yemen",
    ZM: "Zambia",
    ZW: "Zimbabwe",
  };
  function guessCountry() {
    try {
      let z = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (z.startsWith("America/Argentina/")) z = "America/Buenos_Aires";
      if (z.startsWith("America/Indiana/") || z.startsWith("America/Kentucky/")) z = "America/New_York";
      if (TZ[z]) return { country: TZ[z], how: "time zone" };
    } catch {}
    for (const l of navigator.languages || [navigator.language || ""]) {
      const m = /[-_]([A-Za-z]{2})\b/.exec(l);
      const c = m && m[1].toUpperCase();
      if (c && REGION[c] && c !== "US") return { country: REGION[c], how: "language settings" };
    }
    return null;
  }

  // ---------- server ----------
  let off = 0; // server clock minus this device's clock
  const now = () => Date.now() + off;
  // On bad wifi a request can hang for minutes, so it gets a time limit
  async function api(fn, args = {}, limit = 6000) {
    const stop = new AbortController(),
      timer = setTimeout(() => stop.abort(), limit);
    try {
      return await call(fn, args, stop.signal);
    } finally {
      clearTimeout(timer);
    }
  }
  async function call(fn, args, signal) {
    const t0 = Date.now(),
      r = await fetch(`${API}/rest/v1/rpc/${fn}`, {
        method: "POST",
        headers: { apikey: KEY, "Content-Type": "application/json" },
        body: JSON.stringify(args),
        signal,
      });
    const t1 = Date.now();
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || `server said ${r.status}`);
    const j = await r.json();
    if (j && j.now && t1 - t0 < 1500) off = Date.parse(j.now) - (t0 + t1) / 2;
    return j;
  }
  const kick = (room) =>
    fetch(`${API}/functions/v1/wp-seed`, {
      method: "POST",
      headers: { apikey: KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ room }),
    })
      .then((r) => r.json())
      .catch(() => ({}));

  // ---------- device state ----------
  const store = {
    get() {
      try {
        return JSON.parse(localStorage.getItem("worldproof:live") || "{}");
      } catch {
        return {};
      }
    },
    set(v) {
      try {
        localStorage.setItem("worldproof:live", JSON.stringify(v));
      } catch {}
    },
  };
  let saved = store.get();
  if (!saved.token) {
    saved.token = [...crypto.getRandomValues(new Uint8Array(32))].map((x) => x.toString(16).padStart(2, "0")).join("");
    store.set(saved);
  }
  let guess = saved.country ? null : guessCountry(),
    country = saved.country || guess?.country || "",
    G = null,
    loop = null;
  const ADJ = [
      "Swift",
      "Bright",
      "Clever",
      "Brave",
      "Calm",
      "Lucky",
      "Quiet",
      "Bold",
      "Sunny",
      "Witty",
      "Rapid",
      "Noble",
      "Jolly",
      "Keen",
      "Merry",
      "Mighty",
      "Nimble",
      "Plucky",
      "Proud",
      "Quick",
      "Sharp",
      "Smart",
      "Steady",
      "Gentle",
      "Golden",
      "Silver",
      "Cosmic",
      "Electric",
      "Fuzzy",
      "Happy",
      "Little",
      "Grand",
      "Royal",
      "Wild",
      "Wise",
      "Zesty",
      "Cheery",
      "Daring",
      "Eager",
      "Fearless",
      "Hidden",
      "Humble",
      "Lively",
      "Mellow",
      "Polite",
      "Speedy",
      "Super",
      "Tiny",
    ],
    NOUN = [
      "Otter",
      "Falcon",
      "Panda",
      "Tiger",
      "Koala",
      "Fox",
      "Owl",
      "Dolphin",
      "Eagle",
      "Lynx",
      "Badger",
      "Beaver",
      "Bison",
      "Camel",
      "Cheetah",
      "Crane",
      "Gecko",
      "Hawk",
      "Heron",
      "Jaguar",
      "Kiwi",
      "Lemur",
      "Llama",
      "Lion",
      "Moose",
      "Narwhal",
      "Octopus",
      "Parrot",
      "Penguin",
      "Puffin",
      "Rabbit",
      "Raven",
      "Robin",
      "Seal",
      "Shark",
      "Sloth",
      "Squid",
      "Swan",
      "Turtle",
      "Walrus",
      "Whale",
      "Wolf",
      "Yak",
      "Zebra",
      "Comet",
      "Rocket",
      "Planet",
      "Atlas",
    ];
  const nameOf = (nm) =>
    typeof nm === "string"
      ? nm
      : Array.isArray(nm) && nm[0] != null && nm[1] != null
        ? `${ADJ[nm[0]]} ${NOUN[nm[1]]}`
        : "";
  const rollName = () => [Math.floor(Math.random() * ADJ.length), Math.floor(Math.random() * NOUN.length)];
  if (!Array.isArray(saved.name)) {
    saved.name = rollName();
    store.set(saved);
  }
  const myName = () => saved.nick || nameOf(saved.name);
  // the same name check the server runs (the server's is the one that counts)
  const NSUB = [
    "fuck",
    "fuk",
    "fck",
    "fvck",
    "cunt",
    "kunt",
    "shit",
    "nigg",
    "niqq",
    "faggot",
    "fagot",
    "retard",
    "whore",
    "slut",
    "bitch",
    "bastard",
    "twat",
    "pussy",
    "penis",
    "vagina",
    "porn",
    "hitler",
    "paedo",
    "pedophil",
    "molest",
    "chink",
    "gook",
    "wetback",
    "tranny",
    "jizz",
    "asshole",
    "arsehole",
    "dickhead",
    "motherf",
    "blowjob",
    "handjob",
    "orgasm",
    "milf",
    "horny",
    "sperm",
    "dildo",
    "incest",
    "genocide",
    "terrorist",
    "admin",
    "moderator",
    "official",
    "1in100",
    "oneinhundred",
  ];
  const NWORD = new Set([
    "ass",
    "arse",
    "cock",
    "dick",
    "fag",
    "sex",
    "sexy",
    "isis",
    "pedo",
    "spic",
    "dyke",
    "coon",
    "cum",
    "anal",
    "anus",
    "tit",
    "tits",
    "boob",
    "boobs",
    "nude",
    "nudes",
    "mod",
    "staff",
    "hoe",
    "hoes",
    "nonce",
    "rape",
    "rapes",
    "raped",
    "rapist",
    "suck",
    "sucks",
    "cuck",
    "negro",
    "lesbo",
    "homo",
    "nig",
    "nigs",
    "kys",
    "nazi",
    "nazis",
    "semen",
    "heil",
    "kike",
    "jihad",
    "wank",
    "wanker",
    "kkk",
  ]);
  // real names and places that happen to contain a rude word
  const NFINE =
    /\b(scunthorpe|penistone|lightwater|badminton|milford|atwater|saltwater|sweetwater|nightwatch|shittu|kunta|harshit|akshit|lakshit|rakshit|dikshit|dixshit|yoshit|toshit|hoshit|hitoshit|takeshit|matsushit|yamashit|kinoshit|morishit|miyashit|fukud|fukui|fukum|fukun|fukuo|fukush|fukuy|fukaz|fukas|siriporn|somporn|supaporn|pornthip|pornchai|pornpim)/g;
  const tr = (s, a, b) =>
    [...s]
      .map((ch) => {
        const i = [...a].indexOf(ch);
        return i < 0 ? ch : [...b][i];
      })
      .join("");
  const sq = (s) => s.replace(/(.)\1+/g, "$1");
  function nameErr(raw) {
    const s = String(raw || "")
        .trim()
        .replace(/\s+/g, " "),
      n = [...s].length;
    if (n < 2 || n > 16) return "Names need 2 to 16 characters.";
    if (!/^[\p{L}\p{N} _'-]+$/u.test(s)) return "Use letters, numbers, spaces, - or _ only.";
    if (!/\p{L}/u.test(s)) return "Names need at least one letter.";
    let m = tr(s.toLowerCase(), "àáâäãåāèéêëēìíîïīòóôöõøōùúûüūñçýÿ", "aaaaaaaeeeeeiiiiiooooooouuuuuncyy");
    m = tr(m, "аеорсухікмтвнз", "aeopcyxikmtbh3");
    m = tr(m, "0134578", "oieastb");
    const j = m.replace(NFINE, " ").replace(/[^a-z]/g, ""),
      c = sq(j);
    if (
      NSUB.some((t) => j.includes(t) || (t === sq(t) && c.includes(t))) ||
      m.split(/[^a-z]+/).some((t) => NWORD.has(t) || NWORD.has(sq(t)))
    )
      return "Please pick a different name.";
    return "";
  }
  const D0 = new Date(),
    XMAS = D0.getMonth() === 11 || (D0.getMonth() === 0 && D0.getDate() < 7);
  const PIECE = (() => {
    var S = { pack: XMAS ? "xmas" : "world" };
    /*PIECES*/
    return (name) => {
      let h = 7;
      for (const c of name || "guest") h = (h * 31 + c.codePointAt(0)) % 100003;
      return av({ n: h % 70 });
    };
  })();
  const app = $("app"),
    TOUCH = matchMedia("(hover: none)").matches;
  let wake = null;
  const keepAwake = async (on) => {
    try {
      if (on && !wake && navigator.wakeLock) {
        wake = await navigator.wakeLock.request("screen");
        wake.addEventListener("release", () => (wake = null));
      } else if (!on && wake) {
        await wake.release();
        wake = null;
      }
    } catch {}
  };
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && G) keepAwake(true);
  });
  const buzz = (p) => {
    try {
      if (navigator.vibrate && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate(p);
    } catch {}
  };
  const save = () => {
    saved.game = G && { room: G.room, player: G.player, starts: G.starts, mine: G.mine, out: G.out, me: G.me };
    store.set(saved);
  };

  $("logo").onclick = (e) => {
    e.preventDefault();
    if (!G || G.out !== null || now() < G.starts || now() > G.starts + READY + LV.length * CYCLE) leaveRoom();
  };

  // ---------- quick reactions: a fixed list, no free text ----------
  const RX = [
    "👋",
    "😂",
    "😮",
    "😬",
    "🔥",
    "🤯",
    "👏",
    "🧠",
    "🎉",
    "💀",
    "Good luck!",
    "Easy one",
    "No idea",
    "Pure guess",
    "So close!",
    "Too hard",
    "Still in!",
    "GG",
    "Who’s left?",
    "Come on {c}!",
  ];
  const RXN = [
    "Wave",
    "Laughing",
    "Surprised",
    "Nervous",
    "Fire",
    "Mind blown",
    "Clapping",
    "Big brain",
    "Party",
    "Dead",
  ];
  const rxText = (r, c) => RX[r].replace("{c}", c);
  let rxLoop = null,
    rxLast = null,
    rxBusy = false;
  function rxBtn(r) {
    const ph = r >= 10;
    return `<button class="rx${ph ? " ph" : ""}" data-r="${r}" aria-label="${ph ? esc(rxText(r, G?.me || country)) : RXN[r]}">${esc(rxText(r, G?.me || country))}</button>`;
  }
  function rxBubble(c, r, me, nm) {
    const box = $("rxs");
    if (!box) return;
    const el = document.createElement("div");
    el.className = "bub" + (me ? " me" : "");
    const who = me ? "You" : nameOf(nm);
    el.innerHTML = `${PIECE(me ? myName() : nameOf(nm))}<span class="bf">${flag(c)}</span>${who ? `<span class="bn">${esc(who)}</span>` : ""}${r < 10 ? `<span class="be">${RX[r]}</span>` : esc(rxText(r, c))}`;
    box.prepend(el);
    while (box.children.length > 6) box.lastChild.remove();
    setTimeout(() => {
      el.classList.add("go");
      setTimeout(() => el.remove(), 450);
    }, 4200);
  }
  async function rxSend(r) {
    if (!G || rxBusy) return;
    rxBusy = true;
    rxBubble(G.me, r, true);
    $("tray").hidden = true;
    const bs = document.querySelectorAll(".rx[data-r]");
    bs.forEach((b) => (b.disabled = true));
    let why = null;
    try {
      const a = await api("wp_react", { p_player: G.player, p_token: saved.token, p_r: r });
      if (!a.ok) why = a.why;
    } catch {}
    setTimeout(() => {
      rxBusy = false;
      if (why !== "limit" && why !== "room closed")
        document.querySelectorAll(".rx[data-r]").forEach((b) => (b.disabled = false));
    }, 1600);
  }
  function rxStart() {
    const dock = $("dock");
    dock.hidden = false;
    document.body.classList.add("indock");
    $("dk").innerHTML =
      [0, 1, 2, 4, 6].map(rxBtn).join("") + `<button class="rx more" id="rxm" aria-expanded="false">More</button>`;
    $("tray").innerHTML =
      [3, 5, 7, 8, 9].map(rxBtn).join("") + Array.from({ length: 10 }, (_, i) => rxBtn(10 + i)).join("");
    dock.onclick = (e) => {
      const b = e.target.closest(".rx");
      if (!b || b.disabled) return;
      if (b.id === "rxm") {
        const t = $("tray");
        t.hidden = !t.hidden;
        b.setAttribute("aria-expanded", !t.hidden);
        return;
      }
      rxSend(+b.dataset.r);
    };
    if (rxLoop) return;
    rxLast = null;
    let rxAt = 0;
    rxLoop = setInterval(async () => {
      if (!G) return rxStop();
      if (document.visibilityState !== "visible") return; // no polling from background tabs
      if (now() > G.starts + READY + LV.length * CYCLE + 60000) return; // the room is long over
      const gap = document.body.classList.contains("qopen") ? 5000 : 3000;
      if (Date.now() - rxAt < gap) return;
      rxAt = Date.now();
      try {
        const x = await api("wp_reacts", { p_room: G.room, p_after: rxLast || 0 });
        if (rxLast !== null) {
          const mine = G.player.slice(0, 8);
          x.list
            .filter((v) => v.p !== mine)
            .slice(-5)
            .forEach((v, i) => setTimeout(() => rxBubble(v.c, v.r, false, v.nm), i * 350));
        }
        rxLast = x.last;
      } catch {}
    }, 1000);
  }
  function rxStop() {
    clearInterval(rxLoop);
    rxLoop = null;
    const d = $("dock");
    if (d) d.hidden = true;
    $("tray") && ($("tray").hidden = true);
    document.body.classList.remove("indock");
  }

  // ---------- lobby + world leaderboard ----------
  function lobby() {
    clearInterval(loop);
    stopAuto();
    rxStop();
    keepAwake(false);
    document.body.classList.remove("qopen");
    G = null;
    save();
    const rec = saved.rec || {};
    const home = saved.home && !saved.vs; // which of the two games this page is showing
    const TREE = `<svg class="pic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l5 7h-2.5l4 6h-3l3.5 5H5l3.5-5h-3l4-6H7zM12 20v3"/></svg>`,
      SCREEN = `<svg class="pic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18v13H3zM8 2l4 5l4-5"/></svg>`,
      WORLD = `<svg class="pic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5a9.5 9.5 0 1 0 0 19a9.5 9.5 0 1 0 0-19M2.5 12h19M12 2.5c-6 5-6 14 0 19M12 2.5c6 5 6 14 0 19"/></svg>`;
    const quiz = XMAS ? "Christmas quiz" : "Quiz party";
    const choose = `<div class="pick" role="group" aria-label="Choose a game">
      <button type="button" data-home="" aria-pressed="${!home}">${WORLD}<b>World game</b><small>Online, 100 players</small></button>
      <button type="button" data-home="1" class="fam" aria-pressed="${!!home}">${XMAS ? TREE : SCREEN}<b>${quiz}</b><small>At home, on your TV</small></button></div>`;
    const phone = matchMedia("(pointer:coarse)").matches && Math.min(innerWidth, innerHeight) < 600;
    // on a laptop this screen can be the big screen; on a phone, the big screen is somewhere else
    const start = phone
      ? `<p class="lab">On your TV or laptop, open</p><div class="addr">${esc(location.host)}/tv</div><p class="lab">No TV? Play on phones alone</p><a class="go" href="play?new">Start on this phone</a>`
      : `<ol class="how3"><li>Put this page on the big screen</li><li>Everyone scans the code with a phone</li><li>Press Start when you’re all in</li></ol><a class="go" href="tv">Start ${XMAS ? "the Christmas quiz" : "a quiz party"}</a><p class="note">No TV or laptop spare? Open this page on a phone instead.</p>`;
    const family = `<div class="ttl">${choose}<h1>${XMAS ? "Christmas quiz night, all together." : "Quiz night, all together."}</h1><p>Your TV asks, everyone’s phone is a buzzer. ${XMAS ? "Christmas questions, tunes to name and drawings to guess" : "Questions, tunes to name and drawings to guess"}. Ten rounds, three lives, one winner.</p></div>
  <div class="panel">${start}
    <form class="join" id="jf"><label for="jc">Joining someone’s game?</label><div class="row2 nmrow"><input id="jc" maxlength="4" placeholder="Code" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="jm"><button class="btn2">Join</button></div><p class="note nerr" id="jm" role="alert"></p></form></div></div></div>`;
    app.innerHTML = `<div class="hero${home ? " home" : ""}"><div class="in">${HOLE.replace("You<", esc(country) + "<")}${
      home
        ? family
        : `<div class="ttl">${choose}<h1>100 players. One gets it right.</h1><p>Every question is harder than the last, from one 90% of people get right down to one only 1% can crack. One wrong answer and you’re out. Play for your country.</p>
    <div class="steps" aria-label="The eleven questions">${LV.map((l) => `<span>${l}%</span>`).join("")}</div></div>
  <form class="panel" id="lf">${saved.vs ? `<div class="vsban" id="vsb"><span class="fl">${flag(saved.vs.c)}</span><p><b>${esc(nameOf(saved.vs.nm) || "A friend")}</b> from ${esc(saved.vs.c)} ${reachTxt(saved.vs.cleared)}. Can you beat them? Join a room to take them on.</p><button type="button" id="vsx" aria-label="Dismiss the challenge">×</button></div>` : ""}<label for="cty">Play for</label><div class="row2"><div class="fl" id="myfl">${flag(country)}</div>
    <select id="cty" required><option value="">Choose your country</option>${COUNTRIES.map((c) => `<option${c === country ? " selected" : ""}>${esc(c)}</option>`).join("")}</select></div>
    <label for="nmi">Your name</label><div class="row2 nmrow"><span id="pcs">${PIECE(myName())}</span><input id="nmi" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false" value="${esc(myName())}" aria-describedby="nme"><button type="button" class="btn2 nms" id="nms" aria-label="Shuffle: pick a random name">Shuffle</button></div><p class="note nerr" id="nme" role="alert"></p>
    <button class="go" id="go"${country ? "" : " disabled"}>Join the next room</button>
    ${guess && country === guess.country ? `<p class="note" id="gn">We picked ${esc(guess.country)} from your device’s ${guess.how}. Change it above if that’s wrong.</p>` : ""}
    <p class="note">A new room starts every 30 seconds. 11 questions, 12 seconds each, under four minutes in all.</p></form></div></div>`
    }
  <main>
    <section class="lb"><h2>Which country knows the world best?</h2>
      <div class="tabs" role="tablist" aria-label="Time period">${[
        ["day", "Today"],
        ["week", "This week"],
        ["all", "All time"],
      ]
        .map(([k, l]) => `<button role="tab" class="tab" data-p="${k}" aria-selected="${k === period}">${l}</button>`)
        .join("")}</div>
      <div class="pulse" id="lbp"></div><div id="lbt"><p class="sub">Loading the world table…</p></div><div id="lbc"></div></section>
    <section><h2>The 1 in 100 club</h2><p class="sub">Everyone who has answered the 1% question right.</p><div id="club"><p class="sub">Loading…</p></div></section>
    ${
      Object.keys(rec).length
        ? `<section><h2>Your record on this device</h2><div class="rec">${Object.entries(rec)
            .map(
              ([c, r]) =>
                `<div class="card"><b>${esc(c)}</b><div class="big">${r.best === LV.length ? "Top 1%" : r.best ? LV[r.best - 1] + "%" : "–"}</div><p>Hardest question cleared · ${r.games} game${r.games === 1 ? "" : "s"}</p></div>`
            )
            .join("")}</div></section>`
        : ""
    }
    <section><h2>Why you can trust the table</h2><p class="sub">Country leaderboards go viral, and then everyone argues they’re rigged. 1 in 100 is built so anyone can check.</p><div class="grid3">
      <div class="card"><b>The answers are sealed first</b><p>Every answer is locked in with a fingerprint published in this page before anyone plays. Each one is revealed when its question closes, and your phone checks it against the seal.</p></div>
      <div class="card"><b>Nobody chooses the questions</b><p>Each room’s questions come from <a href="https://drand.love">drand</a>, a public random number published every 3 seconds by independent organisations. Not even we know it in advance.</p></div>
      <div class="card"><b>Only real people count</b><p>If fewer than 100 people join, bots fill the empty seats so the room still plays. You’ll always see how many are real, and bots never count on the world table.</p></div></div></section>
  </main>`;
    app.querySelectorAll(".pick button").forEach(
      (b) =>
        (b.onclick = () => {
          if (b.getAttribute("aria-pressed") === "true") return;
          saved.home = !!b.dataset.home;
          delete saved.vs;
          store.set(saved);
          lobby();
          app.querySelector('.pick [aria-pressed="true"]').focus({ preventScroll: true });
        })
    );
    club();
    app.querySelectorAll(".tab").forEach(
      (t) =>
        (t.onclick = () => {
          period = t.dataset.p;
          app.querySelectorAll(".tab").forEach((x) => x.setAttribute("aria-selected", x === t));
          board();
        })
    );
    board();
    if (home) {
      world(
        "parade",
        XMAS
          ? ["xtree", "santa", "snowman", "xgift", "xdeer", "xstar"]
          : ["lion", "rocket", "octopus", "saturn", "castle"]
      );
      $("jf").onsubmit = (e) => {
        e.preventDefault();
        const code = $("jc").value.trim();
        if (/^[A-Za-z]{4}$/.test(code)) location.href = "play?c=" + code.toUpperCase();
        else $("jm").textContent = "The code is the 4 letters on the TV.";
      };
      return;
    }
    $("cty").onchange = (e) => {
      country = e.target.value;
      $("myfl").innerHTML = flag(country);
      $("go").disabled = !country;
      $("gn")?.remove();
      world("country", country);
      $("you").textContent = country;
    };
    world("lobby", country, (c) => {
      const s = $("cty");
      if (s && COUNTRIES.includes(c)) {
        s.value = c;
        s.onchange({ target: s });
      }
    });
    $("lf").onsubmit = (e) => {
      e.preventDefault();
      if (!checkName()) {
        nmi.focus();
        return;
      }
      if (country) join();
    };
    const nmi = $("nmi"),
      nme = $("nme");
    const checkName = () => {
      const v = nmi.value.trim().replace(/\s+/g, " "),
        e = nameErr(v);
      nme.textContent = e;
      if (!e) $("pcs").innerHTML = PIECE(v);
      nmi.setAttribute("aria-invalid", !!e);
      if (!e) {
        saved.nick = v === nameOf(saved.name) ? "" : v;
        store.set(saved);
      }
      return !e;
    };
    nmi.oninput = checkName;
    $("nms").onclick = () => {
      saved.name = rollName();
      saved.nick = "";
      store.set(saved);
      nmi.value = nameOf(saved.name);
      checkName();
    };
    if ($("vsx"))
      $("vsx").onclick = () => {
        delete saved.vs;
        store.set(saved);
        $("vsb").remove();
      };
  }
  // ---------- the planet behind the game (globe.js): only ever told what is already on screen ----------
  const world = (fn, ...a) => {
    try {
      const r = window.World?.[fn]?.(...a);
      r?.catch?.(() => {});
    } catch (e) {
      console.warn("globe", fn, e);
    }
  };
  const HOLE = `<div class="hole" aria-hidden="true"><div id="you">You</div></div>`;
  if (!window.World?.ok) document.body.classList.add("noglobe");
  world("setup", ISO);
  if (window.World) window.World.drawFlag = (f) => drawFlag(...f, "flag");
  let period = "all";
  const CATN = { flags: "Flags", history: "History", sports: "Sport", general: "General knowledge", logic: "Puzzles" };
  const lvName = (n) =>
    n >= LV.length ? "Made the 1%" : n ? `Cleared the ${LV[n - 1]}% question` : "Out on the first";
  const reachTxt = (n) =>
    n >= LV.length ? "made the 1% 🏆" : n ? `made it to the ${LV[n]}% question` : "went out on the first question";
  const whenTxt = (t) => {
    const d = new Date(t),
      td = new Date();
    return d.toDateString() === td.toDateString()
      ? "today"
      : d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
  };
  async function club() {
    try {
      const c = await api("wp_club"),
        el = $("club");
      if (!el) return;
      el.innerHTML = c.n
        ? `<div class="club">${c.list.map((x) => `<div class="card">${PIECE(nameOf(x.nm))}<span class="fl">${flag(x.c)}</span><div><b>${esc(nameOf(x.nm) || x.c)}</b><small>${esc(x.c)} · ${whenTxt(x.at)}</small></div></div>`).join("")}</div>`
        : `<p class="sub">Nobody has answered the 1% question yet. Be the first.</p>`;
    } catch {
      const el = $("club");
      if (el) el.innerHTML = "";
    }
  }
  async function board() {
    const box = $("lbt");
    if (!box) return;
    try {
      const b = await api("wp_board", { p_period: period }),
        t = b.table || [],
        mine = t.findIndex((r) => r.c === country);
      $("lbp").innerHTML =
        `<span><b>${b.last_hour}</b> played in the last hour</span><span><b>${b.players}</b> games ${period === "all" ? "so far" : period === "day" ? "today" : "this week"}</span><span><b>${b.countries}</b> countries</span><span><b>${b.top1}</b> made the 1%</span>`;
      if (!t.length) {
        box.innerHTML = `<p class="sub">${period === "all" ? "No games finished yet." : "No games finished in this period yet."} Play a room and put your country on the board.</p>`;
        $("lbc").innerHTML = "";
        return;
      }
      const pod = t.slice(0, 3),
        place = ["1st", "2nd", "3rd"];
      const row = (r, i) =>
        `<div class="tr${r.c === country ? " me" : ""}"><span>${i + 1}</span><span><span class="fl">${flag(r.c)}</span>${esc(r.c)}</span><span class="r"><span class="sbar"><i style="width:${Math.max(3, (100 * r.score) / LV.length)}%"></i></span>${(+r.score).toFixed(2)}</span><span class="r hide">${r.n}</span><span class="r hide">${r.top}</span></div>`;
      box.innerHTML = `<div class="podium">${[1, 0, 2]
        .filter((i) => pod[i])
        .map(
          (i) =>
            `<div class="pod p${i + 1}${pod[i].c === country ? " me" : ""}"><div class="pf">${flag(pod[i].c)}</div><b>${esc(pod[i].c)}</b><span class="pp">${place[i]}</span><span class="ps">${(+pod[i].score).toFixed(2)}</span><small>${pod[i].n} player${pod[i].n === 1 ? "" : "s"}</small></div>`
        )
        .join("")}</div>
      <div class="tbl"><div class="tr head"><span>#</span><span>Country</span><span class="r">Score</span><span class="r hide">Players</span><span class="r hide">Made 1%</span></div>
      ${t
        .map((r, i) => [r, i])
        .filter(([r, i]) => i < 15 || r.c === country)
        .map(([r, i]) => (i >= 15 && r.c === country ? `<p class="gap">…</p>` : "") + row(r, i))
        .join("")}</div>
      <p class="note">Score is the average number of questions a country’s players clear, out of 11. Until a country has plenty of players it’s pulled towards the world average (${(+b.mu).toFixed(2)}), so one lucky game can’t top the table. ${mine >= 0 ? `${esc(country)} is ${mine + 1} of ${t.length}.` : country ? `${esc(country)} isn’t on the board yet.` : ""}</p>`;
      const ch = b.champs || [];
      $("lbc").innerHTML = ch.length
        ? `<h3 class="h3">Best in the world at…</h3><div class="champs">${[
            "flags",
            "history",
            "sports",
            "general",
            "logic",
          ]
            .map((k) => {
              const c = ch.find((x) => x.cat === k);
              return `<div class="card champ"><span class="ck">${CATN[k]}</span>${c ? `<div class="cf">${flag(c.c)}</div><b>${esc(c.c)}</b><p>${c.ok} of ${c.n} right</p>` : `<p>Not enough answers yet</p>`}</div>`;
            })
            .join("")}</div>`
        : "";
    } catch (e) {
      box.innerHTML = `<p class="sub">The world table couldn’t load right now. Try again in a moment.</p>`;
    }
  }

  // ---------- joining and waiting ----------
  async function join() {
    stopAuto();
    saved.country = country;
    store.set(saved);
    app.innerHTML = `<div class="duel">${HOLE}<div class="lobbyroom"><div class="big">Joining…</div></div></div>`;
    try {
      const j = await api("wp_join", {
        p_token: saved.token,
        p_country: country,
        p_name: saved.name,
        p_nick: saved.nick || null,
      });
      G = {
        room: j.room,
        player: j.player,
        starts: Date.parse(j.starts_at),
        mine: [],
        out: null,
        me: country,
        reveals: [],
      };
      save();
      waitRoom();
    } catch (e) {
      fail("Couldn’t join a room", e);
    }
  }
  function fail(what, e) {
    clearInterval(loop);
    world("off");
    app.innerHTML = `<div class="duel"><div class="err"><b>${esc(what)}.</b> ${esc(e?.message || "")}</div><button class="btn2" id="bk">Back to the start</button></div>`;
    $("bk").onclick = lobby;
  }
  function waitRoom() {
    window.scrollTo(0, 0);
    rxStart();
    keepAwake(true);
    app.innerHTML = `<div class="duel wt">${HOLE}<div class="lobbyroom"><div class="big">Your room starts in</div><div class="count" id="cd">–</div>
    <p class="sub" style="margin:6px auto 0" id="wn">Waiting for players…</p><p class="note hold" id="hold"${G.rolled ? "" : " hidden"}>You were the only real person, so we’re holding your seat an extra 30 seconds to give more people time to join.</p><div class="joined" id="jl"></div>
    <p class="note">If fewer than 100 people join, bots fill the empty seats. They never count on the world table.</p>
    <div class="acts"><button class="btn2" id="sh2">Copy a link to invite friends</button><button class="btn2" id="lw">Leave</button></div><p class="note" id="shm"></p></div></div>`;
    world("wait", [], G.me);
    $("lw").onclick = () => leaveRoom();
    $("sh2").onclick = async () => {
      try {
        await navigator.clipboard.writeText(`Join my 1 in 100 room, it starts in under a minute: ${SITE}/`);
        $("shm").textContent = "Link copied";
      } catch {
        $("shm").textContent = SITE + "/";
      }
    };
    let lastPoll = 0,
      shown = "",
      lastN = null,
      rolling = false;
    clearInterval(loop);
    loop = setInterval(async () => {
      // alone just before the start? move once to the next room, 30 s later, so anyone arriving then plays with you (runs even if the tab is hidden)
      if (
        !G.rolled &&
        !rolling &&
        lastN !== null &&
        lastN <= 1 &&
        now() > G.starts - 14000 &&
        now() < G.starts - 3000
      ) {
        rolling = true;
        api("wp_roll", { p_player: G.player, p_token: saved.token })
          .then((r) => {
            if (r.moved) {
              G.room = r.room;
              G.starts = Date.parse(r.starts_at);
              G.rolled = true;
              save();
              shown = "";
              lastPoll = 0;
              lastN = null;
              const h = $("hold");
              if (h) h.hidden = false;
            } else if (r.why === "not alone") lastN = 2;
            else G.rolled = true; // any other answer: stop asking
          })
          .catch(() => {})
          .finally(() => {
            rolling = false;
          });
      }
      const left = Math.max(0, Math.ceil((G.starts - now()) / 1000)),
        cd = $("cd");
      if (cd) cd.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
      if (now() >= G.starts) {
        clearInterval(loop);
        startRoom();
        return;
      }
      if (
        Date.now() - lastPoll > 3000 &&
        (document.visibilityState === "visible" || (!G.rolled && now() > G.starts - 20000))
      ) {
        lastPoll = Date.now();
        try {
          const l = await api("wp_lobby", { p_room: G.room });
          const key = JSON.stringify(l.countries);
          lastN = l.n;
          if ($("jl")) world("wait", l.countries, G.me);
          if ($("wn"))
            $("wn").innerHTML =
              `<svg class="pic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a4 4 0 1 0 0 8a4 4 0 1 0 0-8M9.5 11.5L7 19h10l-2.5-7.5M5 21.5h14"/></svg>${l.n} real ${l.n === 1 ? "person" : "people"} in this room so far, from ${l.countries.length} countr${l.countries.length === 1 ? "y" : "ies"}. ${l.n <= 1 && !G.rolled ? "If nobody else joins, we’ll hold your seat 30 more seconds so real people can find you." : "Bots fill the empty seats."}`;
          if (key !== shown && $("jl")) {
            shown = key;
            $("jl").innerHTML = l.countries
              .flatMap((c) => Array.from({ length: Math.min(c.n, 30) }, () => flag(c.c)))
              .join("");
          }
        } catch {}
      }
    }, 200);
  }
  async function startRoom() {
    rxStart();
    keepAwake(true);
    const t0 = performance.now();
    app.innerHTML = `<div class="duel">${HOLE}<div class="lobbyroom"><div class="big">Drawing the questions…</div><p class="sub" style="margin:12px auto 0">Taking drand’s public random number for this exact moment and using it to pick the room’s 11 questions.</p></div></div>`;
    const jitter = 600 + Math.random() * 1800;
    let kicked = false; // most phones find the room already started by someone else
    for (let i = 0; i < 40; i++) {
      if (!kicked && performance.now() - t0 > jitter) {
        kicked = true;
        kick(G.room);
      }
      try {
        const r = await api("wp_room", { p_room: G.room });
        if (r.seeded) {
          G.room_info = r;
          G.qs = r.qids.map((id, k) => ({ id, q: BYID[id], opts: r.opts[k] }));
          await field(r);
          fillWorld();
          return play();
        }
      } catch {}
      if (i % 6 === 5) kick(G.room);
      await sleep(500 + Math.random() * 400);
    }
    fail("This room couldn’t start", new Error("The random number service didn’t answer in time. Join the next room."));
  }

  // ---------- carry straight on to the next room, with a countdown the player can stop ----------
  let AN = null;
  function autoNext(secs, why, stayLabel) {
    stopAuto();
    if (!G || G.paused) return;
    let left = secs;
    const el = $("an");
    el.hidden = false;
    el.innerHTML = `<span>${esc(why)} · Next room in <b id="ans">${left}</b></span><span class="ab"><button class="btn2" id="anp">${esc(stayLabel)}</button><button class="btn2 pri" id="ang">Go now</button><button class="btn2" id="anl">Leave</button></span>`;
    $("anp").onclick = () => {
      if (G) G.paused = true;
      stopAuto();
    };
    $("ang").onclick = () => {
      stopAuto();
      nextRoom();
    };
    $("anl").onclick = () => leaveRoom();
    AN = setInterval(() => {
      if (document.visibilityState !== "visible") return; // frozen while they're away, e.g. posting on X
      left--;
      if (left <= 0) {
        stopAuto();
        nextRoom();
      } else if ($("ans")) $("ans").textContent = left;
    }, 1000);
  }
  function stopAuto() {
    clearInterval(AN);
    AN = null;
    const el = $("an");
    if (el) {
      el.hidden = true;
      el.innerHTML = "";
    }
  }
  function countGame(reached) {
    const rec = (saved.rec = saved.rec || {}),
      rr = (rec[G.me] = rec[G.me] || { games: 0, best: 0 });
    if (saved.lastCounted !== G.room) {
      rr.games++;
      rr.best = Math.max(rr.best, reached);
      saved.lastCounted = G.room;
    }
    store.set(saved);
  }
  function leaveRoom() {
    if (G && (G.out !== null || now() > G.starts + READY + LV.length * CYCLE)) countGame(G.out ?? LV.length);
    if (G && now() < G.starts) api("wp_leave", { p_player: G.player, p_token: saved.token }).catch(() => {}); // gives the seat back
    lobby();
    window.scrollTo(0, 0);
  }
  function nextRoom() {
    if (G) countGame(G.out ?? LV.length);
    clearInterval(loop);
    document.body.classList.remove("qopen");
    join();
  }

  // ---------- who you're up against: every country in the room and how many are still in ----------
  async function field(r) {
    const cin = {};
    try {
      plan(r.seed, r.n_real, BANK).bots.forEach((b) => (cin[b.c] = (cin[b.c] || 0) + 1));
    } catch {}
    try {
      const l = await api("wp_lobby", { p_room: G.room });
      l.countries.forEach((c) => (cin[c.c] = (cin[c.c] || 0) + c.n));
    } catch {}
    G.cin = cin;
    G.cout = {};
  }
  // everyone takes their place on the planet; after a reload, whoever fell earlier is already gone
  async function fillWorld() {
    const g = G;
    if (!g?.cin) return;
    const k = Math.min(LV.length, Math.floor((now() - g.starts - READY - QSECS * 1000) / CYCLE));
    world("start", g.cin, g.me, k >= 0);
    if (k < 1) return;
    const gone = [];
    for (let j = 0; j < k; j++)
      try {
        const r = await api("wp_reveal", { p_room: g.room, p_k: j });
        if (r.ready) gone.push([r.outs, g.out === j]);
      } catch {}
    if (G === g && !Object.keys(g.reveals).length) {
      world("start", g.cin, g.me, true, gone);
      const j = Math.floor((now() - openAt(0)) / CYCLE);
      if (j >= 0 && j < LV.length) world("ask", j, LV.length, !!g.qs[j].q[4]);
    }
  }
  function vsStrip() {
    if (!G.cin) return "";
    const rows = Object.keys(G.cin)
      .map((c) => [c, G.cin[c] - (G.cout[c] || 0)])
      .sort((a, b) => (b[0] === G.me) - (a[0] === G.me) || b[1] - a[1] || a[0].localeCompare(b[0]));
    const alive = rows.filter((x) => x[1] > 0).length;
    return `<div class="vs" id="vs" aria-label="${alive} of ${rows.length} countries still have players in">${rows.map(([c, n]) => `<span class="vc${n > 0 ? "" : " gone"}${c === G.me ? " mine" : ""}" title="${esc(c)}"><span class="fl">${flag(c)}</span>${n}</span>`).join("")}</div>`;
  }

  // ---------- the game, timed by the server's clock ----------
  const openAt = (k) => G.starts + READY + k * CYCLE;
  function play() {
    let phase = "";
    clearInterval(loop);
    loop = setInterval(() => {
      const t = now() - G.starts - READY;
      if (t < 0) {
        if (phase !== "ready") {
          phase = "ready";
          app.innerHTML = `<div class="duel">${ladder(0)}${HOLE}<div class="lobbyroom"><div class="big">Get ready</div><p class="sub" style="margin:12px auto 0">${whoLine(G.room_info.n_real)} in this room. First up: the 90% question.</p></div></div>`;
        }
        return;
      }
      const k = Math.floor(t / CYCLE),
        within = t - k * CYCLE;
      if (k >= LV.length) {
        if (phase !== "end") {
          phase = "end";
          clearInterval(loop);
          result();
        }
        return;
      }
      if (within < QSECS * 1000) {
        if (phase !== "q" + k) {
          phase = "q" + k;
          ask(k);
        }
        const tb = $("tb");
        if (tb) tb.style.transform = `scaleX(${Math.max(0, 1 - within / (QSECS * 1000))})`;
      } else if (phase !== "r" + k) {
        phase = "r" + k;
        reveal(k);
      }
    }, 100);
  }
  function ladder(k, lost) {
    return `<div class="ladder" aria-label="Question ${Math.min(k, LV.length - 1) + 1} of ${LV.length}">${LV.map((l, j) => `<span class="${j < k ? "done" : j === k ? (lost ? "lost" : "now") : ""}">${l}%</span>`).join("")}</div>`;
  }
  function ask(k) {
    document.body.classList.add("qopen");
    const { q, opts } = G.qs[k],
      [, lv, cat, text, spec] = q,
      watching = G.out !== null;
    app.innerHTML = `<div class="duel ask">${ladder(k, false)}<div class="room"><span><b id="nin">${G.lastIn ?? G.room_info.n_real + Math.max(0, ROOM - G.room_info.n_real)}</b> still in</span><span class="me">${PIECE(myName())}<span class="fl">${flag(G.me)}</span>${esc(myName() || G.me)}</span><span class="who">${whoLine(G.room_info.n_real)}</span></div>${vsStrip()}${HOLE}<div class="side"><div class="bar"><span id="tb"></span></div>
  <div class="qbox"><div class="lvl">The ${lv}% question<small>Set so about ${lv}% of people would get it right · ${CAT[cat]}</small></div>${watching ? `<span class="watch">You’re out · watching</span> <button class="btn2 leave" id="lv">Leave</button>` : ""}<h3>${esc(text)}</h3>${spec ? `<div class="flag">${drawFlag(spec[0], spec[1], spec[2], spec[3], "the flag in this question")}</div>` : ""}</div>
  <div class="opts" data-q="${k}">${opts.map((o, j) => `<button class="opt" data-k="${j}"${watching ? " disabled" : ""}>${esc(o)}</button>`).join("")}</div><div class="status" id="st" role="status"></div><div class="outs" id="os"></div><div class="sealok" id="sk"></div></div></div>`;
    world("ask", k, LV.length, !!spec);
    if (watching) {
      $("lv").onclick = () => leaveRoom();
      return;
    }
    app.querySelectorAll(".opt").forEach(
      (b) =>
        (b.onclick = async () => {
          app.querySelectorAll(".opt").forEach((x) => (x.disabled = true));
          b.classList.add("mine");
          const g = G,
            pick = +b.dataset.k,
            tell = (t) => G === g && G.reveals[k] === undefined && $("st") && ($("st").textContent = t);
          tell("Sending your answer…");
          // One lost message must not knock anyone out, so keep trying until the question closes. The server only
          // ever counts the first answer to arrive.
          for (let tries = 1; G === g; tries++) {
            let a = null;
            try {
              a = await api("wp_answer", { p_player: g.player, p_token: saved.token, p_k: k, p_pick: pick }, 3000);
            } catch {
              tell("Bad connection. Still sending your answer…");
            }
            if (a && (a.ok || a.why === "already")) {
              // "already": an earlier try did arrive and only its reply was lost
              g.mine[k] = [a.pick ?? pick, a.ms ?? 0];
              if (G === g) save();
              app
                .querySelectorAll(".ask .opt")
                .forEach(
                  (x) =>
                    G === g && x.closest(`[data-q="${k}"]`) && x.classList.toggle("mine", +x.dataset.k === g.mine[k][0])
                );
              tell(
                a.ms
                  ? `Locked in at ${(a.ms / 1000).toFixed(1)}s. Waiting for the room…`
                  : "Locked in. Waiting for the room…"
              );
              return;
            }
            if (a) return tell(a.why === "closed" ? "Too late: the question had closed" : "That answer didn’t count");
            if (now() > openAt(k) + QSECS * 1000 + 800)
              return tell("Your answer didn’t reach the server. Check your connection.");
            await sleep(Math.min(300 * tries, 1000));
          }
        })
    );
    if (!TOUCH) app.querySelector(".opt").focus();
  }
  // A to D or 1 to 4 pick an answer
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || !/^[a-d1-4]$/i.test(e.key || "")) return;
    const i = "abcd".includes(e.key.toLowerCase()) ? "abcd".indexOf(e.key.toLowerCase()) : +e.key - 1;
    app.querySelectorAll(".ask .opt")[i]?.click(); // a disabled button ignores this
  });
  async function reveal(k) {
    document.body.classList.remove("qopen");
    app.querySelectorAll(".opt").forEach((x) => (x.disabled = true));
    let r = null;
    for (let i = 0; i < 12 && !r?.ready; i++) {
      try {
        r = await api("wp_reveal", { p_room: G.room, p_k: k });
      } catch {}
      if (!r?.ready) await sleep(500);
    }
    if (!r?.ready || !$("st")) return;
    if (G.out === null && !G.mine[k]) {
      // No answer on record here, but one may have arrived and its reply been lost (or the page reloaded). The question
      // has closed, so asking can't add an answer: it only says what the server already has.
      try {
        const a = await api("wp_answer", { p_player: G.player, p_token: saved.token, p_k: k, p_pick: 0 }, 2500);
        if (a.why === "already" && a.pick != null) G.mine[k] = [a.pick, a.ms ?? 0];
      } catch {}
      if (!$("st")) return;
    }
    G.reveals[k] = r;
    const { q, opts } = G.qs[k],
      mine = G.mine[k],
      wasIn = G.out === null;
    if (wasIn && (!mine || mine[0] !== r.right)) {
      G.out = k;
      save();
    }
    const total = r.n_in,
      opt = app.querySelectorAll(".opt");
    opt.forEach((o, j) => {
      if (j === r.right) o.classList.add("ok");
      else if (mine && j === mine[0]) o.classList.add("bad");
      o.insertAdjacentHTML(
        "beforeend",
        `<span class="pc">${total ? Math.round((100 * r.counts[j]) / total) : 0}% of the room${mine && j === mine[0] ? " · you" : ""}</span>`
      );
    });
    const st = $("st"),
      right = r.counts[r.right],
      outN = Object.values(r.outs).reduce((s, n) => s + n, 0);
    G.lastIn = total - outN;
    if (G.cin && !G.cout["#" + k]) {
      G.cout["#" + k] = 1;
      for (const [c, n] of Object.entries(r.outs)) G.cout[c] = (G.cout[c] || 0) + n;
      const v = $("vs");
      if (v) v.outerHTML = vsStrip();
    }
    if (wasIn) {
      const meOut = G.out === k;
      st.className = "status " + (meOut ? "bad" : "ok");
      if (meOut) buzz([60, 60, 60]);
      else buzz(25);
      st.textContent = meOut
        ? mine
          ? "Wrong. You’re out, but you can watch the rest."
          : "Out of time. You’re out, but you can watch the rest."
        : `Right. ${right} of ${total} got it.`;
      if (meOut && k < LV.length - 1) autoNext(10, "You’re out", "Stay and watch");
    } else st.textContent = `${right} of ${total} got it right.`;
    const top = Object.entries(r.outs)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([c, n]) => `${esc(c)} ${n}`)
      .join(", ");
    $("os").textContent = outN
      ? `${outN} out this round: ${top}${Object.keys(r.outs).length > 4 ? " and more" : ""}`
      : "Nobody went out this round";
    world("reveal", {
      id: r.id,
      look: r.look,
      answer: r.answer,
      cat: q[2],
      svg: q[4] ? drawFlag(q[4][0], q[4][1], q[4][2], q[4][3], "flag") : null,
      outs: r.outs,
      left: G.lastIn,
      meOut: wasIn && G.out === k,
      won: k === LV.length - 1 && G.out === null,
      first: wasIn
        ? G.out === k
          ? mine
            ? "Wrong. You’re out."
            : "Out of time. You’re out."
          : `Right! ${right} of ${total} got it.`
        : `${right} of ${total} got it right.`,
      ms: openAt(k + 1) - now() - 2300,
    }); // always done 2.3 s before the next question, so there's time to read the round
    const ok =
      (await sha(`${r.id}|${r.answer}|${r.salt}`)) === BANK.commit[r.id] && opts[r.right] === r.answer && r.id === q[0];
    $("sk").textContent = ok
      ? "✓ This answer matches the key sealed before the game"
      : "✕ This answer does NOT match the sealed key";
    if ($("nin")) $("nin").textContent = G.lastIn;
  }

  // ---------- the result ----------
  // A picture of this player's result: the ladder card for how far they got, with their flag, name and place drawn on.
  async function resultPicture(k, place, N) {
    const base = new Image();
    base.src = `r/base${k}.jpg`;
    await base.decode();
    let fl = null;
    try {
      fl = new Image();
      fl.src =
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(
          flag(G.me).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="64" ')
        );
      await fl.decode();
    } catch {
      fl = null;
    }
    try {
      await Promise.all([document.fonts.load('800 30px "Inter Tight"'), document.fonts.load('700 24px "Inter Tight"')]);
    } catch {}
    const paint = (withFlag) => {
      const cv = document.createElement("canvas");
      cv.width = 1200;
      cv.height = 630;
      const c = cv.getContext("2d");
      c.drawImage(base, 0, 0);
      let x = 64;
      if (withFlag && fl) {
        c.save();
        c.beginPath();
        c.roundRect ? c.roundRect(64, 540, 78, 52, 6) : c.rect(64, 540, 78, 52);
        c.clip();
        c.drawImage(fl, 64, 540, 78, 52);
        c.restore();
        x = 160;
      }
      const who = myName(),
        line1 = `${who ? who + ", " : ""}playing for ${G.me}`;
      let size = 30;
      c.font = `800 ${size}px "Inter Tight", sans-serif`;
      while (c.measureText(line1).width > 840 - x && size > 18) {
        size--;
        c.font = `800 ${size}px "Inter Tight", sans-serif`;
      }
      c.fillStyle = "#fff";
      c.fillText(line1, x, 564);
      c.font = '700 24px "Inter Tight", sans-serif';
      c.fillStyle = "#ffd44d";
      c.fillText(`${place}${ord(place)} of ${N} in my room · 1in100.vercel.app`, x, 596);
      return new Promise((ok, no) => {
        try {
          cv.toBlob(
            (b) => (b ? ok(new File([b], "1in100-result.jpg", { type: "image/jpeg" })) : no(new Error("no picture"))),
            "image/jpeg",
            0.9
          );
        } catch (e) {
          no(e);
        }
      });
    };
    try {
      return await paint(true);
    } catch {
      return await paint(false);
    } // some browsers won't export a canvas with a drawn flag; then leave it off
  }

  // The colour a country's players wear on the mountain: the one from its flag, or a steady pick if we don't have it.
  function wears(name) {
    const punch = (h) => {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
      return Math.max(r, g, b) - Math.min(r, g, b);
    };
    const n = [...String(name)].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) >>> 0, 7),
      own = (FL[name] || []).slice(3, 6).filter((h) => /^#[0-9a-f]{6}$/i.test(h) && punch(h) > 60),
      any = ["#e4476b", "#2fae66", "#ff8a3d", "#a56bff", "#25b5c9", "#f0f3ff"];
    return own.length ? own[n % own.length] : any[n % any.length];
  }
  // The mountain on the result page: plays once when it's seen, and can be kept as a video.
  function showClimb(all, place, share, seed) {
    const cv = $("climb"),
      game = G,
      hold = () => {
        if (G === game && G) G.paused = true;
        stopAuto();
      };
    let show;
    const make = () => {
      show = climb(cv, {
        all,
        me: myName(),
        place: place + ord(place),
        levels: LV,
        colours: wears,
        rand: rngFrom(seed), // the same climb each time you look
        site: SITE.replace(/^https?:\/\//, ""),
      });
      show.still();
    };
    make();
    Promise.all(
      ['900 40px "Archivo"', '700 30px "Inter Tight"', '800 30px "Inter Tight"'].map((f) => document.fonts.load(f))
    )
      .then(() => !playing && cv.isConnected && show.still())
      .catch(() => {});
    let playing = false;
    // Silent when it plays by itself. A tap on a button may make a noise.
    let ears = null;
    const listen = () => {
      try {
        ears = ears || new (window.AudioContext || window.webkitAudioContext)();
        ears.resume();
      } catch {
        ears = null; // no sound here, the picture still works
      }
      return ears;
    };
    const run = async (film, ac) => {
      if (playing) return null;
      playing = true;
      $("clp").disabled = $("clv").disabled = true;
      try {
        return await (film ? show.record(ac) : show.play(ac && { ac, out: ac.destination }));
      } finally {
        playing = false;
        if (cv.isConnected) $("clp").disabled = $("clv").disabled = false;
      }
    };
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches && window.IntersectionObserver) {
      const seen = new IntersectionObserver(
        (e) => {
          if (!e.some((x) => x.isIntersecting)) return;
          seen.disconnect();
          run();
        },
        { threshold: 0.45 }
      );
      seen.observe(cv);
    }
    $("clp").onclick = () => {
      hold();
      run(false, listen());
    };
    if (!show.canRecord) return;
    $("clv").hidden = false;
    let film = null; // made on the first tap; phones only open their share sheet on a tap, so sharing it is a second one
    $("clv").onclick = async () => {
      hold();
      if (film) {
        if (navigator.canShare && navigator.canShare({ files: [film] }))
          return navigator.share({ files: [film], text: share }).catch(() => {});
        const a = document.createElement("a");
        a.href = URL.createObjectURL(film);
        a.download = film.name;
        a.click();
        return setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      }
      const say = (t) => cv.isConnected && ($("clm").textContent = t);
      say(`Filming it. Keep this page open for ${Math.ceil(show.length / 1000)} seconds.`);
      try {
        film = await run(true, listen());
      } catch {}
      say(
        film
          ? "Your video is ready. No questions or answers in it."
          : "This browser couldn’t make the video. You can record your screen instead."
      );
      if (film && cv.isConnected)
        $("clv").textContent =
          navigator.canShare && navigator.canShare({ files: [film] }) ? "Share the video" : "Save the video";
    };
  }

  async function result() {
    app.innerHTML = `<div class="duel">${HOLE}<div class="lobbyroom"><div class="big">Counting the room…</div></div></div>`;
    let f = null;
    for (let i = 0; i < 30 && !f?.ready; i++) {
      try {
        f = await api("wp_final", { p_room: G.room, p_player: G.player });
      } catch {}
      if (!f?.ready) await sleep(1000);
    }
    if (!f?.ready) return fail("The final result didn’t load", new Error("Try reloading the page."));
    window.scrollTo(0, 0);
    const all = [
      ...f.real.map((p) => ({ c: p.c, out: p.cleared, t: p.ms, real: true, me: p.me })),
      ...(f.bots || []).map((b) => ({ c: b.c, out: b.out, t: b.t, real: false })),
    ].sort((a, b) => b.out - a.out || a.t - b.t);
    const me = all.find((p) => p.me),
      place = all.indexOf(me) + 1,
      reached = me ? me.out : 0,
      top = reached === LV.length,
      N = all.length;
    const rec = (saved.rec = saved.rec || {}),
      rr = (rec[G.me] = rec[G.me] || { games: 0, best: 0 });
    if (saved.lastCounted !== G.room) {
      rr.games++;
      rr.best = Math.max(rr.best, reached);
      saved.lastCounted = G.room;
    }
    store.set(saved);
    const by = {};
    all.forEach((p) => {
      const c = (by[p.c] = by[p.c] || { c: p.c, n: 0, real: 0, sum: 0, best: 0 });
      c.n++;
      c.real += p.real ? 1 : 0;
      c.sum += p.out;
      c.best = Math.max(c.best, p.out);
    });
    const countries = Object.values(by).sort((a, b) => b.sum / b.n - a.sum / a.n || b.best - a.best),
      cRank = countries.findIndex((c) => c.c === G.me) + 1;
    const survivors = LV.map((_, k) => all.filter((p) => p.out > k).length);
    const record = {
      game: "1in100",
      v: 4,
      bank: SEAL,
      room: G.room,
      seed: f.seed_text,
      player: G.me,
      answers: G.mine,
      cleared: reached,
      place,
      of: N,
    };
    const receipt = await sha(JSON.stringify(record));
    const code = G.player.replace(/-/g, "").slice(0, 10);
    saved.codes = [code, ...(saved.codes || []).filter((x) => x !== code)].slice(0, 30);
    const link = `${SITE.replace(/^https:\/\//, "")}/r/${reached}?c=${code}`,
      vs = saved.vs && !saved.codes.includes(saved.vs.code) ? saved.vs : null;
    delete saved.vs;
    store.set(saved);
    const vsName = vs ? nameOf(vs.nm) || "my friend" : "",
      vsOut = vs ? (reached > vs.cleared ? "win" : reached === vs.cleared ? "tie" : "loss") : "";
    let share = `${vsOut === "win" ? `I beat ${vsName}’s challenge 🏆 ` : ""}${top ? "I’m the 1 in 100 🏆" : `I made it to the ${LV[reached]}% question`} on 1 in 100, playing for ${emo(G.me)} ${G.me}\n${LV.map((l, k) => (k < reached ? "🟩" : k === reached ? "🟥" : "⬜")).join("")}\n${place}${ord(place)} of ${N}. Are you smarter than 99% of the world?\n${link}`;
    app.innerHTML = `<div class="duel">${ladder(reached, !top)}
  <div class="result"><div class="big ${top ? "win" : ""}">${top ? "You’re in the 1%" : `Out on the ${LV[reached]}% question`}</div><p class="sub" style="margin:12px auto 0">You finished ${place} of ${N}. ${esc(G.me)} came ${cRank} of ${countries.length} countries in this room.</p><p class="sub" style="margin:8px auto 0"><b>${whoLine(f.n_real)}</b> in this room.</p>
  ${vs ? `<p class="vsres ${vsOut}">${vsOut === "win" ? `<svg class="pic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H3.500q0 5 4 5.500M17 6h3.500q0 5-4 5.500M12 15v4M8 20.500h8"/></svg>You beat ${esc(vsName)}! They ${reachTxt(vs.cleared)}.` : vsOut === "tie" ? `You tied with ${esc(vsName)}. You both ${reachTxt(reached)}.` : `${esc(vsName)} wins this one. They ${reachTxt(vs.cleared)}. Rematch?`}</p>` : ""}
  ${top ? `<p class="vsres win">You’re in the 1 in 100 club. Your name is on the wall on the home page.</p>` : ""}
  <p class="riv" id="riv"></p></div>${HOLE}
  <section class="climb"><h2>How far everyone got</h2><p class="sub">Each step is a question. Everyone climbs until they get one wrong.</p>
    <canvas id="climb" role="img" aria-label="Players still in after each question: ${survivors.join(", ")}"></canvas>
    <div class="acts"><button class="btn2" id="clp">Play it again</button><button class="btn2 pri" id="clv" hidden>Save it as a video</button></div><p class="note" id="clm" role="status"></p></section>
  ${
    f.real.length > 1
      ? `<section><h2>Real players in this room</h2><div class="tbl">${f.real
          .map((p) => ({ ...p }))
          .sort((a, b) => b.cleared - a.cleared || a.ms - b.ms)
          .slice(0, 20)
          .map(
            (p, i) =>
              `<div class="tr${p.me ? " me" : ""}"><span>${i + 1}</span><span>${PIECE(nameOf(p.nm))}<span class="fl">${flag(p.c)}</span>${esc(p.me ? `${nameOf(p.nm) || "You"} (you)` : nameOf(p.nm) || p.c)}</span><span class="r">${p.cleared === LV.length ? "Top 1%" : p.cleared ? LV[p.cleared - 1] + "%" : "–"}</span></div>`
          )
          .join("")}</div></section>`
      : ""
  }
  <section><h2>The questions</h2><p class="sub">All eleven, with the answers. Think one is wrong or unfair? <a href="https://github.com/Ennyw/1-in-100/issues/new" target="_blank" rel="noopener">Tell us</a>.</p><ol class="qs">${f.qids
    .map((id, k) => {
      const mine = G.mine[k]?.[0],
        right = f.keys[k].right;
      return `<li><span class="ql">${LV[k]}%</span><div><b>${esc(BYID[id][3])}</b>${BYID[id][4] ? `<span class="fl">${drawFlag(...[0, 1, 2, 3].map((i) => BYID[id][4][i]), "the flag in this question")}</span>` : ""}<p>${esc(f.keys[k].answer)}${mine == null ? "" : mine === right ? ` <span class="qy">✓ you got it</span>` : ` <span class="qn">✕ you said ${esc(f.opts[k][mine])}</span>`}</p></div></li>`;
    })
    .join("")}</ol></section>
  <section><h2>Countries in this room</h2><div class="tbl"><div class="tr head"><span>#</span><span>Country</span><span class="r">Real / all</span><span class="r hide">Hardest cleared</span></div>
    ${countries
      .map((c, i) => [c, i])
      .filter(([c, i]) => i < 8 || c.c === G.me)
      .map(
        ([c, i]) =>
          `<div class="tr${c.c === G.me ? " me" : ""}"><span>${i + 1}</span><span><span class="fl">${flag(c.c)}</span>${esc(c.c)}</span><span class="r">${c.real} / ${c.n}</span><span class="r hide">${c.best === LV.length ? "Top 1%" : c.best ? LV[c.best - 1] + "%" : "–"}</span></div>`
      )
      .join("")}</div></section>
  <div class="receipt"><b>Game receipt</b><p class="note" style="margin-top:4px">A fingerprint of your game: the sealed bank, the room’s random number, every answer you gave and its time, and where you finished.</p><code>${receipt}</code>
    <div class="acts" style="justify-content:flex-start"><button class="btn2" id="ck">Check this game</button></div><ul class="checks" id="cl" hidden></ul></div>
  <div class="acts"><button class="btn2 pri" id="shimg" hidden>Share my result picture</button><a class="btn2" id="dl" hidden download="1in100-result.jpg">Save my result picture</a><button class="btn2" id="chal">Challenge a friend</button><a class="btn2 pri xpost" id="xp" href="https://x.com/intent/post?text=${encodeURIComponent(share)}" target="_blank" rel="noopener">Post my result on X</a><button class="btn2" id="again">Play the next room</button><button class="btn2" id="cp">Copy result</button><button class="btn2" id="home">World table</button></div><p class="note" id="cpm" style="text-align:center"></p>
  <pre class="share" id="sh" hidden>${esc(share)}</pre></div>`;
    world("result", all, null, N, top);
    try {
      showClimb(all, place, share, f.seed);
    } catch {
      document.querySelector(".climb")?.remove(); // it's an extra: the result must show without it
    }
    $("again").onclick = () => nextRoom();
    $("home").onclick = () => lobby();
    $("chal").onclick = async () => {
      const t = `I ${top ? "made the 1%" : `made it to the ${LV[reached]}% question`} on 1 in 100. Can you beat me?`,
        u = `https://${link}`;
      try {
        if (navigator.share) {
          await navigator.share({ text: t, url: u });
          return;
        }
      } catch (e) {
        if (e && e.name === "AbortError") return;
      }
      try {
        await navigator.clipboard.writeText(`${t} ${u}`);
        $("cpm").textContent = "Challenge link copied. Send it to a friend.";
      } catch {
        $("sh").textContent = `${t} ${u}`;
        $("sh").hidden = false;
      }
    };
    api("wp_board", { p_period: "day" })
      .then((b) => {
        // where this player's country stands today
        const t = b.table || [],
          i = t.findIndex((x) => x.c === G.me),
          el = $("riv");
        if (i < 0 || !el) return;
        const me = t[i],
          nb = i ? t[i - 1] : t[1];
        const gap = nb ? Math.abs(nb.score - me.score).toFixed(2) : null;
        el.innerHTML =
          `<span class="fl">${flag(G.me)}</span>` +
          esc(
            i === 0
              ? `${G.me} is top of the world today${nb ? `, ${gap} ahead of ${nb.c}` : ""}. Keep it there!`
              : `${G.me} is ${i + 1}${ord(i + 1)} in the world today, ${gap} behind ${nb.c}. Play again to push ${G.me} up.`
          );
        share = share.replace(
          `\n${place}${ord(place)} of ${N}.`,
          `\n${emo(G.me)} ${G.me} is ${i + 1}${ord(i + 1)} in the world today. ${place}${ord(place)} of ${N}.`
        );
        const xp = $("xp");
        if (xp) xp.href = `https://x.com/intent/post?text=${encodeURIComponent(share)}`;
        const sh = $("sh");
        if (sh) sh.textContent = share;
      })
      .catch(() => {});
    ["xp", "ck", "cp", "chal"].forEach((id) =>
      $(id).addEventListener("click", () => {
        if (G) G.paused = true;
        stopAuto();
      })
    ); // reading, checking or sharing pauses the countdown
    if (window.IntersectionObserver) {
      // reading through the answers pauses it too
      const seen = new IntersectionObserver((e) => {
        if (!e.some((x) => x.isIntersecting)) return;
        seen.disconnect();
        if (G) G.paused = true;
        stopAuto();
      });
      seen.observe(app.querySelector(".qs"));
    }
    autoNext(top ? 60 : 15, top ? "You made the 1%" : "Game over", "Pause");
    resultPicture(reached, place, N)
      .then((file) => {
        // made before any tap, so the share sheet can open straight away
        const b = $("shimg"),
          d = $("dl");
        if (!file || !b) return;
        const hold = () => {
          if (G) G.paused = true;
          stopAuto();
        };
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          b.hidden = false;
          b.onclick = () => {
            hold();
            navigator.share({ files: [file], text: share }).catch(() => {});
          };
        } else {
          d.href = URL.createObjectURL(file);
          d.hidden = false;
          d.addEventListener("click", hold);
        }
      })
      .catch(() => {});
    $("cp").onclick = async () => {
      try {
        await navigator.clipboard.writeText(share);
        $("cpm").textContent = "Copied. Paste it on X.";
      } catch {
        $("sh").hidden = false;
        $("cpm").textContent = "Here’s the text to copy";
      }
    };
    $("ck").onclick = async () => {
      const cl = $("cl");
      cl.hidden = false;
      $("ck").disabled = true;
      const items = [],
        show = () =>
          (cl.innerHTML = items
            .map(
              ([ok, t, d]) =>
                `<li class="${ok === null ? "" : ok ? "ok" : "bad"}"><i>${ok === null ? "…" : ok ? "✓" : "✕"}</i><div>${t}${d ? `<br>${d}` : ""}</div></li>`
            )
            .join(""));
      items.push([
        (await sha(BANK_TEXT)) === SEAL,
        "The question bank and sealed answer fingerprints are the ones published before play",
        `<code>${SEAL}</code>`,
      ]);
      show();
      let dr = null;
      try {
        const j = await (await fetch(`https://api.drand.sh/${DRAND.chain}/public/${f.round}`)).json();
        dr = j.randomness === f.randomness;
      } catch {}
      items.push([
        dr,
        dr === null
          ? "Couldn’t reach drand to double-check the random number"
          : `drand’s own servers confirm round ${f.round}’s random number, the one out when the room started`,
        `<a href="https://api.drand.sh/${DRAND.chain}/public/${f.round}">See it on drand</a>`,
      ]);
      show();
      const seedOk =
        (await sha(f.seed_text)) === f.seed &&
        f.seed_text === `1in100|drand-quicknet|round-${f.round}|${f.randomness}|room-${G.room}` &&
        f.round === roundAt(G.starts / 1000);
      items.push([
        seedOk,
        "The room’s seed comes from that number and this room, and nothing else",
        `<code>${esc(f.seed_text)}</code>`,
      ]);
      const again = plan(f.seed, f.n_real, BANK);
      items.push([
        JSON.stringify(again.qs.map((q) => [q.id, q.opts])) === JSON.stringify(f.qids.map((id, k) => [id, f.opts[k]])),
        "Rerunning the pick here gives the same 11 questions and answer order",
        "",
      ]);
      const canon = (bs) => JSON.stringify((bs || []).map((x) => [x.c, x.out, x.t, x.miss])); // the database reorders object fields, so compare values
      items.push([
        canon(again.bots) === canon(f.bots) && f.real.length === f.n_real,
        `The ${ROOM - Math.min(ROOM, f.n_real)} bots follow from the seed too, and the ${f.n_real} real players were counted before the start`,
        "",
      ]);
      let keysOk = f.keys.length === LV.length;
      for (const [k, x] of f.keys.entries())
        keysOk =
          keysOk &&
          (await sha(`${x.id}|${x.answer}|${x.salt}`)) === BANK.commit[x.id] &&
          f.opts[k][x.right] === x.answer;
      items.push([keysOk, "All 11 answers match the fingerprints sealed before the game", ""]);
      let cleared = 0;
      while (cleared < LV.length && G.mine[cleared] && G.mine[cleared][0] === f.keys[cleared].right) cleared++;
      items.push([
        cleared === reached,
        `Your answers recount to the same finish as the server’s: ${top ? "all 11 right" : `out on the ${LV[reached]}% question`}`,
        "",
      ]);
      items.push([
        (await sha(JSON.stringify(record))) === receipt,
        "The receipt is the fingerprint of this exact record",
        "",
      ]);
      show();
    };
  }

  // ---------- a challenge link (?c=...) from a friend ----------
  const ccode = new URLSearchParams(location.search).get("c");
  if (ccode) {
    history.replaceState(null, "", location.pathname);
    if (/^[0-9a-f]{10}$/.test(ccode) && !(saved.codes || []).includes(ccode))
      api("wp_challenge", { p_code: ccode })
        .then((c) => {
          if (!c.ok) return;
          saved.vs = { code: ccode, nm: c.nm, c: c.c, cleared: c.cleared };
          store.set(saved);
          if (!G) lobby();
        })
        .catch(() => {});
  }

  // ---------- start: resume a game in progress after a reload ----------
  const g = saved.game;
  if (g && g.room && now() < g.starts + READY + LV.length * CYCLE + 60000 && API) {
    G = { ...g, reveals: [], mine: g.mine || [] };
    if (now() < G.starts) waitRoom();
    else startRoom();
  } else lobby();
}
