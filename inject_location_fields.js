/**
 * Injects image, knownFor, highlights, festivals fields into each japanLocations entry.
 * Run: node inject_location_fields.js
 */
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'assets', 'japan_locations.js');
let src = fs.readFileSync(filePath, 'utf8');

const newFields = {
    sapporo: {
        image: 'images/explore/sapporo.webp',
        knownFor: "Japan's snow festival capital — the Sapporo Snow Festival brings two million visitors to see massive illuminated sculptures every February.",
        highlights: [
            "Odori Park — the heart of the snow festival grounds",
            "Mount Moiwa — panoramic night views of the city",
            "Jozankei Onsen — volcanic hot springs in forest valleys",
            "Hokkaido Jingu Shrine — serene forested shrine grounds"
        ],
        festivals: [
            "Sapporo Snow Festival (February) — world's largest snow & ice sculptures",
            "Yosakoi Soran Festival (June) — energetic modern dance competition",
            "Sapporo Beer Festival (July-August) — outdoor beer garden in Odori Park"
        ]
    },
    tokyo: {
        image: 'images/explore/tokyo.webp',
        knownFor: "The world's most populous metropolis — a city that never sleeps, blending ancient shrines with neon-lit skyscrapers and some of the planet's best food.",
        highlights: [
            "Senso-ji Temple — Tokyo's oldest and most beloved temple in Asakusa",
            "Shibuya Scramble Crossing — the world's busiest pedestrian crossing",
            "Shinjuku Golden Gai — maze of tiny atmospheric old-school bars",
            "Akihabara — the global epicenter of anime, manga, and electronics"
        ],
        festivals: [
            "Sanja Matsuri (May) — one of Tokyo's three great Shinto festivals in Asakusa",
            "Sumida River Fireworks (July) — spectacular riverbank hanabi display",
            "Koenji Awa Odori (August) — 10,000+ dancers in traditional Awa costumes"
        ]
    },
    yokohama: {
        image: 'images/explore/yokohama.webp',
        knownFor: "Japan's gateway to the world — Yokohama was one of the first ports opened to foreign trade in 1859, and its multicultural harbor heritage still defines the city.",
        highlights: [
            "Minato Mirai 21 — dazzling waterfront with the iconic Landmark Tower",
            "Yokohama Chinatown — Japan's largest Chinatown with 600+ restaurants",
            "Osanbashi Pier — iconic wooden pier with panoramic bay views",
            "Cup Noodles Museum — playful interactive museum in the port area"
        ],
        festivals: [
            "Yokohama Port Opening Festival (June) — celebrating the 1859 port opening",
            "Kanagawa Shimbun Fireworks (July) — large summer fireworks over the bay",
            "Minato Mirai Jazz Day (October) — free outdoor jazz concerts"
        ]
    },
    nagoya: {
        image: 'images/explore/nagoya.webp',
        knownFor: "Home of the golden shachi — the legendary golden killer whale ornaments atop Nagoya Castle are one of Japan's most iconic symbols of samurai power.",
        highlights: [
            "Nagoya Castle — one of Japan's greatest castles with golden shachihoko",
            "Atsuta Jingu — one of Japan's most sacred Shinto shrines (2,000 years old)",
            "Osu Shopping District — vibrant multi-level arcade mixing vintage and modern",
            "Inuyama Castle — Japan's oldest original castle along the scenic Kiso River"
        ],
        festivals: [
            "Nagoya Festival (October) — grand samurai procession re-enacting Oda Nobunaga",
            "Nagoya Sumo Tournament (July) — one of Japan's six Grand Sumo Tournaments",
            "Osu Summer Festival (August) — street performers and food stalls in Osu arcade"
        ]
    },
    kyoto: {
        image: 'images/explore/kyoto.webp',
        knownFor: "Japan's soul in a city — Kyoto has over 1,600 Buddhist temples, 400 Shinto shrines, 17 UNESCO World Heritage Sites, and holds the finest traditions of Japanese culture.",
        highlights: [
            "Fushimi Inari Taisha — thousands of vermilion torii gates climbing the mountain",
            "Kinkaku-ji (Golden Pavilion) — Zen temple covered in gold leaf beside a mirror pond",
            "Gion District — the preserved geisha district for traditional evening walks",
            "Philosopher's Path — cherry-blossom-lined canal walk between temples"
        ],
        festivals: [
            "Gion Matsuri (July) — Japan's most famous festival, 1,100 years old, with elaborate floats",
            "Aoi Matsuri (May) — imperial court procession through Kyoto in Heian costumes",
            "Jidai Matsuri (October) — Festival of Ages procession through 13 historical eras"
        ]
    },
    osaka: {
        image: 'images/explore/osaka.webp',
        knownFor: "Japan's kitchen and comedy capital — Osakans coined the phrase 'kuidaore' (eat until you drop) and the city's street food culture is unrivaled anywhere in the country.",
        highlights: [
            "Dotonbori — neon-lit canal street with giant food signs and buzzing energy",
            "Osaka Castle — powerful 16th-century castle with a surrounding cherry blossom park",
            "Kuromon Market — Osaka's kitchen with 170+ stalls of fresh local ingredients",
            "Shinsekai — retro 1950s entertainment district around Tsutenkaku Tower"
        ],
        festivals: [
            "Tenjin Matsuri (July) — one of Japan's top 3 festivals with river procession & fireworks",
            "Kishiwada Danjiri Festival (September) — wildly exciting carved float racing",
            "Osaka Marathon (November) — scenic race past the castle and riverfront"
        ]
    },
    nara: {
        image: 'images/explore/nara.webp',
        knownFor: "Japan's ancient capital where sacred deer roam free — over 1,200 tame deer wander freely through the city, considered divine messengers of the Shinto gods.",
        highlights: [
            "Todai-ji Temple — the world's largest wooden building housing a 15-meter bronze Buddha",
            "Kasuga Taisha Shrine — famous for its 3,000 stone and bronze lanterns in forest paths",
            "Isuien Garden — exquisitely designed traditional Japanese strolling garden",
            "Naramachi — well-preserved traditional merchant townhouses from the Edo period"
        ],
        festivals: [
            "Omizutori (March) — spectacular fire torch ritual at Todai-ji Temple for 1,200+ years",
            "Shuni-e Water Drawing Ceremony (March) — ancient Buddhist rite with sacred water",
            "Kasuga Wakamiya On-Matsuri (December) — ancient court performing arts festival"
        ]
    },
    hiroshima: {
        image: 'images/explore/hiroshima.webp',
        knownFor: "Symbol of peace and resilience — Hiroshima's Peace Memorial Museum and the Atomic Bomb Dome carry a powerful global message, while Miyajima's floating torii is one of Japan's Three Views.",
        highlights: [
            "Itsukushima Shrine on Miyajima — UNESCO World Heritage floating torii gate at high tide",
            "Peace Memorial Park — solemn park with the iconic A-Bomb Dome and Flame of Peace",
            "Mount Misen — highest peak on Miyajima with wild monkeys and panoramic sea views",
            "Hiroshima Castle — beautiful reconstructed castle on the Ota River"
        ],
        festivals: [
            "Peace Memorial Ceremony (August 6) — solemn annual ceremony with lantern floating",
            "Miyajima Water Fireworks Festival (August) — fireworks reflected in the sea near the torii",
            "Hiroshima Flower Festival (May) — city-wide floral celebration with 1 million visitors"
        ]
    },
    fukuoka: {
        image: 'images/explore/fukuoka.webp',
        knownFor: "The birthplace of Hakata Tonkotsu Ramen — Fukuoka's rich pork bone broth ramen is the original authentic style, and the city's outdoor Yatai stalls create Japan's most social dining atmosphere.",
        highlights: [
            "Nakasu Yatai Alley — 20+ open-air stalls along the Naka River under lantern light",
            "Dazaifu Tenmangu — Japan's most important shrine for academic success and scholarship",
            "Canal City Hakata — futuristic multi-level shopping center built around a canal",
            "Momochi Seaside Park — seaside park with Fukuoka Tower and beach area"
        ],
        festivals: [
            "Hakata Gion Yamakasa (July) — 700+ year-old festival with competitive float racing at 5am",
            "Hakata Dontaku (May) — Japan's largest parade with 2+ million spectators",
            "Fukuoka Asian Art Festival (October) — celebration of Asian contemporary art"
        ]
    },
    okinawa: {
        image: 'images/explore/okinawa.webp',
        knownFor: "Japan's subtropical island paradise — Okinawa's distinct Ryukyu Kingdom culture, world-class coral reefs, and residents who live some of the longest lives on Earth make it unique.",
        highlights: [
            "Shuri Castle — UNESCO World Heritage site, restored seat of the Ryukyu Kingdom",
            "Churaumi Aquarium — one of the world's largest with whale sharks in a massive tank",
            "Kerama Islands — crystal-clear waters with visibility up to 40m for diving & snorkeling",
            "Cape Manzamo — dramatic coral limestone cliffs carved by waves into an elephant shape"
        ],
        festivals: [
            "Naha Tug-of-War (October) — Guinness World Record largest tug-of-war with 275,000 people",
            "Eisa Festival (August, Obon) — traditional drum dance performed to guide ancestral spirits",
            "Ryukyu Lantern Festival (Spring) — illumination festival at Shuri Castle with Ryukyu arts"
        ]
    }
};

