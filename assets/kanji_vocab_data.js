/**
 * SaiKoto Kanji Vocabulary & Combinations Database
 * Pure curated JLPT N5 vocabulary, compound breakdowns, and natural sentences.
 */

const KANJI_VOCAB_DB = [
    {
        "id": "v-nihon",
        "word": "日本",
        "reading": "にほん",
        "romaji": "nihon",
        "meaning": "Japan",
        "jlpt": "N5",
        "category": "Places & Culture",
        "kanjiList": [
            "日",
            "本"
        ],
        "isCompound": true,
        "sentenceJa": "私は日本へ旅行したいです。",
        "sentenceReading": "わたしは にほんへ りょこうしたいです。",
        "sentenceEn": "I want to travel to Japan.",
        "breakdown": [
            {
                "kanji": "日",
                "meaning": "Sun / Day",
                "reading": "に"
            },
            {
                "kanji": "本",
                "meaning": "Origin / Book",
                "reading": "ほん"
            }
        ],
        "linguisticNote": "Historically 'origin of the sun' (where the sun rises from mainland Asia's vantage). Notice 日 softens phonetically from 'nichi' to 'ni'."
    },
    {
        "id": "v-nihongo",
        "word": "日本語",
        "reading": "にほんご",
        "romaji": "nihongo",
        "meaning": "Japanese language",
        "jlpt": "N5",
        "category": "Language & Study",
        "kanjiList": [
            "日",
            "本",
            "語"
        ],
        "isCompound": true,
        "sentenceJa": "毎日日本語を楽しく勉強しています。",
        "sentenceReading": "まいにち にほんごを たのしく べんきょうしています。",
        "sentenceEn": "I enjoy studying Japanese every day.",
        "breakdown": [
            {
                "kanji": "日",
                "meaning": "Sun / Day",
                "reading": "に"
            },
            {
                "kanji": "本",
                "meaning": "Origin",
                "reading": "ほん"
            },
            {
                "kanji": "語",
                "meaning": "Language / Speech",
                "reading": "ご"
            }
        ],
        "linguisticNote": "Formed systematically: 日本 (Japan) + 語 (language). Adding 語 to country names forms language names (e.g., 英語 = English, フランス語 = French)."
    },
    {
        "id": "v-gakkou",
        "word": "学校",
        "reading": "がっこう",
        "romaji": "gakkou",
        "meaning": "school",
        "jlpt": "N5",
        "category": "School & Learning",
        "kanjiList": [
            "学",
            "校"
        ],
        "isCompound": true,
        "sentenceJa": "毎朝八時に学校へ行きます。",
        "sentenceReading": "まいあさはちじに がっこうへ いきます。",
        "sentenceEn": "I go to school at 8 o'clock every morning.",
        "breakdown": [
            {
                "kanji": "学",
                "meaning": "Study / Learning",
                "reading": "がく"
            },
            {
                "kanji": "校",
                "meaning": "School / Facility",
                "reading": "こう"
            }
        ],
        "linguisticNote": "Combines 学 (study) and 校 (institution). The sound assimilates: 'gaku' + 'kou' merges into the geminate 'gakkou' (っ) for fluid pronunciation."
    },
    {
        "id": "v-densha",
        "word": "電車",
        "reading": "でんしゃ",
        "romaji": "densha",
        "meaning": "train (electric)",
        "jlpt": "N5",
        "category": "Travel & Transit",
        "kanjiList": [
            "電",
            "車"
        ],
        "isCompound": true,
        "sentenceJa": "電車に乗って秋葉原へ行きました。",
        "sentenceReading": "でんしゃに のって あきはばらへ いきました。",
        "sentenceEn": "I took the train to Akihabara.",
        "breakdown": [
            {
                "kanji": "電",
                "meaning": "Electricity",
                "reading": "でん"
            },
            {
                "kanji": "車",
                "meaning": "Vehicle / Cart",
                "reading": "しゃ"
            }
        ],
        "linguisticNote": "Literally 'electric vehicle'. Coined in the Meiji era as electric rail transport replaced steam locomotives and horse carts."
    },
    {
        "id": "v-sen-en",
        "word": "千円",
        "reading": "せんえん",
        "romaji": "sen'en",
        "meaning": "1,000 yen",
        "jlpt": "N5",
        "category": "Numbers & Money",
        "kanjiList": [
            "千",
            "円"
        ],
        "isCompound": true,
        "sentenceJa": "この本は千円でした。",
        "sentenceReading": "このほんは せんえんでした。",
        "sentenceEn": "This book cost 1,000 yen.",
        "breakdown": [
            {
                "kanji": "千",
                "meaning": "Thousand",
                "reading": "せん"
            },
            {
                "kanji": "円",
                "meaning": "Yen (Circle)",
                "reading": "えん"
            }
        ],
        "linguisticNote": "Combines the numeral 千 (thousand) with the Japanese currency unit 円 (yen, originally 'round/circle' from circular minted coinage)."
    },
    {
        "id": "v-sensei",
        "word": "先生",
        "reading": "せんせい",
        "romaji": "sensei",
        "meaning": "teacher, master, doctor",
        "jlpt": "N5",
        "category": "People & Society",
        "kanjiList": [
            "先",
            "生"
        ],
        "isCompound": true,
        "sentenceJa": "田中先生はとても優しいです。",
        "sentenceReading": "たなかせんせいは とても やさしいです。",
        "sentenceEn": "Tanaka-sensei is very kind.",
        "breakdown": [
            {
                "kanji": "先",
                "meaning": "Ahead / Before",
                "reading": "せん"
            },
            {
                "kanji": "生",
                "meaning": "Born / Life",
                "reading": "せい"
            }
        ],
        "linguisticNote": "Literally 'born before'. Culturally signifies someone who has walked the path of learning earlier, used as an honorific for educators and doctors."
    },
    {
        "id": "v-gakusei",
        "word": "学生",
        "reading": "がくせい",
        "romaji": "gakusei",
        "meaning": "student",
        "jlpt": "N5",
        "category": "School & Learning",
        "kanjiList": [
            "学",
            "生"
        ],
        "isCompound": true,
        "sentenceJa": "彼は東京の大学生です。",
        "sentenceReading": "かれは とうきょうの だいがくせいです。",
        "sentenceEn": "He is a university student in Tokyo.",
        "breakdown": [
            {
                "kanji": "学",
                "meaning": "Study",
                "reading": "がく"
            },
            {
                "kanji": "生",
                "meaning": "Person / Life",
                "reading": "せい"
            }
        ],
        "linguisticNote": "Combines 学 (study) + 生 (living being / person). Together it denotes one who is dedicated to learning."
    },
    {
        "id": "v-daigaku",
        "word": "大学",
        "reading": "だいがく",
        "romaji": "daigaku",
        "meaning": "university, college",
        "jlpt": "N5",
        "category": "School & Learning",
        "kanjiList": [
            "大",
            "学"
        ],
        "isCompound": true,
        "sentenceJa": "来年大学に入ります。",
        "sentenceReading": "らいねん だいがくに はいります。",
        "sentenceEn": "I will enter university next year.",
        "breakdown": [
            {
                "kanji": "大",
                "meaning": "Big / Great",
                "reading": "だい"
            },
            {
                "kanji": "学",
                "meaning": "Learning",
                "reading": "がく"
            }
        ],
        "linguisticNote": "Literally 'great learning', representing higher education beyond elementary (小学校) and secondary levels."
    },
    {
        "id": "v-tomodachi",
        "word": "友達",
        "reading": "ともだち",
        "romaji": "tomodachi",
        "meaning": "friend, companion",
        "jlpt": "N5",
        "category": "People & Society",
        "kanjiList": [
            "友"
        ],
        "isCompound": false,
        "sentenceJa": "週末に友達とお茶を飲みました。",
        "sentenceReading": "しゅうまつに ともだちと おちゃを のみました。",
        "sentenceEn": "I drank tea with my friend on the weekend.",
        "breakdown": [
            {
                "kanji": "友",
                "meaning": "Friend",
                "reading": "とも"
            }
        ],
        "linguisticNote": "達 (dachi) was originally a pluralizing suffix that became permanently fused to singular 'friend' in modern standard Japanese."
    },
    {
        "id": "v-fubo",
        "word": "父母",
        "reading": "ふぼ",
        "romaji": "fubo",
        "meaning": "parents, father and mother",
        "jlpt": "N5",
        "category": "People & Society",
        "kanjiList": [
            "父",
            "母"
        ],
        "isCompound": true,
        "sentenceJa": "父母に感謝の手紙を書きました。",
        "sentenceReading": "ふぼに かんしゃの てがみを かきました。",
        "sentenceEn": "I wrote a letter of gratitude to my parents.",
        "breakdown": [
            {
                "kanji": "父",
                "meaning": "Father",
                "reading": "ふ"
            },
            {
                "kanji": "母",
                "meaning": "Mother",
                "reading": "ぼ"
            }
        ],
        "linguisticNote": "Sino-Japanese compound uniting the on'yomi of 父 (fu) and 母 (bo) into a formal compound for parents."
    },
    {
        "id": "v-gaikoku",
        "word": "外国",
        "reading": "がいこく",
        "romaji": "gaikoku",
        "meaning": "foreign country",
        "jlpt": "N5",
        "category": "Places & Culture",
        "kanjiList": [
            "外",
            "国"
        ],
        "isCompound": true,
        "sentenceJa": "外国の文化に興味があります。",
        "sentenceReading": "がいこくの ぶんかに きょうみが あります。",
        "sentenceEn": "I am interested in foreign culture.",
        "breakdown": [
            {
                "kanji": "外",
                "meaning": "Outside / Exterior",
                "reading": "がい"
            },
            {
                "kanji": "国",
                "meaning": "Country / Nation",
                "reading": "こく"
            }
        ],
        "linguisticNote": "Literally 'outside nation', designating any land beyond one's borders."
    },
    {
        "id": "v-gaikokujin",
        "word": "外国人",
        "reading": "がいこくじん",
        "romaji": "gaikokujin",
        "meaning": "foreigner, foreign citizen",
        "jlpt": "N5",
        "category": "People & Society",
        "kanjiList": [
            "外",
            "国",
            "人"
        ],
        "isCompound": true,
        "sentenceJa": "たくさんの外国人が京都を訪れます。",
        "sentenceReading": "たくさんの がいこくじんが きょうとを おとずれます。",
        "sentenceEn": "Many foreigners visit Kyoto.",
        "breakdown": [
            {
                "kanji": "外",
                "meaning": "Outside",
                "reading": "がい"
            },
            {
                "kanji": "国",
                "meaning": "Country",
                "reading": "こく"
            },
            {
                "kanji": "人",
                "meaning": "Person",
                "reading": "じん"
            }
        ],
        "linguisticNote": "Formed of 外国 (foreign country) + 人 (person, on'yomi 'jin' used for nationality)."
    },
    {
        "id": "v-kyou",
        "word": "今日",
        "reading": "きょう",
        "romaji": "kyou",
        "meaning": "today",
        "jlpt": "N5",
        "category": "Time & Calendar",
        "kanjiList": [
            "今",
            "日"
        ],
        "isCompound": true,
        "sentenceJa": "今日はとても良い天気ですね。",
        "sentenceReading": "きょうは とても よいてんきですね。",
        "sentenceEn": "Today is very pleasant weather, isn't it?",
        "breakdown": [
            {
                "kanji": "今",
                "meaning": "Now / Present",
                "reading": "きょう"
            },
            {
                "kanji": "日",
                "meaning": "Day",
                "reading": "（熟字訓）"
            }
        ],
        "linguisticNote": "A classic 'Jukujikun' (熟字訓): the entire compound 今 + 日 is assigned the native Japanese reading 'kyou', rather than taking regular individual on'yomi."
    },
    {
        "id": "v-mainichi",
        "word": "毎日",
        "reading": "まいにち",
        "romaji": "mainichi",
        "meaning": "every day",
        "jlpt": "N5",
        "category": "Time & Calendar",
        "kanjiList": [
            "毎",
            "日"
        ],
        "isCompound": true,
        "sentenceJa": "毎日日本語の漢字を練習します。",
        "sentenceReading": "まいにち にほんごの かんじを れんしゅうします。",
        "sentenceEn": "I practice Japanese kanji every day.",
        "breakdown": [
            {
                "kanji": "毎",
                "meaning": "Every",
                "reading": "まい"
            },
            {
                "kanji": "日",
                "meaning": "Day",
                "reading": "にち"
            }
        ],
        "linguisticNote": "Predictable on'yomi compound: 毎 (mai = every) + 日 (nichi = day)."
    },
    {
        "id": "v-jikan",
        "word": "時間",
        "reading": "じかん",
        "romaji": "jikan",
        "meaning": "time, hours duration",
        "jlpt": "N5",
        "category": "Time & Calendar",
        "kanjiList": [
            "時",
            "間"
        ],
        "isCompound": true,
        "sentenceJa": "日本語を勉強する時間が欲しいです。",
        "sentenceReading": "にほんごを べんきょうする じかんが ほしいです。",
        "sentenceEn": "I want time to study Japanese.",
        "breakdown": [
            {
                "kanji": "時",
                "meaning": "Time / Hour",
                "reading": "じ"
            },
            {
                "kanji": "間",
                "meaning": "Interval / Space",
                "reading": "かん"
            }
        ],
        "linguisticNote": "Combines 時 (hour) + 間 (interval), expressing both abstract time and measurable durations (e.g., 二時間 = 2 hours)."
    },
    {
        "id": "v-gozen",
        "word": "午前",
        "reading": "ごぜん",
        "romaji": "gozen",
        "meaning": "morning, A.M.",
        "jlpt": "N5",
        "category": "Time & Calendar",
        "kanjiList": [
            "午",
            "前"
        ],
        "isCompound": true,
        "sentenceJa": "午前九時にミーティングがあります。",
        "sentenceReading": "ごぜんくじに ミーティングが あります。",
        "sentenceEn": "I have a meeting at 9:00 A.M.",
        "breakdown": [
            {
                "kanji": "午",
                "meaning": "Noon",
                "reading": "ご"
            },
            {
                "kanji": "前",
                "meaning": "Before / Front",
                "reading": "ぜん"
            }
        ],
        "linguisticNote": "Literally 'before noon' (午 = noon meridian, 前 = before), the exact equivalent of Ante Meridiem (A.M.)."
    },
    {
        "id": "v-gogo",
        "word": "午後",
        "reading": "ごご",
        "romaji": "gogo",
        "meaning": "afternoon, P.M.",
        "jlpt": "N5",
        "category": "Time & Calendar",
        "kanjiList": [
            "午",
            "後"
        ],
        "isCompound": true,
        "sentenceJa": "午後から雨が降るそうです。",
        "sentenceReading": "ごごから あめが ふるそうです。",
        "sentenceEn": "It is said to rain from the afternoon.",
        "breakdown": [
            {
                "kanji": "午",
                "meaning": "Noon",
                "reading": "ご"
            },
            {
                "kanji": "後",
                "meaning": "After / Behind",
                "reading": "ご"
            }
        ],
        "linguisticNote": "Literally 'after noon' (Post Meridiem). Both characters share clean on'yomi readings."
    },
    {
        "id": "v-suiyoubi",
        "word": "水曜日",
        "reading": "すいようび",
        "romaji": "suiyoubi",
        "meaning": "Wednesday",
        "jlpt": "N5",
        "category": "Time & Calendar",
        "kanjiList": [
            "水",
            "日"
        ],
        "isCompound": true,
        "sentenceJa": "水曜日に図書館へ行きます。",
        "sentenceReading": "すいようびに としょかんへ いきます。",
        "sentenceEn": "I go to the library on Wednesday.",
        "breakdown": [
            {
                "kanji": "水",
                "meaning": "Water",
                "reading": "すい"
            },
            {
                "kanji": "日",
                "meaning": "Day",
                "reading": "び"
            }
        ],
        "linguisticNote": "Japanese days of the week correspond to the seven celestial luminaries; Wednesday is the Water Star (Mercury 水星)."
    },
    {
        "id": "v-konshuu",
        "word": "今週",
        "reading": "こんしゅう",
        "romaji": "konshuu",
        "meaning": "this week",
        "jlpt": "N5",
        "category": "Time & Calendar",
        "kanjiList": [
            "今",
            "週"
        ],
        "isCompound": true,
        "sentenceJa": "今週はとても忙しいです。",
        "sentenceReading": "こんしゅうは とても いそがしいです。",
        "sentenceEn": "I am very busy this week.",
        "breakdown": [
            {
                "kanji": "今",
                "meaning": "Now / Present",
                "reading": "こん"
            },
            {
                "kanji": "週",
                "meaning": "Week",
                "reading": "しゅう"
            }
        ],
        "linguisticNote": "Straightforward on'yomi pair: 今 (kon = current) + 週 (shuu = week)."
    },
    {
        "id": "v-kotoshi",
        "word": "今年",
        "reading": "ことし",
        "romaji": "kotoshi",
        "meaning": "this year",
        "jlpt": "N5",
        "category": "Time & Calendar",
        "kanjiList": [
            "今",
            "年"
        ],
        "isCompound": true,
        "sentenceJa": "今年日本へ行く予定です。",
        "sentenceReading": "ことし にほんへ いく よていです。",
        "sentenceEn": "I plan to go to Japan this year.",
        "breakdown": [
            {
                "kanji": "今",
                "meaning": "Now",
                "reading": "こ"
            },
            {
                "kanji": "年",
                "meaning": "Year",
                "reading": "とし"
            }
        ],
        "linguisticNote": "Native Japanese compound word (和語): 今 (ko) + 年 (toshi = year) blending into 'kotoshi'."
    },
    {
        "id": "v-denwa",
        "word": "電話",
        "reading": "でんわ",
        "romaji": "denwa",
        "meaning": "telephone, phone call",
        "jlpt": "N5",
        "category": "Daily Life & Tech",
        "kanjiList": [
            "電",
            "話"
        ],
        "isCompound": true,
        "sentenceJa": "夜八時に母に電話をかけました。",
        "sentenceReading": "よるはちじに ははに でんわを かけました。",
        "sentenceEn": "I made a phone call to my mother at 8:00 P.M.",
        "breakdown": [
            {
                "kanji": "電",
                "meaning": "Electricity",
                "reading": "でん"
            },
            {
                "kanji": "話",
                "meaning": "Talk / Speech",
                "reading": "わ"
            }
        ],
        "linguisticNote": "Literally 'electric talk / electric speech', coined in modern Japan to describe voice transmission across electric wires."
    },
    {
        "id": "v-shinbun",
        "word": "新聞",
        "reading": "しんぶん",
        "romaji": "shinbun",
        "meaning": "newspaper",
        "jlpt": "N5",
        "category": "Daily Life & Tech",
        "kanjiList": [
            "新",
            "聞"
        ],
        "isCompound": true,
        "sentenceJa": "父は毎朝新聞を読みます。",
        "sentenceReading": "ちちは まいあさ しんぶんを よみます。",
        "sentenceEn": "My father reads the newspaper every morning.",
        "breakdown": [
            {
                "kanji": "新",
                "meaning": "New",
                "reading": "しん"
            },
            {
                "kanji": "聞",
                "meaning": "Hear / News",
                "reading": "ぶん"
            }
        ],
        "linguisticNote": "Literally 'newly heard (tidings)'. Do not assume it means audio; in modern Japanese it specifically means printed newspaper."
    },
    {
        "id": "v-dokusho",
        "word": "読書",
        "reading": "どくしょ",
        "romaji": "dokusho",
        "meaning": "reading books",
        "jlpt": "N5",
        "category": "School & Learning",
        "kanjiList": [
            "読",
            "書"
        ],
        "isCompound": true,
        "sentenceJa": "私の趣味は休日の読書です。",
        "sentenceReading": "わたしの しゅみは きゅうじつの どくしょです。",
        "sentenceEn": "My hobby is reading books on holidays.",
        "breakdown": [
            {
                "kanji": "読",
                "meaning": "Read",
                "reading": "どく"
            },
            {
                "kanji": "書",
                "meaning": "Book / Writing",
                "reading": "しょ"
            }
        ],
        "linguisticNote": "Verb-object compound: 読 (read) + 書 (writings/books). A formal and literary noun for the practice of reading."
    },
    {
        "id": "v-tenki",
        "word": "天気",
        "reading": "てんき",
        "romaji": "tenki",
        "meaning": "weather",
        "jlpt": "N5",
        "category": "Nature & Weather",
        "kanjiList": [
            "天",
            "気"
        ],
        "isCompound": true,
        "sentenceJa": "あしたの天気はどうですか。",
        "sentenceReading": "あしたの てんきは どうですか。",
        "sentenceEn": "How is tomorrow's weather?",
        "breakdown": [
            {
                "kanji": "天",
                "meaning": "Heaven / Sky",
                "reading": "てん"
            },
            {
                "kanji": "気",
                "meaning": "Spirit / Atmosphere",
                "reading": "き"
            }
        ],
        "linguisticNote": "Literally 'atmosphere of heaven'. 気 denotes atmosphere, mood, or energy in Japanese philosophy."
    },
    {
        "id": "v-iriguchi",
        "word": "入口",
        "reading": "いりぐち",
        "romaji": "iriguchi",
        "meaning": "entrance",
        "jlpt": "N5",
        "category": "Travel & Transit",
        "kanjiList": [
            "入",
            "口"
        ],
        "isCompound": true,
        "sentenceJa": "駅の入口で待ち合わせましょう。",
        "sentenceReading": "えきの いりぐちで まちあわせましょう。",
        "sentenceEn": "Let's meet up at the station entrance.",
        "breakdown": [
            {
                "kanji": "入",
                "meaning": "Enter",
                "reading": "いり"
            },
            {
                "kanji": "口",
                "meaning": "Mouth / Opening",
                "reading": "ぐち"
            }
        ],
        "linguisticNote": "Combines kun'yomi: 入 (iri = entering) + 口 (kuchi = opening), with rendaku voicing kuchi -> guchi."
    },
    {
        "id": "v-deguchi",
        "word": "出口",
        "reading": "でぐち",
        "romaji": "deguchi",
        "meaning": "exit",
        "jlpt": "N5",
        "category": "Travel & Transit",
        "kanjiList": [
            "出",
            "口"
        ],
        "isCompound": true,
        "sentenceJa": "非常出口はあちらです。",
        "sentenceReading": "ひじょうでぐちは あちらです。",
        "sentenceEn": "The emergency exit is over there.",
        "breakdown": [
            {
                "kanji": "出",
                "meaning": "Exit / Leave",
                "reading": "で"
            },
            {
                "kanji": "口",
                "meaning": "Mouth / Opening",
                "reading": "ぐち"
            }
        ],
        "linguisticNote": "Counterpart of 入口: 出 (de = leaving) + 口 (opening), with rendaku voicing on 'kuchi' -> 'guchi'."
    },
    {
        "id": "v-jouzu",
        "word": "上手",
        "reading": "じょうず",
        "romaji": "jouzu",
        "meaning": "skillful, good at",
        "jlpt": "N5",
        "category": "Expressions & Modifiers",
        "kanjiList": [
            "上",
            "手"
        ],
        "isCompound": true,
        "sentenceJa": "日本語の発音がとても上手ですね。",
        "sentenceReading": "にほんごの はつおんが とても じょうずですね。",
        "sentenceEn": "Your Japanese pronunciation is very good!",
        "breakdown": [
            {
                "kanji": "上",
                "meaning": "Upper / Above",
                "reading": "じょう"
            },
            {
                "kanji": "手",
                "meaning": "Hand",
                "reading": "ず"
            }
        ],
        "linguisticNote": "Metaphorical idiom: literally 'upper hand'. Represents elevated mastery or skill rather than physical hand height."
    },
    {
        "id": "v-heta",
        "word": "下手",
        "reading": "へた",
        "romaji": "heta",
        "meaning": "unskillful, poor at",
        "jlpt": "N5",
        "category": "Expressions & Modifiers",
        "kanjiList": [
            "下",
            "手"
        ],
        "isCompound": true,
        "sentenceJa": "私は料理がまだ下手です。",
        "sentenceReading": "わたしは りょうりが まだ へたです。",
        "sentenceEn": "I am still poor at cooking.",
        "breakdown": [
            {
                "kanji": "下",
                "meaning": "Lower / Below",
                "reading": "へ"
            },
            {
                "kanji": "手",
                "meaning": "Hand",
                "reading": "た"
            }
        ],
        "linguisticNote": "Antonym of 上手. An idiomatic reading (ateji/jukujikun) meaning unpracticed or clumsy, not literal 'lower hand'."
    },
    {
        "id": "v-kaimono",
        "word": "買い物",
        "reading": "かいもの",
        "romaji": "kaimono",
        "meaning": "shopping",
        "jlpt": "N5",
        "category": "Daily Life & Tech",
        "kanjiList": [
            "買"
        ],
        "isCompound": false,
        "sentenceJa": "日曜日にデパートへ買い物に行きます。",
        "sentenceReading": "にちようびに デパートへ かいものに いきます。",
        "sentenceEn": "I go shopping at the department store on Sunday.",
        "breakdown": [
            {
                "kanji": "買",
                "meaning": "Buy",
                "reading": "かい"
            }
        ],
        "linguisticNote": "Combines 買い (buying) + 物 (things/items). Literally 'buying things'."
    },
    {
        "id": "v-hanami",
        "word": "花見",
        "reading": "はなみ",
        "romaji": "hanami",
        "meaning": "cherry blossom viewing",
        "jlpt": "N5",
        "category": "Places & Culture",
        "kanjiList": [
            "花",
            "見"
        ],
        "isCompound": true,
        "sentenceJa": "春に公園で花見をしました。",
        "sentenceReading": "はるに こうえんで はなみを しました。",
        "sentenceEn": "We did cherry blossom viewing in the park in spring.",
        "breakdown": [
            {
                "kanji": "花",
                "meaning": "Flower",
                "reading": "はな"
            },
            {
                "kanji": "見",
                "meaning": "Viewing / See",
                "reading": "み"
            }
        ],
        "linguisticNote": "A beloved cultural tradition: 花 (flower, culturally implied sakura) + 見 (viewing)."
    },
    {
        "id": "v-kyuujitsu",
        "word": "休日",
        "reading": "きゅうじつ",
        "romaji": "kyuujitsu",
        "meaning": "holiday, day off",
        "jlpt": "N5",
        "category": "Time & Calendar",
        "kanjiList": [
            "休",
            "日"
        ],
        "isCompound": true,
        "sentenceJa": "次の休日は海に行きたいです。",
        "sentenceReading": "つぎの きゅうじつは うみに いきたいです。",
        "sentenceEn": "I want to go to the sea on my next day off.",
        "breakdown": [
            {
                "kanji": "休",
                "meaning": "Rest",
                "reading": "きゅう"
            },
            {
                "kanji": "日",
                "meaning": "Day",
                "reading": "じつ"
            }
        ],
        "linguisticNote": "Formal on'yomi compound: 休 (rest/pause) + 日 (day), distinct from casual 'yasumi'."
    },
    {
        "id": "v-toukyou",
        "word": "東京",
        "reading": "とうきょう",
        "romaji": "toukyou",
        "meaning": "Tokyo (Eastern Capital)",
        "jlpt": "N5",
        "category": "Places & Culture",
        "kanjiList": [
            "東",
            "京"
        ],
        "isCompound": true,
        "sentenceJa": "東京駅はとても広いです。",
        "sentenceReading": "とうきょうえきは とても ひろいです。",
        "sentenceEn": "Tokyo station is very spacious.",
        "breakdown": [
            {
                "kanji": "東",
                "meaning": "East",
                "reading": "とう"
            },
            {
                "kanji": "京",
                "meaning": "Capital",
                "reading": "きょう"
            }
        ],
        "linguisticNote": "Literally 'Eastern Capital'. Named in 1868 when the imperial capital moved east from Kyoto (western capital)."
    },
    {
        "id": "v-kyouto",
        "word": "京都",
        "reading": "きょうと",
        "romaji": "kyouto",
        "meaning": "Kyoto (Capital City)",
        "jlpt": "N5",
        "category": "Places & Culture",
        "kanjiList": [
            "京"
        ],
        "isCompound": false,
        "sentenceJa": "京都には古いお寺がたくさんあります。",
        "sentenceReading": "きょうとには ふるい おてらが たくさん あります。",
        "sentenceEn": "There are many ancient temples in Kyoto.",
        "breakdown": [
            {
                "kanji": "京",
                "meaning": "Capital",
                "reading": "きょう"
            }
        ],
        "linguisticNote": "Literally 'capital city' (京 + 都). Kyoto served as Japan's imperial capital for over a millennium (794–1868)."
    },
    {
        "id": "v-namae",
        "word": "名前",
        "reading": "なまえ",
        "romaji": "namae",
        "meaning": "name",
        "jlpt": "N5",
        "category": "People & Society",
        "kanjiList": [
            "名",
            "前"
        ],
        "isCompound": true,
        "sentenceJa": "お名前をここに書いてください。",
        "sentenceReading": "おなまえを ここに かいてください。",
        "sentenceEn": "Please write your name here.",
        "breakdown": [
            {
                "kanji": "名",
                "meaning": "Name",
                "reading": "な"
            },
            {
                "kanji": "前",
                "meaning": "Front / Face",
                "reading": "まえ"
            }
        ],
        "linguisticNote": "Formed of 名 (identity/name) + 前 (standing before/surface). Represents one's registered or addressed identity."
    },
    {
        "id": "v-genki",
        "word": "元気",
        "reading": "げんき",
        "romaji": "genki",
        "meaning": "healthy, full of vitality",
        "jlpt": "N5",
        "category": "Expressions & Modifiers",
        "kanjiList": [
            "元",
            "気"
        ],
        "isCompound": true,
        "sentenceJa": "お元気ですか。はい、元気です！",
        "sentenceReading": "おげんきですか。はい、げんきです！",
        "sentenceEn": "How are you? Yes, I'm doing great!",
        "breakdown": [
            {
                "kanji": "元",
                "meaning": "Origin / Base",
                "reading": "げん"
            },
            {
                "kanji": "気",
                "meaning": "Spirit / Vital Energy",
                "reading": "き"
            }
        ],
        "linguisticNote": "Literally 'original spirit/vital energy'. In traditional thought, being 'genki' means having your life energy in its pure natural balance."
    },
    {
        "id": "v-jidousha",
        "word": "自動車",
        "reading": "じどうしゃ",
        "romaji": "jidousha",
        "meaning": "automobile, motorcar",
        "jlpt": "N5",
        "category": "Travel & Transit",
        "kanjiList": [
            "車"
        ],
        "isCompound": true,
        "sentenceJa": "日本の自動車は世界中で人気です。",
        "sentenceReading": "にほんの じどうしゃは せかいじゅうで にんきです。",
        "sentenceEn": "Japanese automobiles are popular worldwide.",
        "breakdown": [
            {
                "kanji": "車",
                "meaning": "Vehicle",
                "reading": "しゃ"
            }
        ],
        "linguisticNote": "Literally 'self-moving vehicle' (自 self + 動 move + 車 carriage). Contrast with 電車 (electric train)."
    },
    {
        "id": "v-hito",
        "word": "人",
        "reading": "ひと",
        "romaji": "hito",
        "meaning": "person, human",
        "jlpt": "N5",
        "category": "People & Society",
        "kanjiList": [
            "人"
        ],
        "isCompound": false,
        "sentenceJa": "あの人は誰ですか。",
        "sentenceReading": "あのひとは だれですか。",
        "sentenceEn": "Who is that person?",
        "breakdown": [
            {
                "kanji": "人",
                "meaning": "Person",
                "reading": "ひと"
            }
        ],
        "linguisticNote": "Native Kun'yomi for a person. In compounds it switches to 'jin' (nationality) or 'nin' (counter for people)."
    },
    {
        "id": "v-hon",
        "word": "本",
        "reading": "ほん",
        "romaji": "hon",
        "meaning": "book",
        "jlpt": "N5",
        "category": "School & Learning",
        "kanjiList": [
            "本"
        ],
        "isCompound": false,
        "sentenceJa": "面白い本を読みました。",
        "sentenceReading": "おもしろい ほんを よみました。",
        "sentenceEn": "I read an interesting book.",
        "breakdown": [
            {
                "kanji": "本",
                "meaning": "Book / Origin",
                "reading": "ほん"
            }
        ],
        "linguisticNote": "Originally meant root/origin (wood tree with mark at bottom); later extended to paper books/scrolls."
    },
    {
        "id": "v-mizu",
        "word": "水",
        "reading": "みず",
        "romaji": "mizu",
        "meaning": "water (cool/fresh)",
        "jlpt": "N5",
        "category": "Nature & Weather",
        "kanjiList": [
            "水"
        ],
        "isCompound": false,
        "sentenceJa": "冷たい水を一杯ください。",
        "sentenceReading": "つめたい みずを いっぱいください。",
        "sentenceEn": "Please give me a glass of cold water.",
        "breakdown": [
            {
                "kanji": "水",
                "meaning": "Water",
                "reading": "みず"
            }
        ],
        "linguisticNote": "Refers specifically to fresh, cold, or room-temperature water. Hot water is 湯 (おゆ)."
    },
    {
        "id": "v-hi",
        "word": "火",
        "reading": "ひ",
        "romaji": "hi",
        "meaning": "fire, flame",
        "jlpt": "N5",
        "category": "Nature & Weather",
        "kanjiList": [
            "火"
        ],
        "isCompound": false,
        "sentenceJa": "キャンプで火をつけました。",
        "sentenceReading": "キャンプで ひを つけました。",
        "sentenceEn": "We lit a fire at the camp.",
        "breakdown": [
            {
                "kanji": "火",
                "meaning": "Fire",
                "reading": "ひ"
            }
        ],
        "linguisticNote": "Native Kun'yomi. The On'yomi is 'ka' as seen in 火曜日 (Tuesday) and 火山 (volcano)."
    },
    {
        "id": "v-yama",
        "word": "山",
        "reading": "やま",
        "romaji": "yama",
        "meaning": "mountain",
        "jlpt": "N5",
        "category": "Nature & Weather",
        "kanjiList": [
            "山"
        ],
        "isCompound": false,
        "sentenceJa": "週末に富士山を見ました。",
        "sentenceReading": "しゅうまつに ふじさんを みました。",
        "sentenceEn": "I saw Mount Fuji over the weekend.",
        "breakdown": [
            {
                "kanji": "山",
                "meaning": "Mountain",
                "reading": "やま"
            }
        ],
        "linguisticNote": "Pictograph representing three mountain peaks. In proper mountain names, the on'yomi 'san' or 'zan' is customary (富士山 = Fujisan)."
    },
    {
        "id": "v-kawa",
        "word": "川",
        "reading": "かわ",
        "romaji": "kawa",
        "meaning": "river, stream",
        "jlpt": "N5",
        "category": "Nature & Weather",
        "kanjiList": [
            "川"
        ],
        "isCompound": false,
        "sentenceJa": "きれいな川で魚が泳いでいます。",
        "sentenceReading": "きれいな かわで さかなが およいでいます。",
        "sentenceEn": "Fish are swimming in the clear river.",
        "breakdown": [
            {
                "kanji": "川",
                "meaning": "River",
                "reading": "かわ"
            }
        ],
        "linguisticNote": "Depicts flowing streams of water between two riverbanks. Often voices to 'gawa' in river names (鴨川 = Kamogawa)."
    },
    {
        "id": "v-sakana",
        "word": "魚",
        "reading": "さかな",
        "romaji": "sakana",
        "meaning": "fish",
        "jlpt": "N5",
        "category": "Nature & Weather",
        "kanjiList": [
            "魚"
        ],
        "isCompound": false,
        "sentenceJa": "昨日の晩ごはんに魚を食べました。",
        "sentenceReading": "きのうの ばんごはんに さかなを たべました。",
        "sentenceEn": "I ate fish for dinner yesterday.",
        "breakdown": [
            {
                "kanji": "魚",
                "meaning": "Fish",
                "reading": "さかな"
            }
        ],
        "linguisticNote": "Pictograph of a fish head, scales, and tail fin. The ancient reading was 'uo'."
    },
    {
        "id": "v-inu",
        "word": "犬",
        "reading": "いぬ",
        "romaji": "inu",
        "meaning": "dog",
        "jlpt": "N5",
        "category": "Nature & Weather",
        "kanjiList": [
            "犬"
        ],
        "isCompound": false,
        "sentenceJa": "公園で犬と散歩しました。",
        "sentenceReading": "こうえんで いぬと さんぽしました。",
        "sentenceEn": "I took a walk with my dog in the park.",
        "breakdown": [
            {
                "kanji": "犬",
                "meaning": "Dog",
                "reading": "いぬ"
            }
        ],
        "linguisticNote": "Pictograph of a dog standing with its tail curled up (represented by the dot on top-right)."
    },
    {
        "id": "v-neko",
        "word": "猫",
        "reading": "ねこ",
        "romaji": "neko",
        "meaning": "cat",
        "jlpt": "N5",
        "category": "Nature & Weather",
        "kanjiList": [
            "猫"
        ],
        "isCompound": false,
        "sentenceJa": "あそこに可愛い猫がいます。",
        "sentenceReading": "あそこに かわいい ねこが います。",
        "sentenceEn": "There is a cute cat over there.",
        "breakdown": [
            {
                "kanji": "猫",
                "meaning": "Cat",
                "reading": "ねこ"
            }
        ],
        "linguisticNote": "Features the animal/beast radical 犭 plus 苗 (representing seedlings or purring sounds)."
    },
    {
        "id": "v-taberu",
        "word": "食べる",
        "reading": "たべる",
        "romaji": "taberu",
        "meaning": "to eat",
        "jlpt": "N5",
        "category": "Actions & Verbs",
        "kanjiList": [
            "食"
        ],
        "isCompound": false,
        "sentenceJa": "朝ごはんにトーストを食べます。",
        "sentenceReading": "あさごはんに トーストを たべます。",
        "sentenceEn": "I eat toast for breakfast.",
        "breakdown": [
            {
                "kanji": "食",
                "meaning": "Eat / Food",
                "reading": "た"
            }
        ],
        "linguisticNote": "Ichidan verb. The kanji 食 covers the stem 'ta-', while '-beru' is okurigana written in hiragana."
    },
    {
        "id": "v-nomu",
        "word": "飲む",
        "reading": "のむ",
        "romaji": "nomu",
        "meaning": "to drink",
        "jlpt": "N5",
        "category": "Actions & Verbs",
        "kanjiList": [
            "飲"
        ],
        "isCompound": false,
        "sentenceJa": "温かい緑茶を飲みました。",
        "sentenceReading": "あたたかい りょくちゃを のみました。",
        "sentenceEn": "I drank warm green tea.",
        "breakdown": [
            {
                "kanji": "飲",
                "meaning": "Drink",
                "reading": "の"
            }
        ],
        "linguisticNote": "Godan verb with stem 'no-' in kanji and '-mu' as okurigana."
    },
    {
        "id": "v-miru",
        "word": "見る",
        "reading": "みる",
        "romaji": "miru",
        "meaning": "to see, to watch, to look",
        "jlpt": "N5",
        "category": "Actions & Verbs",
        "kanjiList": [
            "見"
        ],
        "isCompound": false,
        "sentenceJa": "夜に日本の映画を見ます。",
        "sentenceReading": "よるに にほんの えいがを みます。",
        "sentenceEn": "I watch Japanese movies at night.",
        "breakdown": [
            {
                "kanji": "見",
                "meaning": "See",
                "reading": "み"
            }
        ],
        "linguisticNote": "Depicts a prominent eye (目) sitting atop human walking legs (儿)."
    },
    {
        "id": "v-kiku",
        "word": "聞く",
        "reading": "きく",
        "romaji": "kiku",
        "meaning": "to hear, to listen, to ask",
        "jlpt": "N5",
        "category": "Actions & Verbs",
        "kanjiList": [
            "聞"
        ],
        "isCompound": false,
        "sentenceJa": "日本の音楽を聞くのが好きです。",
        "sentenceReading": "にほんの おんがくを きくのが すきです。",
        "sentenceEn": "I like listening to Japanese music.",
        "breakdown": [
            {
                "kanji": "聞",
                "meaning": "Hear / Listen",
                "reading": "き"
            }
        ],
        "linguisticNote": "Pictorially illustrates an ear (耳) positioned inside a gateway (門) to listen attentively."
    },
    {
        "id": "v-hanasu",
        "word": "話す",
        "reading": "はなす",
        "romaji": "hanasu",
        "meaning": "to speak, to talk",
        "jlpt": "N5",
        "category": "Actions & Verbs",
        "kanjiList": [
            "話"
        ],
        "isCompound": false,
        "sentenceJa": "先生と日本語で話しました。",
        "sentenceReading": "せんせいと にほんごで はなしました。",
        "sentenceEn": "I spoke with the teacher in Japanese.",
        "breakdown": [
            {
                "kanji": "話",
                "meaning": "Talk / Speech",
                "reading": "はな"
            }
        ],
        "linguisticNote": "Features the speech radical 言 on the left and 舌 (tongue) on the right."
    },
    {
        "id": "v-yomu",
        "word": "読む",
        "reading": "よむ",
        "romaji": "yomu",
        "meaning": "to read",
        "jlpt": "N5",
        "category": "Actions & Verbs",
        "kanjiList": [
            "読"
        ],
        "isCompound": false,
        "sentenceJa": "毎日漢字の本を読みます。",
        "sentenceReading": "まいにち かんじの ほんを よみます。",
        "sentenceEn": "I read kanji books every day.",
        "breakdown": [
            {
                "kanji": "読",
                "meaning": "Read",
                "reading": "よ"
            }
        ],
        "linguisticNote": "Features speech radical 言 plus 売 (originally selling/expressing). Reading was historically chanting out loud."
    },
    {
        "id": "v-kaku",
        "word": "書く",
        "reading": "かく",
        "romaji": "kaku",
        "meaning": "to write",
        "jlpt": "N5",
        "category": "Actions & Verbs",
        "kanjiList": [
            "書"
        ],
        "isCompound": false,
        "sentenceJa": "ノートに新しい漢字を書きました。",
        "sentenceReading": "ノートに あたらしい かんじを かきました。",
        "sentenceEn": "I wrote new kanji in the notebook.",
        "breakdown": [
            {
                "kanji": "書",
                "meaning": "Write",
                "reading": "か"
            }
        ],
        "linguisticNote": "Depicts a hand holding an ancient calligraphy brush writing ink strokes."
    },
    {
        "id": "v-iku",
        "word": "行く",
        "reading": "いく",
        "romaji": "iku",
        "meaning": "to go",
        "jlpt": "N5",
        "category": "Actions & Verbs",
        "kanjiList": [
            "行"
        ],
        "isCompound": false,
        "sentenceJa": "明日東京へ行きます。",
        "sentenceReading": "あした とうきょうへ いきます。",
        "sentenceEn": "I will go to Tokyo tomorrow.",
        "breakdown": [
            {
                "kanji": "行",
                "meaning": "Go / Conduct",
                "reading": "い"
            }
        ],
        "linguisticNote": "Pictograph of a 4-way crossroads where travelers step forward."
    },
    {
        "id": "v-kuru",
        "word": "来る",
        "reading": "くる",
        "romaji": "kuru",
        "meaning": "to come",
        "jlpt": "N5",
        "category": "Actions & Verbs",
        "kanjiList": [
            "来"
        ],
        "isCompound": false,
        "sentenceJa": "友達がうちに遊びに来ました。",
        "sentenceReading": "ともだちが うちに あそびに きました。",
        "sentenceEn": "My friend came over to my house to hang out.",
        "breakdown": [
            {
                "kanji": "来",
                "meaning": "Come",
                "reading": "く"
            }
        ],
        "linguisticNote": "Irregular Kuru verb (カ変動詞). Meaning shifts: kuru (dictionary), kimasu (polite), konai (negative)."
    },
    {
        "id": "v-kaeru",
        "word": "帰る",
        "reading": "かえる",
        "romaji": "kaeru",
        "meaning": "to return home",
        "jlpt": "N5",
        "category": "Actions & Verbs",
        "kanjiList": [
            "帰"
        ],
        "isCompound": false,
        "sentenceJa": "夕方六時にうちへ帰ります。",
        "sentenceReading": "ゆうがたろくじに うちへ かえります。",
        "sentenceEn": "I return home at 6:00 in the evening.",
        "breakdown": [
            {
                "kanji": "帰",
                "meaning": "Return",
                "reading": "かえ"
            }
        ],
        "linguisticNote": "Specifically means returning to one's base, home, or home country, rather than just going back."
    },
    {
        "id": "v-kau",
        "word": "買う",
        "reading": "かう",
        "romaji": "kau",
        "meaning": "to buy, to purchase",
        "jlpt": "N5",
        "category": "Actions & Verbs",
        "kanjiList": [
            "買"
        ],
        "isCompound": false,
        "sentenceJa": "コンビニでお弁当を買いました。",
        "sentenceReading": "コンビニで おべんとうを かいました。",
        "sentenceEn": "I bought a bento at the convenience store.",
        "breakdown": [
            {
                "kanji": "買",
                "meaning": "Buy",
                "reading": "か"
            }
        ],
        "linguisticNote": "Contains the shell/money radical 貝 at the bottom, recalling cowrie shells used as early currency."
    },
    {
        "id": "v-au",
        "word": "会う",
        "reading": "あう",
        "romaji": "au",
        "meaning": "to meet, to see someone",
        "jlpt": "N5",
        "category": "Actions & Verbs",
        "kanjiList": [
            "会"
        ],
        "isCompound": false,
        "sentenceJa": "駅前で先生に会いました。",
        "sentenceReading": "えきまえで せんせいに あいました。",
        "sentenceEn": "I met the teacher in front of the station.",
        "breakdown": [
            {
                "kanji": "会",
                "meaning": "Meet",
                "reading": "あ"
            }
        ],
        "linguisticNote": "Pictorially represents a roof gathering people underneath."
    },
    {
        "id": "v-yasumu",
        "word": "休む",
        "reading": "やすむ",
        "romaji": "yasumu",
        "meaning": "to rest, to take a break, to be absent",
        "jlpt": "N5",
        "category": "Actions & Verbs",
        "kanjiList": [
            "休"
        ],
        "isCompound": false,
        "sentenceJa": "少しベンチで休みましょう。",
        "sentenceReading": "すこし ベンチで やすみましょう。",
        "sentenceEn": "Let's rest a bit on the bench.",
        "breakdown": [
            {
                "kanji": "休",
                "meaning": "Rest",
                "reading": "やす"
            }
        ],
        "linguisticNote": "Poetic ideogram: person radical 亻 leaning against a tree 木 to catch their breath in the shade."
    },
    {
        "id": "v-ookii",
        "word": "大きい",
        "reading": "おおきい",
        "romaji": "ookii",
        "meaning": "big, large",
        "jlpt": "N5",
        "category": "Expressions & Modifiers",
        "kanjiList": [
            "大"
        ],
        "isCompound": false,
        "sentenceJa": "あそこに大きい犬がいます。",
        "sentenceReading": "あそこに おおきい いぬが います。",
        "sentenceEn": "There is a big dog over there.",
        "breakdown": [
            {
                "kanji": "大",
                "meaning": "Big",
                "reading": "おお"
            }
        ],
        "linguisticNote": "Pictograph of a human standing with arms and legs stretched out wide to signify greatness."
    },
    {
        "id": "v-chiisai",
        "word": "小さい",
        "reading": "ちいさい",
        "romaji": "chiisai",
        "meaning": "small, little",
        "jlpt": "N5",
        "category": "Expressions & Modifiers",
        "kanjiList": [
            "小"
        ],
        "isCompound": false,
        "sentenceJa": "小さい花が咲いています。",
        "sentenceReading": "ちいさい はなが さいています。",
        "sentenceEn": "A small flower is blooming.",
        "breakdown": [
            {
                "kanji": "小",
                "meaning": "Small",
                "reading": "ちい"
            }
        ],
        "linguisticNote": "Depicts three fine points or divisions indicating minuteness."
    },
    {
        "id": "v-atarashii",
        "word": "新しい",
        "reading": "あたらしい",
        "romaji": "atarashii",
        "meaning": "new, fresh",
        "jlpt": "N5",
        "category": "Expressions & Modifiers",
        "kanjiList": [
            "新"
        ],
        "isCompound": false,
        "sentenceJa": "新しい辞書を買いました。",
        "sentenceReading": "あたらしい じしょを かいました。",
        "sentenceEn": "I bought a new dictionary.",
        "breakdown": [
            {
                "kanji": "新",
                "meaning": "New",
                "reading": "あたら"
            }
        ],
        "linguisticNote": "Shows an axe 斤 cutting fresh timber 木 into pristine building blocks."
    },
    {
        "id": "v-furui",
        "word": "古い",
        "reading": "ふるい",
        "romaji": "furui",
        "meaning": "old (for things/objects)",
        "jlpt": "N5",
        "category": "Expressions & Modifiers",
        "kanjiList": [
            "古"
        ],
        "isCompound": false,
        "sentenceJa": "京都には古い建物が多いです。",
        "sentenceReading": "きょうとには ふるい たてものが おおいです。",
        "sentenceEn": "Kyoto has many old buildings.",
        "breakdown": [
            {
                "kanji": "古",
                "meaning": "Old",
                "reading": "ふる"
            }
        ],
        "linguisticNote": "Used strictly for objects and history; never use 古い to refer to elderly persons (use 年寄り / お年寄り instead)."
    },
    {
        "id": "v-takai",
        "word": "高い",
        "reading": "たかい",
        "romaji": "takai",
        "meaning": "high, tall, expensive",
        "jlpt": "N5",
        "category": "Expressions & Modifiers",
        "kanjiList": [
            "高"
        ],
        "isCompound": false,
        "sentenceJa": "あの山はとても高いです。",
        "sentenceReading": "あのやまは とても たかいです。",
        "sentenceEn": "That mountain is very tall.",
        "breakdown": [
            {
                "kanji": "高",
                "meaning": "Tall / High",
                "reading": "たか"
            }
        ],
        "linguisticNote": "Depicts an elevated multi-story watchtower or castle pavilion."
    },
    {
        "id": "v-yasui",
        "word": "安い",
        "reading": "やすい",
        "romaji": "yasui",
        "meaning": "cheap, inexpensive, peaceful",
        "jlpt": "N5",
        "category": "Expressions & Modifiers",
        "kanjiList": [
            "安"
        ],
        "isCompound": false,
        "sentenceJa": "この店のりんごは安くて美味しいです。",
        "sentenceReading": "このみせの りんごは やすくて おいしいです。",
        "sentenceEn": "The apples at this store are cheap and delicious.",
        "breakdown": [
            {
                "kanji": "安",
                "meaning": "Cheap / Peaceful",
                "reading": "やす"
            }
        ],
        "linguisticNote": "Shows a woman 女 beneath a protective roof 宀, signifying safety, peace, and absence of burden."
    },
    {
        "id": "v-shiroi",
        "word": "白い",
        "reading": "しろい",
        "romaji": "shiroi",
        "meaning": "white",
        "jlpt": "N5",
        "category": "Expressions & Modifiers",
        "kanjiList": [
            "白"
        ],
        "isCompound": false,
        "sentenceJa": "冬に白い雪が降りました。",
        "sentenceReading": "ふゆに しろい ゆきが ふりました。",
        "sentenceEn": "White snow fell in winter.",
        "breakdown": [
            {
                "kanji": "白",
                "meaning": "White",
                "reading": "しろ"
            }
        ],
        "linguisticNote": "Pictorially derived from a ray of light bursting from the sun or a white grain of rice."
    },
    {
        "id": "v-akai",
        "word": "赤い",
        "reading": "あかい",
        "romaji": "akai",
        "meaning": "red",
        "jlpt": "N5",
        "category": "Expressions & Modifiers",
        "kanjiList": [
            "赤"
        ],
        "isCompound": false,
        "sentenceJa": "秋に公園の葉が赤くなりました。",
        "sentenceReading": "あきに こうえんの はが あかくなりました。",
        "sentenceEn": "In autumn, the leaves in the park turned red.",
        "breakdown": [
            {
                "kanji": "赤",
                "meaning": "Red",
                "reading": "あか"
            }
        ],
        "linguisticNote": "Depicts glowing burning embers and fire (大 over 火) producing radiant vermilion."
    },
    {
        "id": "v-aoi",
        "word": "青い",
        "reading": "あおい",
        "romaji": "aoi",
        "meaning": "blue, green (traffic light/fresh)",
        "jlpt": "N5",
        "category": "Expressions & Modifiers",
        "kanjiList": [
            "青"
        ],
        "isCompound": false,
        "sentenceJa": "空が青くて気持ちいいです。",
        "sentenceReading": "そらが あおくて きもちいいです。",
        "sentenceEn": "The sky is blue and feels wonderful.",
        "breakdown": [
            {
                "kanji": "青",
                "meaning": "Blue",
                "reading": "あお"
            }
        ],
        "linguisticNote": "In traditional Japanese color concepts, 青 encompassed cool blues and verdant greens (hence green traffic lights are called 青信号)."
    },
    {
        "id": "v-michi",
        "word": "道",
        "reading": "みち",
        "romaji": "michi",
        "meaning": "road, street, way, path",
        "jlpt": "N5",
        "category": "Travel & Transit",
        "kanjiList": [
            "道"
        ],
        "isCompound": false,
        "sentenceJa": "この道をまっすぐ歩いてください。",
        "sentenceReading": "このみちを まっすぐ あるいてください。",
        "sentenceEn": "Please walk straight down this street.",
        "breakdown": [
            {
                "kanji": "道",
                "meaning": "Way / Path",
                "reading": "みち"
            }
        ],
        "linguisticNote": "Has the movement radical 辶 with 首 (head/direction). Represents both physical roads and philosophical paths (as in 茶道, 柔道)."
    },
    {
        "id": "v-mise",
        "word": "店",
        "reading": "みせ",
        "romaji": "mise",
        "meaning": "shop, store",
        "jlpt": "N5",
        "category": "Daily Life & Tech",
        "kanjiList": [
            "店"
        ],
        "isCompound": false,
        "sentenceJa": "駅の近くに美味しいパンの店があります。",
        "sentenceReading": "えきの ちかくに おいしい パンの みせが あります。",
        "sentenceEn": "There is a delicious bakery near the station.",
        "breakdown": [
            {
                "kanji": "店",
                "meaning": "Shop",
                "reading": "みせ"
            }
        ],
        "linguisticNote": "Contains shelter radical 广 over 占 (divining/occupying space), denoting an established commercial stall."
    },
    {
        "id": "v-machi",
        "word": "町",
        "reading": "まち",
        "romaji": "machi",
        "meaning": "town, neighborhood",
        "jlpt": "N5",
        "category": "Places & Culture",
        "kanjiList": [
            "町"
        ],
        "isCompound": false,
        "sentenceJa": "私の町は静かで住みやすいです。",
        "sentenceReading": "わたしの まちは しずかで すみやすいです。",
        "sentenceEn": "My town is quiet and pleasant to live in.",
        "breakdown": [
            {
                "kanji": "町",
                "meaning": "Town",
                "reading": "まち"
            }
        ],
        "linguisticNote": "Features 田 (rice fields) + 丁 (city street/blocks), representing settled communities along agricultural borders."
    },
    {
        "id": "v-eki",
        "word": "駅",
        "reading": "えき",
        "romaji": "eki",
        "meaning": "station, railway station",
        "jlpt": "N5",
        "category": "Travel & Transit",
        "kanjiList": [
            "駅"
        ],
        "isCompound": false,
        "sentenceJa": "毎朝新宿駅で乗り換えます。",
        "sentenceReading": "まいあさ しんじゅくえきで のりかえます。",
        "sentenceEn": "I transfer at Shinjuku station every morning.",
        "breakdown": [
            {
                "kanji": "駅",
                "meaning": "Station",
                "reading": "えき"
            }
        ],
        "linguisticNote": "Originally had horse radical 馬, indicating post stations along ancient highways where relay horses were switched."
    },
    {
        "id": "v-ie",
        "word": "家",
        "reading": "いえ",
        "romaji": "ie",
        "meaning": "house, home",
        "jlpt": "N5",
        "category": "Daily Life & Tech",
        "kanjiList": [
            "家"
        ],
        "isCompound": false,
        "sentenceJa": "友達の家で宿題をしました。",
        "sentenceReading": "ともだちの いえで しゅくだいを しました。",
        "sentenceEn": "I did homework at my friend's house.",
        "breakdown": [
            {
                "kanji": "家",
                "meaning": "House / Family",
                "reading": "いえ"
            }
        ],
        "linguisticNote": "Roof radical 宀 over 豕 (pig/livestock), representing settled human domestic dwelling with animal husbandry."
    },
    {
        "id": "v-tegami",
        "word": "手紙",
        "reading": "てがみ",
        "romaji": "tegami",
        "meaning": "letter (postal)",
        "jlpt": "N5",
        "category": "Daily Life & Tech",
        "kanjiList": [
            "手"
        ],
        "isCompound": false,
        "sentenceJa": "おばあちゃんに手紙を送りました。",
        "sentenceReading": "おばあちゃんに てがみを おくりました。",
        "sentenceEn": "I sent a letter to my grandmother.",
        "breakdown": [
            {
                "kanji": "手",
                "meaning": "Hand",
                "reading": "て"
            }
        ],
        "linguisticNote": "Literally 'hand paper' (手 hand + 紙 paper). Notice the rendaku voicing: kami -> gami."
    },
    {
        "id": "v-tokei",
        "word": "時計",
        "reading": "とけい",
        "romaji": "tokei",
        "meaning": "clock, watch",
        "jlpt": "N5",
        "category": "Daily Life & Tech",
        "kanjiList": [
            "時"
        ],
        "isCompound": false,
        "sentenceJa": "机の上に新しい時計を置きました。",
        "sentenceReading": "つくえの うえに あたらしい とけいを おきました。",
        "sentenceEn": "I placed a new clock on the desk.",
        "breakdown": [
            {
                "kanji": "時",
                "meaning": "Time / Hour",
                "reading": "と"
            }
        ],
        "linguisticNote": "Literally 'time measure' (時 time + 計 measure). Notice the rare irregular reading 'to' for 時."
    },
    {
        "id": "v-hitori",
        "word": "一人",
        "reading": "ひとり",
        "romaji": "hitori",
        "meaning": "one person, alone",
        "jlpt": "N5",
        "category": "People & Society",
        "kanjiList": [
            "一",
            "人"
        ],
        "isCompound": true,
        "sentenceJa": "昨日は一人で映画を見ました。",
        "sentenceReading": "きのうは ひとりで えいがを みました。",
        "sentenceEn": "Yesterday I watched a movie alone.",
        "breakdown": [
            {
                "kanji": "一",
                "meaning": "One",
                "reading": "ひと"
            },
            {
                "kanji": "人",
                "meaning": "Person",
                "reading": "り"
            }
        ],
        "linguisticNote": "Special native Japanese counter reading (熟字訓). Regular on'yomi is not used here."
    },
    {
        "id": "v-futari",
        "word": "二人",
        "reading": "ふたり",
        "romaji": "futari",
        "meaning": "two people, pair",
        "jlpt": "N5",
        "category": "People & Society",
        "kanjiList": [
            "二",
            "人"
        ],
        "isCompound": true,
        "sentenceJa": "二人で京都へ旅行しました。",
        "sentenceReading": "ふたりで きょうとへ りょこうしました。",
        "sentenceEn": "The two of us traveled to Kyoto.",
        "breakdown": [
            {
                "kanji": "二",
                "meaning": "Two",
                "reading": "ふた"
            },
            {
                "kanji": "人",
                "meaning": "Person",
                "reading": "り"
            }
        ],
        "linguisticNote": "Special native counter reading for two people, pairing with 一人 (hitori)."
    },
    {
        "id": "v-mitsu",
        "word": "三つ",
        "reading": "みっつ",
        "romaji": "mittsu",
        "meaning": "three (general counter)",
        "jlpt": "N5",
        "category": "Numbers & Money",
        "kanjiList": [
            "三"
        ],
        "isCompound": false,
        "sentenceJa": "りんごを三つ買いました。",
        "sentenceReading": "りんごを みっつ かいました。",
        "sentenceEn": "I bought three apples.",
        "breakdown": [
            {
                "kanji": "三",
                "meaning": "Three",
                "reading": "みっ"
            }
        ],
        "linguisticNote": "Native Japanese counting system with okurigana つ."
    },
    {
        "id": "v-yottsu",
        "word": "四つ",
        "reading": "よっつ",
        "romaji": "yottsu",
        "meaning": "four (general counter)",
        "jlpt": "N5",
        "category": "Numbers & Money",
        "kanjiList": [
            "四"
        ],
        "isCompound": false,
        "sentenceJa": "パンを四つください。",
        "sentenceReading": "パンを よっつ ください。",
        "sentenceEn": "Four breads, please.",
        "breakdown": [
            {
                "kanji": "四",
                "meaning": "Four",
                "reading": "よっ"
            }
        ],
        "linguisticNote": "Native counter for four items."
    },
    {
        "id": "v-itsutsu",
        "word": "五つ",
        "reading": "いつつ",
        "romaji": "itsutsu",
        "meaning": "five (general counter)",
        "jlpt": "N5",
        "category": "Numbers & Money",
        "kanjiList": [
            "五"
        ],
        "isCompound": false,
        "sentenceJa": "みかんを五つ食べました。",
        "sentenceReading": "みかんを いつつ たべました。",
        "sentenceEn": "I ate five mandarins.",
        "breakdown": [
            {
                "kanji": "五",
                "meaning": "Five",
                "reading": "いつ"
            }
        ],
        "linguisticNote": "Native counter for five items."
    },
    {
        "id": "v-muttsu",
        "word": "六つ",
        "reading": "むっつ",
        "romaji": "muttsu",
        "meaning": "six (general counter)",
        "jlpt": "N5",
        "category": "Numbers & Money",
        "kanjiList": [
            "六"
        ],
        "isCompound": false,
        "sentenceJa": "机の上に箱が六つあります。",
        "sentenceReading": "つくえの うえに はこが むっつ あります。",
        "sentenceEn": "There are six boxes on the desk.",
        "breakdown": [
            {
                "kanji": "六",
                "meaning": "Six",
                "reading": "むっ"
            }
        ],
        "linguisticNote": "Native counter for six items."
    },
    {
        "id": "v-nanatsu",
        "word": "七つ",
        "reading": "ななつ",
        "romaji": "nanatsu",
        "meaning": "seven (general counter)",
        "jlpt": "N5",
        "category": "Numbers & Money",
        "kanjiList": [
            "七"
        ],
        "isCompound": false,
        "sentenceJa": "ケーキを七つ買いました。",
        "sentenceReading": "ケーキを ななつ かいました。",
        "sentenceEn": "I bought seven slices of cake.",
        "breakdown": [
            {
                "kanji": "七",
                "meaning": "Seven",
                "reading": "なな"
            }
        ],
        "linguisticNote": "Native counter for seven items."
    },
    {
        "id": "v-yattsu",
        "word": "八つ",
        "reading": "やっつ",
        "romaji": "yattsu",
        "meaning": "eight (general counter)",
        "jlpt": "N5",
        "category": "Numbers & Money",
        "kanjiList": [
            "八"
        ],
        "isCompound": false,
        "sentenceJa": "お菓子が八つ残っています。",
        "sentenceReading": "おかしが やっつ のこっています。",
        "sentenceEn": "Eight sweets are remaining.",
        "breakdown": [
            {
                "kanji": "八",
                "meaning": "Eight",
                "reading": "やっ"
            }
        ],
        "linguisticNote": "Native counter for eight items."
    },
    {
        "id": "v-kokonotsu",
        "word": "九つ",
        "reading": "ここのつ",
        "romaji": "kokonotsu",
        "meaning": "nine (general counter)",
        "jlpt": "N5",
        "category": "Numbers & Money",
        "kanjiList": [
            "九"
        ],
        "isCompound": false,
        "sentenceJa": "切手を九つ集めました。",
        "sentenceReading": "きってを ここのつ あつめました。",
        "sentenceEn": "I collected nine stamps.",
        "breakdown": [
            {
                "kanji": "九",
                "meaning": "Nine",
                "reading": "ここの"
            }
        ],
        "linguisticNote": "Native counter for nine items."
    },
    {
        "id": "v-too",
        "word": "十",
        "reading": "とお",
        "romaji": "too",
        "meaning": "ten (general counter)",
        "jlpt": "N5",
        "category": "Numbers & Money",
        "kanjiList": [
            "十"
        ],
        "isCompound": false,
        "sentenceJa": "卵を十買いました。",
        "sentenceReading": "たまごを とお かいました。",
        "sentenceEn": "I bought ten eggs.",
        "breakdown": [
            {
                "kanji": "十",
                "meaning": "Ten",
                "reading": "とお"
            }
        ],
        "linguisticNote": "Native counter for ten items (does not take つ)."
    },
    {
        "id": "v-hyakuen",
        "word": "百円",
        "reading": "ひゃくえん",
        "romaji": "hyakuen",
        "meaning": "100 yen",
        "jlpt": "N5",
        "category": "Numbers & Money",
        "kanjiList": [
            "百",
            "円"
        ],
        "isCompound": true,
        "sentenceJa": "このペンは百円ショップで買いました。",
        "sentenceReading": "このペンは ひゃくえんショップで かいました。",
        "sentenceEn": "I bought this pen at a 100-yen shop.",
        "breakdown": [
            {
                "kanji": "百",
                "meaning": "Hundred",
                "reading": "ひゃく"
            },
            {
                "kanji": "円",
                "meaning": "Yen",
                "reading": "えん"
            }
        ],
        "linguisticNote": "Numeral 百 (hundred) + currency unit 円 (yen)."
    },
    {
        "id": "v-ichimanen",
        "word": "一万円",
        "reading": "いちまんえん",
        "romaji": "ichiman'en",
        "meaning": "10,000 yen",
        "jlpt": "N5",
        "category": "Numbers & Money",
        "kanjiList": [
            "一",
            "万",
            "円"
        ],
        "isCompound": true,
        "sentenceJa": "新しい靴は一万円でした。",
        "sentenceReading": "あたらしい くつは いちまんえんでした。",
        "sentenceEn": "The new shoes were 10,000 yen.",
        "breakdown": [
            {
                "kanji": "一",
                "meaning": "One",
                "reading": "いち"
            },
            {
                "kanji": "万",
                "meaning": "Ten Thousand",
                "reading": "まん"
            },
            {
                "kanji": "円",
                "meaning": "Yen",
                "reading": "えん"
            }
        ],
        "linguisticNote": "Japanese counts large numbers in myriad units of 万 (10,000s) rather than thousands."
    },
    {
        "id": "v-otokonohito",
        "word": "男の人",
        "reading": "おとこのひと",
        "romaji": "otokonohito",
        "meaning": "man, male person",
        "jlpt": "N5",
        "category": "People & Society",
        "kanjiList": [
            "男",
            "人"
        ],
        "isCompound": true,
        "sentenceJa": "あの男の人は英語の先生です。",
        "sentenceReading": "あの おとこのひとは えいごの せんせいです。",
        "sentenceEn": "That man is an English teacher.",
        "breakdown": [
            {
                "kanji": "男",
                "meaning": "Male",
                "reading": "おとこ"
            },
            {
                "kanji": "人",
                "meaning": "Person",
                "reading": "ひと"
            }
        ],
        "linguisticNote": "Polite standard way to refer to an adult man (男 + の + 人)."
    },
    {
        "id": "v-onnanohito",
        "word": "女の人",
        "reading": "おんなのひと",
        "romaji": "onnanohito",
        "meaning": "woman, female person",
        "jlpt": "N5",
        "category": "People & Society",
        "kanjiList": [
            "女",
            "人"
        ],
        "isCompound": true,
        "sentenceJa": "優しい女の人が道を教えてくれました。",
        "sentenceReading": "やさしい おんなのひとが みちを おしえてくれました。",
        "sentenceEn": "A kind woman gave me directions.",
        "breakdown": [
            {
                "kanji": "女",
                "meaning": "Female",
                "reading": "おんな"
            },
            {
                "kanji": "人",
                "meaning": "Person",
                "reading": "ひと"
            }
        ],
        "linguisticNote": "Polite standard way to refer to an adult woman (女 + の + 人)."
    },
    {
        "id": "v-kodomo",
        "word": "子供",
        "reading": "こども",
        "romaji": "kodomo",
        "meaning": "child, children",
        "jlpt": "N5",
        "category": "People & Society",
        "kanjiList": [
            "子"
        ],
        "isCompound": false,
        "sentenceJa": "公園で子供たちが元気に遊んでいます。",
        "sentenceReading": "こうえんで こどもたちが げんきに あそんでいます。",
        "sentenceEn": "Children are playing happily in the park.",
        "breakdown": [
            {
                "kanji": "子",
                "meaning": "Child",
                "reading": "こ"
            }
        ],
        "linguisticNote": "Features kanji 子 (child). 供 was originally a plural suffix that fused into the noun."
    },
    {
        "id": "v-sakubun",
        "word": "作文",
        "reading": "さくぶん",
        "romaji": "sakubun",
        "meaning": "essay, composition",
        "jlpt": "N5",
        "category": "School & Learning",
        "kanjiList": [
            "作",
            "文"
        ],
        "isCompound": true,
        "sentenceJa": "日本語で短い作文を書きました。",
        "sentenceReading": "にほんごで みじかい さくぶんを かきました。",
        "sentenceEn": "I wrote a short essay in Japanese.",
        "breakdown": [
            {
                "kanji": "作",
                "meaning": "Make / Compose",
                "reading": "さく"
            },
            {
                "kanji": "文",
                "meaning": "Text / Sentence",
                "reading": "ぶん"
            }
        ],
        "linguisticNote": "Literally 'composed sentences'."
    },
    {
        "id": "v-kanji",
        "word": "漢字",
        "reading": "かんじ",
        "romaji": "kanji",
        "meaning": "kanji (Chinese characters)",
        "jlpt": "N5",
        "category": "Language & Study",
        "kanjiList": [
            "字"
        ],
        "isCompound": false,
        "sentenceJa": "毎日五つの漢字を覚えます。",
        "sentenceReading": "まいにち いつつのかんじを おぼえます。",
        "sentenceEn": "I memorize five kanji every day.",
        "breakdown": [
            {
                "kanji": "字",
                "meaning": "Character / Letter",
                "reading": "じ"
            }
        ],
        "linguisticNote": "Literally 'Han characters', the logographic script adopted into the Japanese writing system."
    },
    {
        "id": "v-kongetsu",
        "word": "今月",
        "reading": "こんげつ",
        "romaji": "kongetsu",
        "meaning": "this month",
        "jlpt": "N5",
        "category": "Time & Calendar",
        "kanjiList": [
            "今",
            "月"
        ],
        "isCompound": true,
        "sentenceJa": "今月は旅行に行く予定です。",
        "sentenceReading": "こんげつは りょこうに いく よていです。",
        "sentenceEn": "I plan to go on a trip this month.",
        "breakdown": [
            {
                "kanji": "今",
                "meaning": "Now / Present",
                "reading": "こん"
            },
            {
                "kanji": "月",
                "meaning": "Month / Moon",
                "reading": "げつ"
            }
        ],
        "linguisticNote": "Clean on'yomi compound for the current calendar month."
    },
    {
        "id": "v-mokuyoubi",
        "word": "木曜日",
        "reading": "もくようび",
        "romaji": "mokuyoubi",
        "meaning": "Thursday",
        "jlpt": "N5",
        "category": "Time & Calendar",
        "kanjiList": [
            "木",
            "日"
        ],
        "isCompound": true,
        "sentenceJa": "木曜日に日本語のテストがあります。",
        "sentenceReading": "もくようびに にほんごの テストが あります。",
        "sentenceEn": "I have a Japanese test on Thursday.",
        "breakdown": [
            {
                "kanji": "木",
                "meaning": "Wood / Tree",
                "reading": "もく"
            },
            {
                "kanji": "日",
                "meaning": "Day",
                "reading": "び"
            }
        ],
        "linguisticNote": "Named after the Wood Star (Jupiter 木星) in ancient astronomy."
    },
    {
        "id": "v-kinyoubi",
        "word": "金曜日",
        "reading": "きんようび",
        "romaji": "kin'youbi",
        "meaning": "Friday",
        "jlpt": "N5",
        "category": "Time & Calendar",
        "kanjiList": [
            "金",
            "日"
        ],
        "isCompound": true,
        "sentenceJa": "金曜日の夜に友達と会います。",
        "sentenceReading": "きんようびの よるに ともだちと あいます。",
        "sentenceEn": "I will meet my friend on Friday evening.",
        "breakdown": [
            {
                "kanji": "金",
                "meaning": "Metal / Gold",
                "reading": "きん"
            },
            {
                "kanji": "日",
                "meaning": "Day",
                "reading": "び"
            }
        ],
        "linguisticNote": "Named after the Metal Star (Venus 金星)."
    },
    {
        "id": "v-doyoubi",
        "word": "土曜日",
        "reading": "どようび",
        "romaji": "doyoubi",
        "meaning": "Saturday",
        "jlpt": "N5",
        "category": "Time & Calendar",
        "kanjiList": [
            "土",
            "日"
        ],
        "isCompound": true,
        "sentenceJa": "土曜日は一日中休みます。",
        "sentenceReading": "どようびは いちにちじゅう やすみます。",
        "sentenceEn": "I rest all day on Saturday.",
        "breakdown": [
            {
                "kanji": "土",
                "meaning": "Earth / Soil",
                "reading": "ど"
            },
            {
                "kanji": "日",
                "meaning": "Day",
                "reading": "び"
            }
        ],
        "linguisticNote": "Named after the Earth Star (Saturn 土星)."
    },
    {
        "id": "v-gofun",
        "word": "五分",
        "reading": "ごふん",
        "romaji": "gofun",
        "meaning": "5 minutes",
        "jlpt": "N5",
        "category": "Time & Calendar",
        "kanjiList": [
            "五",
            "分"
        ],
        "isCompound": true,
        "sentenceJa": "あと五分で電車が来ます。",
        "sentenceReading": "あと ごふんで でんしゃが きます。",
        "sentenceEn": "The train will arrive in 5 minutes.",
        "breakdown": [
            {
                "kanji": "五",
                "meaning": "Five",
                "reading": "ご"
            },
            {
                "kanji": "分",
                "meaning": "Minute",
                "reading": "ふん"
            }
        ],
        "linguisticNote": "Combines numeral 五 with minute counter 分 (read fun or pun)."
    },
    {
        "id": "v-chuugoku",
        "word": "中国",
        "reading": "ちゅうごく",
        "romaji": "chuugoku",
        "meaning": "China",
        "jlpt": "N5",
        "category": "Places & Culture",
        "kanjiList": [
            "中",
            "国"
        ],
        "isCompound": true,
        "sentenceJa": "中国のお茶はとても有名です。",
        "sentenceReading": "ちゅうごくの おちゃは とても ゆうめいです。",
        "sentenceEn": "Chinese tea is very famous.",
        "breakdown": [
            {
                "kanji": "中",
                "meaning": "Middle",
                "reading": "ちゅう"
            },
            {
                "kanji": "国",
                "meaning": "Country",
                "reading": "ごく"
            }
        ],
        "linguisticNote": "Literally 'Middle Kingdom/Nation'."
    },
    {
        "id": "v-hidarite",
        "word": "左手",
        "reading": "ひだりて",
        "romaji": "hidarite",
        "meaning": "left hand",
        "jlpt": "N5",
        "category": "Daily Life & Tech",
        "kanjiList": [
            "左",
            "手"
        ],
        "isCompound": true,
        "sentenceJa": "左手に時計をつけます。",
        "sentenceReading": "ひだりてに とけいを つけます。",
        "sentenceEn": "I wear a watch on my left hand.",
        "breakdown": [
            {
                "kanji": "左",
                "meaning": "Left",
                "reading": "ひだり"
            },
            {
                "kanji": "手",
                "meaning": "Hand",
                "reading": "て"
            }
        ],
        "linguisticNote": "Compound of 左 (hidari = left) + 手 (te = hand)."
    },
    {
        "id": "v-migite",
        "word": "右手",
        "reading": "みぎて",
        "romaji": "migite",
        "meaning": "right hand",
        "jlpt": "N5",
        "category": "Daily Life & Tech",
        "kanjiList": [
            "右",
            "手"
        ],
        "isCompound": true,
        "sentenceJa": "右手でペンを持って書きます。",
        "sentenceReading": "みぎてで ペンを もって かきます。",
        "sentenceEn": "I hold the pen with my right hand and write.",
        "breakdown": [
            {
                "kanji": "右",
                "meaning": "Right",
                "reading": "みぎ"
            },
            {
                "kanji": "手",
                "meaning": "Hand",
                "reading": "て"
            }
        ],
        "linguisticNote": "Compound of 右 (migi = right) + 手 (te = hand)."
    },
    {
        "id": "v-nishiguchi",
        "word": "西口",
        "reading": "にしぐち",
        "romaji": "nishiguchi",
        "meaning": "west exit",
        "jlpt": "N5",
        "category": "Travel & Transit",
        "kanjiList": [
            "西",
            "口"
        ],
        "isCompound": true,
        "sentenceJa": "駅の西口で待ち合わせをしました。",
        "sentenceReading": "えきの にしぐちで まちあわせを しました。",
        "sentenceEn": "We met at the station's west exit.",
        "breakdown": [
            {
                "kanji": "西",
                "meaning": "West",
                "reading": "にし"
            },
            {
                "kanji": "口",
                "meaning": "Exit / Gate",
                "reading": "ぐち"
            }
        ],
        "linguisticNote": "Compound direction exit: 西 (west) + 口 (opening)."
    },
    {
        "id": "v-minamiguchi",
        "word": "南口",
        "reading": "みなみぐち",
        "romaji": "minamiguchi",
        "meaning": "south exit",
        "jlpt": "N5",
        "category": "Travel & Transit",
        "kanjiList": [
            "南",
            "口"
        ],
        "isCompound": true,
        "sentenceJa": "南口を出ると大きいバス停があります。",
        "sentenceReading": "みなみぐちを でると おおきい バステイが あります。",
        "sentenceEn": "When you exit the south gate, there is a large bus stop.",
        "breakdown": [
            {
                "kanji": "南",
                "meaning": "South",
                "reading": "みなみ"
            },
            {
                "kanji": "口",
                "meaning": "Exit / Gate",
                "reading": "ぐち"
            }
        ],
        "linguisticNote": "Compound direction exit: 南 (south) + 口 (opening)."
    },
    {
        "id": "v-kitaguchi",
        "word": "北口",
        "reading": "きたぐち",
        "romaji": "kitaguchi",
        "meaning": "north exit",
        "jlpt": "N5",
        "category": "Travel & Transit",
        "kanjiList": [
            "北",
            "口"
        ],
        "isCompound": true,
        "sentenceJa": "北口の前にコンビニがあります。",
        "sentenceReading": "きたぐちの まえに コンビニが あります。",
        "sentenceEn": "There is a convenience store in front of the north exit.",
        "breakdown": [
            {
                "kanji": "北",
                "meaning": "North",
                "reading": "きた"
            },
            {
                "kanji": "口",
                "meaning": "Exit / Gate",
                "reading": "ぐち"
            }
        ],
        "linguisticNote": "Compound direction exit: 北 (north) + 口 (opening)."
    },
    {
        "id": "v-ame",
        "word": "雨",
        "reading": "あめ",
        "romaji": "ame",
        "meaning": "rain",
        "jlpt": "N5",
        "category": "Nature & Weather",
        "kanjiList": [
            "雨"
        ],
        "isCompound": false,
        "sentenceJa": "外は冷たい雨が降っています。",
        "sentenceReading": "そとは つめたい あめが ふっています。",
        "sentenceEn": "Cold rain is falling outside.",
        "breakdown": [
            {
                "kanji": "雨",
                "meaning": "Rain",
                "reading": "あめ"
            }
        ],
        "linguisticNote": "Pictograph depicting clouds overhead with raindrops falling below."
    },
    {
        "id": "v-aozora",
        "word": "青空",
        "reading": "あおぞら",
        "romaji": "aozora",
        "meaning": "blue sky",
        "jlpt": "N5",
        "category": "Nature & Weather",
        "kanjiList": [
            "青",
            "空"
        ],
        "isCompound": true,
        "sentenceJa": "澄んだ青空が広がっています。",
        "sentenceReading": "すんだ あおぞらが ひろがっています。",
        "sentenceEn": "A clear blue sky stretches out.",
        "breakdown": [
            {
                "kanji": "青",
                "meaning": "Blue",
                "reading": "あお"
            },
            {
                "kanji": "空",
                "meaning": "Sky",
                "reading": "ぞら"
            }
        ],
        "linguisticNote": "Rendaku voicing: 青 (ao) + 空 (sora -> zora)."
    },
    {
        "id": "v-iu",
        "word": "言う",
        "reading": "いう",
        "romaji": "iu",
        "meaning": "to say, to utter",
        "jlpt": "N5",
        "category": "Actions & Verbs",
        "kanjiList": [
            "言"
        ],
        "isCompound": false,
        "sentenceJa": "先生は「おはよう」と言いました。",
        "sentenceReading": "せんせいは 「おはよう」と いいました。",
        "sentenceEn": "The teacher said, 'Good morning.'",
        "breakdown": [
            {
                "kanji": "言",
                "meaning": "Say / Speech",
                "reading": "い"
            }
        ],
        "linguisticNote": "Core speech verb depicting breath or voice emitting from mouth."
    },
    {
        "id": "v-tsukau",
        "word": "使う",
        "reading": "つかう",
        "romaji": "tsukau",
        "meaning": "to use",
        "jlpt": "N5",
        "category": "Actions & Verbs",
        "kanjiList": [
            "使"
        ],
        "isCompound": false,
        "sentenceJa": "辞書を使って言葉の意味を調べます。",
        "sentenceReading": "じしょを つかって ことばの いみを しらべます。",
        "sentenceEn": "I use a dictionary to look up word meanings.",
        "breakdown": [
            {
                "kanji": "使",
                "meaning": "Use / Envoy",
                "reading": "つか"
            }
        ],
        "linguisticNote": "Person radical 亻 with official courier dispatching an errand."
    },
    {
        "id": "v-tsukuru",
        "word": "作る",
        "reading": "つくる",
        "romaji": "tsukuru",
        "meaning": "to make, to produce, to cook",
        "jlpt": "N5",
        "category": "Actions & Verbs",
        "kanjiList": [
            "作"
        ],
        "isCompound": false,
        "sentenceJa": "今晩カレーを作ります。",
        "sentenceReading": "こんばん カレーを つくります。",
        "sentenceEn": "I will make curry tonight.",
        "breakdown": [
            {
                "kanji": "作",
                "meaning": "Make",
                "reading": "つく"
            }
        ],
        "linguisticNote": "Person radical 亻 with knife/collar, crafting a garment or dish."
    },
    {
        "id": "v-sumu",
        "word": "住む",
        "reading": "すむ",
        "romaji": "sumu",
        "meaning": "to live, to reside",
        "jlpt": "N5",
        "category": "Actions & Verbs",
        "kanjiList": [
            "住"
        ],
        "isCompound": false,
        "sentenceJa": "私は東京に住んでいます。",
        "sentenceReading": "わたしは とうきょうに すんでいます。",
        "sentenceEn": "I live in Tokyo.",
        "breakdown": [
            {
                "kanji": "住",
                "meaning": "Dwell / Reside",
                "reading": "す"
            }
        ],
        "linguisticNote": "Person radical 亻 beside candlestick 主, signifying settled hearth."
    },
    {
        "id": "v-omou",
        "word": "思う",
        "reading": "おもう",
        "romaji": "omou",
        "meaning": "to think, to feel",
        "jlpt": "N5",
        "category": "Actions & Verbs",
        "kanjiList": [
            "思"
        ],
        "isCompound": false,
        "sentenceJa": "日本語はとても面白いと思います。",
        "sentenceReading": "にほんごは とても おもしろいと おもいます。",
        "sentenceEn": "I think Japanese is very interesting.",
        "breakdown": [
            {
                "kanji": "思",
                "meaning": "Think / Heart",
                "reading": "おも"
            }
        ],
        "linguisticNote": "Head/field 田 over heart 心, contemplating thoughts in one's mind."
    },
    {
        "id": "v-nagai",
        "word": "長い",
        "reading": "ながい",
        "romaji": "nagai",
        "meaning": "long (length or time)",
        "jlpt": "N5",
        "category": "Expressions & Modifiers",
        "kanjiList": [
            "長"
        ],
        "isCompound": false,
        "sentenceJa": "夏休みはとても長いです。",
        "sentenceReading": "なつやすみは とても ながいです。",
        "sentenceEn": "Summer vacation is very long.",
        "breakdown": [
            {
                "kanji": "長",
                "meaning": "Long",
                "reading": "なが"
            }
        ],
        "linguisticNote": "Pictograph of long flowing hair of a venerable elder."
    },
    {
        "id": "v-ooid",
        "word": "多い",
        "reading": "おおい",
        "romaji": "ooi",
        "meaning": "many, numerous",
        "jlpt": "N5",
        "category": "Expressions & Modifiers",
        "kanjiList": [
            "多"
        ],
        "isCompound": false,
        "sentenceJa": "日本にはお寺が多いです。",
        "sentenceReading": "にほんには おてらが おおいです。",
        "sentenceEn": "There are many temples in Japan.",
        "breakdown": [
            {
                "kanji": "多",
                "meaning": "Many",
                "reading": "おお"
            }
        ],
        "linguisticNote": "Two crescent moons 夕 stacked together, expressing abundance."
    },
    {
        "id": "v-sukoshi",
        "word": "少し",
        "reading": "すこし",
        "romaji": "sukoshi",
        "meaning": "a little, a few",
        "jlpt": "N5",
        "category": "Expressions & Modifiers",
        "kanjiList": [
            "少"
        ],
        "isCompound": false,
        "sentenceJa": "日本語が少し話せます。",
        "sentenceReading": "にほんごが すこし はなせます。",
        "sentenceEn": "I can speak a little Japanese.",
        "breakdown": [
            {
                "kanji": "少",
                "meaning": "Few / Little",
                "reading": "すこ"
            }
        ],
        "linguisticNote": "Derived from 小 (small) with an extra stroke for division."
    },
    {
        "id": "v-suki",
        "word": "好き",
        "reading": "すき",
        "romaji": "suki",
        "meaning": "like, fond of, favorite",
        "jlpt": "N5",
        "category": "Expressions & Modifiers",
        "kanjiList": [
            "好"
        ],
        "isCompound": false,
        "sentenceJa": "私は日本の食べ物が好きです。",
        "sentenceReading": "わたしは にほんの たべものが すきです。",
        "sentenceEn": "I like Japanese food.",
        "breakdown": [
            {
                "kanji": "好",
                "meaning": "Like / Fond",
                "reading": "す"
            }
        ],
        "linguisticNote": "A woman 女 embracing a child 子, representing affection."
    },
    {
        "id": "v-tadashii",
        "word": "正しい",
        "reading": "ただしい",
        "romaji": "tadashii",
        "meaning": "correct, right, just",
        "jlpt": "N5",
        "category": "Expressions & Modifiers",
        "kanjiList": [
            "正"
        ],
        "isCompound": false,
        "sentenceJa": "正しい答えを選んでください。",
        "sentenceReading": "ただしい こたえを えらんでください。",
        "sentenceEn": "Please select the correct answer.",
        "breakdown": [
            {
                "kanji": "正",
                "meaning": "Correct",
                "reading": "ただ"
            }
        ],
        "linguisticNote": "A line 一 indicating a target with a foot 止 halting straight on it."
    },
    {
        "id": "v-onaji",
        "word": "同じ",
        "reading": "おなじ",
        "romaji": "onaji",
        "meaning": "same, identical",
        "jlpt": "N5",
        "category": "Expressions & Modifiers",
        "kanjiList": [
            "同"
        ],
        "isCompound": false,
        "sentenceJa": "私たちは同じ学校に通っています。",
        "sentenceReading": "わたしたちは おなじ がっこうに かよっています。",
        "sentenceEn": "We attend the same school.",
        "breakdown": [
            {
                "kanji": "同",
                "meaning": "Same",
                "reading": "おな"
            }
        ],
        "linguisticNote": "People gathering in one building 口, singing in harmony."
    },
    {
        "id": "v-iro",
        "word": "色",
        "reading": "いろ",
        "romaji": "iro",
        "meaning": "color",
        "jlpt": "N5",
        "category": "Daily Life & Tech",
        "kanjiList": [
            "色"
        ],
        "isCompound": false,
        "sentenceJa": "何の色が一番好きですか。",
        "sentenceReading": "なんの いろが いちばん すきですか。",
        "sentenceEn": "What color do you like best?",
        "breakdown": [
            {
                "kanji": "色",
                "meaning": "Color",
                "reading": "いろ"
            }
        ],
        "linguisticNote": "Expresses color, hue, tone, and visual charm."
    },
    {
        "id": "v-nani",
        "word": "何",
        "reading": "なに",
        "romaji": "nani",
        "meaning": "what",
        "jlpt": "N5",
        "category": "Expressions & Modifiers",
        "kanjiList": [
            "何"
        ],
        "isCompound": false,
        "sentenceJa": "今何をしていますか。",
        "sentenceReading": "いま なにを していますか。",
        "sentenceEn": "What are you doing now?",
        "breakdown": [
            {
                "kanji": "何",
                "meaning": "What",
                "reading": "なに"
            }
        ],
        "linguisticNote": "Core interrogative pronoun, pronounced 'nani' or 'nan' before t, d, n."
    },
    {
        "id": "v-me",
        "word": "目",
        "reading": "め",
        "romaji": "me",
        "meaning": "eye",
        "jlpt": "N5",
        "category": "Daily Life & Tech",
        "kanjiList": [
            "目"
        ],
        "isCompound": false,
        "sentenceJa": "パソコンの使いすぎで目が疲れました。",
        "sentenceReading": "パソコンの つかいすぎで めが つかれました。",
        "sentenceEn": "My eyes are tired from using the computer too much.",
        "breakdown": [
            {
                "kanji": "目",
                "meaning": "Eye",
                "reading": "め"
            }
        ],
        "linguisticNote": "Pictograph of human eye turned vertically."
    },
    {
        "id": "v-mimi",
        "word": "耳",
        "reading": "みみ",
        "romaji": "mimi",
        "meaning": "ear",
        "jlpt": "N5",
        "category": "Daily Life & Tech",
        "kanjiList": [
            "耳"
        ],
        "isCompound": false,
        "sentenceJa": "耳を澄まして鳥の声を聞きました。",
        "sentenceReading": "みみを すまして とりの こえを ききました。",
        "sentenceEn": "I listened carefully to the bird's song.",
        "breakdown": [
            {
                "kanji": "耳",
                "meaning": "Ear",
                "reading": "みみ"
            }
        ],
        "linguisticNote": "Pictograph representing the outer folds of an ear."
    },
    {
        "id": "v-ashi",
        "word": "足",
        "reading": "あし",
        "romaji": "ashi",
        "meaning": "foot, leg",
        "jlpt": "N5",
        "category": "Daily Life & Tech",
        "kanjiList": [
            "足"
        ],
        "isCompound": false,
        "sentenceJa": "たくさん歩いて足が痛いです。",
        "sentenceReading": "たくさん あるいて あしが いたいです。",
        "sentenceEn": "My feet hurt from walking a lot.",
        "breakdown": [
            {
                "kanji": "足",
                "meaning": "Foot / Leg",
                "reading": "あし"
            }
        ],
        "linguisticNote": "Shows knee, calf, and foot on ground."
    },
    {
        "id": "v-chikara",
        "word": "力",
        "reading": "ちから",
        "romaji": "chikara",
        "meaning": "strength, power, ability",
        "jlpt": "N5",
        "category": "Expressions & Modifiers",
        "kanjiList": [
            "力"
        ],
        "isCompound": false,
        "sentenceJa": "重い荷物を運ぶ力があります。",
        "sentenceReading": "おもい にもつを はこぶ ちからが あります。",
        "sentenceEn": "I have the strength to carry heavy luggage.",
        "breakdown": [
            {
                "kanji": "力",
                "meaning": "Power / Strength",
                "reading": "ちから"
            }
        ],
        "linguisticNote": "Depicts a flexed muscular arm or plow lever."
    },
    {
        "id": "v-maiasa",
        "word": "毎朝",
        "reading": "まいあさ",
        "romaji": "maiasa",
        "meaning": "every morning",
        "jlpt": "N5",
        "category": "Time & Dates",
        "kanjiList": ["毎", "朝"],
        "isCompound": true,
        "sentenceJa": "毎朝六時に起きます。",
        "sentenceReading": "まいあさ ろくじに おきます。",
        "sentenceEn": "I wake up at six every morning.",
        "breakdown": [
            {"kanji": "毎", "meaning": "Every", "reading": "まい"},
            {"kanji": "朝", "meaning": "Morning", "reading": "あさ"}
        ],
        "linguisticNote": "毎 indicates repetition and 朝 represents morning."
    },
    {
        "id": "v-maitsuki",
        "word": "毎月",
        "reading": "まいつき",
        "romaji": "maitsuki",
        "meaning": "every month",
        "jlpt": "N5",
        "category": "Time & Dates",
        "kanjiList": ["毎", "月"],
        "isCompound": true,
        "sentenceJa": "毎月本を買います。",
        "sentenceReading": "まいつき ほんを かいます。",
        "sentenceEn": "I buy books every month.",
        "breakdown": [
            {"kanji": "毎", "meaning": "Every", "reading": "まい"},
            {"kanji": "月", "meaning": "Month", "reading": "つき"}
        ],
        "linguisticNote": "毎 means every and 月 represents a month."
    },
    {
        "id": "v-maishuu",
        "word": "毎週",
        "reading": "まいしゅう",
        "romaji": "maishuu",
        "meaning": "every week",
        "jlpt": "N5",
        "category": "Time & Dates",
        "kanjiList": ["毎", "週"],
        "isCompound": true,
        "sentenceJa": "毎週日曜日に休みます。",
        "sentenceReading": "まいしゅう にちようびに やすみます。",
        "sentenceEn": "I rest every Sunday.",
        "breakdown": [
            {"kanji": "毎", "meaning": "Every", "reading": "まい"},
            {"kanji": "週", "meaning": "Week", "reading": "しゅう"}
        ],
        "linguisticNote": "週 represents a week and 毎 adds the meaning of every."
    },
    {
        "id": "v-maitoshi",
        "word": "毎年",
        "reading": "まいとし",
        "romaji": "maitoshi",
        "meaning": "every year",
        "jlpt": "N5",
        "category": "Time & Dates",
        "kanjiList": ["毎", "年"],
        "isCompound": true,
        "sentenceJa": "毎年日本へ行きます。",
        "sentenceReading": "まいとし にほんへ いきます。",
        "sentenceEn": "I go to Japan every year.",
        "breakdown": [
            {"kanji": "毎", "meaning": "Every", "reading": "まい"},
            {"kanji": "年", "meaning": "Year", "reading": "とし"}
        ],
        "linguisticNote": "年 means year and 毎 makes the expression mean every year."
    },
    {
        "id": "v-hantoshi",
        "word": "半年",
        "reading": "はんとし",
        "romaji": "hantoshi",
        "meaning": "half a year, six months",
        "jlpt": "N5",
        "category": "Time & Dates",
        "kanjiList": ["半", "年"],
        "isCompound": true,
        "sentenceJa": "日本語を半年勉強しました。",
        "sentenceReading": "にほんごを はんとし べんきょうしました。",
        "sentenceEn": "I studied Japanese for half a year.",
        "breakdown": [
            {"kanji": "半", "meaning": "Half", "reading": "はん"},
            {"kanji": "年", "meaning": "Year", "reading": "とし"}
        ],
        "linguisticNote": "半 means half and 年 means year, forming half a year."
    },
    {
        "id": "v-hanbun",
        "word": "半分",
        "reading": "はんぶん",
        "romaji": "hanbun",
        "meaning": "half, one half, half portion",
        "jlpt": "N5",
        "category": "Expressions & Modifiers",
        "kanjiList": ["半", "分"],
        "isCompound": true,
        "sentenceJa": "ケーキを半分食べました。",
        "sentenceReading": "けーきを はんぶん たべました。",
        "sentenceEn": "I ate half of the cake.",
        "breakdown": [
            {"kanji": "半", "meaning": "Half", "reading": "はん"},
            {"kanji": "分", "meaning": "Part, portion", "reading": "ぶん"}
        ],
        "linguisticNote": "半 means half and 分 represents a part or portion."
    },
    {
        "id": "v-kesa",
        "word": "今朝",
        "reading": "けさ",
        "romaji": "kesa",
        "meaning": "this morning",
        "jlpt": "N5",
        "category": "Time & Dates",
        "kanjiList": ["今", "朝"],
        "isCompound": true,
        "sentenceJa": "今朝七時に起きました。",
        "sentenceReading": "けさ しちじに おきました。",
        "sentenceEn": "I woke up at seven this morning.",
        "breakdown": [
            {"kanji": "今", "meaning": "Now, current", "reading": "け"},
            {"kanji": "朝", "meaning": "Morning", "reading": "さ"}
        ],
        "linguisticNote": "今朝 is a special vocabulary reading meaning this morning."
    },
    {
        "id": "v-konya",
        "word": "今夜",
        "reading": "こんや",
        "romaji": "konya",
        "meaning": "tonight, this evening",
        "jlpt": "N5",
        "category": "Time & Dates",
        "kanjiList": ["今", "夜"],
        "isCompound": true,
        "sentenceJa": "今夜映画を見ます。",
        "sentenceReading": "こんや えいがを みます。",
        "sentenceEn": "I will watch a movie tonight.",
        "breakdown": [
            {"kanji": "今", "meaning": "Now, current", "reading": "こん"},
            {"kanji": "夜", "meaning": "Night", "reading": "や"}
        ],
        "linguisticNote": "今 means current and 夜 means night, together expressing tonight."
    },
    {
        "id": "v-raigetsu",
        "word": "来月",
        "reading": "らいげつ",
        "romaji": "raigetsu",
        "meaning": "next month",
        "jlpt": "N5",
        "category": "Time & Dates",
        "kanjiList": ["来", "月"],
        "isCompound": true,
        "sentenceJa": "来月旅行します。",
        "sentenceReading": "らいげつ りょこうします。",
        "sentenceEn": "I will travel next month.",
        "breakdown": [
            {"kanji": "来", "meaning": "Come, upcoming", "reading": "らい"},
            {"kanji": "月", "meaning": "Month", "reading": "げつ"}
        ],
        "linguisticNote": "来 indicates something coming or upcoming and 月 means month."
    },
    {
        "id": "v-raishuu",
        "word": "来週",
        "reading": "らいしゅう",
        "romaji": "raishuu",
        "meaning": "next week",
        "jlpt": "N5",
        "category": "Time & Dates",
        "kanjiList": ["来", "週"],
        "isCompound": true,
        "sentenceJa": "来週友達に会います。",
        "sentenceReading": "らいしゅう ともだちに あいます。",
        "sentenceEn": "I will meet my friend next week.",
        "breakdown": [
            {"kanji": "来", "meaning": "Come, upcoming", "reading": "らい"},
            {"kanji": "週", "meaning": "Week", "reading": "しゅう"}
        ],
        "linguisticNote": "来 means upcoming and 週 means week."
    },
    {
        "id": "v-rainen",
        "word": "来年",
        "reading": "らいねん",
        "romaji": "rainen",
        "meaning": "next year",
        "jlpt": "N5",
        "category": "Time & Dates",
        "kanjiList": ["来", "年"],
        "isCompound": true,
        "sentenceJa": "来年日本へ行きます。",
        "sentenceReading": "らいねん にほんへ いきます。",
        "sentenceEn": "I will go to Japan next year.",
        "breakdown": [
            {"kanji": "来", "meaning": "Come, upcoming", "reading": "らい"},
            {"kanji": "年", "meaning": "Year", "reading": "ねん"}
        ],
        "linguisticNote": "来 indicates the coming period and 年 means year."
    },
    {
        "id": "v-sengetsu",
        "word": "先月",
        "reading": "せんげつ",
        "romaji": "sengetsu",
        "meaning": "last month",
        "jlpt": "N5",
        "category": "Time & Dates",
        "kanjiList": ["先", "月"],
        "isCompound": true,
        "sentenceJa": "先月新しい本を買いました。",
        "sentenceReading": "せんげつ あたらしい ほんを かいました。",
        "sentenceEn": "I bought a new book last month.",
        "breakdown": [
            {"kanji": "先", "meaning": "Previous, before", "reading": "せん"},
            {"kanji": "月", "meaning": "Month", "reading": "げつ"}
        ],
        "linguisticNote": "先 indicates something previous and 月 means month."
    },
    {
        "id": "v-senshuu",
        "word": "先週",
        "reading": "せんしゅう",
        "romaji": "senshuu",
        "meaning": "last week",
        "jlpt": "N5",
        "category": "Time & Dates",
        "kanjiList": ["先", "週"],
        "isCompound": true,
        "sentenceJa": "先週学校へ行きました。",
        "sentenceReading": "せんしゅう がっこうへ いきました。",
        "sentenceEn": "I went to school last week.",
        "breakdown": [
            {"kanji": "先", "meaning": "Previous, before", "reading": "せん"},
            {"kanji": "週", "meaning": "Week", "reading": "しゅう"}
        ],
        "linguisticNote": "先 means previous and 週 means week."
    },
    {
        "id": "v-shougakkou",
        "word": "小学校",
        "reading": "しょうがっこう",
        "romaji": "shougakkou",
        "meaning": "elementary school, primary school",
        "jlpt": "N5",
        "category": "Education & School",
        "kanjiList": ["小", "学", "校"],
        "isCompound": true,
        "sentenceJa": "弟は小学校に通っています。",
        "sentenceReading": "おとうとは しょうがっこうに かよっています。",
        "sentenceEn": "My younger brother attends elementary school.",
        "breakdown": [
            {"kanji": "小", "meaning": "Small", "reading": "しょう"},
            {"kanji": "学", "meaning": "Learning", "reading": "がく"},
            {"kanji": "校", "meaning": "School", "reading": "こう"}
        ],
        "linguisticNote": "小 means elementary or small, while 学校 means school."
    },
    {
        "id": "v-chuugakkou",
        "word": "中学校",
        "reading": "ちゅうがっこう",
        "romaji": "chuugakkou",
        "meaning": "middle school, junior high school",
        "jlpt": "N5",
        "category": "Education & School",
        "kanjiList": ["中", "学", "校"],
        "isCompound": true,
        "sentenceJa": "中学校の友達に会いました。",
        "sentenceReading": "ちゅうがっこうの ともだちに あいました。",
        "sentenceEn": "I met my middle school friend.",
        "breakdown": [
            {"kanji": "中", "meaning": "Middle, inside", "reading": "ちゅう"},
            {"kanji": "学", "meaning": "Learning", "reading": "がく"},
            {"kanji": "校", "meaning": "School", "reading": "こう"}
        ],
        "linguisticNote": "中 means middle and 学校 means school."
    },
    {
        "id": "v-koukou",
        "word": "高校",
        "reading": "こうこう",
        "romaji": "koukou",
        "meaning": "high school",
        "jlpt": "N5",
        "category": "Education & School",
        "kanjiList": ["高", "校"],
        "isCompound": true,
        "sentenceJa": "兄は高校の学生です。",
        "sentenceReading": "あには こうこうの がくせいです。",
        "sentenceEn": "My older brother is a high school student.",
        "breakdown": [
            {"kanji": "高", "meaning": "High, tall", "reading": "こう"},
            {"kanji": "校", "meaning": "School", "reading": "こう"}
        ],
        "linguisticNote": "高 means high and 校 means school, forming high school."
    },
    {
        "id": "v-bungaku",
        "word": "文学",
        "reading": "ぶんがく",
        "romaji": "bungaku",
        "meaning": "literature",
        "jlpt": "N5",
        "category": "Language & Writing",
        "kanjiList": ["文", "学"],
        "isCompound": true,
        "sentenceJa": "私は日本文学が好きです。",
        "sentenceReading": "わたしは にほんぶんがくが すきです。",
        "sentenceEn": "I like Japanese literature.",
        "breakdown": [
            {"kanji": "文", "meaning": "Writing, literature", "reading": "ぶん"},
            {"kanji": "学", "meaning": "Study, learning", "reading": "がく"}
        ],
        "linguisticNote": "文 represents writing and 学 represents academic study."
    },
    {
        "id": "v-moji",
        "word": "文字",
        "reading": "もじ",
        "romaji": "moji",
        "meaning": "character, letter, written symbol",
        "jlpt": "N5",
        "category": "Language & Writing",
        "kanjiList": ["文", "字"],
        "isCompound": true,
        "sentenceJa": "この文字の意味が分かりません。",
        "sentenceReading": "この もじの いみが わかりません。",
        "sentenceEn": "I do not understand the meaning of this character.",
        "breakdown": [
            {"kanji": "文", "meaning": "Writing, text", "reading": "も"},
            {"kanji": "字", "meaning": "Character, letter", "reading": "じ"}
        ],
        "linguisticNote": "文 relates to written text and 字 means a written character."
    },
    {
        "id": "v-kengaku",
        "word": "見学",
        "reading": "けんがく",
        "romaji": "kengaku",
        "meaning": "visit, field study, educational tour",
        "jlpt": "N5",
        "category": "Activities & Experiences",
        "kanjiList": [
            "見",
            "学"
        ],
        "isCompound": true,
        "sentenceJa": "学校を見学しました。",
        "sentenceReading": "がっこうを けんがくしました。",
        "sentenceEn": "I visited the school for a tour.",
        "breakdown": [
            {
                "kanji": "見",
                "meaning": "See, look",
                "reading": "けん"
            },
            {
                "kanji": "学",
                "meaning": "Study, learning",
                "reading": "がく"
            }
        ],
        "linguisticNote": "見 relates to seeing and 学 relates to learning; together they describe visiting a place to learn about it."
    },
    {
        "id": "v-kenbutsu",
        "word": "見物",
        "reading": "けんぶつ",
        "romaji": "kenbutsu",
        "meaning": "sightseeing, viewing",
        "jlpt": "N5",
        "category": "Activities & Experiences",
        "kanjiList": [
            "見",
            "物"
        ],
        "isCompound": true,
        "sentenceJa": "町の祭りを見物しました。",
        "sentenceReading": "まちの まつりを けんぶつしました。",
        "sentenceEn": "I watched the town festival.",
        "breakdown": [
            {
                "kanji": "見",
                "meaning": "See, look",
                "reading": "けん"
            },
            {
                "kanji": "物",
                "meaning": "Thing, object",
                "reading": "ぶつ"
            }
        ],
        "linguisticNote": "見 means seeing and 物 means thing; the compound refers to viewing sights or attractions."
    },
    {
        "id": "v-tabemono",
        "word": "食べ物",
        "reading": "たべもの",
        "romaji": "tabemono",
        "meaning": "food, something to eat",
        "jlpt": "N5",
        "category": "Food & Dining",
        "kanjiList": [
            "食",
            "物"
        ],
        "isCompound": true,
        "sentenceJa": "日本の食べ物が好きです。",
        "sentenceReading": "にほんの たべものが すきです。",
        "sentenceEn": "I like Japanese food.",
        "breakdown": [
            {
                "kanji": "食",
                "meaning": "Eat, food",
                "reading": "たべ"
            },
            {
                "kanji": "物",
                "meaning": "Thing",
                "reading": "もの"
            }
        ],
        "linguisticNote": "食 relates to eating and 物 means thing; together they mean something to eat."
    },
    {
        "id": "v-nomimono",
        "word": "飲み物",
        "reading": "のみもの",
        "romaji": "nomimono",
        "meaning": "drink, beverage",
        "jlpt": "N5",
        "category": "Food & Dining",
        "kanjiList": [
            "飲",
            "物"
        ],
        "isCompound": true,
        "sentenceJa": "冷たい飲み物をください。",
        "sentenceReading": "つめたい のみものを ください。",
        "sentenceEn": "Please give me a cold drink.",
        "breakdown": [
            {
                "kanji": "飲",
                "meaning": "Drink",
                "reading": "のみ"
            },
            {
                "kanji": "物",
                "meaning": "Thing",
                "reading": "もの"
            }
        ],
        "linguisticNote": "飲 means drink and 物 means thing; together they mean something to drink."
    },
    {
        "id": "v-mochimono",
        "word": "持ち物",
        "reading": "もちもの",
        "romaji": "mochimono",
        "meaning": "belongings, things to carry",
        "jlpt": "N5",
        "category": "Daily Life",
        "kanjiList": [
            "持",
            "物"
        ],
        "isCompound": true,
        "sentenceJa": "持ち物を確認してください。",
        "sentenceReading": "もちものを かくにんしてください。",
        "sentenceEn": "Please check your belongings.",
        "breakdown": [
            {
                "kanji": "持",
                "meaning": "Hold, carry",
                "reading": "もち"
            },
            {
                "kanji": "物",
                "meaning": "Thing",
                "reading": "もの"
            }
        ],
        "linguisticNote": "持 means to hold or carry and 物 means thing; together they refer to one's belongings."
    },
    {
        "id": "v-hanabi",
        "word": "花火",
        "reading": "はなび",
        "romaji": "hanabi",
        "meaning": "fireworks",
        "jlpt": "N5",
        "category": "Culture & Festivals",
        "kanjiList": [
            "花",
            "火"
        ],
        "isCompound": true,
        "sentenceJa": "夜に花火を見ました。",
        "sentenceReading": "よるに はなびを みました。",
        "sentenceEn": "I watched fireworks at night.",
        "breakdown": [
            {
                "kanji": "花",
                "meaning": "Flower",
                "reading": "はな"
            },
            {
                "kanji": "火",
                "meaning": "Fire",
                "reading": "び"
            }
        ],
        "linguisticNote": "花 means flower and 火 means fire; fireworks are poetically described as flowers of fire."
    },
    {
        "id": "v-chugokujin",
        "word": "中国人",
        "reading": "ちゅうごくじん",
        "romaji": "chuugokujin",
        "meaning": "Chinese person, Chinese people",
        "jlpt": "N5",
        "category": "People & Nationalities",
        "kanjiList": [
            "中",
            "国",
            "人"
        ],
        "isCompound": true,
        "sentenceJa": "あの人は中国人です。",
        "sentenceReading": "あの ひとは ちゅうごくじんです。",
        "sentenceEn": "That person is Chinese.",
        "breakdown": [
            {
                "kanji": "中",
                "meaning": "Middle, inside",
                "reading": "ちゅう"
            },
            {
                "kanji": "国",
                "meaning": "Country",
                "reading": "ごく"
            },
            {
                "kanji": "人",
                "meaning": "Person",
                "reading": "じん"
            }
        ],
        "linguisticNote": "中国 means China and 人 means person; 人 is commonly read じん when indicating nationality."
    },
    {
        "id": "v-chugokugo",
        "word": "中国語",
        "reading": "ちゅうごくご",
        "romaji": "chuugokugo",
        "meaning": "Chinese language",
        "jlpt": "N5",
        "category": "Language & Writing",
        "kanjiList": [
            "中",
            "国",
            "語"
        ],
        "isCompound": true,
        "sentenceJa": "中国語を少し話します。",
        "sentenceReading": "ちゅうごくごを すこし はなします。",
        "sentenceEn": "I speak a little Chinese.",
        "breakdown": [
            {
                "kanji": "中",
                "meaning": "Middle, inside",
                "reading": "ちゅう"
            },
            {
                "kanji": "国",
                "meaning": "Country",
                "reading": "ごく"
            },
            {
                "kanji": "語",
                "meaning": "Language, word",
                "reading": "ご"
            }
        ],
        "linguisticNote": "中国 means China and 語 means language; together they mean the Chinese language."
    },
    {
        "id": "v-nihonjin",
        "word": "日本人",
        "reading": "にほんじん",
        "romaji": "nihonjin",
        "meaning": "Japanese person, Japanese people",
        "jlpt": "N5",
        "category": "People & Nationalities",
        "kanjiList": [
            "日",
            "本",
            "人"
        ],
        "isCompound": true,
        "sentenceJa": "私の友達は日本人です。",
        "sentenceReading": "わたしの ともだちは にほんじんです。",
        "sentenceEn": "My friend is Japanese.",
        "breakdown": [
            {
                "kanji": "日",
                "meaning": "Sun, day",
                "reading": "に"
            },
            {
                "kanji": "本",
                "meaning": "Origin, book",
                "reading": "ほん"
            },
            {
                "kanji": "人",
                "meaning": "Person",
                "reading": "じん"
            }
        ],
        "linguisticNote": "日本 means Japan and 人 means person; together they describe a Japanese person."
    },
    {
        "id": "v-gaikokugo",
        "word": "外国語",
        "reading": "がいこくご",
        "romaji": "gaikokugo",
        "meaning": "foreign language",
        "jlpt": "N5",
        "category": "Language & Writing",
        "kanjiList": [
            "外",
            "国",
            "語"
        ],
        "isCompound": true,
        "sentenceJa": "外国語を勉強しています。",
        "sentenceReading": "がいこくごを べんきょうしています。",
        "sentenceEn": "I am studying a foreign language.",
        "breakdown": [
            {
                "kanji": "外",
                "meaning": "Outside, foreign",
                "reading": "がい"
            },
            {
                "kanji": "国",
                "meaning": "Country",
                "reading": "こく"
            },
            {
                "kanji": "語",
                "meaning": "Language",
                "reading": "ご"
            }
        ],
        "linguisticNote": "外 means outside, 国 means country and 語 means language; together they mean a language from another country."
    },
    {
        "id": "v-otona",
        "word": "大人",
        "reading": "おとな",
        "romaji": "otona",
        "meaning": "adult, grown-up",
        "jlpt": "N5",
        "category": "People & Relationships",
        "kanjiList": [
            "大",
            "人"
        ],
        "isCompound": true,
        "sentenceJa": "大人になったら日本へ行きたいです。",
        "sentenceReading": "おとなに なったら にほんへ いきたいです。",
        "sentenceEn": "I want to go to Japan when I become an adult.",
        "breakdown": [
            {
                "kanji": "大",
                "meaning": "Big, large",
                "reading": "おお"
            },
            {
                "kanji": "人",
                "meaning": "Person",
                "reading": "とな"
            }
        ],
        "linguisticNote": "大人 is a special vocabulary reading meaning an adult; its pronunciation is not a regular combination of the usual kanji readings."
    },
    {
        "id": "v-jinkou",
        "word": "人口",
        "reading": "じんこう",
        "romaji": "jinkou",
        "meaning": "population",
        "jlpt": "N5",
        "category": "People & Society",
        "kanjiList": [
            "人",
            "口"
        ],
        "isCompound": true,
        "sentenceJa": "この町の人口は多いです。",
        "sentenceReading": "この まちの じんこうは おおいです。",
        "sentenceEn": "The population of this town is large.",
        "breakdown": [
            {
                "kanji": "人",
                "meaning": "Person, people",
                "reading": "じん"
            },
            {
                "kanji": "口",
                "meaning": "Mouth, opening",
                "reading": "こう"
            }
        ],
        "linguisticNote": "人 means people and 口 means mouth; the compound is used for the population of a place."
    },
    {
        "id": "v-kitte",
        "word": "切手",
        "reading": "きって",
        "romaji": "kitte",
        "meaning": "postage stamp",
        "jlpt": "N5",
        "category": "Daily Life",
        "kanjiList": [
            "切",
            "手"
        ],
        "isCompound": true,
        "sentenceJa": "切手を二枚ください。",
        "sentenceReading": "きってを にまい ください。",
        "sentenceEn": "Please give me two stamps.",
        "breakdown": [
            {
                "kanji": "切",
                "meaning": "Cut",
                "reading": "きっ"
            },
            {
                "kanji": "手",
                "meaning": "Hand",
                "reading": "て"
            }
        ],
        "linguisticNote": "切 means cut and 手 means hand; 切手 is a fixed vocabulary word for a postage stamp."
    },
    {
        "id": "v-taisetsu",
        "word": "大切",
        "reading": "たいせつ（な）",
        "romaji": "taisetsu (na)",
        "meaning": "important, precious, valuable",
        "jlpt": "N5",
        "category": "Expressions & Modifiers",
        "kanjiList": [
            "大",
            "切"
        ],
        "isCompound": true,
        "sentenceJa": "家族はとても大切です。",
        "sentenceReading": "かぞくは とても たいせつです。",
        "sentenceEn": "Family is very important.",
        "breakdown": [
            {
                "kanji": "大",
                "meaning": "Big, great",
                "reading": "たい"
            },
            {
                "kanji": "切",
                "meaning": "Important, precious",
                "reading": "せつ"
            }
        ],
        "linguisticNote": "大 means great and 切 contributes the sense of importance or preciousness; 大切 is commonly used as a な-adjective."
    }];

