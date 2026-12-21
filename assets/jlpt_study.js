/**
 * SaiKoto JLPT Study Hub Engine
 * Manages the JLPT N5 learning hierarchy across 8 core categories:
 * 1. Vocabulary (489 Core Nouns & Words)
 * 2. Verbs (157 Actions & Conjugations)
 * 3. Adjectives (53 い & な Descriptors)
 * 4. Kanji (122 Ideograms & Compounds)
 * 5. Grammar (10 Essential Structural Blueprints)
 * 6. Counters & Expressions (82 Units & Daily Phrases)
 * 7. Listening & Reading (Task Dialogues & Realia)
 * 8. Practice Tests (Mock Exam Simulations)
 */

(function () {
    'use strict';

    // ── GRAMMAR DATA (10 ESSENTIAL N5 BLUEPRINTS) ─────────────────────
    const GRAMMAR_POINTS = [
        {
            id: 'g-wa-ga',
            title: 'は (Topic) vs. が (Subject Identifier)',
            badge: 'POINT 01 • N5',
            formula: '【A】は【B】です / 【A】が【Action】',
            explanation: 'は marks the known topic ("As for A..."), shifting spotlight to what comes after. が identifies the specific actor/subject ("A is the one who...").',
            sentences: [
                { ja: '私は田中です。', reading: 'わたしは たなかです。', en: 'I am Tanaka (As for me, I am Tanaka).' },
                { ja: '猫が魚を食べました。', reading: 'ねこが さかなを たべました。', en: 'The cat (specifically) ate the fish.' }
            ],
            quiz: {
                prompt: '「_____ が 来ました。」 (The teacher arrived - identifying actor)',
                options: ['先生', '本', '昨日', '学校'],
                answer: '先生',
                explanation: '先生が来ました identifies the specific person who arrived.'
            }
        },
        {
            id: 'g-wo',
            title: 'を (Wo) — Direct Object Marker',
            badge: 'POINT 02 • N5',
            formula: '【Noun】を【Transitive Verb】',
            explanation: 'Marks the direct physical recipient of an action (eating, reading, buying, seeing). Pronounced "o" in modern standard Japanese.',
            sentences: [
                { ja: '毎朝水を飲みます。', reading: 'まいあさ みずを のみます。', en: 'I drink water every morning.' },
                { ja: '日本語の本を読みました。', reading: 'にほんごの ほんを よみました。', en: 'I read a Japanese book.' }
            ],
            quiz: {
                prompt: '朝ごはん 【 ? 】 食べます。',
                options: ['を', 'に', 'で', 'は'],
                answer: 'を',
                explanation: '朝ごはん (breakfast) is the direct object of 食べます (to eat), so を is required.'
            }
        },
        {
            id: 'g-ni-de',
            title: 'に vs. で — Destination/Time vs. Action Location',
            badge: 'POINT 03 • N5',
            formula: '【Location】に 行く / 【Location】で 【Action】',
            explanation: 'に points like a destination pin (moving to a place, specific clock time). で specifies the physical ground where an active event takes place.',
            sentences: [
                { ja: '八時に学校へ行きます。', reading: 'はちじに がっこうへ いきます。', en: 'I go to school at 8:00 (specific time).' },
                { ja: '図書館で勉強します。', reading: 'としょかんで べんきょうします。', en: 'I study at the library (location of action).' }
            ],
            quiz: {
                prompt: 'レストラン 【 ? 】 晩ごはんを食べました。',
                options: ['で', 'に', 'へ', 'を'],
                answer: 'で',
                explanation: 'Eating dinner is an active event happening inside the restaurant, requiring で.'
            }
        },
        {
            id: 'g-mo',
            title: 'も — Inclusive Marker ("Also / Too")',
            badge: 'POINT 04 • N5',
            formula: '【Noun】も 【Predicate】',
            explanation: 'Replaces は, が, or を to indicate that the same condition applies to another entity ("also", "too", "as well").',
            sentences: [
                { ja: '田中さんも学生です。', reading: 'たなかさんも がくせいです。', en: 'Tanaka-san is also a student.' },
                { ja: 'お茶も飲みました。', reading: 'おちゃも のみました。', en: 'I also drank tea.' }
            ],
            quiz: {
                prompt: '私も日本語 【 ? 】 好きです。',
                options: ['が', 'で', 'に', 'を'],
                answer: 'が',
                explanation: '好き takes が to indicate the target of affection (日本語が好きです).'
            }
        },
        {
            id: 'g-to',
            title: 'と — Listing & Accompaniment ("And / With")',
            badge: 'POINT 05 • N5',
            formula: '【Noun A】と【Noun B】/ 【Person】と【Verb】',
            explanation: 'Exhaustively connects nouns ("A and B"), or indicates accompaniment ("doing something together with someone").',
            sentences: [
                { ja: 'パンと卵を買いました。', reading: 'パンと たまごを かいました。', en: 'I bought bread and eggs.' },
                { ja: '友達と映画を見ました。', reading: 'ともだちと えいがを みました。', en: 'I watched a movie with my friend.' }
            ],
            quiz: {
                prompt: '先生 【 ? 】 話しました。 (Spoke WITH the teacher)',
                options: ['と', 'を', 'が', 'へ'],
                answer: 'と',
                explanation: 'と indicates mutual action or accompaniment ("spoke with").'
            }
        },
        {
            id: 'g-kara-made',
            title: 'から & まで — Starting Point to Endpoint',
            badge: 'POINT 06 • N5',
            formula: '【A】から 【B】まで',
            explanation: 'Expresses origin and destination in both time ("from 9 to 5") and physical space ("from Tokyo to Kyoto").',
            sentences: [
                { ja: '九時から五時まで働きます。', reading: 'くじから ごじまで はたらきます。', en: 'I work from 9:00 until 5:00.' },
                { ja: '東京から京都まで新幹線で行きます。', reading: 'とうきょうから きょうとまで しんかんせんで いきます。', en: 'I go from Tokyo to Kyoto by Shinkansen.' }
            ],
            quiz: {
                prompt: '月曜日 【 ? 】 金曜日まで学校があります。',
                options: ['から', 'まで', 'に', 'で'],
                answer: 'から',
                explanation: 'から marks the starting day (from Monday).'
            }
        },
        {
            id: 'g-kore-sore',
            title: 'これ・それ・あれ・どれ — The Spatial Sphere',
            badge: 'POINT 07 • N5',
            formula: 'これ (near speaker) / それ (near listener) / あれ (distant) / どれ (which?)',
            explanation: 'Core Japanese demonstrative pronouns anchoring objects relative to the speaker and listener’s personal spheres.',
            sentences: [
                { ja: 'これは私の辞書です。', reading: 'これは わたしの じしょです。', en: 'This (near me) is my dictionary.' },
                { ja: 'あれは何ですか。', reading: 'あれは なんですか。', en: 'What is that over there (distant from both)?' }
            ],
            quiz: {
                prompt: 'あなたのかばんは 【 ? 】 ですか。 (Which one?)',
                options: ['どれ', 'これ', 'それ', 'あれ'],
                answer: 'どれ',
                explanation: 'どれ is the question pronoun meaning "which one (among three or more)".'
            }
        },
        {
            id: 'g-arimasu-imasu',
            title: 'あります vs. います — Inanimate vs. Living Existence',
            badge: 'POINT 08 • N5',
            formula: '【Inanimate Object】が あります / 【Person / Animal】が います',
            explanation: 'Japanese strictly divides existence verbs: あります is used for plants, objects, and abstract concepts; います is used for humans and sentient animals.',
            sentences: [
                { ja: '机の上に本があります。', reading: 'つくえの うえに ほんが あります。', en: 'There is a book on the desk (inanimate).' },
                { ja: '庭に可愛い犬がいます。', reading: 'にわに かわいい いぬが います。', en: 'There is a cute dog in the garden (living).' }
            ],
            quiz: {
                prompt: '教室に学生が 【 ? 】。',
                options: ['います', 'あります', 'します', '行きます'],
                answer: 'います',
                explanation: '学生 (students) are living persons, so います is the correct existence verb.'
            }
        },
        {
            id: 'g-masu-quad',
            title: 'ます / ました / ません — The Polite Verb Quadrant',
            badge: 'POINT 09 • N5',
            formula: 'ます (present +) / ません (present -) / ました (past +) / ませんでした (past -)',
            explanation: 'The essential 4-quadrant polite (丁寧語 - teineigo) suffix system applied to all Japanese verb stems.',
            sentences: [
                { ja: '明日東京へ行きます。', reading: 'あした とうきょうへ いきます。', en: 'I will go to Tokyo tomorrow (affirmative).' },
                { ja: '昨日は勉強しませんでした。', reading: 'きのうは べんきょうしませんでした。', en: 'I did not study yesterday (past negative).' }
            ],
            quiz: {
                prompt: '昨日、テレビを 【 ? 】。 (Watched past affirmative)',
                options: ['見ました', '見ます', '見ません', '見ない'],
                answer: '見ました',
                explanation: '昨日 (yesterday) requires the polite past tense: 見ました.'
            }
        },
        {
            id: 'g-te-form',
            title: 'て-Form — Connecting Actions & Requests (~てください)',
            badge: 'POINT 10 • N5',
            formula: '【Verb て】から / 【Verb て】ください / 【Verb て】います',
            explanation: 'The indispensable connecting form of Japanese verbs, used to sequence actions, make polite requests (~てください), and express continuous state (~ています).',
            sentences: [
                { ja: '日本語をゆっくり話してください。', reading: 'にほんごを ゆっくり はなしてください。', en: 'Please speak Japanese slowly.' },
                { ja: '今、漢字を勉強しています。', reading: 'いま、かんじを べんきょうしています。', en: 'I am currently studying kanji.' }
            ],
            quiz: {
                prompt: '本を 【 ? 】 ください。 (Please read the book)',
                options: ['読んで', '読み', '読ま', '読む'],
                answer: '読んで',
                explanation: '飲む/読む end in む, so the て-form sound shift becomes んで (読んでください).'
            }
        }
    ];

    // ── LISTENING & REALIA SCENARIOS (4 TASK SCENARIOS) ───────────────
    const LISTENING_SCENARIOS = [
        {
            id: 'list-conbini',
            title: 'Convenience Store (コンビニ) Checkout',
            situation: 'Paying for a bento and hot tea at 7-Eleven in Shibuya.',
            dialogueJa: '店員：「いらっしゃいませ。お弁当、温めますか？」\n客：「はい、お願いします。」\n店員：「五百円になります。」',
            dialogueReading: 'てんいん：「いらっしゃいませ。おべんとう、あたためますか？」\nきゃく：「はい、おねがいします。」\nてんいん：「ごひゃくえんに なります。」',
            dialogueEn: 'Clerk: "Welcome! Would you like your bento warmed up?"\nCustomer: "Yes, please."\nClerk: "That will be 500 yen."',
            speakText: 'いらっしゃいませ。お弁当、温めますか？はい、お願いします。五百円になります。',
            question: 'What did the clerk ask the customer?',
            options: [
                'Whether to heat the bento',
                'Whether to give a plastic bag',
                'Whether they have a point card',
                'What time the store closes'
            ],
            answer: 'Whether to heat the bento'
        },
        {
            id: 'list-station',
            title: 'Train Station (駅) Platform Query',
            situation: 'Asking a station attendant at Shinjuku Station for the train to Tokyo.',
            dialogueJa: '乗客：「すみません、東京駅行きの電車は何番線ですか？」\n駅員：「一番線です。あちらの階段を上がってください。」',
            dialogueReading: 'じょうきゃく：「すみません、とうきょうえきゆきの でんしゃは なんばんせんですか？」\nえきいん：「いちばんせんです。あちらの かいだんを あがってください。」',
            dialogueEn: 'Passenger: "Excuse me, which platform is the train for Tokyo Station?"\nAttendant: "It is Platform 1. Please go up those stairs over there."',
            speakText: 'すみません、東京駅行きの電車は何番線ですか？一番線です。あちらの階段を上がってください。',
            question: 'Which platform should the passenger go to?',
            options: ['Platform 1 (一番線)', 'Platform 2 (二番線)', 'Platform 3 (三番線)', 'Platform 4 (四番線)'],
            answer: 'Platform 1 (一番線)'
        },
        {
            id: 'list-directions',
            title: 'Asking for Directions (道案内) to Post Office',
            situation: 'Asking a passerby for the nearest post office (郵便局).',
            dialogueJa: '旅行者：「すみません、郵便局はどこにありますか？」\n通行人：「この道をまっすぐ行って、二つ目の角を右に曲がってください。」',
            dialogueReading: 'りょこうしゃ：「すみません、ゆうびんきょくは どこに ありますか？」\nつうこうにん：「このみちを まっすぐ いって、ふたつめの かどを みぎに まがってください。」',
            dialogueEn: 'Traveler: "Excuse me, where is the post office?"\nPasserby: "Go straight down this street, and turn right at the second corner."',
            speakText: 'すみません、郵便局はどこにありますか？この道をまっすぐ行って、二つ目の角を右に曲がってください。',
            question: 'Where should the traveler turn right?',
            options: [
                'At the second corner (二つ目の角)',
                'At the first traffic light',
                'Immediately in front of the station',
                'Behind the library'
            ],
            answer: 'At the second corner (二つ目の角)'
        },
        {
            id: 'list-realia',
            title: 'Reading Realia (案内文) — Japanese Class Flyer',
            situation: 'Reading a community center notice board announcement in Kyoto.',
            dialogueJa: '【日本語教室のご案内】\n毎週火曜日 午前十時から十二時まで。\n場所：市民センター二階。\n参加費：無料（テキスト代五百円）。',
            dialogueReading: '【にほんごきょうしつの ごあんない】\nまいしゅう かようび ごぜん じゅうじから じゅうにじまで。\nばしょ：しみんセンター にかい。\nさんかひ：むりょう（テキストだい ごひゃくえん）。',
            dialogueEn: 'Notice of Japanese Class:\nEvery Tuesday 10:00 AM - 12:00 PM.\nLocation: Civic Center 2nd Floor.\nParticipation: Free (Textbook 500 yen).',
            speakText: '日本語教室のご案内。毎週火曜日午前十時から十二時まで。場所、市民センター二階。参加費無料。',
            question: 'On which day of the week is the Japanese class held?',
            options: ['Tuesday (火曜日)', 'Wednesday (水曜日)', 'Saturday (土曜日)', 'Sunday (日曜日)'],
            answer: 'Tuesday (火曜日)'
        }
    ];

    // ── COUNTER DATA (6 COUNTERS × 1–10) ────────────────────────────
    // Correct Japanese pronunciation with irregular readings (sokuon, voicing, etc.)
    const COUNTER_DATA = [
      {
        counter: 'つ',
        counterCategory: 'objects',
        counterReading: '（ネイティブ）',
        usage: 'General objects & things',
        numbers: [
          { n: 1, reading: 'ひとつ', note: '', example: '一つ', exampleReading: 'ひとつ', exampleMeaning: 'one thing' },
          { n: 2, reading: 'ふたつ', note: '', example: '二つ', exampleReading: 'ふたつ', exampleMeaning: 'two things' },
          { n: 3, reading: 'みっつ', note: '', example: '三つ', exampleReading: 'みっつ', exampleMeaning: 'three things' },
          { n: 4, reading: 'よっつ', note: '', example: '四つ', exampleReading: 'よっつ', exampleMeaning: 'four things' },
          { n: 5, reading: 'いつつ', note: '', example: '五つ', exampleReading: 'いつつ', exampleMeaning: 'five things' },
          { n: 6, reading: 'むっつ', note: '', example: '六つ', exampleReading: 'むっつ', exampleMeaning: 'six things' },
          { n: 7, reading: 'ななつ', note: '', example: '七つ', exampleReading: 'ななつ', exampleMeaning: 'seven things' },
          { n: 8, reading: 'やっつ', note: '', example: '八つ', exampleReading: 'やっつ', exampleMeaning: 'eight things' },
          { n: 9, reading: 'ここのつ', note: '', example: '九つ', exampleReading: 'ここのつ', exampleMeaning: 'nine things' },
          { n: 10, reading: 'とお', note: '', example: '十', exampleReading: 'とお', exampleMeaning: 'ten things' }
        ]
      },
      {
        counter: '人',
        counterCategory: 'people',
        counterReading: '（にん）',
        usage: 'People / Persons',
        numbers: [
          { n: 1, reading: 'ひとり', note: 'Irregular: not *いちにん', example: '一人', exampleReading: 'ひとり', exampleMeaning: 'one person' },
          { n: 2, reading: 'ふたり', note: 'Irregular: not *ににん', example: '二人', exampleReading: 'ふたり', exampleMeaning: 'two people' },
          { n: 3, reading: 'さんにん', note: '', example: '三人', exampleReading: 'さんにん', exampleMeaning: 'three people' },
          { n: 4, reading: 'よにん', note: 'Uses よん not しい', example: '四人', exampleReading: 'よにん', exampleMeaning: 'four people' },
          { n: 5, reading: 'ごにん', note: '', example: '五人', exampleReading: 'ごにん', exampleMeaning: 'five people' },
          { n: 6, reading: 'ろくにん', note: '', example: '六人', exampleReading: 'ろくにん', exampleMeaning: 'six people' },
          { n: 7, reading: 'しちにん', note: 'Also ななにん', example: '七人', exampleReading: 'しちにん', exampleMeaning: 'seven people' },
          { n: 8, reading: 'はちにん', note: '', example: '八人', exampleReading: 'はちにん', exampleMeaning: 'eight people' },
          { n: 9, reading: 'きゅうにん', note: '', example: '九人', exampleReading: 'きゅうにん', exampleMeaning: 'nine people' },
          { n: 10, reading: 'じゅうにん', note: '', example: '十人', exampleReading: 'じゅうにん', exampleMeaning: 'ten people' }
        ]
      },
      {
        counter: '本',
        counterCategory: 'long-objects',
        counterReading: '（ほん）',
        usage: 'Long cylindrical objects (bottles, pens, umbrellas)',
        numbers: [
          { n: 1, reading: 'いっぽん', note: 'Sokuon + voicing: いっぽ**ん**', example: '一本', exampleReading: 'いっぽん', exampleMeaning: 'one bottle/pen' },
          { n: 2, reading: 'にほん', note: '', example: '二本', exampleReading: 'にほん', exampleMeaning: 'two bottles/pens' },
          { n: 3, reading: 'さんぼん', note: 'Voicing: さんぼ**ん**', example: '三本', exampleReading: 'さんぼん', exampleMeaning: 'three bottles/pens' },
          { n: 4, reading: 'よんほん', note: 'Uses よん not しい', example: '四本', exampleReading: 'よんほん', exampleMeaning: 'four bottles/pens' },
          { n: 5, reading: 'ごほん', note: '', example: '五本', exampleReading: 'ごほん', exampleMeaning: 'five bottles/pens' },
          { n: 6, reading: 'ろっぽん', note: 'Sokuon: ろっぽ**ん**', example: '六本', exampleReading: 'ろっぽん', exampleMeaning: 'six bottles/pens' },
          { n: 7, reading: 'ななほん', note: '', example: '七本', exampleReading: 'ななほん', exampleMeaning: 'seven bottles/pens' },
          { n: 8, reading: 'はちほん', note: '', example: '八本', exampleReading: 'はちほん', exampleMeaning: 'eight bottles/pens' },
          { n: 9, reading: 'きゅうほん', note: '', example: '九本', exampleReading: 'きゅうほん', exampleMeaning: 'nine bottles/pens' },
          { n: 10, reading: 'じゅっぽん', note: 'Sokuon + voicing: じゅっぽ**ん**', example: '十本', exampleReading: 'じゅっぽん', exampleMeaning: 'ten bottles/pens' }
        ]
      },
      {
        counter: '枚',
        counterCategory: 'flat-things',
        counterReading: '（まい）',
        usage: 'Flat thin objects (paper, tickets, shirts, plates)',
        numbers: [
          { n: 1, reading: 'いちまい', note: '', example: '一枚', exampleReading: 'いちまい', exampleMeaning: 'one sheet/ticket' },
          { n: 2, reading: 'にまい', note: '', example: '二枚', exampleReading: 'にまい', exampleMeaning: 'two sheets/tickets' },
          { n: 3, reading: 'さんまい', note: '', example: '三枚', exampleReading: 'さんまい', exampleMeaning: 'three sheets/tickets' },
          { n: 4, reading: 'よんまい', note: 'Uses よん not しい', example: '四枚', exampleReading: 'よんまい', exampleMeaning: 'four sheets/tickets' },
          { n: 5, reading: 'ごまい', note: '', example: '五枚', exampleReading: 'ごまい', exampleMeaning: 'five sheets/tickets' },
          { n: 6, reading: 'ろくまい', note: '', example: '六枚', exampleReading: 'ろくまい', exampleMeaning: 'six sheets/tickets' },
          { n: 7, reading: 'ななまい', note: '', example: '七枚', exampleReading: 'ななまい', exampleMeaning: 'seven sheets/tickets' },
          { n: 8, reading: 'はちまい', note: '', example: '八枚', exampleReading: 'はちまい', exampleMeaning: 'eight sheets/tickets' },
          { n: 9, reading: 'きゅうまい', note: '', example: '九枚', exampleReading: 'きゅうまい', exampleMeaning: 'nine sheets/tickets' },
          { n: 10, reading: 'じゅうまい', note: '', example: '十枚', exampleReading: 'じゅうまい', exampleMeaning: 'ten sheets/tickets' }
        ]
      },
      {
        counter: '匹',
        counterCategory: 'animals',
        counterReading: '（ひき）',
        usage: 'Small animals, fish, insects',
        numbers: [
          { n: 1, reading: 'いっぴき', note: 'Sokuon + voicing: いっぴ**き**', example: '一匹', exampleReading: 'いっぴき', exampleMeaning: 'one small animal' },
          { n: 2, reading: 'にひき', note: '', example: '二匹', exampleReading: 'にひき', exampleMeaning: 'two small animals' },
          { n: 3, reading: 'さんびき', note: 'Voicing: さんび**き**', example: '三匹', exampleReading: 'さんびき', exampleMeaning: 'three small animals' },
          { n: 4, reading: 'よんひき', note: 'Uses よん not しい', example: '四匹', exampleReading: 'よんひき', exampleMeaning: 'four small animals' },
          { n: 5, reading: 'ごひき', note: '', example: '五匹', exampleReading: 'ごひき', exampleMeaning: 'five small animals' },
          { n: 6, reading: 'ろっぴき', note: 'Sokuon: ろっぴ**き**', example: '六匹', exampleReading: 'ろっぴき', exampleMeaning: 'six small animals' },
          { n: 7, reading: 'ななひき', note: '', example: '七匹', exampleReading: 'ななひき', exampleMeaning: 'seven small animals' },
          { n: 8, reading: 'はちひき', note: '', example: '八匹', exampleReading: 'はちひき', exampleMeaning: 'eight small animals' },
          { n: 9, reading: 'きゅうひき', note: '', example: '九匹', exampleReading: 'きゅうひき', exampleMeaning: 'nine small animals' },
          { n: 10, reading: 'じゅっぴき', note: 'Sokuon + voicing: じゅっぴ**き**', example: '十匹', exampleReading: 'じゅっぴき', exampleMeaning: 'ten small animals' }
        ]
      },
      {
        counter: '冊',
        counterCategory: 'books',
        counterReading: '（さつ）',
        usage: 'Bound books, notebooks, magazines',
        numbers: [
          { n: 1, reading: 'いっさつ', note: 'Sokuon: いっさ**つ**', example: '一冊', exampleReading: 'いっさつ', exampleMeaning: 'one book' },
          { n: 2, reading: 'にさつ', note: '', example: '二冊', exampleReading: 'にさつ', exampleMeaning: 'two books' },
          { n: 3, reading: 'さんさつ', note: '', example: '三冊', exampleReading: 'さんさつ', exampleMeaning: 'three books' },
          { n: 4, reading: 'よんさつ', note: 'Uses よん not しい', example: '四冊', exampleReading: 'よんさつ', exampleMeaning: 'four books' },
          { n: 5, reading: 'ごさつ', note: '', example: '五冊', exampleReading: 'ごさつ', exampleMeaning: 'five books' },
          { n: 6, reading: 'ろくさつ', note: '', example: '六冊', exampleReading: 'ろくさつ', exampleMeaning: 'six books' },
          { n: 7, reading: 'ななさつ', note: '', example: '七冊', exampleReading: 'ななさつ', exampleMeaning: 'seven books' },
          { n: 8, reading: 'はちさつ', note: '', example: '八冊', exampleReading: 'はちさつ', exampleMeaning: 'eight books' },
          { n: 9, reading: 'きゅうさつ', note: '', example: '九冊', exampleReading: 'きゅうさつ', exampleMeaning: 'nine books' },
          { n: 10, reading: 'じゅっさつ', note: 'Sokuon: じゅっさ**つ**', example: '十冊', exampleReading: 'じゅっさつ', exampleMeaning: 'ten books' }
        ]
      }
    ];

    const COUNTER_CATEGORIES = [
      { key: 'all', label: 'All', icon: '🔢' },
      { key: 'objects', label: 'Objects', icon: '📦' },
      { key: 'people', label: 'People', icon: '👥' },
      { key: 'long-objects', label: 'Long Objects', icon: '📏' },
      { key: 'flat-things', label: 'Flat Things', icon: '📄' },
      { key: 'animals', label: 'Animals', icon: '🐾' },
      { key: 'books', label: 'Books', icon: '📚' }
    ];

    // ── 50 ESSENTIAL JAPANESE EXPRESSIONS ───────────────────────────
    // Organized into 5 categories of 10 expressions each
    const EXPRESSIONS_DATA = [
      // ── Greetings & Introductions (10) ──
      { id: 'exp-01', cat: 'greetings', ja: 'おはようございます', hiragana: 'おはようございます', romaji: 'ohayou gozaimasu', meaning: 'Good morning', context: '朝の挨拶（職場・学校など）' },
      { id: 'exp-02', cat: 'greetings', ja: 'こんにちは', hiragana: 'こんにちは', romaji: 'konnichiwa', meaning: 'Hello / Good afternoon', context: '昼間の一般的な挨拶' },
      { id: 'exp-03', cat: 'greetings', ja: 'こんばんは', hiragana: 'こんばんは', romaji: 'konbanwa', meaning: 'Good evening', context: '夕方から夜の挨拶' },
      { id: 'exp-04', cat: 'greetings', ja: 'ありがとうございます', hiragana: 'ありがとうございます', romaji: 'arigatou gozaimasu', meaning: 'Thank you (polite)', context: '目上の人への感謝' },
      { id: 'exp-05', cat: 'greetings', ja: 'すみません', hiragana: 'すみません', romaji: 'sumimasen', meaning: 'Excuse me / Sorry', context: '呼びかけや軽い謝罪' },
      { id: 'exp-06', cat: 'greetings', ja: 'よろしくお願いします', hiragana: 'よろしくお願いします', romaji: 'yoroshiku onegaishimasu', meaning: 'Nice to meet you / Please take care', context: '自己紹介後や依頼時に' },
      { id: 'exp-07', cat: 'greetings', ja: 'はじめまして', hiragana: 'はじめまして', romaji: 'hajimemashite', meaning: 'Nice to meet you (first time)', context: '初めて会う人に' },
      { id: 'exp-08', cat: 'greetings', ja: 'ただいま', hiragana: 'ただいま', romaji: 'tadaima', meaning: 'I\'m home', context: '帰宅時に宣言する' },
      { id: 'exp-09', cat: 'greetings', ja: 'おかえりなさい', hiragana: 'おかえりなさい', romaji: 'okaerinasai', meaning: 'Welcome home', context: '家族の帰宅を迎える' },
      { id: 'exp-10', cat: 'greetings', ja: 'おやすみなさい', hiragana: 'おやすみなさい', romaji: 'oyasuminasai', meaning: 'Good night', context: '就寝前の挨拶' },

      // ── Everyday Conversation (10) ──
      { id: 'exp-11', cat: 'conversation', ja: 'ありがとう', hiragana: 'ありがとう', romaji: 'arigatou', meaning: 'Thank you (casual)', context: '友人や家族への感謝' },
      { id: 'exp-12', cat: 'conversation', ja: '大丈夫です', hiragana: 'だいじょうぶです', romaji: 'daijoubu desu', meaning: 'It\'s okay / I\'m fine', context: '断ったり安心させたり' },
      { id: 'exp-13', cat: 'conversation', ja: 'そうですね', hiragana: 'そうですね', romaji: 'sou desu ne', meaning: 'That\'s right / I see', context: '同意や相槌' },
      { id: 'exp-14', cat: 'conversation', ja: 'いいです', hiragana: 'いいです', romaji: 'ii desu', meaning: 'It\'s fine / No thank you', context: '丁寧に断る時' },
      { id: 'exp-15', cat: 'conversation', ja: 'わかりました', hiragana: 'わかりました', romaji: 'wakarimashita', meaning: 'I understand', context: '理解を示す時' },
      { id: 'exp-16', cat: 'conversation', ja: 'わかりません', hiragana: 'わかりません', romaji: 'wakarimasen', meaning: 'I don\'t understand', context: '不理解を示す時' },
      { id: 'exp-17', cat: 'conversation', ja: 'おいしい', hiragana: 'おいしい', romaji: 'oishii', meaning: 'Delicious', context: '食べ物を褒める時' },
      { id: 'exp-18', cat: 'conversation', ja: 'きれい', hiragana: 'きれい', romaji: 'kirei', meaning: 'Beautiful / Clean', context: '景色や場所を褒める時' },
      { id: 'exp-19', cat: 'conversation', ja: 'すごい', hiragana: 'すごい', romaji: 'sugoi', meaning: 'Amazing / Great', context: '感嘆や賞賛' },
      { id: 'exp-20', cat: 'conversation', ja: 'ちょっと', hiragana: 'ちょっと', romaji: 'chotto', meaning: 'A little / Wait', context: '躊躇したり軽く呼びかけたり' },

      // ── Asking Questions & Directions (10) ──
      { id: 'exp-21', cat: 'questions', ja: '何ですか', hiragana: 'なんですか', romaji: 'nan desu ka', meaning: 'What is it?', context: '物や事柄を尋ねる時' },
      { id: 'exp-22', cat: 'questions', ja: 'どこですか', hiragana: 'どこですか', romaji: 'doko desu ka', meaning: 'Where is it?', context: '場所や行き先を尋ねる時' },
      { id: 'exp-23', cat: 'questions', ja: 'どういう意味ですか', hiragana: 'どういういみですか', romaji: 'douiu imi desu ka', meaning: 'What does it mean?', context: '言葉の意味を尋ねる時' },
      { id: 'exp-24', cat: 'questions', ja: '何時ですか', hiragana: 'なんじですか', romaji: 'nanji desu ka', meaning: 'What time is it?', context: '時刻を尋ねる時' },
      { id: 'exp-25', cat: 'questions', ja: 'いくらですか', hiragana: 'いくらですか', romaji: 'ikura desu ka', meaning: 'How much is it?', context: '価格を尋ねる時' },
      { id: 'exp-26', cat: 'questions', ja: 'どちらですか', hiragana: 'どちらですか', romaji: 'dochira desu ka', meaning: 'Which way / Who is it?', context: '方向や人物を尋ねる時' },
      { id: 'exp-27', cat: 'questions', ja: '教えてください', hiragana: 'おしえてください', romaji: 'oshiete kudasai', meaning: 'Please tell me', context: '情報を求める時' },
      { id: 'exp-28', cat: 'questions', ja: 'わかりますか', hiragana: 'わかりますか', romaji: 'wakarimasu ka', meaning: 'Do you understand?', context: '相手の理解を確認する時' },
      { id: 'exp-29', cat: 'questions', ja: '差し支えなければ', hiragana: 'さしつかえなければ', romaji: 'sashitsukaenakereba', meaning: 'If it\'s not a problem', context: '丁寧な前置きの表現' },
      { id: 'exp-30', cat: 'questions', ja: '何度も', hiragana: 'なんども', romaji: 'nando mo', meaning: 'Many times / Repeatedly', context: '繰り返しを強調する時' },

      // ── Polite Expressions & Requests (10) ──
      { id: 'exp-31', cat: 'polite', ja: 'いってきます', hiragana: 'いってきます', romaji: 'ittekimasu', meaning: 'I\'m leaving / I\'ll be back', context: '出かける時に宣言する' },
      { id: 'exp-32', cat: 'polite', ja: 'いってらっしゃい', hiragana: 'いってらっしゃい', romaji: 'ittekurasshai', meaning: 'Have a good day / See you', context: '見送る時に言う' },
      { id: 'exp-33', cat: 'polite', ja: 'お願いします', hiragana: 'おねがいします', romaji: 'onegaishimasu', meaning: 'Please / I request', context: '依頼や注文時に' },
      { id: 'exp-34', cat: 'polite', ja: 'ください', hiragana: 'ください', romaji: 'kudasai', meaning: 'Please give me', context: '物を求める時' },
      { id: 'exp-35', cat: 'polite', ja: 'ちょっと待ってください', hiragana: 'ちょっとまってください', romaji: 'chotto matte kudasai', meaning: 'Please wait a moment', context: '待つよう頼む時' },
      { id: 'exp-36', cat: 'polite', ja: 'もう一度お願いします', hiragana: 'もういちどおねがいします', romaji: 'mou ichidou onegaishimasu', meaning: 'Please say it again', context: '繰り返しを求める時' },
      { id: 'exp-37', cat: 'polite', ja: '失礼します', hiragana: 'しつれいします', romaji: 'shitsurei shimasu', meaning: 'Excuse me (leaving)', context: '退室や通話終了時に' },
      { id: 'exp-38', cat: 'polite', ja: 'お疲れ様です', hiragana: 'おつかれさまです', romaji: 'otsukaresama desu', meaning: 'Good work / Thanks for hard work', context: '職場での挨拶' },
      { id: 'exp-39', cat: 'polite', ja: 'いただきます', hiragana: 'いただきます', romaji: 'itadakimasu', meaning: 'I humbly receive (before eating)', context: '食事の前に言う' },
      { id: 'exp-40', cat: 'polite', ja: 'ごちそうさまでした', hiragana: 'ごちそうさまでした', romaji: 'gochisousama deshita', meaning: 'Thank you for the meal (after eating)', context: '食事の後に言う' },

      // ── Daily Situations & Reactions (10) ──
      { id: 'exp-41', cat: 'daily', ja: '気をつけて', hiragana: 'きをつけて', romaji: 'ki wo tsukete', meaning: 'Be careful / Take care', context: '出発や別れの時に' },
      { id: 'exp-42', cat: 'daily', ja: 'お大事に', hiragana: 'おだいじに', romaji: 'odaiji ni', meaning: 'Get well soon / Take care', context: '病気や怪我の人に' },
      { id: 'exp-43', cat: 'daily', ja: 'おやすみ', hiragana: 'おやすみ', romaji: 'oyasumi', meaning: 'Good night (casual)', context: '家族や友人に就寝前' },
      { id: 'exp-44', cat: 'daily', ja: 'おめでとう', hiragana: 'おめでとう', romaji: 'omedetou', meaning: 'Congratulations', context: 'お祝いの場面で' },
      { id: 'exp-45', cat: 'daily', ja: 'ごめんなさい', hiragana: 'ごめんなさい', romaji: 'gomen nasai', meaning: 'I\'m sorry (casual)', context: '軽い謝罪の時に' },
      { id: 'exp-46', cat: 'daily', ja: '本当ですか', hiragana: 'ほんとうですか', romaji: 'hontou desu ka', meaning: 'Really? / Is it true?', context: '驚きや確認時に' },
      { id: 'exp-47', cat: 'daily', ja: '結構です', hiragana: 'けっこうです', romaji: 'kekkou desu', meaning: 'No thank you / It\'s enough', context: '丁寧に断る時' },
      { id: 'exp-48', cat: 'daily', ja: 'だめ', hiragana: 'だめ', romaji: 'dame', meaning: 'No good / Not allowed', context: '禁止や否定を示す時' },
      { id: 'exp-49', cat: 'daily', ja: 'しょうがない', hiragana: 'しょうがない', romaji: 'shou ga nai', meaning: 'It can\'t be helped', context: '諦めや諒恭の時に' },
      { id: 'exp-50', cat: 'daily', ja: 'はい', hiragana: 'はい', romaji: 'hai', meaning: 'Yes / OK', context: '肯定や承認を示す時' }
    ];

    const CAT_LABELS = {
      greetings: 'Greetings & Introductions',
      conversation: 'Everyday Conversation',
      questions: 'Asking Questions & Directions',
      polite: 'Polite Expressions & Requests',
      daily: 'Daily Situations & Reactions'
    };

    const CAT_ICONS = {
      greetings: '👋',
      conversation: '💬',
      questions: '❓',
      polite: '🙏',
      daily: '🌅'
    };

    // ── DIAGNOSTIC PRACTICE EXAM (5 QUESTIONS) ──────────────────────
    const DIAG_QUESTIONS = [
        {
            q: '1. Choose the correct particle: 「毎朝コーヒー 【 ? 】 飲みます。」',
            options: ['を', 'に', 'で', 'へ'],
            answer: 'を',
            explanation: 'コーヒー is the direct object of 飲む, requiring を.'
        },
        {
            q: '2. Select the correct reading for the kanji: 「電車」',
            options: ['でんしゃ (densha)', 'じてんしゃ (jitensha)', 'でんわ (denwa)', 'じどうしゃ (jidousha)'],
            answer: 'でんしゃ (densha)',
            explanation: '電車 is read でんしゃ (electric train).'
        },
        {
            q: '3. Complete the polite request: 「どうぞ、ここに 【 ? 】 ください。」 (座る - to sit)',
            options: ['座って', '座り', '座る', '座った'],
            answer: '座って',
            explanation: '座る (suwaru) is a Godan verb ending in る (u-stem), transforming to 座って (suwatte).'
        },
        {
            q: '4. Count three long cylindrical pens: 「ペンが 【 ? 】 あります。」',
            options: ['三本 (さんぼん)', '三つ (みっつ)', '三枚 (さんまい)', '三匹 (さんびき)'],
            answer: '三本 (さんぼん)',
            explanation: 'Long cylindrical objects like pens take the counter 本 (ほん), voicing to さんぼん for 3.'
        },
        {
            q: '5. Which sentence expresses animate existence correctly?',
            options: [
                '公園に可愛い犬がいます。',
                '机の上に本がいます。',
                '部屋にテレビがいます。',
                '公園に自転車がいます。'
            ],
            answer: '公園に可愛い犬がいます。',
            explanation: '犬 (dog) is a living animal, which strictly takes います rather than あります.'
        }
    ];

    // ── VERB CONJUGATION ENGINE HELPER ────────────────────────────────
    function getVerbConjugation(v) {
        const kanji = v.kanji;
        const furigana = v.furigana;

        // Group 3 Irregular
        if (kanji === 'する' || furigana === 'する') {
            return { group: 'Group 3 (不規則)', masu: 'します', te: 'して', nai: 'しない' };
        }
        if (kanji === '来る' || furigana === 'くる') {
            return { group: 'Group 3 (不規則)', masu: '来ます (きます)', te: '来て (きて)', nai: '来ない (こない)' };
        }
        // Compound する verbs (Group 3)
        if (kanji.endsWith('する') || furigana.endsWith('する')) {
            const prefix = kanji.slice(0, -2);
            return { group: 'Group 3 (する複合)', masu: prefix + 'します', te: prefix + 'して', nai: prefix + 'しない' };
        }

        // Common Ichidan (Group 2) verbs in N5
        const ichidanRoots = [
            '食べる', '見る', '起きる', '寝る', 'いる', '居る', '着る', '借りる', '降りる',
            '開ける', '閉める', '教える', '忘れる', '覚える', '出る', '入れる', '出かける',
            'つける', '消える', '見せる', '始める', 'やめる', '答える', '考える', '疲れる',
            '調べる', '浴びる', '足りる', 'できる', '生きる', '上げる', '晴れる', '並べる',
            '掛ける', '締める', '勤める', '生まれる', '着替える'
        ];
        const godanExceptions = ['入る', '走る', '知る', '帰る', '要る', '切る', '掛かる', '曲がる', '終わる', '止まる', '閉まる', '決まる', '減る', '滑る', '散る', '蹴る'];

        const penultKana = furigana.length >= 2 ? furigana.slice(-2, -1) : '';
        const isIorESound = /[いきしちにひみりぎじびぴえけせてねへめれげぜべぺ]/.test(penultKana);
        const isIchidan = ichidanRoots.includes(kanji) || (furigana.endsWith('る') && isIorESound && !godanExceptions.includes(kanji));

        if (isIchidan) {
            const stem = kanji.slice(0, -1);
            return {
                group: 'Group 2 (一段)',
                masu: stem + 'ます',
                te: stem + 'て',
                nai: stem + 'ない'
            };
        }

        // Group 1 Godan
        const lastChar = kanji.slice(-1);
        const stem = kanji.slice(0, -1);
        let masu = '', te = '', nai = '';

        if (kanji === '行く') {
            masu = '行きます';
            te = '行って';
            nai = '行かない';
        } else if (lastChar === 'う') {
            masu = stem + 'います';
            te = stem + 'って';
            nai = stem + 'わない';
        } else if (lastChar === 'く') {
            masu = stem + 'きます';
            te = stem + 'いて';
            nai = stem + 'かない';
        } else if (lastChar === 'ぐ') {
            masu = stem + 'ぎます';
            te = stem + 'いで';
            nai = stem + 'がない';
        } else if (lastChar === 'す') {
            masu = stem + 'します';
            te = stem + 'して';
            nai = stem + 'さない';
        } else if (lastChar === 'つ') {
            masu = stem + 'ちます';
            te = stem + 'って';
            nai = stem + 'たない';
        } else if (lastChar === 'ぬ') {
            masu = stem + 'にます';
            te = stem + 'んで';
            nai = stem + 'なない';
        } else if (lastChar === 'ぶ') {
            masu = stem + 'びます';
            te = stem + 'んで';
            nai = stem + 'ばない';
        } else if (lastChar === 'む') {
            masu = stem + 'みます';
            te = stem + 'んで';
            nai = stem + 'まない';
        } else if (lastChar === 'る') {
            masu = stem + 'ります';
            te = stem + 'って';
            nai = stem + 'らない';
        } else {
            masu = kanji + 'ます';
            te = kanji + 'て';
            nai = kanji + 'ない';
        }

        return {
            group: 'Group 1 (五段)',
            masu: masu,
            te: te,
            nai: nai
        };
    }

    // ── ADJECTIVE INFLECTION HELPER ───────────────────────────────────
    function getAdjectiveInflection(a) {
        const kanji = a.kanji;
        const furigana = a.furigana;
        const isNa = ['元気', '静か', '親切', '便利', '有名', '暇', '上手', '下手', '好き', '嫌い', '大丈夫', '賑やか', 'いろいろ'].includes(kanji);

        if (isNa) {
            return {
                type: 'な-Adjective (形容動詞)',
                present: kanji + 'です',
                negative: kanji + 'ではありません',
                past: kanji + 'でした'
            };
        }

        if (kanji === 'いい' || kanji === '良い') {
            return {
                type: 'い-Adjective (不規則)',
                present: 'いいです',
                negative: 'よくないです',
                past: 'よかったです'
            };
        }

        const stem = kanji.endsWith('い') ? kanji.slice(0, -1) : kanji;
        return {
            type: 'い-Adjective (形容詞)',
            present: kanji + 'です',
            negative: stem + 'くないです',
            past: stem + 'かったです'
        };
    }

    // ── STATE & PERSISTENCE ───────────────────────────────────────────
    const State = {
        activeCategory: 'all',
        vocabMastery: {},
        kanjiMastery: {},
        grammarMastered: new Set(),
        listeningMastered: new Set(),
        practiceScore: 0,
        verbFilter: 'all',
        adjFilter: 'all',
        vocabSearchTerm: '',
        counterFilter: 'all',
        exprFilter: 'all',
        exprViewAll: new Set()
    };

    function loadState() {
        try {
            State.vocabMastery = JSON.parse(localStorage.getItem('saikoto_vocab_mastery')) || {};
        } catch (e) { State.vocabMastery = {}; }

        try {
            const kSaved = JSON.parse(localStorage.getItem('saikotoKanji2')) || {};
            State.kanjiMastery = kSaved.mastery || {};
        } catch (e) { State.kanjiMastery = {}; }

        try {
            const gSaved = JSON.parse(localStorage.getItem('saikoto_grammar_progress')) || [];
            State.grammarMastered = new Set(Array.isArray(gSaved) ? gSaved : []);
        } catch (e) { State.grammarMastered = new Set(); }

        try {
            const lSaved = JSON.parse(localStorage.getItem('saikoto_listening_progress')) || [];
            State.listeningMastered = new Set(Array.isArray(lSaved) ? lSaved : []);
        } catch (e) { State.listeningMastered = new Set(); }

        try {
            State.practiceScore = parseInt(localStorage.getItem('saikoto_practice_score'), 10) || 0;
        } catch (e) { State.practiceScore = 0; }
    }

    function saveState() {
        try {
            localStorage.setItem('saikoto_vocab_mastery', JSON.stringify(State.vocabMastery));
            localStorage.setItem('saikoto_grammar_progress', JSON.stringify(Array.from(State.grammarMastered)));
            localStorage.setItem('saikoto_listening_progress', JSON.stringify(Array.from(State.listeningMastered)));
            
            // Sync with current user profile if available
            if (window.saiKotoAuth && window.saiKotoAuth.currentUser) {
                const totalVocab = Object.keys(State.vocabMastery).length;
                window.saiKotoAuth.currentUser.stats.vocabMastered = totalVocab;
                window.saiKotoAuth.syncUser();
            }
        } catch (e) {
            console.warn('Could not save JLPT Study state:', e);
        }
    }

    // ── AUDIO SPEECH ──────────────────────────────────────────────────
    function playAudio(text, e) {
        if (e && e.stopPropagation) e.stopPropagation();
        if (!text) return;

        if (window.saiAudio && typeof window.saiAudio.speak === 'function') {
            window.saiAudio.speak(text);
        } else if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utt = new SpeechSynthesisUtterance(text);
            utt.lang = 'ja-JP';
            utt.rate = 0.9;
            window.speechSynthesis.speak(utt);
        }
    }

    // ── METRIC CALCULATIONS & READINESS ───────────────────────────────
    function computeMetrics() {
        const vocabList = window.jlptN5Vocab || [];
        
        // 1. Vocabulary (Nouns & Adverbs - 489)
        const coreWords = vocabList.filter(w => w.category === 'Noun' || w.category === 'Adverb / Time');
        const vocabCount = coreWords.length || 489;
        const vocabMasteredCount = coreWords.filter(w => State.vocabMastery[w.id]).length;
        const vocabPct = Math.round((vocabMasteredCount / vocabCount) * 100);

        // 2. Verbs (157)
        const verbsList = vocabList.filter(w => w.category === 'Verb');
        const verbCount = verbsList.length || 157;
        const verbMasteredCount = verbsList.filter(w => State.vocabMastery[w.id]).length;
        const verbPct = Math.round((verbMasteredCount / verbCount) * 100);

        // 3. Adjectives (53)
        const adjList = vocabList.filter(w => w.category === 'Adjective');
        const adjCount = adjList.length || 53;
        const adjMasteredCount = adjList.filter(w => State.vocabMastery[w.id]).length;
        const adjPct = Math.round((adjMasteredCount / adjCount) * 100);

        // 4. Kanji (122)
        const kanjiCount = 122;
        const kanjiMasteredCount = Object.values(State.kanjiMastery).filter(v => v >= 80).length;
        const kanjiPct = Math.min(100, Math.round((kanjiMasteredCount / kanjiCount) * 100));

        // 5. Grammar (10)
        const grammarCount = 10;
        const grammarMasteredCount = State.grammarMastered.size;
        const grammarPct = Math.round((grammarMasteredCount / grammarCount) * 100);

        // 6. Counters & Expressions (82)
        const counterList = vocabList.filter(w => w.category === 'Counter / Number' || w.category === 'Expression');
        const counterCount = counterList.length || 82;
        const counterMasteredCount = counterList.filter(w => State.vocabMastery[w.id]).length;
        const counterPct = Math.round((counterMasteredCount / counterCount) * 100);

        // 7. Listening (4)
        const listCount = 4;
        const listMasteredCount = State.listeningMastered.size;
        const listPct = Math.round((listMasteredCount / listCount) * 100);

        // 8. Practice (Target 100%)
        const practicePct = Math.min(100, State.practiceScore || 0);

        // Overall Weighted Readiness
        const overallPct = Math.round(
            (vocabPct * 0.20) +
            (verbPct * 0.18) +
            (adjPct * 0.10) +
            (kanjiPct * 0.18) +
            (grammarPct * 0.18) +
            (counterPct * 0.08) +
            (listPct * 0.04) +
            (practicePct * 0.04)
        );

        return {
            overall: overallPct,
            vocab: { count: vocabCount, mastered: vocabMasteredCount, pct: vocabPct },
            verbs: { count: verbCount, mastered: verbMasteredCount, pct: verbPct },
            adjectives: { count: adjCount, mastered: adjMasteredCount, pct: adjPct },
            kanji: { count: kanjiCount, mastered: kanjiMasteredCount, pct: kanjiPct },
            grammar: { count: grammarCount, mastered: grammarMasteredCount, pct: grammarPct },
            counters: { count: counterCount, mastered: counterMasteredCount, pct: counterPct },
            listening: { count: listCount, mastered: listMasteredCount, pct: listPct },
            practice: { count: 100, mastered: practicePct, pct: practicePct },
            totalVocabMastered: Object.keys(State.vocabMastery).length
        };
    }

    function updateProgressUI() {
        const m = computeMetrics();

        // 1. Overall Radial Gauge
        const percentEl = document.getElementById('overallReadinessPercent');
        if (percentEl) percentEl.textContent = m.overall + '%';

        const circleFill = document.getElementById('gaugeCircleFill');
        if (circleFill) {
            // Circumference of 2 * PI * 58 ≈ 364.4
            const circumference = 364.4;
            const offset = circumference - (circumference * (m.overall / 100));
            circleFill.style.strokeDashoffset = offset;
        }

        // 2. Summary Metric Boxes
        const sVocab = document.getElementById('statTotalVocabMastered');
        if (sVocab) sVocab.textContent = m.totalVocabMastered;

        const sKanji = document.getElementById('statTotalKanjiMastered');
        if (sKanji) sKanji.textContent = m.kanji.mastered;

        const sGrammar = document.getElementById('statTotalGrammarMastered');
        if (sGrammar) sGrammar.textContent = m.grammar.mastered;

        const sMock = document.getElementById('statBestMockScore');
        if (sMock) sMock.textContent = m.practice.pct > 0 ? `${m.practice.pct}%` : 'Not Taken';

        // 3. Category Progress Bars & Labels in Overview Grid
        setCatProgress('Vocab', m.vocab.pct, `${m.vocab.mastered} / ${m.vocab.count} Mastered`);
        setCatProgress('Verbs', m.verbs.pct, `${m.verbs.mastered} / ${m.verbs.count} Mastered`);
        setCatProgress('Adjectives', m.adjectives.pct, `${m.adjectives.mastered} / ${m.adjectives.count} Mastered`);
        setCatProgress('Kanji', m.kanji.pct, `${m.kanji.mastered} / ${m.kanji.count} Mastered`);
        setCatProgress('Grammar', m.grammar.pct, `${m.grammar.mastered} / ${m.grammar.count} Blueprints`);
        setCatProgress('Counters', m.counters.pct, `${m.counters.mastered} / ${m.counters.count} Mastered`);
        setCatProgress('Listening', m.listening.pct, `${m.listening.mastered} / ${m.listening.count} Scenarios`);
        setCatProgress('Practice', m.practice.pct, `Readiness: ${m.practice.pct}%`);
    }

    function setCatProgress(idSuffix, pct, label) {
        const fill = document.getElementById('progFill' + idSuffix);
        const lbl = document.getElementById('progLabel' + idSuffix);
        if (fill) fill.style.width = pct + '%';
        if (lbl) lbl.textContent = label;
    }

    // ── MASTERY TOGGLE HANDLER ────────────────────────────────────────
    function toggleWordMastery(wordId, btn) {
        const isMastered = !!State.vocabMastery[wordId];
        if (isMastered) {
            delete State.vocabMastery[wordId];
        } else {
            State.vocabMastery[wordId] = true;
            if (window.saiAudio) window.saiAudio.playCorrectSound();
            if (window.saiKotoAuth) window.saiKotoAuth.addXP(2);
        }

        saveState();
        updateProgressUI();

        // Update card button states
        if (btn) {
            btn.classList.toggle('is-mastered', !isMastered);
            btn.textContent = !isMastered ? '✓ Mastered' : '+ Master';
            const card = btn.closest('.item-study-card');
            if (card) card.classList.toggle('mastered', !isMastered);
        }
    }

    function toggleGrammarMastery(gid, btn) {
        const has = State.grammarMastered.has(gid);
        if (has) {
            State.grammarMastered.delete(gid);
        } else {
            State.grammarMastered.add(gid);
            if (window.saiAudio) window.saiAudio.playCorrectSound();
            if (window.saiKotoAuth) window.saiKotoAuth.addXP(5);
        }
        saveState();
        updateProgressUI();
        if (btn) {
            btn.classList.toggle('is-mastered', !has);
            btn.textContent = !has ? '✓ Mastered' : '+ Mark Mastered';
        }
    }

    // ── CATEGORY SWITCHING & DEEP LINKING ─────────────────────────────
    const VALID_CATEGORIES = ['all', 'vocabulary', 'verbs', 'adjectives', 'kanji', 'grammar', 'counters', 'listening', 'practice'];

    function switchCategory(catId) {
        if (!VALID_CATEGORIES.includes(catId)) catId = 'all';
        State.activeCategory = catId;

        // 1. Update Category Switcher Pills
        document.querySelectorAll('.cat-nav-pill').forEach(pill => {
            const target = pill.getAttribute('data-target');
            pill.classList.toggle('active', target === catId);
        });

        // 2. Update Breadcrumb
        const bc = document.getElementById('bcActiveCategory');
        if (bc) {
            const titles = {
                all: 'All Categories Overview',
                vocabulary: 'Vocabulary & Lexicon',
                verbs: 'Verbs & Conjugations',
                adjectives: 'Adjectives (い & な)',
                kanji: 'Kanji Ideograms',
                grammar: 'Grammar & Particles',
                counters: 'Counters & Expressions',
                listening: 'Listening & Reading',
                practice: 'Practice Tests & Mock Exam'
            };
            bc.textContent = titles[catId] || 'Categories Overview';
        }

        // 3. Show / Hide Overview Grid vs. Dedicated Sections
        const overviewGrid = document.getElementById('categoriesOverviewGrid');
        const allSections = document.querySelectorAll('.category-dedicated-section');

        if (catId === 'all') {
            if (overviewGrid) overviewGrid.style.display = 'grid';
            allSections.forEach(sec => sec.classList.remove('is-active'));
        } else {
            if (overviewGrid) overviewGrid.style.display = 'none';
            allSections.forEach(sec => {
                sec.classList.toggle('is-active', sec.id === 'sec-' + catId);
            });
            renderCategoryContent(catId);
        }

        // 4. Update Hash without scroll jump
        if (window.location.hash !== '#' + catId) {
            history.replaceState(null, null, '#' + catId);
        }
    }

    // ── RENDER DEDICATED CATEGORY CONTENT ─────────────────────────────
    function renderCategoryContent(catId) {
        if (catId === 'vocabulary') renderVocabSection();
        else if (catId === 'verbs') renderVerbsSection();
        else if (catId === 'adjectives') renderAdjectivesSection();
        else if (catId === 'grammar') renderGrammarSection();
        else if (catId === 'counters') renderCountersSection();
        else if (catId === 'listening') renderListeningSection();
        else if (catId === 'practice') renderPracticeSection();
    }

    // 1. Vocabulary Section
    function renderVocabSection() {
        const container = document.getElementById('vocabItemsGrid');
        if (!container || !window.jlptN5Vocab) return;

        const term = (State.vocabSearchTerm || '').toLowerCase().trim();
        const coreWords = window.jlptN5Vocab.filter(w => {
            const isCat = w.category === 'Noun' || w.category === 'Adverb / Time';
            if (!isCat) return false;
            if (!term) return true;
            return w.kanji.toLowerCase().includes(term) ||
                   w.furigana.toLowerCase().includes(term) ||
                   w.romaji.toLowerCase().includes(term) ||
                   w.meaning.toLowerCase().includes(term);
        });

        document.getElementById('vocabFilteredCountBadge').textContent = `${coreWords.length} Words`;

        container.innerHTML = coreWords.slice(0, 48).map(w => {
            const isM = !!State.vocabMastery[w.id];
            return `
                <div class="item-study-card ${isM ? 'mastered' : ''}">
                    <div>
                        <div class="item-top-row">
                            <div class="item-kanji-wrap">
                                <span class="item-ruby">${w.furigana !== w.kanji ? w.furigana : '&nbsp;'}</span>
                                <span class="item-kanji">${w.kanji}</span>
                                <span class="item-romaji">${w.romaji}</span>
                            </div>
                            <div class="item-actions-cluster">
                                <button class="item-audio-btn" onclick="SaiJlptStudy.playAudio('${w.kanji || w.furigana}', event)" title="Listen pronunciation">🔊</button>
                                <button class="item-mastery-btn ${isM ? 'is-mastered' : ''}" onclick="SaiJlptStudy.toggleWordMastery(${w.id}, this)">
                                    ${isM ? '✓ Mastered' : '+ Master'}
                                </button>
                            </div>
                        </div>
                        <div class="item-meaning-line">${w.meaning}</div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // 2. Verbs Section
    function renderVerbsSection() {
        const container = document.getElementById('verbsItemsGrid');
        if (!container || !window.jlptN5Vocab) return;

        let verbs = window.jlptN5Vocab.filter(w => w.category === 'Verb');
        if (State.verbFilter === 'group1') {
            verbs = verbs.filter(v => getVerbConjugation(v).group.includes('Group 1'));
        } else if (State.verbFilter === 'group2') {
            verbs = verbs.filter(v => getVerbConjugation(v).group.includes('Group 2'));
        } else if (State.verbFilter === 'group3') {
            verbs = verbs.filter(v => getVerbConjugation(v).group.includes('Group 3'));
        }

        document.getElementById('verbsCountBadge').textContent = `${verbs.length} Verbs`;

        container.innerHTML = verbs.map(v => {
            const isM = !!State.vocabMastery[v.id];
            const conj = getVerbConjugation(v);
            return `
                <div class="item-study-card ${isM ? 'mastered' : ''}">
                    <div>
                        <div class="item-top-row">
                            <div class="item-kanji-wrap">
                                <span class="item-ruby">${v.furigana !== v.kanji ? v.furigana : '&nbsp;'}</span>
                                <span class="item-kanji">${v.kanji}</span>
                                <span class="item-romaji">${v.romaji} • <small style="color:var(--gold-light);">${conj.group}</small></span>
                            </div>
                            <div class="item-actions-cluster">
                                <button class="item-audio-btn" onclick="SaiJlptStudy.playAudio('${v.kanji || v.furigana}', event)" title="Listen pronunciation">🔊</button>
                                <button class="item-mastery-btn ${isM ? 'is-mastered' : ''}" onclick="SaiJlptStudy.toggleWordMastery(${v.id}, this)">
                                    ${isM ? '✓ Mastered' : '+ Master'}
                                </button>
                            </div>
                        </div>
                        <div class="item-meaning-line">${v.meaning}</div>
                        <div class="conjugation-strip">
                            <span class="conj-pill">Masu: <strong>${conj.masu}</strong></span>
                            <span class="conj-pill">Te: <strong>${conj.te}</strong></span>
                            <span class="conj-pill">Nai: <strong>${conj.nai}</strong></span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // 3. Adjectives Section
    function renderAdjectivesSection() {
        const container = document.getElementById('adjectivesItemsGrid');
        if (!container || !window.jlptN5Vocab) return;

        let adjs = window.jlptN5Vocab.filter(w => w.category === 'Adjective');
        if (State.adjFilter === 'i') {
            adjs = adjs.filter(a => getAdjectiveInflection(a).type.includes('い-Adjective'));
        } else if (State.adjFilter === 'na') {
            adjs = adjs.filter(a => getAdjectiveInflection(a).type.includes('な-Adjective'));
        }

        document.getElementById('adjectivesCountBadge').textContent = `${adjs.length} Adjectives`;

        container.innerHTML = adjs.map(a => {
            const isM = !!State.vocabMastery[a.id];
            const infl = getAdjectiveInflection(a);
            return `
                <div class="item-study-card ${isM ? 'mastered' : ''}">
                    <div>
                        <div class="item-top-row">
                            <div class="item-kanji-wrap">
                                <span class="item-ruby">${a.furigana !== a.kanji ? a.furigana : '&nbsp;'}</span>
                                <span class="item-kanji">${a.kanji}</span>
                                <span class="item-romaji">${a.romaji} • <small style="color:var(--sakura-pale);">${infl.type}</small></span>
                            </div>
                            <div class="item-actions-cluster">
                                <button class="item-audio-btn" onclick="SaiJlptStudy.playAudio('${a.kanji || a.furigana}', event)" title="Listen pronunciation">🔊</button>
                                <button class="item-mastery-btn ${isM ? 'is-mastered' : ''}" onclick="SaiJlptStudy.toggleWordMastery(${a.id}, this)">
                                    ${isM ? '✓ Mastered' : '+ Master'}
                                </button>
                            </div>
                        </div>
                        <div class="item-meaning-line">${a.meaning}</div>
                        <div class="conjugation-strip">
                            <span class="conj-pill">Neg: <strong>${infl.negative}</strong></span>
                            <span class="conj-pill">Past: <strong>${infl.past}</strong></span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // 4. Grammar Section
    function renderGrammarSection() {
        const container = document.getElementById('grammarBlueprintsList');
        if (!container) return;

        container.innerHTML = GRAMMAR_POINTS.map(g => {
            const isM = State.grammarMastered.has(g.id);
            return `
                <div class="grammar-item-card">
                    <div class="grammar-card-top">
                        <div>
                            <span class="cat-badge" style="margin-bottom:6px;">${g.badge}</span>
                            <h3 class="grammar-point-title">${g.title}</h3>
                        </div>
                        <div style="display:flex; align-items:center; gap:8px;">
                            <span class="grammar-formula-badge">${g.formula}</span>
                            <button class="item-mastery-btn ${isM ? 'is-mastered' : ''}" onclick="SaiJlptStudy.toggleGrammarMastery('${g.id}', this)">
                                ${isM ? '✓ Mastered' : '+ Mark Mastered'}
                            </button>
                        </div>
                    </div>

                    <p class="grammar-explanation">${g.explanation}</p>

                    <div class="grammar-sentences">
                        ${g.sentences.map(s => `
                            <div class="grammar-sentence-row">
                                <div class="sentence-text-wrap">
                                    <span class="sentence-ja">${s.ja} <small style="color:var(--sakura-pale); margin-left:6px;">(${s.reading})</small></span>
                                    <span class="sentence-en">${s.en}</span>
                                </div>
                                <button class="item-audio-btn" onclick="SaiJlptStudy.playAudio('${s.ja}', event)" title="Listen sentence">🔊</button>
                            </div>
                        `).join('')}
                    </div>

                    <!-- Quick Check -->
                    <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.06); border-radius:10px; padding:12px 14px; margin-top:12px;">
                        <div style="font-size:11px; font-weight:800; color:var(--gold-light); margin-bottom:8px; text-transform:uppercase;">Quick Verification: ${g.quiz.prompt}</div>
                        <div style="display:flex; gap:8px; flex-wrap:wrap;">
                            ${g.quiz.options.map(opt => `
                                <button class="filter-pill" onclick="SaiJlptStudy.checkGrammarQuiz(this, '${opt}', '${g.quiz.answer}')">
                                    ${opt}
                                </button>
                            `).join('')}
                        </div>
                        <div class="quiz-feedback" style="min-height:0; margin-top:8px;"></div>
                    </div>
                </div>
            `;
        }).join('');
    }

    function checkGrammarQuiz(btn, chosen, correct) {
        const wrap = btn.closest('div');
        const fb = wrap.parentElement.querySelector('.quiz-feedback');
        wrap.querySelectorAll('button').forEach(b => b.disabled = true);

        if (chosen === correct) {
            btn.style.background = 'rgba(94, 229, 158, 0.25)';
            btn.style.borderColor = 'var(--success)';
            btn.style.color = '#fff';
            fb.textContent = `✓ Correct! "${correct}" fits the pattern perfectly.`;
            fb.className = 'quiz-feedback correct';
            if (window.saiAudio) window.saiAudio.playCorrectSound();
        } else {
            btn.style.background = 'rgba(255, 111, 138, 0.25)';
            btn.style.borderColor = 'var(--danger)';
            btn.style.color = '#fff';
            fb.textContent = `✕ Incorrect. The correct answer is "${correct}".`;
            fb.className = 'quiz-feedback wrong';
            if (window.saiAudio) window.saiAudio.playWrongSound();
        }
    }

    // 5. Counters & Expressions Section
    function renderCountersSection() {
        const tableBody = document.getElementById('countersTableBody');
        const container = document.getElementById('expressionsGrid');
        const searchInput = document.getElementById('exprSearchInput');
        const countBadge = document.getElementById('exprCountBadge');

        // ── Render filter buttons ──
        const filterBar = document.getElementById('counterFilterBar');
        if (filterBar) {
            filterBar.innerHTML = COUNTER_CATEGORIES.map(cat => `
                <button class="filter-pill ${State.counterFilter === cat.key ? 'active' : ''}" 
                        onclick="SaiJlptStudy.setCounterFilter('${cat.key}', this)">
                    ${cat.icon} ${cat.label}
                </button>
            `).join('');
        }

        // ── Render expression category filters ──
        const exprFilterBar = document.getElementById('exprFilterBar');
        if (exprFilterBar) {
            const exprCategories = [
                { key: 'all', label: 'All' },
                { key: 'greetings', label: 'Greetings' },
                { key: 'conversation', label: 'Conversation' },
                { key: 'questions', label: 'Questions' },
                { key: 'polite', label: 'Requests' },
                { key: 'daily', label: 'Daily Life' }
            ];
            exprFilterBar.innerHTML = exprCategories.map(cat => `
                <button class="filter-pill ${State.exprFilter === cat.key ? 'active' : ''}" 
                        onclick="SaiJlptStudy.setExprFilter('${cat.key}', this)">
                    ${cat.label}
                </button>
            `).join('');
        }

        // ── Render expanded counter table (1–10) ──
        if (tableBody) {
            const headerRow = `
                <tr>
                    <th style="width:140px;">Counter</th>
                    <th style="width:60px;">Number</th>
                    <th style="width:120px;">Japanese</th>
                    <th style="width:140px;">Romaji</th>
                    <th style="width:200px;">Pronunciation Notes</th>
                    <th style="width:140px;">Example</th>
                    <th style="width:140px;">Meaning</th>
                </tr>
            `;
            document.getElementById('countersTableHead').innerHTML = headerRow;

            const filteredCounters = State.counterFilter === 'all'
                ? COUNTER_DATA
                : COUNTER_DATA.filter(c => c.counterCategory === State.counterFilter);

            tableBody.innerHTML = filteredCounters.flatMap(counter => {
                const categoryHeader = `
                    <tr class="counter-category-header">
                        <td colspan="7" style="background: rgba(255, 107, 157, 0.15); color: var(--sakura-pink); font-weight: 800; font-size: 13px; letter-spacing: 1px; text-transform: uppercase; padding: 10px 14px;">
                            ${counter.counter} ${counter.counterReading} — ${counter.usage}
                        </td>
                    </tr>
                `;
                const rows = counter.numbers.map(entry => {
                    const isIrregular = entry.note ? 'irregular' : '';
                    const noteHtml = entry.note
                        ? `<span class="table-note">${entry.note}</span>`
                        : '';
                    return `
                        <tr class="${isIrregular}">
                            <td style="width:140px;">
                                <span class="table-counter-char">${counter.counter}</span>
                            </td>
                            <td style="width:60px; font-weight:700; color: var(--gold-light);">${entry.n}</td>
                            <td style="width:120px; font-size:18px; font-weight:800; color:#FAF7F2;">${entry.reading}</td>
                            <td style="width:140px; font-size:11px; color:var(--text-muted);">${entry.note || ''}</td>
                            <td style="width:200px; font-size:11px; color:var(--text-muted);">${noteHtml}</td>
                            <td style="width:140px; font-size:15px; font-weight:700; color:#FAF7F2;">${entry.example}</td>
                            <td style="width:140px; font-size:13px; color:#d8d5e2;">${entry.exampleMeaning}</td>
                        </tr>
                    `;
                }).join('');
                return categoryHeader + rows;
            }).join('');
        }

        // ── Render categorized expressions with View All ──
        if (!container || !EXPRESSIONS_DATA) return;

        const term = (searchInput ? searchInput.value : '').toLowerCase().trim();
        let filtered = EXPRESSIONS_DATA.filter(e =>
            (State.exprFilter === 'all' || e.cat === State.exprFilter) &&
            (!term ||
                e.ja.toLowerCase().includes(term) ||
                e.hiragana.toLowerCase().includes(term) ||
                e.romaji.toLowerCase().includes(term) ||
                e.meaning.toLowerCase().includes(term) ||
                e.context.toLowerCase().includes(term))
        );

        if (countBadge) countBadge.textContent = `${filtered.length} Expressions`;

        // Group by category
        const byCat = {};
        filtered.forEach(e => {
            if (!byCat[e.cat]) byCat[e.cat] = [];
            byCat[e.cat].push(e);
        });

        container.innerHTML = Object.entries(byCat).map(([catKey, items]) => {
            const isViewAll = State.exprViewAll.has(catKey);
            const showCount = isViewAll ? items.length : 5;
            const isMastered = items.every(e => !!State.vocabMastery[e.id]);
            return `
                <div class="expr-category-card">
                    <div class="expr-category-header">
                        <div class="expr-category-info">
                            <span class="expr-cat-icon">${CAT_ICONS[catKey]}</span>
                            <div>
                                <span class="expr-cat-title">${CAT_LABELS[catKey]}</span>
                                <span class="expr-cat-count">${items.length} expressions</span>
                            </div>
                        </div>
                        <button class="expr-view-all-btn" onclick="SaiJlptStudy.toggleViewAll('${catKey}', this)">
                            ${isViewAll ? 'Show Less' : 'View All'}
                        </button>
                    </div>
                    <div class="expr-items-grid">
                        ${items.slice(0, showCount).map((e, idx) => {
                            const isM = !!State.vocabMastery[e.id];
                            return `
                                <div class="expr-row">
                                    <span class="expr-row-number">${idx + 1}.</span>
                                    <span class="expr-row-japanese">${e.ja}</span>
                                    <span class="expr-row-romaji">${e.romaji}</span>
                                    <span class="expr-row-meaning">${e.meaning}</span>
                                    <span class="expr-row-audio">
                                        <button class="item-audio-btn" onclick="SaiJlptStudy.playAudio('${e.ja}', event)" title="Listen pronunciation">🔊</button>
                                        <button class="item-mastery-btn ${isM ? 'is-mastered' : ''}" onclick="SaiJlptStudy.toggleWordMastery(${e.id}, this)" style="margin-left:6px;">
                                            ${isM ? '✓' : '+ Master'}
                                        </button>
                                    </span>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            `;
        }).join('');
    }

    // ── COUNTER FILTER ────────────────────────────────────────────────
    function setCounterFilter(filter, btn) {
        State.counterFilter = filter;
        document.querySelectorAll('#counterFilterBar .filter-pill').forEach(b => {
            b.classList.remove('active');
        });
        if (btn) btn.classList.add('active');
        renderCountersSection();
    }

    // ── EXPRESSION FILTER ─────────────────────────────────────────────
    function setExprFilter(filter, btn) {
        State.exprFilter = filter;
        document.querySelectorAll('#exprFilterBar .filter-pill').forEach(b => {
            b.classList.remove('active');
        });
        if (btn) btn.classList.add('active');
        renderCountersSection();
    }

    // ── TOGGLE VIEW ALL ───────────────────────────────────────────────
    function toggleViewAll(catKey, btn) {
        if (State.exprViewAll.has(catKey)) {
            State.exprViewAll.delete(catKey);
            btn.textContent = 'View All';
        } else {
            State.exprViewAll.add(catKey);
            btn.textContent = 'Show Less';
        }
        renderCountersSection();
    }

    // 6. Listening Section
    function renderListeningSection() {
        const container = document.getElementById('listeningScenariosGrid');
        if (!container) return;

        container.innerHTML = LISTENING_SCENARIOS.map(s => {
            const isDone = State.listeningMastered.has(s.id);
            return `
                <div class="scenario-card">
                    <div class="scenario-card-header">
                        <span class="scenario-title">${s.title}</span>
                        <button class="scenario-audio-control" onclick="SaiJlptStudy.playAudio('${s.speakText.replace(/'/g, "\\'")}', event)">
                            🔊 Play Dialogue
                        </button>
                    </div>
                    <p style="color:var(--text-muted); font-size:12.5px; margin-bottom:12px;">${s.situation}</p>

                    <details style="margin-bottom:14px; cursor:pointer;">
                        <summary style="font-size:11.5px; font-weight:700; color:var(--sakura-pink); outline:none;">Toggle Japanese Transcript & Audio Script</summary>
                        <div class="scenario-transcript" style="margin-top:8px;">
                            <div style="font-weight:700; color:#fff; white-space:pre-line;">${s.dialogueJa}</div>
                            <div style="color:var(--sakura-pale); font-size:11.5px; white-space:pre-line; margin-top:6px;">${s.dialogueReading}</div>
                            <div style="color:var(--text-muted); font-size:12px; white-space:pre-line; margin-top:6px; font-style:italic;">${s.dialogueEn}</div>
                        </div>
                    </details>

                    <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.06); border-radius:10px; padding:12px 14px;">
                        <div style="font-size:12px; font-weight:700; color:#FAF7F2; margin-bottom:8px;">Comprehension Check: ${s.question}</div>
                        <div style="display:flex; flex-direction:column; gap:6px;">
                            ${s.options.map(opt => `
                                <button class="filter-pill" style="text-align:left; justify-content:flex-start;" onclick="SaiJlptStudy.checkListeningQuiz(this, '${s.id}', '${opt}', '${s.answer}')">
                                    ${opt}
                                </button>
                            `).join('')}
                        </div>
                        <div class="quiz-feedback" style="min-height:0; margin-top:8px;"></div>
                    </div>
                </div>
            `;
        }).join('');
    }

    function checkListeningQuiz(btn, sid, chosen, correct) {
        const wrap = btn.closest('div');
        const fb = wrap.parentElement.querySelector('.quiz-feedback');
        wrap.querySelectorAll('button').forEach(b => b.disabled = true);

        if (chosen === correct) {
            btn.style.background = 'rgba(94, 229, 158, 0.25)';
            btn.style.borderColor = 'var(--success)';
            btn.style.color = '#fff';
            fb.textContent = '✓ Correct answer!';
            fb.className = 'quiz-feedback correct';
            State.listeningMastered.add(sid);
            saveState();
            updateProgressUI();
            if (window.saiAudio) window.saiAudio.playCorrectSound();
        } else {
            btn.style.background = 'rgba(255, 111, 138, 0.25)';
            btn.style.borderColor = 'var(--danger)';
            btn.style.color = '#fff';
            fb.textContent = `✕ Incorrect. The answer is: "${correct}".`;
            fb.className = 'quiz-feedback wrong';
            if (window.saiAudio) window.saiAudio.playWrongSound();
        }
    }

    // 7. Practice Section
    function renderPracticeSection() {
        const container = document.getElementById('diagnosticQuestionsContainer');
        if (!container) return;

        container.innerHTML = DIAG_QUESTIONS.map((q, idx) => `
            <div class="diag-quiz-card">
                <div class="diag-q-text">${q.q}</div>
                <div class="diag-options-grid">
                    ${q.options.map(opt => `
                        <button class="diag-opt-btn" onclick="SaiJlptStudy.checkDiagnosticAnswer(this, ${idx}, '${opt}', '${q.answer}')">
                            ${opt}
                        </button>
                    `).join('')}
                </div>
                <div class="quiz-feedback" id="diagFb-${idx}" style="min-height:0; margin-top:10px;"></div>
            </div>
        `).join('');
    }

    let diagCorrect = 0;
    let diagAnswered = 0;

    function checkDiagnosticAnswer(btn, qIdx, chosen, correct) {
        const wrap = btn.closest('.diag-options-grid');
        const fb = document.getElementById('diagFb-' + qIdx);
        wrap.querySelectorAll('button').forEach(b => b.disabled = true);

        diagAnswered++;
        const isCorrect = chosen === correct;
        if (isCorrect) {
            diagCorrect++;
            btn.classList.add('correct');
            fb.textContent = '✓ Correct!';
            fb.className = 'quiz-feedback correct';
            if (window.saiAudio) window.saiAudio.playCorrectSound();
        } else {
            btn.classList.add('wrong');
            fb.textContent = `✕ Incorrect. Correct answer: "${correct}".`;
            fb.className = 'quiz-feedback wrong';
            if (window.saiAudio) window.saiAudio.playWrongSound();
        }

        if (diagAnswered === DIAG_QUESTIONS.length) {
            const finalScore = Math.round((diagCorrect / DIAG_QUESTIONS.length) * 100);
            State.practiceScore = Math.max(State.practiceScore, finalScore);
            saveState();
            updateProgressUI();
            const scoreDisplay = document.getElementById('diagFinalScoreDisplay');
            if (scoreDisplay) {
                scoreDisplay.style.display = 'block';
                scoreDisplay.innerHTML = `
                    <div style="font-size:20px; font-weight:800; color:#fff; margin-bottom:4px;">Diagnostic Drill Result: ${finalScore}%</div>
                    <p style="color:var(--text-muted); font-size:13px;">${finalScore >= 80 ? '🌸 Excellent readiness! You are well prepared for the JLPT N5.' : '🌱 Keep reinforcing vocabulary and grammar blueprints!'}</p>
                `;
            }
        }
    }

    // ── SEARCH & FILTER CONTROLS ──────────────────────────────────────
    function handleVocabSearch(val) {
        State.vocabSearchTerm = val;
        renderVocabSection();
    }

    function setVerbFilter(filterName, btn) {
        State.verbFilter = filterName;
        document.querySelectorAll('#verbFilterPills .filter-pill').forEach(p => p.classList.remove('active'));
        if (btn) btn.classList.add('active');
        renderVerbsSection();
    }

    function setAdjFilter(filterName, btn) {
        State.adjFilter = filterName;
        document.querySelectorAll('#adjFilterPills .filter-pill').forEach(p => p.classList.remove('active'));
        if (btn) btn.classList.add('active');
        renderAdjectivesSection();
    }

    // ── INITIALIZATION ────────────────────────────────────────────────
    function init() {
        loadState();
        updateProgressUI();

        // Listen for hash change for deep-linking
        window.addEventListener('hashchange', () => {
            const hash = window.location.hash.replace('#', '').toLowerCase();
            switchCategory(hash || 'all');
        });

        // Initial hash
        const initialHash = window.location.hash.replace('#', '').toLowerCase();
        switchCategory(initialHash || 'all');
    }

    // Public API
    const publicApi = {
        init: init,
        switchCategory: switchCategory,
        toggleWordMastery: toggleWordMastery,
        toggleGrammarMastery: toggleGrammarMastery,
        playAudio: playAudio,
        handleVocabSearch: handleVocabSearch,
        setVerbFilter: setVerbFilter,
        setAdjFilter: setAdjFilter,
        checkGrammarQuiz: checkGrammarQuiz,
        checkListeningQuiz: checkListeningQuiz,
        checkDiagnosticAnswer: checkDiagnosticAnswer,
        computeMetrics: computeMetrics,
        renderCountersSection: renderCountersSection,
        setCounterFilter: setCounterFilter,
        setExprFilter: setExprFilter,
        toggleViewAll: toggleViewAll,
        GRAMMAR_POINTS: GRAMMAR_POINTS,
        LISTENING_SCENARIOS: LISTENING_SCENARIOS,
        DIAG_QUESTIONS: DIAG_QUESTIONS
    };

    if (typeof window !== 'undefined') {
        window.SaiJlptStudy = publicApi;
        document.addEventListener('DOMContentLoaded', init);
    }
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = publicApi;
    }
})();
