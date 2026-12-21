/**
 * SaiKoto Animated Tutorials Data Repository
 * 10 High-Quality Pedagogical Tutorials with Animated Scenes, SVG Visualizations,
 * Interactive Checkpoints, Audio Cues, and Question Engine Mappings.
 */

(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.SaiKotoTutorialsData = factory();
    }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    const TUTORIALS = [
        // =====================================================================
        // 1. Japanese Sentence Structure (SOV)
        // =====================================================================
        {
            id: "sentence-structure",
            title: "Japanese Sentence Structure (SOV)",
            titleJa: "日本語の基本文構造 (SOV)",
            category: "foundations",
            level: "N5",
            difficulty: 1,
            duration: "3 min",
            description: "Understand the fundamental difference between English SVO and Japanese SOV. Learn why the verb ALWAYS stays at the very end.",
            skills: ["Sentence Building", "Predicate Position", "SOV Word Order"],
            relatedLessons: ["lesson-1", "lesson-2"],
            scenes: [
                {
                    id: "sov-scene-1",
                    title: "English SVO vs. Japanese SOV",
                    caption: "In English, verbs sit in the middle: <strong>Subject + Verb + Object</strong> (\"I eat ramen\"). In Japanese, verbs <em>always</em> move to the final anchor: <strong>Subject + Object + Verb</strong>.",
                    voiceover: "わたしは ラーメンを たべます。",
                    animationType: "sov-flow",
                    step: 1,
                    interactiveCheckpoint: {
                        prompt: "Which sequence correctly follows Japanese SOV word order?",
                        type: "pick-one",
                        options: [
                            "私 (Subject) ➔ 水 (Object) ➔ 飲みます (Verb)",
                            "私 (Subject) ➔ 飲みます (Verb) ➔ 水 (Object)",
                            "飲みます (Verb) ➔ 私 (Subject) ➔ 水 (Object)"
                        ],
                        correct: "私 (Subject) ➔ 水 (Object) ➔ 飲みます (Verb)",
                        hint: "The action (verb 飲みます) must always come at the very end!"
                    }
                },
                {
                    id: "sov-scene-2",
                    title: "The Ultimate Rule: The Verb Stays at the End",
                    caption: "You can add time, place, and companions anywhere in the middle, but the <strong>Verb / Predicate</strong> (です / 食べます) remains locked at the end of the sentence.",
                    voiceover: "きょう としょかんで ほんを よみます。",
                    animationType: "sov-flow",
                    step: 2,
                    interactiveCheckpoint: {
                        prompt: "Click the word that MUST be placed at the very end of: 「今日 / 本 / 読みます」",
                        type: "pick-one",
                        options: ["今日 (Today)", "本 (Book)", "読みます (Read)"],
                        correct: "読みます (Read)",
                        hint: "Verbs and copulas anchor Japanese sentences at the end."
                    }
                },
                {
                    id: "sov-scene-3",
                    title: "Noun + です (A is B)",
                    caption: "The simplest Japanese sentence structure is <strong>[A] は [B] です</strong>. 「です」 acts like 'am / is / are', declaring an identity or state.",
                    voiceover: "わたしは がくせいです。",
                    animationType: "sov-flow",
                    step: 3,
                    interactiveCheckpoint: {
                        prompt: "Complete: 「田中さんは 先生（　）。」 (Tanaka-san is a teacher)",
                        type: "pick-one",
                        options: ["です", "を", "に", "へ"],
                        correct: "です",
                        hint: "です acts as the polite copula 'is/are'."
                    }
                }
            ]
        },

        // =====================================================================
        // 2. The は (Wa) Particle — Topic Spotlight
        // =====================================================================
        {
            id: "particle-wa",
            title: "The は (Wa) Particle — The Topic Spotlight",
            titleJa: "話題を照らす助詞「は」",
            category: "grammar",
            level: "N5",
            difficulty: 1,
            duration: "3 min",
            description: "Master the topic marker 'は' (pronounced 'wa'). Imagine shining a spotlight on the stage: 'As for this topic, let me tell you about it.'",
            skills: ["Topic Marking", "Context Framing", "Wa vs Ga Concept"],
            relatedLessons: ["lesson-1", "lesson-4"],
            scenes: [
                {
                    id: "wa-scene-1",
                    title: "The Stage Spotlight",
                    caption: "Written with the Hiragana <strong>は (ha)</strong>, but pronounced <strong>'wa'</strong> when used as a particle. It shines a theatrical spotlight on the noun, declaring: <em>\"As for X...\"</em>",
                    voiceover: "わたしは にほんごが すきです。",
                    animationType: "wa-spotlight",
                    step: 1,
                    interactiveCheckpoint: {
                        prompt: "How is the topic marker particle 「は」 pronounced in a sentence?",
                        type: "pick-one",
                        options: ["wa (わ)", "ha (は)", "he (へ)", "wo (を)"],
                        correct: "wa (わ)",
                        hint: "As a grammar particle, は is pronounced 'wa'."
                    }
                },
                {
                    id: "wa-scene-2",
                    title: "Setting the Global Context",
                    caption: "Once 「は」 establishes the topic, everything that follows gives information about that spotlighted subject.",
                    voiceover: "このくるまは あたらしいです。",
                    animationType: "wa-spotlight",
                    step: 2,
                    interactiveCheckpoint: {
                        prompt: "In 「東京は にぎやかです」, what is highlighted as the central topic?",
                        type: "pick-one",
                        options: ["東京 (Tokyo)", "にぎやか (Lively)", "です (Is)"],
                        correct: "東京 (Tokyo)",
                        hint: "The word directly before は is the topic in the spotlight."
                    }
                },
                {
                    id: "wa-scene-3",
                    title: "Contrast with は",
                    caption: "は can also highlight contrast: <em>\"Coffee, I drink (コーヒーは 飲みます). But tea, I don't (お茶は 飲みません).\"</em>",
                    voiceover: "コーヒーは のみますが、おちゃは のみません。",
                    animationType: "wa-spotlight",
                    step: 3,
                    interactiveCheckpoint: {
                        prompt: "Complete contrast: 「肉（　）食べますが、魚は 食べません。」",
                        type: "pick-one",
                        options: ["は", "を", "に", "で"],
                        correct: "は",
                        hint: "Use は to balance contrast between two items."
                    }
                }
            ]
        },

        // =====================================================================
        // 3. The を (Wo) Particle — The Action Laser
        // =====================================================================
        {
            id: "particle-wo",
            title: "The を (Wo) Particle — The Action Laser",
            titleJa: "目的語を撃つ助詞「を」",
            category: "grammar",
            level: "N5",
            difficulty: 1,
            duration: "3 min",
            description: "Learn how を (o/wo) marks the direct object receiving the verb's action. Like a target lock laser linking the noun directly to the action.",
            skills: ["Direct Objects", "Transitive Actions", "Object Laser"],
            relatedLessons: ["lesson-3", "lesson-5"],
            scenes: [
                {
                    id: "wo-scene-1",
                    title: "The Object Target",
                    caption: "The particle <strong>を</strong> (written 'wo', pronounced 'o') connects a physical target to an action verb: <strong>[Object] を [Verb]</strong>.",
                    voiceover: "みずを のみます。",
                    animationType: "wo-laser",
                    step: 1,
                    interactiveCheckpoint: {
                        prompt: "Connect the direct object: 「りんご（　）食べます。」 (Eat an apple)",
                        type: "pick-one",
                        options: ["を", "は", "に", "で"],
                        correct: "を",
                        hint: "The apple is the direct target being eaten!"
                    }
                },
                {
                    id: "wo-scene-2",
                    title: "Sight, Sound, and Consumption",
                    caption: "Whenever an action directly targets a noun—eating, drinking, reading, listening, buying—you lock onto that noun with <strong>を</strong>.",
                    voiceover: "おんがくを ききます。ほんを よみます。",
                    animationType: "wo-laser",
                    step: 2,
                    interactiveCheckpoint: {
                        prompt: "Which pair correctly matches [Object] を [Verb]?",
                        type: "pick-one",
                        options: ["本を 読みます (Read a book)", "本に 読みます", "本で 読みます"],
                        correct: "本を 読みます (Read a book)",
                        hint: "Reading acts directly upon the book."
                    }
                }
            ]
        },

        // =====================================================================
        // 4. に (Ni) vs. で (De) — The Great Particle Battle
        // =====================================================================
        {
            id: "ni-vs-de",
            title: "に (Ni) vs. で (De) — Destination vs. Action Ground",
            titleJa: "「に」と「で」の使い分け",
            category: "grammar",
            level: "N5",
            difficulty: 2,
            duration: "4 min",
            description: "Never confuse に and で again! に marks destination pinpoints & existence; で marks dynamic action venues and methods.",
            skills: ["Location Particles", "Action Ground", "Pinpoint vs Dynamic Event"],
            relatedLessons: ["lesson-6", "lesson-8"],
            scenes: [
                {
                    id: "nide-scene-1",
                    title: "に: The Pinpoint Arrow",
                    caption: "<strong>に (Ni)</strong> is a GPS pinpoint. It marks where you are going (学校に 行きます) or static existence (机の上に あります).",
                    voiceover: "とうきょうに いきます。",
                    animationType: "ni-vs-de-split",
                    step: 1,
                    interactiveCheckpoint: {
                        prompt: "Which particle marks movement toward a destination: 「日本（　）行きます」?",
                        type: "pick-one",
                        options: ["に", "で", "を", "の"],
                        correct: "に",
                        hint: "に acts like an arrow pointing to the destination."
                    }
                },
                {
                    id: "nide-scene-2",
                    title: "で: The Dynamic Action Ground",
                    caption: "<strong>で (De)</strong> is the stage floor where dynamic events happen (図書館で 勉強します - studying at the library). It also indicates tools/means (箸で 食べます - eat with chopsticks).",
                    voiceover: "レストランで ごはんを たべます。",
                    animationType: "ni-vs-de-split",
                    step: 2,
                    interactiveCheckpoint: {
                        prompt: "Action taking place: 「カフェ（　）コーヒーを 飲みます。」",
                        type: "pick-one",
                        options: ["で", "に", "を", "へ"],
                        correct: "で",
                        hint: "The cafe is the active venue where the drinking happens."
                    }
                },
                {
                    id: "nide-scene-3",
                    title: "Side-by-Side Comparison",
                    caption: "<strong>に</strong> = static point of arrival / existence. <strong>で</strong> = active venue where verbs happen or means used.",
                    voiceover: "がっこうに います。がっこうで べんきょうします。",
                    animationType: "ni-vs-de-split",
                    step: 3,
                    interactiveCheckpoint: {
                        prompt: "Select the correct particle for tool/means: 「バス（　）行きます。」 (Go BY bus)",
                        type: "pick-one",
                        options: ["で", "に", "を", "が"],
                        correct: "で",
                        hint: "で marks the vehicle or tool used to perform an action."
                    }
                }
            ]
        },

        // =====================================================================
        // 5. これ・それ・あれ (Ko-So-A-Do) — Spatial Framework
        // =====================================================================
        {
            id: "kore-sore-are",
            title: "これ・それ・あれ・どれ — The Spatial Sphere",
            titleJa: "指示詞の世界「こそあど」",
            category: "foundations",
            level: "N5",
            difficulty: 1,
            duration: "3.5 min",
            description: "Understand Japanese demonstratives from 3D personal space: こ (near speaker), そ (near listener), あ (far from both), and ど (question).",
            skills: ["Spatial Demonstratives", "Perspective", "Ko-So-A-Do Series"],
            relatedLessons: ["lesson-2", "lesson-7"],
            scenes: [
                {
                    id: "kosoado-scene-1",
                    title: "Three Concentric Circles",
                    caption: "<strong>これ (Kore)</strong> = Near ME.<br><strong>それ (Sore)</strong> = Near YOU.<br><strong>あれ (Are)</strong> = Far away from BOTH of us.<br><strong>どれ (Dore)</strong> = WHICH one?",
                    voiceover: "これは わたしの ペンです。それは あなたの ペンです。",
                    animationType: "kore-sore-are-spatial",
                    step: 1,
                    interactiveCheckpoint: {
                        prompt: "An object is right in front of your conversation partner. Which word should you use?",
                        type: "pick-one",
                        options: ["それ (That near you)", "これ (This near me)", "あれ (That over there)", "どれ (Which)"],
                        correct: "それ (That near you)",
                        hint: "そ- words refer to things in the listener's immediate space."
                    }
                },
                {
                    id: "kosoado-scene-2",
                    title: "Noun Modifiers: この・その・あの",
                    caption: "When modifying a noun directly, attach the noun immediately: <strong>この本</strong> (this book), <strong>その傘</strong> (that umbrella), <strong>あの山</strong> (that mountain over there).",
                    voiceover: "あのやまは ふじさんです。",
                    animationType: "kore-sore-are-spatial",
                    step: 2,
                    interactiveCheckpoint: {
                        prompt: "Point to the distant Mt. Fuji on the horizon: 「（　）山は 富士山です。」",
                        type: "pick-one",
                        options: ["あの", "その", "この", "どの"],
                        correct: "あの",
                        hint: "あ- series is for things far from both speaker and listener."
                    }
                }
            ]
        },

        // =====================================================================
        // 6. あります vs. います — Animate vs. Inanimate Existence
        // =====================================================================
        {
            id: "arimasu-vs-imasu",
            title: "あります vs. います — Living vs. Inanimate",
            titleJa: "存在動詞「ある」と「いる」",
            category: "grammar",
            level: "N5",
            difficulty: 1,
            duration: "3 min",
            description: "Japanese distinguishes existence by life and volition. Use あります for objects/plants, and います for living people and animals.",
            skills: ["Existence Verbs", "Animate Beings", "Inanimate Objects"],
            relatedLessons: ["lesson-9", "lesson-10"],
            scenes: [
                {
                    id: "ari-imi-scene-1",
                    title: "The Breath of Life Test",
                    caption: "Does it have autonomous breath, movement, and life? Living creatures (people, cats, fish) take <strong>います (Imasu)</strong>. Inanimate things, items, and plants take <strong>あります (Arimasu)</strong>.",
                    voiceover: "へやに ねこが います。つくえに ほんが あります。",
                    animationType: "arimasu-vs-imasu-biomes",
                    step: 1,
                    interactiveCheckpoint: {
                        prompt: "There is a puppy in the garden: 「庭に 子犬が（　）。」",
                        type: "pick-one",
                        options: ["います", "あります", "します", "来ます"],
                        correct: "います",
                        hint: "A puppy is an animate, moving living creature."
                    }
                },
                {
                    id: "ari-imi-scene-2",
                    title: "Plants and Machines",
                    caption: "Even though trees and flowers are biologically alive, they lack independent mobility—they take <strong>あります</strong>. Cars and robots also take <strong>あります</strong>!",
                    voiceover: "にわに きが あります。くるまが あります。",
                    animationType: "arimasu-vs-imasu-biomes",
                    step: 2,
                    interactiveCheckpoint: {
                        prompt: "There is a beautiful cherry blossom tree: 「庭に 桜の木が（　）。」",
                        type: "pick-one",
                        options: ["あります", "います", "行きます", "食べます"],
                        correct: "あります",
                        hint: "Trees and stationary plants take あります."
                    }
                }
            ]
        },

        // =====================================================================
        // 7. Verb Polite Forms — The 4 Quadrants
        // =====================================================================
        {
            id: "verb-polite-forms",
            title: "Verb Polite Forms — The 4 Quadrants",
            titleJa: "丁寧動詞の4つの形（ます・ません・ました・ませんでした）",
            category: "grammar",
            level: "N5",
            difficulty: 2,
            duration: "4 min",
            description: "Master the 4 polite verb endings across present, negative, past affirmative, and past negative with an interactive 2x2 grid.",
            skills: ["Polite Inflection", "Tense & Polarity", "Masu Conjugation"],
            relatedLessons: ["lesson-5", "lesson-11"],
            scenes: [
                {
                    id: "vpol-scene-1",
                    title: "The 2x2 Quadrant System",
                    caption: "Japanese polite verbs organize cleanly into 4 states:<br>1. Non-Past (+): <strong>〜ます</strong><br>2. Non-Past (-): <strong>〜ません</strong><br>3. Past (+): <strong>〜ました</strong><br>4. Past (-): <strong>〜ませんでした</strong>",
                    voiceover: "たべます。たべません。たべました。たべませんでした。",
                    animationType: "verb-polite-matrix",
                    step: 1,
                    interactiveCheckpoint: {
                        prompt: "What is the past affirmative form of 「行きます」 (to go)?",
                        type: "pick-one",
                        options: ["行きました", "行きません", "行きませんでした", "行きます"],
                        correct: "行きました",
                        hint: "Replace 〜ます with 〜ました for polite past."
                    }
                },
                {
                    id: "vpol-scene-2",
                    title: "Past Negative: 〜ませんでした",
                    caption: "To say you did NOT do something in the past, take 〜ません and add でした. E.g., 昨日 勉強しませんでした (I didn't study yesterday).",
                    voiceover: "きのうは べんきょうしませんでした。",
                    animationType: "verb-polite-matrix",
                    step: 2,
                    interactiveCheckpoint: {
                        prompt: "Complete: 「昨日は テレビを（　）。」 (I did NOT watch TV yesterday)",
                        type: "pick-one",
                        options: ["見ませんでした", "見ます", "見ました", "見ません"],
                        correct: "見ませんでした",
                        hint: "Yesterday requires past tense; 'did not' requires negative past: ませんでした."
                    }
                }
            ]
        },

        // =====================================================================
        // 8. The て (Te) Form — Sound Shifts & Practical Superpowers
        // =====================================================================
        {
            id: "te-form",
            title: "The て (Te) Form — Sound Shifts & Usage",
            titleJa: "テ形の音便変化と活用",
            category: "grammar",
            level: "N5",
            difficulty: 3,
            duration: "5 min",
            description: "Master the legendary て-form song and sound shifts for Group 1, 2, and 3 verbs. Unlock polite requests (てください) and permission (てもいい).",
            skills: ["Te-Form Conjugation", "Sound Shifts (Onbin)", "Te Kudasai Requests"],
            relatedLessons: ["lesson-14", "lesson-15", "lesson-16"],
            scenes: [
                {
                    id: "te-scene-1",
                    title: "Group 2 & 3: The Simple Rules",
                    caption: "<strong>Group 2 (Ichidan):</strong> Drop ます and add て (食べます ➔ <strong>食べて</strong>, 見ます ➔ <strong>見て</strong>).<br><strong>Group 3 (Irregular):</strong> します ➔ <strong>して</strong>, 来ます ➔ <strong>きて</strong>.",
                    voiceover: "たべて、みて、して、きて。",
                    animationType: "te-form-jukebox",
                    step: 1,
                    interactiveCheckpoint: {
                        prompt: "What is the te-form of the Group 2 verb 「起きます」 (wake up)?",
                        type: "pick-one",
                        options: ["起きて", "起きって", "起きてない", "起きた"],
                        correct: "起きて",
                        hint: "Group 2 verbs simply drop ます and attach て."
                    }
                },
                {
                    id: "te-scene-2",
                    title: "Group 1: The Sound Shift Rhyme",
                    caption: "Group 1 uses sound shifts (音便):<br>• い・ち・り ➔ <strong>って</strong> (買います➔買って, 待ちます➔待って)<br>• み・び・に ➔ <strong>んで</strong> (飲みます➔飲んで, 読みます➔読んで)<br>• き ➔ <strong>いて</strong> (書きます➔書いて) <em>*Exception: 行きます➔行って</em><br>• ぎ ➔ <strong>いで</strong> (泳ぎます➔泳いで)<br>• し ➔ <strong>して</strong> (話します➔話して)",
                    voiceover: "かって、まって、のんで、かいて、いって。",
                    animationType: "te-form-jukebox",
                    step: 2,
                    interactiveCheckpoint: {
                        prompt: "What is the te-form of 「待ちます」 (to wait)?",
                        type: "pick-one",
                        options: ["待って", "待ちて", "待んで", "待いて"],
                        correct: "待って",
                        hint: "ち ending sound-shifts into a small-tsu + te: 〜って."
                    }
                },
                {
                    id: "te-scene-3",
                    title: "Superpower: 〜てください (Please do)",
                    caption: "Add ください to any て-form to make a natural, polite request: <strong>ちょっと 待ってください</strong> (Please wait a moment).",
                    voiceover: "ちょっと まってください。",
                    animationType: "te-form-jukebox",
                    step: 3,
                    interactiveCheckpoint: {
                        prompt: "Say \"Please listen\": 「（　）ください。」",
                        type: "pick-one",
                        options: ["聞いて", "聞きます", "聞く", "聞いた"],
                        correct: "聞いて",
                        hint: "聞きます (き ending) sound-shifts into いて: 聞いて."
                    }
                }
            ]
        },

        // =====================================================================
        // 9. Hiragana Stroke Animation & Tracing
        // =====================================================================
        {
            id: "hiragana-strokes",
            title: "Hiragana Stroke Order & Calligraphy Flow",
            titleJa: "ひらがな筆順アニメーション",
            category: "kanji",
            level: "N5",
            difficulty: 1,
            duration: "3.5 min",
            description: "Watch authentic Japanese brush paths animate in real-time. Follow the golden rules: Top-to-bottom, Left-to-right, and horizontal before vertical.",
            skills: ["Stroke Order", "Brush Direction", "Character Balance"],
            relatedLessons: ["lesson-1", "lesson-2"],
            scenes: [
                {
                    id: "hira-scene-1",
                    title: "The First Vowel: 「あ」 (A)",
                    caption: "Written in 3 balanced strokes:<br>1. Horizontal cross line (left to right)<br>2. Vertical downward curve<br>3. Sweeping loop that ties the character together.",
                    voiceover: "あ。いち、に、さん。",
                    animationType: "hiragana-canvas",
                    currentChar: "あ",
                    step: 1,
                    interactiveCheckpoint: {
                        prompt: "How many brush strokes make up the Hiragana 「あ」?",
                        type: "pick-one",
                        options: ["3 strokes", "2 strokes", "1 stroke", "4 strokes"],
                        correct: "3 strokes",
                        hint: "Cross, vertical curve, and center loop make 3."
                    }
                },
                {
                    id: "hira-scene-2",
                    title: "The Graceful Parallel: 「い」 (I)",
                    caption: "Written in 2 strokes:<br>1. Left curve with an upward flick (はね)<br>2. Shorter parallel curve on the right.",
                    voiceover: "い。いち、に。",
                    animationType: "hiragana-canvas",
                    currentChar: "い",
                    step: 2,
                    interactiveCheckpoint: {
                        prompt: "Which stroke of 「い」 features a small upward rebound hook?",
                        type: "pick-one",
                        options: ["Stroke 1 (Left stroke)", "Stroke 2 (Right stroke)", "Neither stroke"],
                        correct: "Stroke 1 (Left stroke)",
                        hint: "The left stroke descends and finishes with an energetic flick."
                    }
                }
            ]
        },

        // =====================================================================
        // 10. Convenience Store (コンビニ) Real-Life Dialog
        // =====================================================================
        {
            id: "convenience-store",
            title: "Convenience Store (コンビニ) Real-World Communication",
            titleJa: "コンビニでのお買い物コミュニケーション",
            category: "conversation",
            level: "N5",
            difficulty: 2,
            duration: "4 min",
            description: "Experience a live Japanese convenience store transaction. Master the cashier's fast phrases: bag options, bento heating, and point cards.",
            skills: ["Cashier Dialog", "Everyday Interactions", "Polite Declining"],
            relatedLessons: ["lesson-3", "lesson-7", "lesson-13"],
            scenes: [
                {
                    id: "konbini-scene-1",
                    title: "At the Counter: Ordering Hot Food",
                    caption: "When you want hot fried chicken (からあげ) or an item behind the glass counter, point and say: <strong>「これ（〜）を ください。」</strong>",
                    voiceover: "すみません、これを ひとつ ください。",
                    animationType: "konbini-counter",
                    step: 1,
                    interactiveCheckpoint: {
                        prompt: "You point to nikuman (steamed pork bun) at the register. What do you say?",
                        type: "pick-one",
                        options: ["これ 肉まんを ください。", "肉まんは 行きます。", "肉まんを 買いますか。"],
                        correct: "これ 肉まんを ください。",
                        hint: "「〜をください」 is the standard polite request at checkout."
                    }
                },
                {
                    id: "konbini-scene-2",
                    title: "The Bento Heating Question",
                    caption: "The clerk asks: <strong>「お弁当 温めますか？」</strong> (Obentou atatamemasu ka? - Shall I warm up your bento?).<br>• Yes: <strong>「はい、お願いします。」</strong><br>• No: <strong>「大丈夫です。」</strong>",
                    voiceover: "おべんとう あたためますか。はい、おねがいします。",
                    animationType: "konbini-counter",
                    step: 2,
                    interactiveCheckpoint: {
                        prompt: "The clerk asks 「温めますか。」 You want it heated. How do you respond?",
                        type: "pick-one",
                        options: ["はい、お願いします。", "いいえ、大丈夫です。", "ごちそうさまでした。"],
                        correct: "はい、お願いします。",
                        hint: "「はい、お願いします」 politely accepts the service."
                    }
                },
                {
                    id: "konbini-scene-3",
                    title: "The Plastic Bag (袋) Question",
                    caption: "By law in Japan, shopping bags cost extra. The clerk asks: <strong>「袋は ご利用ですか？」</strong> (Do you need a bag?).<br>If you brought your own bag, politely say: <strong>「大丈夫です、持っています。」</strong>",
                    voiceover: "ふくろは ごりようですか。だいじょうぶです。",
                    animationType: "konbini-counter",
                    step: 3,
                    interactiveCheckpoint: {
                        prompt: "You have your own backpack and don't need a plastic bag. What is the most natural reply?",
                        type: "pick-one",
                        options: ["大丈夫です、持っています。", "はい、袋を ください。", "袋を 食べます。"],
                        correct: "大丈夫です、持っています。",
                        hint: "大丈夫です (daijoubu desu) politely means 'I am fine / no thank you'."
                    }
                }
            ]
        }
    ];

    return {
        tutorials: TUTORIALS,
        getTutorialById: function(id) {
            return TUTORIALS.find(t => t.id === id) || null;
        },
        getTutorialsByCategory: function(category) {
            if (!category || category === 'all') return TUTORIALS;
            return TUTORIALS.filter(t => t.category === category);
        }
    };
});