// Helper methods
const SaiKanjiVocab = {
    getAllWords: function () {
        return KANJI_VOCAB_DB;
    },

    getWordsForKanji: function (kanjiChar) {
        if (!kanjiChar) return [];
        return KANJI_VOCAB_DB.filter(item => {
            return (item.kanjiList && item.kanjiList.includes(kanjiChar)) ||
                   item.word.includes(kanjiChar);
        });
    },

    getCombinations: function (categoryFilter) {
        return KANJI_VOCAB_DB.filter(item => {
            const isMulti = item.isCompound || item.kanjiList.length >= 2 || item.word.replace(/[ぁ-んァ-ン]/g, '').length >= 2;
            if (!isMulti) return false;
            if (!categoryFilter || categoryFilter === 'All') return true;
            return item.category === categoryFilter;
        });
    },

    getWordById: function (id) {
        return KANJI_VOCAB_DB.find(w => w.id === id) || null;
    },

    getCategories: function () {
        const set = new Set();
        KANJI_VOCAB_DB.forEach(w => { if (w.category) set.add(w.category); });
        return ['All', ...Array.from(set)];
    }
};

// Expose globally for both browser and Node.js
if (typeof window !== 'undefined') {
    window.KANJI_VOCAB_DB = KANJI_VOCAB_DB;
    window.SaiKanjiVocab = SaiKanjiVocab;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { KANJI_VOCAB_DB, SaiKanjiVocab };
}
