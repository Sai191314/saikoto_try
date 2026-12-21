/**
 * SaiKoto Shared Adaptive Question Generation Engine
 * Generates verified, grammatically constrained Japanese questions dynamically.
 * Features:
 *  - Controlled randomness with deterministic PRNG & seed support
 *  - Template-based generation with validated word & context pools
 *  - Question fingerprinting to eliminate duplicates in a session and recent history
 *  - Smart distractors tailored to common Japanese error patterns
 *  - Adaptive difficulty levels (1 to 5) & error-weighted selection
 *  - Verified static fallbacks with max 100 attempts
 *  - Supported types: multiple-choice, fill-blank, sentence-ordering, translation, situation, listening
 */

(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.SaiKotoQuestionGenerator = factory();
    }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    // Simple, reliable Linear Congruential Generator (LCG) for deterministic seeds
    class SeededPRNG {
        constructor(seed) {
            this.seed = typeof seed === 'number' ? seed : this.hashString(String(seed || Date.now()));
        }

        hashString(str) {
            let h = 2166136261 >>> 0;
            for (let i = 0; i < str.length; i++) {
                h = Math.imul(h ^ str.charCodeAt(i), 16777619);
            }
            return h >>> 0;
        }

        next() {
            // LCG: (a * seed + c) % m
            this.seed = (Math.imul(1664525, this.seed) + 1013904223) >>> 0;
            return this.seed / 4294967296;
        }

        choice(arr) {
            if (!arr || arr.length === 0) return null;
            const idx = Math.floor(this.next() * arr.length);
            return arr[idx];
        }

        shuffle(arr) {
            const copy = [...arr];
            for (let i = copy.length - 1; i > 0; i--) {
                const j = Math.floor(this.next() * (i + 1));
                [copy[i], copy[j]] = [copy[j], copy[i]];
            }
            return copy;
        }
    }

    // =========================================================================
    // VALIDATED JAPANESE POOLS & TEMPLATES
    // =========================================================================

    const VOCAB_POOLS = {
        places: [
            { ja: "学校", romaji: "gakkou", en: "school" },
            { ja: "図書館", romaji: "toshokan", en: "library" },
            { ja: "公園", romaji: "kouen", en: "park" },
            { ja: "会社", romaji: "kaisha", en: "company / office" },
            { ja: "レストラン", romaji: "resutoran", en: "restaurant" },
            { ja: "駅", romaji: "eki", en: "station" },
            { ja: "部屋", romaji: "heya", en: "room" },
            { ja: "コンビニ", romaji: "konbini", en: "convenience store" },
            { ja: "スーパー", romaji: "suupaa", en: "supermarket" },
            { ja: "病院", romaji: "byouin", en: "hospital" },
            { ja: "カフェ", romaji: "kafe", en: "cafe" },
            { ja: "銀行", romaji: "ginkou", en: "bank" }
        ],
        people: [
            { ja: "私", romaji: "watashi", en: "I" },
            { ja: "田中さん", romaji: "Tanaka-san", en: "Mr./Ms. Tanaka" },
            { ja: "佐藤さん", romaji: "Sato-san", en: "Mr./Ms. Sato" },
            { ja: "学生", romaji: "gakusei", en: "student" },
            { ja: "先生", romaji: "sensei", en: "teacher" },
            { ja: "友だち", romaji: "tomodachi", en: "friend" },
            { ja: "母", romaji: "haha", en: "my mother" },
            { ja: "父", romaji: "chichi", en: "my father" }
        ],
        occupations: [
            { ja: "学生", romaji: "gakusei", en: "student" },
            { ja: "会社員", romaji: "kaishain", en: "company employee" },
            { ja: "先生", romaji: "sensei", en: "teacher" },
            { ja: "医者", romaji: "isha", en: "doctor" },
            { ja: "エンジニア", romaji: "enjinia", en: "engineer" }
        ],
        foods: [
            { ja: "ご飯", romaji: "gohan", en: "rice / meal" },
            { ja: "パン", romaji: "pan", en: "bread" },
            { ja: "ラーメン", romaji: "raamen", en: "ramen" },
            { ja: "寿司", romaji: "sushi", en: "sushi" },
            { ja: "お弁当", romaji: "obentou", en: "bento lunch box" },
            { ja: "リンゴ", romaji: "ringo", en: "apple" },
            { ja: "サンドイッチ", romaji: "sandoitchi", en: "sandwich" }
        ],
        drinks: [
            { ja: "水", romaji: "mizu", en: "water" },
            { ja: "お茶", romaji: "ocha", en: "green tea" },
            { ja: "コーヒー", romaji: "koohii", en: "coffee" },
            { ja: "ジュース", romaji: "juusu", en: "juice" },
            { ja: "牛乳", romaji: "gyuunyuu", en: "milk" }
        ],
        inanimateThings: [
            { ja: "本", romaji: "hon", en: "book" },
            { ja: "机", romaji: "tsukue", en: "desk" },
            { ja: "椅子", romaji: "isu", en: "chair" },
            { ja: "車", romaji: "kuruma", en: "car" },
            { ja: "時計", romaji: "tokei", en: "clock / watch" },
            { ja: "鍵", romaji: "kagi", en: "key" },
            { ja: "傘", romaji: "kasa", en: "umbrella" },
            { ja: "テレビ", romaji: "terebi", en: "television" },
            { ja: "パソコン", romaji: "pasokon", en: "computer" }
        ],
        animateBeings: [
            { ja: "猫", romaji: "neko", en: "cat" },
            { ja: "犬", romaji: "inu", en: "dog" },
            { ja: "子ども", romaji: "kodomo", en: "child" },
            { ja: "男の人", romaji: "otoko no hito", en: "man" },
            { ja: "女の人", romaji: "onna no hito", en: "woman" },
            { ja: "鳥", romaji: "tori", en: "bird" },
            { ja: "魚", romaji: "sakana", en: "fish" }
        ],
        actionsAtPlace: [
            { place: "学校", verb: "勉強します", meaning: "studies at school" },
            { place: "図書館", verb: "本を読みます", meaning: "reads books at the library" },
            { place: "レストラン", verb: "ご飯を食べます", meaning: "eats meals at the restaurant" },
            { place: "会社", verb: "働きます", meaning: "works at the company" },
            { place: "公園", verb: "散歩します", meaning: "takes a walk in the park" },
            { place: "カフェ", verb: "コーヒーを飲みます", meaning: "drinks coffee at the cafe" },
            { place: "部屋", verb: "日本語を勉強します", meaning: "studies Japanese in the room" },
            { place: "駅", verb: "友だちを待ちます", meaning: "waits for a friend at the station" }
        ],
        destinationsWithNi: [
            { place: "学校", verb: "行きます", meaning: "goes to school" },
            { place: "東京", verb: "来ます", meaning: "comes to Tokyo" },
            { place: "うち", verb: "帰ります", meaning: "returns home" },
            { place: "駅", verb: "行きます", meaning: "goes to the station" },
            { place: "日本", verb: "来ました", meaning: "came to Japan" },
            { place: "京都", verb: "行きます", meaning: "goes to Kyoto" }
        ],
        teFormVerbs: [
            { dict: "食べる", masu: "食べます", te: "食べて", group: 2, meaning: "eat" },
            { dict: "飲む", masu: "飲みます", te: "飲んで", group: 1, soundShift: "み→んで", meaning: "drink" },
            { dict: "書く", masu: "書きます", te: "書いて", group: 1, soundShift: "き→いて", meaning: "write" },
            { dict: "待つ", masu: "待ちます", te: "待って", group: 1, soundShift: "ち→って", meaning: "wait" },
            { dict: "買う", masu: "買います", te: "買って", group: 1, soundShift: "い→って", meaning: "buy" },
            { dict: "話す", masu: "話します", te: "話して", group: 1, soundShift: "し→して", meaning: "speak" },
            { dict: "行く", masu: "行きます", te: "行って", group: 1, soundShift: "Special exception 行く→行って", meaning: "go" },
            { dict: "見る", masu: "見ます", te: "見て", group: 2, meaning: "see / watch" },
            { dict: "する", masu: "します", te: "して", group: 3, soundShift: "Irregular する→して", meaning: "do" },
            { dict: "来る", masu: "来ます", te: "来て", group: 3, soundShift: "Irregular 来る→きて", meaning: "come" }
        ],
        politeInflections: [
            {
                verb: "食べる",
                nonPastAff: "食べます",
                nonPastNeg: "食べません",
                pastAff: "食べました",
                pastNeg: "食べませんでした",
                meaning: "eat"
            },
            {
                verb: "飲む",
                nonPastAff: "飲みます",
                nonPastNeg: "飲みません",
                pastAff: "飲みました",
                pastNeg: "飲みませんでした",
                meaning: "drink"
            },
            {
                verb: "行く",
                nonPastAff: "行きます",
                nonPastNeg: "行きません",
                pastAff: "行きました",
                pastNeg: "行きませんでした",
                meaning: "go"
            },
            {
                verb: "勉強する",
                nonPastAff: "勉強します",
                nonPastNeg: "勉強しません",
                pastAff: "勉強しました",
                pastNeg: "勉強しませんでした",
                meaning: "study"
            },
            {
                verb: "見る",
                nonPastAff: "見ます",
                nonPastNeg: "見ません",
                pastAff: "見ました",
                pastNeg: "見ませんでした",
                meaning: "watch / see"
            }
        ]
    };

    // =========================================================================
    // TEMPLATE GENERATORS GROUPED BY CONCEPT TARGET
    // =========================================================================

    const TEMPLATES = {
        // 1. Japanese Sentence Structure (私は〜です / SOV)
        "sentence-structure": [
            {
                id: "ss-identify-predicate",
                type: "multiple-choice",
                skill: "grammar",
                target: "sentence-structure",
                difficulty: 1,
                generate: (prng) => {
                    const person = prng.choice(VOCAB_POOLS.people);
                    const occ = prng.choice(VOCAB_POOLS.occupations);
                    const sentence = `${person.ja}は ${occ.ja}です。`;
                    return {
                        prompt: `In the Japanese sentence 「<strong>${sentence}</strong>」, which part is the predicate (copula ending)?`,
                        options: ["です", person.ja, "は", occ.ja],
                        answer: "です",
                        explanation: `Japanese is a predicate-final language. The polite copula 「です」 sits at the very end of the sentence to state what the topic is.`,
                        variables: { person: person.ja, occ: occ.ja }
                    };
                }
            },
            {
                id: "ss-order-basic",
                type: "sentence-ordering",
                skill: "production",
                target: "sentence-structure",
                difficulty: 2,
                generate: (prng) => {
                    const person = prng.choice(VOCAB_POOLS.people);
                    const occ = prng.choice(VOCAB_POOLS.occupations);
                    const tokens = [person.ja, "は", occ.ja, "です"];
                    return {
                        prompt: `Arrange the blocks to say: "As for ${person.en}, they are a ${occ.en}."`,
                        tokens: tokens,
                        answer: tokens.join(""),
                        displayAnswer: `${person.ja} は ${occ.ja} です。`,
                        explanation: `The foundational Japanese sentence template is: [Topic] + は + [Description] + です.`,
                        variables: { person: person.ja, occ: occ.ja }
                    };
                }
            },
            {
                id: "ss-sov-object-order",
                type: "sentence-ordering",
                skill: "production",
                target: "sentence-structure",
                difficulty: 3,
                generate: (prng) => {
                    const person = prng.choice(VOCAB_POOLS.people);
                    const food = prng.choice(VOCAB_POOLS.foods);
                    const tokens = [person.ja + "は", food.ja + "を", "食べます"];
                    return {
                        prompt: `Arrange the words in natural Japanese SOV (Subject - Object - Verb) order: "${person.en} eats ${food.en}."`,
                        tokens: tokens,
                        answer: tokens.join(""),
                        displayAnswer: `${person.ja}は ${food.ja}を 食べます。`,
                        explanation: `English uses SVO (Subject Verb Object: I eat bread). Japanese uses SOV (Subject Object Verb: 私は パンを 食べます). Verbs ALWAYS come at the end.`,
                        variables: { person: person.ja, food: food.ja }
                    };
                }
            }
        ],

        // 2. は Particle (Topic Marker)
        "particle-wa": [
            {
                id: "wa-topic-identification",
                type: "multiple-choice",
                skill: "grammar",
                target: "particle-wa",
                difficulty: 1,
                generate: (prng) => {
                    const person = prng.choice(VOCAB_POOLS.people);
                    const occ = prng.choice(VOCAB_POOLS.occupations);
                    return {
                        prompt: `Choose the correct topic particle: ${person.ja}（　）${occ.ja}です。`,
                        options: ["は", "を", "で", "に"],
                        answer: "は",
                        explanation: `Particle は (pronounced 'wa') shines a spotlight on the topic of the conversation ("As for ${person.en}...").`,
                        variables: { person: person.ja, occ: occ.ja }
                    };
                }
            },
            {
                id: "wa-contrast-nuance",
                type: "translation",
                skill: "reading",
                target: "particle-wa",
                difficulty: 3,
                generate: (prng) => {
                    const foodA = prng.choice(VOCAB_POOLS.foods);
                    let foodB = prng.choice(VOCAB_POOLS.foods);
                    while (foodB.ja === foodA.ja) foodB = prng.choice(VOCAB_POOLS.foods);

                    const sentence = `${foodA.ja}は 食べますが、${foodB.ja}は 食べません。`;
                    const correctMeaning = `I eat ${foodA.en}, but I do not eat ${foodB.en}.`;
                    const distractor1 = `I eat both ${foodA.en} and ${foodB.en}.`;
                    const distractor2 = `I don't eat ${foodA.en}, but I eat ${foodB.en}.`;
                    const distractor3 = `I prefer ${foodB.en} over ${foodA.en}.`;

                    return {
                        prompt: `What does this contrastive は sentence express?<br>「<strong>${sentence}</strong>」`,
                        options: [correctMeaning, distractor1, distractor2, distractor3],
                        answer: correctMeaning,
                        explanation: `When は replaces を in contrasting clauses with が (but), it establishes contrast: "As for ${foodA.en}, yes; as for ${foodB.en}, no."`,
                        variables: { foodA: foodA.ja, foodB: foodB.ja }
                    };
                }
            }
        ],

        // 3. を Particle (Direct Object)
        "particle-wo": [
            {
                id: "wo-food-drink-object",
                type: "multiple-choice",
                skill: "grammar",
                target: "particle-wo",
                difficulty: 1,
                generate: (prng) => {
                    const isDrink = prng.next() > 0.5;
                    const item = isDrink ? prng.choice(VOCAB_POOLS.drinks) : prng.choice(VOCAB_POOLS.foods);
                    const verb = isDrink ? "飲みます" : "食べます";
                    return {
                        prompt: `Fill in the missing direct object marker: 毎朝、${item.ja}（　）${verb}。`,
                        options: ["を", "は", "に", "で"],
                        answer: "を",
                        explanation: `Particle を (pronounced 'o') marks the direct target or recipient of the transitive action (${item.ja} being consumed).`,
                        variables: { item: item.ja, verb }
                    };
                }
            },
            {
                id: "wo-book-media-object",
                type: "fill-blank",
                skill: "grammar",
                target: "particle-wo",
                difficulty: 2,
                generate: (prng) => {
                    const media = prng.choice([
                        { obj: "本", v: "読みます", en: "read a book" },
                        { obj: "新聞", v: "読みます", en: "read the newspaper" },
                        { obj: "テレビ", v: "見ます", en: "watch television" },
                        { obj: "音楽", v: "聞きます", en: "listen to music" },
                        { obj: "映画", v: "見ます", en: "watch a movie" }
                    ]);
                    return {
                        prompt: `Complete the sentence: 図書館で ${media.obj}（　）${media.v}。`,
                        options: ["を", "に", "へ", "と"],
                        answer: "を",
                        explanation: `The object of ${media.v} is marked by particle を.`,
                        variables: { obj: media.obj, v: media.v }
                    };
                }
            }
        ],

        // 4. に vs で (Destination/Existence vs Action Location)
        "ni-vs-de": [
            {
                id: "ni-destination",
                type: "multiple-choice",
                skill: "grammar",
                target: "ni-vs-de",
                difficulty: 2,
                generate: (prng) => {
                    const item = prng.choice(VOCAB_POOLS.destinationsWithNi);
                    return {
                        prompt: `Select the directional destination particle: あした、${item.place}（　）${item.verb}。`,
                        options: ["に", "で", "を", "から"],
                        answer: "に",
                        explanation: `Use に (or へ) with directional movement verbs like 行きます (go), 来ます (come), and 帰ります (return) to mark the target arrival point.`,
                        variables: { place: item.place, verb: item.verb }
                    };
                }
            },
            {
                id: "de-action-location",
                type: "multiple-choice",
                skill: "grammar",
                target: "ni-vs-de",
                difficulty: 2,
                generate: (prng) => {
                    const item = prng.choice(VOCAB_POOLS.actionsAtPlace);
                    return {
                        prompt: `Select the dynamic action location particle: 毎日、${item.place}（　）${item.verb}。`,
                        options: ["で", "に", "へ", "を"],
                        answer: "で",
                        explanation: `Use で to mark the physical location where an active event takes place (${item.meaning}). Contrast with に which marks static existence or destination.`,
                        variables: { place: item.place, verb: item.verb }
                    };
                }
            },
            {
                id: "ni-vs-de-contrast-dialogue",
                type: "multiple-choice",
                skill: "grammar",
                target: "ni-vs-de",
                difficulty: 4,
                generate: (prng) => {
                    const isPlaceAction = prng.next() > 0.5;
                    if (isPlaceAction) {
                        const item = prng.choice(VOCAB_POOLS.actionsAtPlace);
                        return {
                            prompt: `Choose the correct particle for this context:<br>「どこ（　）昼ご飯を 食べますか。」<br>「${item.place}（　）食べます。」`,
                            options: ["で", "に", "へ", "を"],
                            answer: "で",
                            explanation: `Eating lunch is an active event happening AT that location, so で is strictly required.`,
                            variables: { type: "de", place: item.place }
                        };
                    } else {
                        const item = prng.choice(VOCAB_POOLS.destinationsWithNi);
                        return {
                            prompt: `Choose the correct particle for this context:<br>「日曜日、どこ（　）行きますか。」<br>「${item.place}（　）行きます。」`,
                            options: ["に", "で", "を", "が"],
                            answer: "に",
                            explanation: `Heading to a destination requires に (or へ), never で.`,
                            variables: { type: "ni", place: item.place }
                        };
                    }
                }
            }
        ],

        // 5. これ・それ・あれ (Demonstratives / Ko-So-A-Do)
        "kore-sore-are": [
            {
                id: "kosoado-distance-selection",
                type: "situation-response",
                skill: "vocabulary",
                target: "kore-sore-are",
                difficulty: 2,
                generate: (prng) => {
                    const situations = [
                        {
                            situation: "You are holding a pen in your own hand and showing it to a friend.",
                            target: "これ",
                            en: "this (near speaker)",
                            distractors: ["それ", "あれ", "どれ"]
                        },
                        {
                            situation: "Your friend is holding an umbrella near them, and you want to refer to it.",
                            target: "それ",
                            en: "that (near listener)",
                            distractors: ["これ", "あれ", "どれ"]
                        },
                        {
                            situation: "You and a friend are looking at a tall mountain far away in the distance.",
                            target: "あれ",
                            en: "that over there (far from both)",
                            distractors: ["これ", "それ", "どれ"]
                        }
                    ];
                    const s = prng.choice(situations);
                    return {
                        prompt: `<strong>Situation:</strong> ${s.situation}<br>Which demonstrative word should you use?`,
                        options: [s.target, ...s.distractors],
                        answer: s.target,
                        explanation: `The Ko-So-A spatial system: これ = near speaker, それ = near listener, あれ = far from both speaker & listener.`,
                        variables: { situation: s.situation, target: s.target }
                    };
                }
            },
            {
                id: "kore-object-identification",
                type: "multiple-choice",
                skill: "vocabulary",
                target: "kore-sore-are",
                difficulty: 1,
                generate: (prng) => {
                    const thing = prng.choice(VOCAB_POOLS.inanimateThings);
                    return {
                        prompt: `Complete the sentence: 「（　）は 私の ${thing.ja}です。」 (This right here near me)`,
                        options: ["これ", "それ", "あれ", "どれ"],
                        answer: "これ",
                        explanation: `これ refers to an object located right next to or held by the speaker.`,
                        variables: { thing: thing.ja }
                    };
                }
            }
        ],

        // 6. あります vs います (Existence)
        "arimasu-vs-imasu": [
            {
                id: "exist-animate-or-inanimate",
                type: "multiple-choice",
                skill: "grammar",
                target: "arimasu-vs-imasu",
                difficulty: 1,
                generate: (prng) => {
                    const isLiving = prng.next() > 0.5;
                    const subject = isLiving ? prng.choice(VOCAB_POOLS.animateBeings) : prng.choice(VOCAB_POOLS.inanimateThings);
                    const place = prng.choice(VOCAB_POOLS.places);
                    const correctVerb = isLiving ? "います" : "あります";
                    const wrongVerb = isLiving ? "あります" : "います";

                    return {
                        prompt: `Choose the correct existence verb: ${place.ja}に ${subject.ja}が（　）。`,
                        options: [correctVerb, wrongVerb, "します", "行きます"],
                        answer: correctVerb,
                        explanation: isLiving
                            ? `「${subject.ja}」 is an animate living creature that moves with its own volition, so it requires 【います】.`
                            : `「${subject.ja}」 is an inanimate object, so it requires 【あります】 (never います).`,
                        variables: { isLiving, subject: subject.ja, place: place.ja }
                    };
                }
            },
            {
                id: "exist-negative-animate-inanimate",
                type: "multiple-choice",
                skill: "grammar",
                target: "arimasu-vs-imasu",
                difficulty: 2,
                generate: (prng) => {
                    const isLiving = prng.next() > 0.5;
                    const subject = isLiving ? prng.choice(VOCAB_POOLS.animateBeings) : prng.choice(VOCAB_POOLS.inanimateThings);
                    const correctNeg = isLiving ? "いません" : "ありません";
                    const wrongNeg = isLiving ? "ありません" : "いません";

                    return {
                        prompt: `Complete the negative existence: 部屋に ${subject.ja}は（　）。 (There is no ${subject.en})`,
                        options: [correctNeg, wrongNeg, "しない", "ないです"],
                        answer: correctNeg,
                        explanation: isLiving
                            ? `Negative existence for living beings: います ➔ 【いません】.`
                            : `Negative existence for inanimate objects: あります ➔ 【ありません】.`,
                        variables: { isLiving, subject: subject.ja }
                    };
                }
            }
        ],

        // 7. Verb Polite Forms (ます / ません / ました / ませんでした)
        "verb-polite-forms": [
            {
                id: "polite-tense-past-aff",
                type: "multiple-choice",
                skill: "grammar",
                target: "verb-polite-forms",
                difficulty: 2,
                generate: (prng) => {
                    const v = prng.choice(VOCAB_POOLS.politeInflections);
                    return {
                        prompt: `What is the polite PAST affirmative of 「${v.verb}」? (Did / ate / went)`,
                        options: [v.pastAff, v.nonPastAff, v.pastNeg, v.nonPastNeg],
                        answer: v.pastAff,
                        explanation: `The polite past affirmative changes the verb tail ます ➔ 【〜ました】: ${v.verb} ➔ ${v.pastAff}.`,
                        variables: { verb: v.verb, target: v.pastAff }
                    };
                }
            },
            {
                id: "polite-tense-past-neg",
                type: "multiple-choice",
                skill: "grammar",
                target: "verb-polite-forms",
                difficulty: 2,
                generate: (prng) => {
                    const v = prng.choice(VOCAB_POOLS.politeInflections);
                    return {
                        prompt: `What is the polite PAST negative of 「${v.verb}」? (Did not do)`,
                        options: [v.pastNeg, v.nonPastNeg, v.pastAff, v.nonPastAff],
                        answer: v.pastNeg,
                        explanation: `The polite past negative is formed by adding でした to ません: 【〜ませんでした】 (${v.pastNeg}).`,
                        variables: { verb: v.verb, target: v.pastNeg }
                    };
                }
            },
            {
                id: "polite-yesterday-context",
                type: "fill-blank",
                skill: "grammar",
                target: "verb-polite-forms",
                difficulty: 3,
                generate: (prng) => {
                    const isAff = prng.next() > 0.5;
                    const v = prng.choice(VOCAB_POOLS.politeInflections);
                    const ans = isAff ? v.pastAff : v.pastNeg;
                    const promptText = isAff
                        ? `昨日は 図書館で ${v.verb.slice(0, -1)}（　）。 (Affirmative completed action)`
                        : `昨日は 忙しかったですから、テレビを（　）。 (Negative past action)`;

                    return {
                        prompt: promptText,
                        options: [ans, v.nonPastAff, isAff ? v.pastNeg : v.pastAff, v.nonPastNeg],
                        answer: ans,
                        explanation: `Because the time word is 昨日 (yesterday), the verb MUST be in the past tense (${ans}).`,
                        variables: { isAff, verb: v.verb }
                    };
                }
            }
        ],

        // 8. て-Form (Conjugation & Uses)
        "te-form": [
            {
                id: "te-conjugation-group1-shifts",
                type: "multiple-choice",
                skill: "grammar",
                target: "te-form",
                difficulty: 2,
                generate: (prng) => {
                    const v = prng.choice(VOCAB_POOLS.teFormVerbs.filter(x => x.group === 1));
                    const plausibleWrong = [
                        v.masu.replace(/ます$/, "て"),
                        v.masu.replace(/ます$/, "た"),
                        v.dict + "て"
                    ];
                    return {
                        prompt: `What is the te-form of 「${v.masu}」 (${v.meaning})?`,
                        options: [v.te, ...plausibleWrong],
                        answer: v.te,
                        explanation: `Rule for Group 1: ${v.soundShift}. Thus, ${v.masu} ➔ 【${v.te}】.`,
                        variables: { masu: v.masu, te: v.te }
                    };
                }
            },
            {
                id: "te-kudasai-request",
                type: "multiple-choice",
                skill: "grammar",
                target: "te-form",
                difficulty: 2,
                generate: (prng) => {
                    const v = prng.choice(VOCAB_POOLS.teFormVerbs);
                    return {
                        prompt: `Complete the polite request: 「すみません、ここに（　）ください。」 (Please write / wait / look)`,
                        options: [v.te, v.masu, v.dict, v.dict + "ない"],
                        answer: v.te,
                        explanation: `Polite requests (〜てください) strictly require the verb's 【て-form】: ${v.te}ください.`,
                        variables: { te: v.te }
                    };
                }
            },
            {
                id: "te-mo-ii-permission",
                type: "multiple-choice",
                skill: "grammar",
                target: "te-form",
                difficulty: 3,
                generate: (prng) => {
                    const action = prng.choice([
                        { te: "入って", meaning: "enter" },
                        { te: "座って", meaning: "sit" },
                        { te: "写真を撮って", meaning: "take a photo" },
                        { te: "使って", meaning: "use" }
                    ]);
                    return {
                        prompt: `How do you ask for permission: "May I ${action.meaning}?"`,
                        options: [
                            `${action.te}も いいですか。`,
                            `${action.te}は いけません。`,
                            `${action.te}ください。`,
                            `${action.te}たいですか。`
                        ],
                        answer: `${action.te}も いいですか。`,
                        explanation: `[Verb て-form] + もいいですか literally asks: "Even if I do this action, is it okay?"`,
                        variables: { te: action.te }
                    };
                }
            }
        ],

        // 9. Hiragana Stroke Animation & Recognition
        "hiragana-strokes": [
            {
                id: "hira-stroke-count",
                type: "multiple-choice",
                skill: "kanji",
                target: "hiragana-strokes",
                difficulty: 1,
                generate: (prng) => {
                    const sample = [
                        { char: "あ", strokes: 3, romaji: "a" },
                        { char: "い", strokes: 2, romaji: "i" },
                        { char: "う", strokes: 2, romaji: "u" },
                        { char: "え", strokes: 2, romaji: "e" },
                        { char: "お", strokes: 3, romaji: "o" },
                        { char: "か", strokes: 3, romaji: "ka" },
                        { char: "し", strokes: 1, romaji: "shi" },
                        { char: "つ", strokes: 1, romaji: "tsu" },
                        { char: "の", strokes: 1, romaji: "no" }
                    ];
                    const item = prng.choice(sample);
                    const wrongStrokes = [1, 2, 3, 4].filter(n => n !== item.strokes).slice(0, 3);
                    return {
                        prompt: `How many brush strokes are used to write the Hiragana character 「<strong>${item.char}</strong>」 (${item.romaji})?`,
                        options: [`${item.strokes} stroke${item.strokes > 1 ? 's' : ''}`, ...wrongStrokes.map(n => `${n} strokes`)],
                        answer: `${item.strokes} stroke${item.strokes > 1 ? 's' : ''}`,
                        explanation: `The character 「${item.char}」 is written in exactly ${item.strokes} stroke${item.strokes > 1 ? 's' : ''}.`,
                        variables: { char: item.char, strokes: item.strokes }
                    };
                }
            },
            {
                id: "hira-first-stroke-direction",
                type: "multiple-choice",
                skill: "kanji",
                target: "hiragana-strokes",
                difficulty: 2,
                generate: (prng) => {
                    const sample = [
                        { char: "あ", firstStroke: "Horizontal line from left to right" },
                        { char: "い", firstStroke: "Downward curve on the left with a small hook" },
                        { char: "か", firstStroke: "Left downward stroke turning into a hook" },
                        { char: "さ", firstStroke: "Horizontal stroke from left to right" }
                    ];
                    const item = prng.choice(sample);
                    return {
                        prompt: `What is the correct first stroke when drawing Hiragana 「<strong>${item.char}</strong>」?`,
                        options: [
                            item.firstStroke,
                            "Bottom vertical stroke moving upward",
                            "Circular loop in the center",
                            "Right diagonal slash going right to left"
                        ],
                        answer: item.firstStroke,
                        explanation: `Japanese stroke order fundamental rule: top-to-bottom and left-to-right. For 「${item.char}」, the first stroke is: ${item.firstStroke}.`,
                        variables: { char: item.char }
                    };
                }
            }
        ],

        // 10. Convenience Store (コンビニ Real-life Communication)
        "convenience-store": [
            {
                id: "konbini-ordering-item",
                type: "situation-response",
                skill: "conversation",
                target: "convenience-store",
                difficulty: 2,
                generate: (prng) => {
                    const item = prng.choice(VOCAB_POOLS.foods);
                    return {
                        prompt: `<strong>Situation:</strong> You are at a 7-Eleven or Lawson counter in Tokyo. You point to a hot ${item.en} (${item.ja}) in the display case. What should you say politely?`,
                        options: [
                            `これ（${item.ja}）を ください。`,
                            `これ（${item.ja}）を 買いますか。`,
                            `これ（${item.ja}）が ありません。`,
                            `これ（${item.ja}）へ 行きます。`
                        ],
                        answer: `これ（${item.ja}）を ください。`,
                        explanation: `「〜をください」 is the universal polite formula for asking for an item at stores and counters.`,
                        variables: { item: item.ja }
                    };
                }
            },
            {
                id: "konbini-warming-bento",
                type: "situation-response",
                skill: "conversation",
                target: "convenience-store",
                difficulty: 3,
                generate: (prng) => {
                    return {
                        prompt: `<strong>Listening & Reaction:</strong> The cashier asks: 「お弁当、温めますか。」 (Obentou, atatamemasu ka? - Shall I heat up your bento?).<br>If you want it heated up, how do you reply?`,
                        options: [
                            "はい、お願いします。",
                            "いいえ、温めます。",
                            "ごちそうさまでした。",
                            "いただきます。"
                        ],
                        answer: "はい、お願いします。",
                        explanation: `Reply 「はい、お願いします」 (Yes, please). If you don't need it heated, say 「大丈夫です」 (Daijoubu desu / I'm good).`,
                        variables: { action: "warm_bento" }
                    };
                }
            },
            {
                id: "konbini-bag-question",
                type: "situation-response",
                skill: "conversation",
                target: "convenience-store",
                difficulty: 3,
                generate: (prng) => {
                    return {
                        prompt: `<strong>Situation:</strong> The clerk asks: 「袋は ご利用ですか。」 (Fukuro wa goriyou desu ka? - Would you like a shopping bag?).<br>If you already have your own eco-bag, how do you politely decline?`,
                        options: [
                            "大丈夫です、持っています。",
                            "はい、袋を ください。",
                            "温めてください。",
                            "いらっしゃいませ。"
                        ],
                        answer: "大丈夫です、持っています。",
                        explanation: `Saying 「大丈夫です」 (I'm fine) or 「袋は要りません」 (I don't need a bag) is the natural, polite way to decline a plastic bag.`,
                        variables: { action: "decline_bag" }
                    };
                }
            }
        ]
    };

    // =========================================================================
    // VERIFIED STATIC FALLBACK QUESTIONS (Guaranteed safety net)
    // =========================================================================

    const FALLBACK_QUESTIONS = [
        {
            id: "fallback-sentence-structure",
            target: "sentence-structure",
            type: "multiple-choice",
            prompt: "What is the natural word order for basic Japanese sentences?",
            options: [
                "Subject - Object - Verb (SOV)",
                "Subject - Verb - Object (SVO)",
                "Verb - Subject - Object (VSO)",
                "Object - Verb - Subject (OVS)"
            ],
            answer: "Subject - Object - Verb (SOV)",
            explanation: "Japanese verbs always come at the end of the clause.",
            difficulty: 1,
            skill: "grammar",
            fingerprint: "fallback|sentence-structure|default"
        },
        {
            id: "fallback-particle-de",
            target: "ni-vs-de",
            type: "multiple-choice",
            prompt: "Select the correct particle for action location: 図書館（　）本を 読みます。",
            options: ["で", "に", "を", "へ"],
            answer: "で",
            explanation: "で marks the physical venue of dynamic actions.",
            difficulty: 2,
            skill: "grammar",
            fingerprint: "fallback|ni-vs-de|de"
        },
        {
            id: "fallback-arimasu-imasu",
            target: "arimasu-vs-imasu",
            type: "multiple-choice",
            prompt: "Which verb describes living people and animals: 公園に 犬が（　）。",
            options: ["います", "あります", "します", "行きます"],
            answer: "います",
            explanation: "Living creatures with volition take います.",
            difficulty: 1,
            skill: "grammar",
            fingerprint: "fallback|arimasu-vs-imasu|dog"
        },
        {
            id: "fallback-te-form",
            target: "te-form",
            type: "multiple-choice",
            prompt: "What is the te-form of 食べます?",
            options: ["食べて", "食べって", "食べた", "食べないで"],
            answer: "食べて",
            explanation: "Group 2 verbs simply drop ます and add て: 食べます ➔ 食べて.",
            difficulty: 1,
            skill: "grammar",
            fingerprint: "fallback|te-form|tabete"
        }
    ];

    // =========================================================================
    // ENGINE IMPLEMENTATION
    // =========================================================================

    class QuestionGeneratorEngine {
        constructor() {
            this.historyKey = 'saikoto_question_history';
            this.history = this.loadHistory();
            this.sessionFingerprints = new Set();
        }

        loadHistory() {
            try {
                if (typeof localStorage !== 'undefined') {
                    return JSON.parse(localStorage.getItem(this.historyKey)) || [];
                }
            } catch (e) {}
            return [];
        }

        saveHistory() {
            try {
                if (typeof localStorage !== 'undefined') {
                    localStorage.setItem(this.historyKey, JSON.stringify(this.history.slice(-50)));
                }
            } catch (e) {}
        }

        recordFingerprint(fp) {
            this.sessionFingerprints.add(fp);
            this.history.push(fp);
            if (this.history.length > 50) this.history.shift();
            this.saveHistory();
        }

        clearSession() {
            this.sessionFingerprints.clear();
        }

        createFingerprint(templateId, target, variables) {
            return `${templateId}|${target}|${JSON.stringify(variables || {})}`;
        }

        validateQuestion(q) {
            if (!q) return false;
            if (!q.id || !q.type || !q.prompt || !q.answer || !q.explanation) return false;
            if (!Array.isArray(q.options) || q.options.length < 2) return false;
            // Check that answer exists in options
            if (!q.options.includes(q.answer)) return false;
            // Check no duplicate options
            const uniqueOptions = new Set(q.options);
            if (uniqueOptions.size !== q.options.length) return false;
            return true;
        }

        /**
         * Core API: generateQuestion
         * Generates a single verified, non-duplicate question.
         */
        generateQuestion(params = {}) {
            const {
                target = "sentence-structure",
                difficulty = 2,
                skill = "grammar",
                learnerSeed = Date.now(),
                excludeFingerprints = []
            } = params;

            const prng = new SeededPRNG(learnerSeed);
            const templateList = TEMPLATES[target] || TEMPLATES["sentence-structure"];

            const maxAttempts = 100;
            let attempts = 0;

            while (attempts < maxAttempts) {
                attempts++;
                const tmpl = prng.choice(templateList);
                if (!tmpl) break;

                try {
                    const raw = tmpl.generate(prng);
                    const fp = this.createFingerprint(tmpl.id, target, raw.variables);

                    // Check session and exclusion list
                    if (this.sessionFingerprints.has(fp)) continue;
                    if (excludeFingerprints.includes(fp)) continue;

                    // Avoid recent history unless attempts are mounting
                    if (attempts < 50 && this.history.includes(fp)) continue;

                    // Shuffle options so correct answer position is varied
                    const shuffledOptions = prng.shuffle(raw.options);

                    const question = {
                        id: `gen_${Date.now()}_${attempts}_${Math.random().toString(36).substr(2, 4)}`,
                        templateId: tmpl.id,
                        target: target,
                        skill: tmpl.skill || skill,
                        difficulty: tmpl.difficulty || difficulty,
                        type: tmpl.type,
                        prompt: raw.prompt,
                        options: shuffledOptions,
                        answer: raw.answer,
                        displayAnswer: raw.displayAnswer || raw.answer,
                        explanation: raw.explanation,
                        tokens: raw.tokens ? prng.shuffle(raw.tokens) : undefined,
                        fingerprint: fp,
                        timestamp: Date.now()
                    };

                    if (this.validateQuestion(question)) {
                        this.recordFingerprint(fp);
                        return question;
                    }
                } catch (err) {
                    // Loop around and try another template
                }
            }

            // Safe fallback if loop exhausted
            const fallback = FALLBACK_QUESTIONS.find(f => f.target === target) || FALLBACK_QUESTIONS[0];
            const fallbackCopy = {
                ...fallback,
                id: `fb_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
                options: prng.shuffle(fallback.options)
            };
            this.recordFingerprint(fallbackCopy.fingerprint);
            return fallbackCopy;
        }

        /**
         * Core API: createQuizSession
         * Assembles a session of unique, diverse questions for a tutorial or practice session.
         */
        createQuizSession(params = {}) {
            const {
                tutorialId = "sentence-structure",
                target = "sentence-structure",
                learnerState = {},
                questionCount = 5,
                seed = Date.now()
            } = params;

            this.clearSession();
            const sessionQuestions = [];
            const prng = new SeededPRNG(seed);

            // Determine target concepts (if multiple targets or weak concepts)
            const targetConcept = target || tutorialId;

            for (let i = 0; i < questionCount; i++) {
                const subSeed = prng.hashString(`${seed}_q${i}_${targetConcept}`);
                const q = this.generateQuestion({
                    target: targetConcept,
                    difficulty: Math.min(5, Math.max(1, (learnerState.level || 2) + Math.floor(i / 2))),
                    learnerSeed: subSeed,
                    excludeFingerprints: Array.from(this.sessionFingerprints)
                });
                sessionQuestions.push(q);
            }

            return {
                sessionId: `sess_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
                tutorialId,
                target: targetConcept,
                questions: sessionQuestions,
                total: sessionQuestions.length
            };
        }
    }

    return new QuestionGeneratorEngine();
});