// For each location id, find its exampleSentence closing block and inject after it
Object.entries(newFields).forEach(([id, fields]) => {
    // Pattern: find this specific location's exampleSentence closing `}` followed by `\n    },`
    // We search for the exampleSentence block within this location's object
    const fieldLines = [
        `        image: "${fields.image}",`,
        `        knownFor: ${JSON.stringify(fields.knownFor)},`,
        `        highlights: [\n${fields.highlights.map(h => `            ${JSON.stringify(h)}`).join(',\n')}\n        ],`,
        `        festivals: [\n${fields.festivals.map(f => `            ${JSON.stringify(f)}`).join(',\n')}\n        ]`
    ].join('\n');

    // Find the closing of exampleSentence for this specific location
    // We use a region-based approach: find `id: "${id}"` then find next `exampleSentence` closing
    const idMarker = `id: "${id}"`;
    const idPos = src.indexOf(idMarker);
    if (idPos === -1) {
        console.error(`  ✗ Could not find location id: ${id}`);
        return;
    }

    // Check if already injected
    const nextLocPos = src.indexOf('id: "', idPos + idMarker.length);
    const endRegion = nextLocPos > -1 ? nextLocPos : src.length;
    const region = src.slice(idPos, endRegion);

    if (region.includes('image:') && region.includes('knownFor:')) {
        console.log(`  ⟳ ${id} — fields already present, skipping.`);
        return;
    }

    // Find `exampleSentence: {` block end within this region
    const exampleSentenceLabel = 'exampleSentence: {';
    const esLocalPos = region.indexOf(exampleSentenceLabel);
    if (esLocalPos === -1) {
        console.error(`  ✗ Could not find exampleSentence for: ${id}`);
        return;
    }

    // Find closing `}` of the exampleSentence object — count braces
    let depth = 0;
    let closePos = -1;
    const startBrace = region.indexOf('{', esLocalPos + exampleSentenceLabel.length - 1);
    for (let i = startBrace; i < region.length; i++) {
        if (region[i] === '{') depth++;
        else if (region[i] === '}') {
            depth--;
            if (depth === 0) { closePos = i; break; }
        }
    }

    if (closePos === -1) {
        console.error(`  ✗ Could not find closing of exampleSentence for: ${id}`);
        return;
    }

    // The absolute position in src
    const absClosePos = idPos + closePos;

    // Verify that after the exampleSentence close brace we have `\n    }` (end of location)
    const afterClose = src.slice(absClosePos, absClosePos + 10);
    // Insert after the closing `}` of exampleSentence: add a comma + newline + new fields
    const insertAt = absClosePos + 1; // after closing `}`
    src = src.slice(0, insertAt) + ',\n' + fieldLines + '\n' + src.slice(insertAt);
    console.log(`  ✓ Injected fields for: ${id}`);
});

fs.writeFileSync(filePath, src, 'utf8');
console.log('\nDone! japan_locations.js updated with image/knownFor/highlights/festivals fields.');
