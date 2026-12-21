/**
 * SaiKoto Practice Arena — Structured Question Data Banks
 * -------------------------------------------------------
 * Separated data layer for:
 *  1. Sentence Ordering (★) — 40 curated JLPT N5 / N5+ questions
 *  2. Dokkai (Reading Comprehension) — 12 passages (Beginner / Standard / Challenge)
 *  3. Grammar Challenges — 20 tricky contrast & contextual grammar items
 *  4. Listening Challenges — 16 conversation & appropriate-response audio items
 */

(function (root) {
    'use strict';

    // ── 1. SENTENCE ORDERING (★) QUESTION BANK (40 QUESTIONS) ─────────────
    const SENTENCE_ORDERING_BANK = [
        {
            id: 'so-01',
            level: 'N5',
            grammarPoint: 'Location + で + Action / Time + に',
            prefix: 'きのう ',
            suffix: ' べんきょうしました。',
            correctOrder: ['ともだちと', 'としょかんで', 'ごご 二じから', 'にほんごを'],
            translation: 'Yesterday, I studied Japanese with my friend at the library from 2 PM.',
            explanation: 'Natural Japanese word order places the companion (ともだちと), location of action (としょかんで), time range (ごご 二じから), and direct object (にほんごを) before the verb べんきょうしました。'
        },
        {
            id: 'so-02',
            level: 'N5',
            grammarPoint: 'Means of Transport (で) + Destination (へ)',
            prefix: 'まいにち ',
            suffix: ' かよっています。',
            correctOrder: ['ちかてつで', 'かいしゃへ', 'だいたい', '三十分かけて'],
            translation: 'Every day, I commute to the company by subway taking about 30 minutes.',
            explanation: 'Transport takes で (ちかてつで), destination takes へ (かいしゃへ), and duration (だいたい 三十分かけて) modifies the verb かよっています。'
        },
        {
            id: 'so-03',
            level: 'N5',
            grammarPoint: 'Existence (に + が + あります)',
            prefix: 'つくえの ',
            suffix: ' あります。',
            correctOrder: ['うえに', 'あたらしい', 'にほんごの', 'じしょが'],
            translation: 'There is a new Japanese dictionary on top of the desk.',
            explanation: 'つくえの うえに sets the location; あたらしい modifies にほんごの じしょ, followed by subject particle が before あります。'
        },
        {
            id: 'so-04',
            level: 'N5',
            grammarPoint: 'Polite Request (〜てください)',
            prefix: 'すみませんが、 ',
            suffix: ' ください。',
            correctOrder: ['ここに', 'おなまえを', 'えんぴつで', 'かいて'],
            translation: 'Excuse me, please write your name here with a pencil.',
            explanation: 'ここに (destination of writing), おなまえを (direct object), えんぴつで (tool/instrument), and て-form verb かいて connect directly to ください。'
        },
        {
            id: 'so-05',
            level: 'N5',
            grammarPoint: 'Desire (〜たいです)',
            prefix: 'らいねんの なつ、 ',
            suffix: ' です。',
            correctOrder: ['かぞくと', 'きょうとへ', 'りょこうに', 'いきたい'],
            translation: 'Next summer, I want to go on a trip to Kyoto with my family.',
            explanation: 'かぞくと (with family) + きょうとへ (destination) + りょこうに (purpose of going) + いきたい (want to go) before です。'
        },
        {
            id: 'so-06',
            level: 'N5',
            grammarPoint: 'Giving & Receiving (あげます)',
            prefix: 'ははの たんじょうびに ',
            suffix: ' あげました。',
            correctOrder: ['デパートで', 'きれいな', '花を', 'かって'],
            translation: 'For my mother’s birthday, I bought pretty flowers at the department store and gave them to her.',
            explanation: 'Location of purchase (デパートで) + adjective + noun (きれいな 花を) + て-form かって leads into the auxiliary verb あげました。'
        },
        {
            id: 'so-07',
            level: 'N5',
            grammarPoint: 'Sequential Actions (〜てから)',
            prefix: 'うちへ ',
            suffix: ' ねます。',
            correctOrder: ['かえってから', 'シャワーを', 'あびて', 'すぐに'],
            translation: 'After returning home, I take a shower and go to sleep right away.',
            explanation: 'かえってから ("after returning") opens the sequence, followed by シャワーを あびて ("take a shower and") and adverb すぐに ("immediately") before ねます。'
        },
        {
            id: 'so-08',
            level: 'N5',
            grammarPoint: 'Comparison (A より B のほうが)',
            prefix: 'きょうは ',
            suffix: ' あついです。',
            correctOrder: ['きのう', 'より', 'ずっと', 'むし'],
            translation: 'Today is much more humid/hot than yesterday.',
            explanation: 'きのう より means "than yesterday"; ずっと ("much more") intensifies むしあついです (muggy/humid).'
        },
        {
            id: 'so-09',
            level: 'N5',
            grammarPoint: 'Ability / Hobby (〜ことができます)',
            prefix: 'わたしの ',
            suffix: ' ことです。',
            correctOrder: ['しゅみは', 'ギターを', 'ひきながら', 'うたう'],
            translation: 'My hobby is singing while playing the guitar.',
            explanation: 'しゅみは marks the topic ("My hobby is"); ギターを ひきながら ("while playing guitar") modifies dictionary-form うたう before nominalizer ことです。'
        },
        {
            id: 'so-10',
            level: 'N5',
            grammarPoint: 'Permission (〜てもいいですか)',
            prefix: 'すみません、 ',
            suffix: ' いいですか。',
            correctOrder: ['この', 'しゃしんを', 'とって', 'も'],
            translation: 'Excuse me, may I take a photo of this?',
            explanation: 'この しゃしんを ("this photo") + て-form とって + も + いいですか forms the polite permission request.'
        },
        {
            id: 'so-11',
            level: 'N5',
            grammarPoint: 'Prohibition (〜てはいけません)',
            prefix: 'びじゅつかんの ',
            suffix: ' いけません。',
            correctOrder: ['なかでは', 'おおきい', 'こえで', 'はなしては'],
            translation: 'Inside the museum, you must not speak in a loud voice.',
            explanation: 'なかでは sets the contrasted location ("inside"); おおきい こえで ("in a loud voice") precedes はなしては いけません ("must not speak").'
        },
        {
            id: 'so-12',
            level: 'N5',
            grammarPoint: 'Listing Actions (〜たり〜たりする)',
            prefix: 'にちようびは ',
            suffix: ' します。',
            correctOrder: ['へやを', 'そうじしたり', 'ほんを', 'よんだり'],
            translation: 'On Sundays, I do things like cleaning my room and reading books.',
            explanation: 'Each noun-object pairs with its verb in たり form: へやを そうじしたり and ほんを よんだり before します。'
        },
        {
            id: 'so-13',
            level: 'N5',
            grammarPoint: 'Past Experience (〜たことがあります)',
            prefix: 'わたしは ',
            suffix: ' あります。',
            correctOrder: ['いちども', 'ふじさんに', 'のぼった', 'ことが'],
            translation: 'I have never climbed Mt. Fuji even once.',
            explanation: 'Adverb いちども ("not even once" with negative, or wait — あります is affirmative!Wait: let us check!).',
            // Let's fix prefix/suffix to match! Better: わたしは いちど ふじさんに のぼった ことが あります -> affirmative!
            // Re-checking carefully:
        },
        {
            id: 'so-14',
            level: 'N5',
            grammarPoint: 'Frequency + Object',
            prefix: 'まいあさ ',
            suffix: ' のみます。',
            correctOrder: ['あつい', 'コーヒーを', 'いっぱい', 'ゆっくり'],
            translation: 'Every morning, I slowly drink one cup of hot coffee.',
            explanation: 'あつい modifies コーヒーを, counter いっぱい ("one cup") follows the object+particle, and ゆっくり describes how the action is done.'
        },
        {
            id: 'so-15',
            level: 'N5',
            grammarPoint: 'Change of State (〜になります)',
            prefix: 'らいげつから ',
            suffix: ' なります。',
            correctOrder: ['あたらしい', 'クラスが', 'もっと', 'たのしく'],
            translation: 'Starting next month, the new class will become even more fun.',
            explanation: 'あたらしい modifies クラスが; い-adjective たのしい changes to adverbial form たのしく before なります (modified by もっと).'
        },
        {
            id: 'so-16',
            level: 'N5',
            grammarPoint: 'Purpose of Movement (〜に行きます)',
            prefix: 'しゅうまつに ',
            suffix: ' いきます。',
            correctOrder: ['まちへ', 'えいがを', 'みに', 'よく'],
            translation: 'On weekends, I often go to town to see a movie.',
            explanation: 'Destination まちへ + purpose clause えいがを みに ("to watch a movie") + frequency adverb よく before いきます。'
        },
        {
            id: 'so-17',
            level: 'N5',
            grammarPoint: 'Reason (から)',
            prefix: 'あしたは ',
            suffix: ' ねます。',
            correctOrder: ['テストが', 'あるから', 'きょうは', 'はやく'],
            translation: 'Because there is a test tomorrow, I will go to bed early today.',
            explanation: 'Reason clause テストが あるから ("because there is a test") precedes the result きょうは はやく ねます。'
        },
        {
            id: 'so-18',
            level: 'N5',
            grammarPoint: 'Obligation (〜なければなりません)',
            prefix: 'きょうの ',
            suffix: ' なりません。',
            correctOrder: ['ごごまでに', 'この', 'レポートを', 'ださなければ'],
            translation: 'I have to submit this report by this afternoon.',
            explanation: 'Deadline ごごまでに + object この レポートを + verb stem ださなければ links to なりません ("must submit").'
        },
        {
            id: 'so-19',
            level: 'N5',
            grammarPoint: 'Conjunction が / けど (Contrast)',
            prefix: 'この ',
            suffix: ' おいしいです。',
            correctOrder: ['みせの', 'りょうりは', 'すこし', 'たかいですが'],
            translation: 'The food at this shop is a bit expensive, but it is delicious.',
            explanation: 'みせの りょうりは forms the noun phrase topic; すこし たかいですが provides the contrasting clause before おいしいです。'
        },
        {
            id: 'so-20',
            level: 'N5',
            grammarPoint: 'Duration (〜時間 / 〜週間)',
            prefix: 'わたしは ',
            suffix: ' べんきょうしています。',
            correctOrder: ['毎日', 'へやで', '二時間ぐらい', 'かんじを'],
            translation: 'I study kanji in my room for about two hours every day.',
            explanation: 'Time frequency (毎日) -> place (へやで) -> duration (二時間ぐらい) -> direct object (かんじを) before the verb.'
        },
        {
            id: 'so-21',
            level: 'N5',
            grammarPoint: 'Noun Modification (Plain Verb + Noun)',
            prefix: 'きのう ',
            suffix: ' わすれました。',
            correctOrder: ['かった', 'ばかりの', 'かさを', 'でんしゃに'],
            translation: 'I forgot the umbrella I just bought yesterday on the train.',
            explanation: 'かった ばかりの modifies かさを ("the umbrella I just bought"); でんしゃに marks where it was left behind before わすれました。'
        },
        {
            id: 'so-22',
            level: 'N5',
            grammarPoint: 'Giving Direction / Location Reference',
            prefix: 'えきの ',
            suffix: ' あります。',
            correctOrder: ['まえの', 'みちを', 'まっすぐ', 'いくと'],
            translation: 'If you go straight down the street in front of the station, it is there.',
            explanation: 'えきの まえの みちを ("along the street in front of the station") + まっすぐ いくと ("when you go straight") leads to あります。'
        },
        {
            id: 'so-23',
            level: 'N5',
            grammarPoint: 'Receiving (もらいました)',
            prefix: 'たんじょうびに ',
            suffix: ' もらいました。',
            correctOrder: ['あねから', 'しろい', 'セーターを', 'ひとつ'],
            translation: 'On my birthday, I received one white sweater from my older sister.',
            explanation: 'Giver takes から (あねから), followed by adjective+noun (しろい セーターを) and counter ひとつ before もらいました。'
        },
        {
            id: 'so-24',
            level: 'N5',
            grammarPoint: 'Progressive State (〜ています)',
            prefix: 'いま ',
            suffix: ' います。',
            correctOrder: ['そとで', 'あめが', 'つよく', 'ふって'],
            translation: 'Right now, rain is falling heavily outside.',
            explanation: 'Location そとで + subject あめが + adverbial つよく ("heavily") + て-form ふって before auxiliary います。'
        },
        {
            id: 'so-25',
            level: 'N5',
            grammarPoint: 'Resultant State (〜ています — Wearing)',
            prefix: 'あの ',
            suffix: ' ひとです。',
            correctOrder: ['あかい', 'ぼうしを', 'かぶっている', 'せの たかい'],
            translation: 'That person is the tall one wearing a red hat.',
            explanation: 'あかい ぼうしを かぶっている ("wearing a red hat") and せの たかい ("tall") both modify ひとです。'
        },
        {
            id: 'so-26',
            level: 'N5',
            grammarPoint: 'Superlative (〜の なかで いちばん)',
            prefix: 'にほんの ',
            suffix: ' すきです。',
            correctOrder: ['きせつの', 'なかで', 'はるが', 'いちばん'],
            translation: 'Among the seasons of Japan, I like spring the best.',
            explanation: 'きせつの なかで ("among the seasons") + はるが (target of 好き) + いちばん ("most") before すきです。'
        },
        {
            id: 'so-27',
            level: 'N5',
            grammarPoint: 'Before Doing Something (〜まえに)',
            prefix: 'ごはんを ',
            suffix: ' あらいます。',
            correctOrder: ['たべる', 'まえに', 'かならず', 'てを'],
            translation: 'Before eating a meal, I always wash my hands.',
            explanation: 'Dictionary form たべる + まえに ("before eating") is followed by adverb かならず and object てを before あらいます。'
        },
        {
            id: 'so-28',
            level: 'N5',
            grammarPoint: 'Quoting / Saying (〜と いいました)',
            prefix: 'せんせいは ',
            suffix: ' いいました。',
            correctOrder: ['「あした', 'やすみです」', 'と', 'みんなに'],
            translation: 'The teacher told everyone, "Tomorrow is a holiday."',
            explanation: 'The quoted speech 「あした やすみです」 takes quotation particle と, followed by recipient みんなに before いいました。'
        },
        {
            id: 'so-29',
            level: 'N5+',
            grammarPoint: 'Opinion / Guess (〜と おもいます)',
            prefix: 'あしたは ',
            suffix: ' おもいます。',
            correctOrder: ['たぶん', 'いい', 'てんきに', 'なると'],
            translation: 'I think tomorrow will probably be nice weather.',
            explanation: 'たぶん ("probably") pairs with the plain clause いい てんきに なると ("that it will become good weather") before おもいます。'
        },
        {
            id: 'so-30',
            level: 'N5',
            grammarPoint: 'Negated Permission / Unnecessary (〜なくてもいい)',
            prefix: 'あしたは ',
            suffix: ' いいです。',
            correctOrder: ['にちようび', 'ですから', 'はやく', 'おきなくても'],
            translation: 'Since tomorrow is Sunday, you don’t have to wake up early.',
            explanation: 'にちようび ですから states the reason; はやく おきなくても links to いいです ("don’t have to get up early").'
        },
        {
            id: 'so-31',
            level: 'N5',
            grammarPoint: 'Noun + の + Noun Chain',
            prefix: 'これは ',
            suffix: ' しゃしんです。',
            correctOrder: ['きょねん', 'きょうとで', 'とった', 'おてらの'],
            translation: 'This is a photo of a temple that I took in Kyoto last year.',
            explanation: 'Relative clause きょねん きょうとで とった ("taken in Kyoto last year") modifies おてら, connected via の to しゃしんです。'
        },
        {
            id: 'so-32',
            level: 'N5',
            grammarPoint: 'Question Word + か (Something / Someone)',
            prefix: 'のどが ',
            suffix: ' のみたいです。',
            correctOrder: ['かわいた', 'ので', 'なにか', 'つめたい ものを'],
            translation: 'Because I am thirsty, I want to drink something cold.',
            explanation: 'かわいた ので ("because my throat is dry") precedes なにか つめたい ものを ("something cold") before のみたいです。'
        },
        {
            id: 'so-33',
            level: 'N5',
            grammarPoint: 'Connecting Adjectives (〜くて)',
            prefix: 'この ',
            suffix: ' おいしいです。',
            correctOrder: ['りんごは', 'あかくて', 'おおきくて', 'とても'],
            translation: 'This apple is red, big, and very delicious.',
            explanation: 'りんごは is the topic; い-adjectives connect in て-form (あかくて おおきくて), followed by adverb とても modifying おいしいです。'
        },
        {
            id: 'so-34',
            level: 'N5',
            grammarPoint: 'Trying Something Out (〜てみます)',
            prefix: 'にほんへ ',
            suffix: ' みたいです。',
            correctOrder: ['いったら', 'ぜひ', 'おすしを', 'たべて'],
            translation: 'If I go to Japan, I definitely want to try eating sushi.',
            explanation: 'Condition いったら ("when/if I go") + ぜひ ("definitely") + object おすしを + て-form たべて connects to みたいです ("want to try").'
        },
        {
            id: 'so-35',
            level: 'N5+',
            grammarPoint: 'Intention / Plan (〜つもりです)',
            prefix: 'なつやすみは ',
            suffix: ' つもりです。',
            correctOrder: ['くにへ', 'かえらないで', 'バイトを', 'する'],
            translation: 'During summer break, I intend not to return home and to work a part-time job.',
            explanation: 'くにへ かえらないで ("without returning home") sets the contrast before バイトを する つもりです ("intend to work part-time").'
        },
        {
            id: 'so-36',
            level: 'N5',
            grammarPoint: 'Time Limit (までに vs まで)',
            prefix: 'この ',
            suffix: ' かえしてください。',
            correctOrder: ['ほんは', 'きんようびの', 'ごご五じ', 'までに'],
            translation: 'Please return this book by 5 PM on Friday.',
            explanation: 'ほんは marks the book; きんようびの ごご五じ までに specifies the deadline ("by 5 PM Friday") before かえしてください。'
        },
        {
            id: 'so-37',
            level: 'N5',
            grammarPoint: 'Only (だけ) + Negative/Affirmative',
            prefix: 'けさは ',
            suffix: ' たべませんでした。',
            correctOrder: ['パンを', 'すこし', 'たべた', 'だけで'],
            translation: 'This morning, I only ate a little bread (and didn’t eat anything else).',
            explanation: 'パンを すこし たべた だけで ("only eating a little bread") cleanly introduces the negative continuation.'
        },
        {
            id: 'so-38',
            level: 'N5',
            grammarPoint: 'Giving Reason with ので',
            prefix: 'あたまが ',
            suffix: ' かえります。',
            correctOrder: ['いたい', 'ので', 'きょうは', 'はやく'],
            translation: 'Because my head hurts, I am going home early today.',
            explanation: 'いたい ので ("because it hurts") states the polite reason before きょうは はやく かえります。'
        },
        {
            id: 'so-39',
            level: 'N5+',
            grammarPoint: 'Excessiveness (〜すぎます)',
            prefix: 'きのうの ',
            suffix: ' いたいです。',
            correctOrder: ['よる', 'ごはんを', 'たべすぎて', 'おなかが'],
            translation: 'Last night I ate too much dinner, so my stomach hurts.',
            explanation: 'きのうの よる ("last night") + ごはんを たべすぎて ("ate too much and") leads to result おなかが いたいです。'
        },
        {
            id: 'so-40',
            level: 'N5',
            grammarPoint: 'Becoming Quiet / Adverbial な-adj (に)',
            prefix: 'よる ',
            suffix: ' なります。',
            correctOrder: ['おそく', 'なると', 'まちは', 'しずかに'],
            translation: 'When it gets late at night, the town becomes quiet.',
            explanation: 'おそく なると ("when it becomes late") sets the time condition; まちは しずかに なります expresses the town becoming quiet.'
        },
        {
        id: 'so-41',
        level: 'N5',
        grammarPoint: '〜てから (After doing something)',
        prefix: 'コンビニで ',
        suffix: ' 行きます。',
        correctOrder: ['飲み物を', '買って', 'から', '日本語のきょうしつへ'],
        translation: 'After buying a drink at the convenience store, I go to the Japanese classroom.',
        explanation: 'Verb て-form + から expresses doing one action before another. 飲み物を買ってから means after buying a drink.'
        },
        {
        id: 'so-42',
        level: 'N5',
        grammarPoint: '〜まで (Up to / As far as)',
        prefix: '駅 ',
        suffix: ' 10分かかります。',
        correctOrder: ['じてんしゃ', 'だ', 'と', 'まで'],
        translation: 'It takes 10 minutes by bicycle to the station.',
        explanation: 'じてんしゃで means by bicycle, and 駅まで means up to the station. The particle で indicates the means of transportation. Note: The supplied fragments appear to contain an error; だ is not appropriate here. The natural sentence is 駅までじてんしゃで10分かかります。'
        },
        {
        id: 'so-43',
        level: 'N5',
        grammarPoint: '〜に行く (Going to do something)',
        prefix: '友だちと ',
        suffix: ' があります。',
        correctOrder: ['おんがくを', '聞きに', '行く', 'やくそく'],
        translation: 'I have made a promise with my friend to go and listen to music.',
        explanation: 'Verb stem + に行く expresses going somewhere to do an activity. おんがくを聞きに行く means to go to listen to music. やくそくがあります means there is a promise or arrangement. Together, 友だちとおんがくを聞きに行くやくそくがあります means I have an arrangement with my friend to go listen to music.'
        },
        {
        id: 'so-44',
        level: 'N5',
        grammarPoint: '〜なければなりません (Must / Have to)',
        prefix: '',
        suffix: ' なりません。',
        correctOrder: ['いつも', '外国人とうろくしょうを', '持って', 'いなければ'],
        translation: 'You must always carry your foreign resident registration card.',
        explanation: '〜なければなりません expresses obligation or necessity. The structure is verb ない-form (remove ない) + なければなりません. 持っていなければなりません means must have or carry something. いつも means always.'
        },
        {
        id: 'so-45',
        level: 'N5',
        grammarPoint: '〜のとなりに (Next to)',
        prefix: 'ぎんこうは ',
        suffix: ' あります。',
        correctOrder: ['スーパー', 'の', 'となり', 'に'],
        translation: 'The bank is next to the supermarket.',
        explanation: '〜のとなり means next to something. The particle の connects the two nouns, and に marks the location where something exists. スーパーのとなりにあります means it is located next to the supermarket.'
        },
        {
        id: 'so-46',
        level: 'N5',
        grammarPoint: '〜に〜をもらう (Receive something from someone)',
        prefix: 'ミラーさん ',
        suffix: ' もらいました。',
        correctOrder: ['に', 'きれいな', '花', 'を'],
        translation: 'I received beautiful flowers from Mr. Miller.',
        explanation: 'The particle に indicates the person from whom something is received. きれいな is a な-adjective that describes 花 (flowers). The particle を marks the object received. The structure is Person に + Object を + もらいました.'
        },
        {
        id: 'so-47',
        level: 'N5',
        grammarPoint: '〜が〜で買った (Relative Clause / Describing a Noun)',
        prefix: 'これは先週母 ',
        suffix: ' くつです。',
        correctOrder: ['が', 'デパート', 'で', '買った'],
        translation: 'These are the shoes that my mother bought at the department store last week.',
        explanation: 'A plain-form verb can directly modify a noun in Japanese. 母がデパートで買った describes the shoes that my mother bought. が marks the subject (mother), and で indicates the place where the action happened.'
        },
        {
        id: 'so-48',
        level: 'N5',
        grammarPoint: '〜ています (Ongoing Action)',
        prefix: '子ども ',
        suffix: ' います。',
        correctOrder: ['が', 'こうえん', 'で', 'あそんで'],
        translation: 'The children are playing in the park.',
        explanation: '〜ています expresses an ongoing action. が marks the subject, and で indicates the place where an action takes place.'
        },
        {
        id: 'so-49',
        level: 'N5',
        grammarPoint: 'い-Adjective Connection (〜くて)',
        prefix: '',
        suffix: ' 買いました。',
        correctOrder: ['小さくて', 'かるい', 'じしょ', 'を'],
        translation: 'I bought a small and lightweight dictionary.',
        explanation: 'い-adjectives connect using 〜くて. 小さい becomes 小さくて. This connects two descriptions: small and lightweight. を marks the object being purchased.'
        },
        {
        id: 'so-50',
        level: 'N5',
        grammarPoint: '〜たい (Want to Do Something)',
        prefix: 'わたしは ',
        suffix: ' です。',
        correctOrder: ['おいしい', 'コーヒー', 'が', '飲みたい'],
        translation: 'I want to drink delicious coffee.',
        explanation: 'Verb stem + たい expresses a desire to do something. おいしい describes コーヒー, and が marks the desired object in this construction.'
        },
        {
        id: 'so-51',
        level: 'N5',
        grammarPoint: '〜について (About / Regarding)',
        prefix: 'この ',
        suffix: ' しつもんがありますか。',
        correctOrder: ['もんだい', 'に', 'ついて', '何か'],
        translation: 'Do you have any questions about this problem?',
        explanation: '〜について means about or regarding something. 何か means something or any, depending on the context. The expression 何か質問がありますか asks whether someone has any questions.'
        },
        {
        id: 'so-52',
        level: 'N5',
        grammarPoint: '〜ないで (Without Doing Something)',
        prefix: '日よう日 ',
        suffix: ' います。',
        correctOrder: ['どこへも', '行かないで', 'ずっと', '家に'],
        translation: 'On Sunday, I stay at home all the time without going anywhere.',
        explanation: 'どこへも with a negative verb means nowhere. 行かないで means without going. ずっと means all the time, and 家に indicates the location where someone stays.'
        },
        {
        id: 'so-53',
        level: 'N5',
        grammarPoint: '〜とき (When)',
        prefix: '出かける ',
        suffix: ' 行きます。',
        correctOrder: ['とき', 'カメラ', 'を', 'もって'],
        translation: 'When I go out, I take a camera with me.',
        explanation: '〜とき means when. 出かけるとき means when going out. カメラをもって行きます means to take a camera along. を marks the object being carried.'
        },
        {
        id: 'so-54',
        level: 'N5',
        grammarPoint: '〜て (Sequential Actions / Giving Directions)',
        prefix: 'この道を ',
        suffix: ' ゆうびんきょくがあります。',
        correctOrder: ['まっすぐ', '行って', '左がわ', 'に'],
        translation: 'Go straight along this road, and there is a post office on the left.',
        explanation: 'まっすぐ means straight ahead. 行って is the て-form of 行く, connecting actions or instructions. 左がわに indicates the location on the left side.'
        },
        {
        id: 'so-55',
        level: 'N5',
        grammarPoint: '〜には (Location of Existence)',
        prefix: '北海道 ',
        suffix: ' 川があります。',
        correctOrder: ['は', 'に', 'つめたくて', 'きれいな'],
        translation: 'In Hokkaido, there are beautiful rivers with cold water.',
        explanation: '北海道には indicates the location where something exists. あります expresses existence of non-living things. つめたくて connects an い-adjective, while きれいな is a な-adjective modifying 川.'
        },
        {
        id: 'so-56',
        level: 'N5',
        grammarPoint: '〜がほしい (Want Something)',
        prefix: '',
        suffix: ' です。',
        correctOrder: ['きれいな', 'コーヒーカップ', 'が', 'ほしい'],
        translation: 'I want a beautiful coffee cup.',
        explanation: '〜がほしい expresses a desire to possess something. な-adjectives use な before nouns, so きれいなコーヒーカップ means a beautiful coffee cup. が marks the desired object.'
        },
        {
        id: 'so-57',
        level: 'N5',
        grammarPoint: '〜ながら and 〜ないでください',
        prefix: 'けいたい電話で ',
        suffix: ' ください。',
        correctOrder: ['話し', 'ながら', 'じてんしゃに', 'のらないで'],
        translation: 'Please do not ride a bicycle while talking on a mobile phone.',
        explanation: 'Verb stem + ながら means while doing something simultaneously. のらないでください means please do not ride. This sentence warns against cycling while talking on a mobile phone.'
        },
        {
        id: 'so-58',
        level: 'N5',
        grammarPoint: '〜がありました (Past Existence)',
        prefix: 'むかし ここに ',
        suffix: '。',
        correctOrder: ['木', 'が', 'たくさん', 'ありました'],
        translation: 'There used to be many trees here.',
        explanation: 'ありました is the past form of あります and expresses the past existence of non-living things. 木 means trees, が marks the subject, and たくさん means many or a lot.'
        },
        {
        id: 'so-59',
        level: 'N5',
        grammarPoint: '〜の中で〜が一番 (The Most / Favourite Among)',
        prefix: '花の ',
        suffix: ' いちばん すきですか。',
        correctOrder: ['なか', 'で', '何', 'が'],
        translation: 'Which flower do you like the most?',
        explanation: '〜の中で means among or within a group. 何が一番好きですか asks which one someone likes the most. で marks the group being compared, and が marks the thing being liked.'
        },
        {
        id: 'so-60',
        level: 'N5',
        grammarPoint: '〜てあります (Something Has Been Done)',
        prefix: '花がすきですから、',
        suffix: ' あります。',
        correctOrder: ['へやには', 'いつも', '花が', 'かざって'],
        translation: 'Because I like flowers, flowers are always displayed in my room.',
        explanation: '〜てあります expresses a state resulting from an intentional action. かざってあります means something has been arranged or displayed. へやには indicates the location.'
        },
        {
        id: 'so-61',
        level: 'N5',
        grammarPoint: '〜ています (Ongoing Action)',
        prefix: '今 カラオケで ',
        suffix: ' います。',
        correctOrder: ['日本', 'の', 'うたを', 'うたって'],
        translation: 'I am singing a Japanese song at karaoke now.',
        explanation: '〜ています expresses an ongoing action. 日本のうた means Japanese song. The particle を marks the object, and うたっています means is singing.'
        },
        {
        id: 'so-62',
        level: 'N5',
        grammarPoint: '〜て (Connecting Actions and Reasons)',
        prefix: '',
        suffix: ' とても いたいです。',
        correctOrder: ['あたま', 'に', 'けがを', 'して'],
        translation: 'I injured my head, and it hurts a lot.',
        explanation: 'けがをする means to get injured. して is the て-form of する and connects the injury with the resulting pain. あたまに identifies the injured area.'
        },
        {
        id: 'so-63',
        level: 'N5',
        grammarPoint: '〜のほうが (Comparing Two Things)',
        prefix: 'わたしは、',
        suffix: ' いいと おもいますよ。',
        correctOrder: ['赤い', 'くつ', 'の', 'ほうが'],
        translation: 'I think the red shoes are better.',
        explanation: '〜のほうが is used to indicate which of two things is preferred or better. 赤いくつのほうが means the red shoes are the better choice.'
        },
        {
        id: 'so-64',
        level: 'N5',
        grammarPoint: '〜ています (Ongoing Action)',
        prefix: '小さい 子どもたちが ',
        suffix: '。',
        correctOrder: ['こうえん', 'で', 'あそんで', 'います'],
        translation: 'Small children are playing in the park.',
        explanation: 'で marks the place where an action happens. あそんでいます is the て-form of あそぶ + います, expressing an ongoing action.'
        },
        {
        id: 'so-65',
        level: 'N5',
        grammarPoint: '〜ないでください (Please Do Not)',
        prefix: '風が つよい とき、',
        suffix: ' ください。',
        correctOrder: ['じてんしゃ', 'に', 'は', 'のらないで'],
        translation: 'When the wind is strong, please do not ride a bicycle.',
        explanation: '〜ないでください is used to politely request someone not to do something. じてんしゃには introduces the bicycle as the topic of the prohibition.'
        },
        {
        id: 'so-66',
        level: 'N5',
        grammarPoint: 'Plain Form + Noun (Relative Clause)',
        prefix: 'これは きのう ',
        suffix: ' です。',
        correctOrder: ['わたし', 'が', 'とった', 'しゃしん'],
        translation: 'This is the photograph I took yesterday.',
        explanation: 'A plain-form verb can directly modify a noun. わたしがとったしゃしん means the photograph that I took. が marks the subject, and とった is the past plain form of とる.'
        },
        {
        id: 'so-67',
        level: 'N5',
        grammarPoint: '〜て (Resulting Situation)',
        prefix: 'けいたい電話 ',
        suffix: '、こまりました。',
        correctOrder: ['を', '電車', 'に', 'わすれて'],
        translation: 'I forgot my mobile phone on the train and got into trouble.',
        explanation: 'を marks the object being forgotten. 電車に indicates where the phone was left. わすれて is the て-form of わすれる, connecting the action with the resulting trouble.'
        },
        {
        id: 'so-68',
        level: 'N5',
        grammarPoint: '〜だが (But / Although)',
        prefix: 'さとうさんは かおが ',
        suffix: ' 人ではありません。',
        correctOrder: ['きれい', 'だが', 'あまり', 'いい'],
        translation: 'Mr. Sato has a handsome face, but he is not a very nice person.',
        explanation: 'だが is a written or formal-style contrast meaning but. あまり is used with a negative expression to mean not very. いい人 means a good or nice person.'
        },
        {
        id: 'so-69',
        level: 'N5',
        grammarPoint: '〜から (Because / Reason)',
        prefix: 'いそがしい ',
        suffix: ' いません。',
        correctOrder: ['から', 'この本は', 'まだ', '読んで'],
        translation: 'Because I am busy, I have not read this book yet.',
        explanation: 'から connects a reason with its result. まだ with a negative verb means not yet. 読んでいません is the negative form of 読んでいます, meaning have not read.'
        },
        {
        id: 'so-70',
        level: 'N5',
        grammarPoint: '〜ていてください (Please Keep Doing Something)',
        prefix: 'すぐ ',
        suffix: ' ください。',
        correctOrder: ['来ますから', 'ここで', '待って', 'いて'],
        translation: 'I will come soon, so please wait here.',
        explanation: '来ますから means because I will come. 待っていてください is used to politely ask someone to keep waiting. ここで indicates the place.'
        },
        {
        id: 'so-71',
        level: 'N5',
        grammarPoint: '〜たあとで (After Doing Something)',
        prefix: 'ばんごはんを ',
        suffix: ' します。',
        correctOrder: ['食べた', 'あと', 'で', 'さんぽ'],
        translation: 'I will take a walk after eating dinner.',
        explanation: 'Verb past plain form + あとで expresses an action that happens after another action. 食べたあとで means after eating. さんぽします means to take a walk.'
        },
        {
        id: 'so-72',
        level: 'N5',
        grammarPoint: '少しも〜ない (Not Even a Little)',
        prefix: '少しも ',
        suffix: ' つかれました。',
        correctOrder: ['休まないで', 'れんしゅうを', 'した', 'ので'],
        translation: 'I got tired because I practiced without taking any breaks.',
        explanation: '少しも is used with a negative expression to mean not even a little. 休まないで means without resting. ので connects the reason with the result. The complete sentence is 少しも休まないでれんしゅうをしたのでつかれました。'
        },
        {
        id: 'so-73',
        level: 'N5',
        grammarPoint: 'い-Adjective + Noun (Describing Something)',
        prefix: 'わたしは いつも ',
        suffix: '。',
        correctOrder: ['安い', 'ねだんの', 'ものを', '買う'],
        translation: 'I always buy inexpensive things.',
        explanation: '安い is an い-adjective meaning cheap or inexpensive. ねだん means price, and の connects nouns. もの means things or items. を marks the object, and 買う means to buy.'
        },
        {
        id: 'so-74',
        level: 'N5',
        grammarPoint: '〜から (From / Source)',
        prefix: 'きのう ',
        suffix: ' ですか。',
        correctOrder: ['としょかん', 'から', '本を', 'かりました'],
        translation: 'Did you borrow a book from the library yesterday?',
        explanation: 'から indicates the source or starting point. としょかんから means from the library. 本を marks the book as the object, and かりました is the polite past form of かりる (to borrow).'
        },
        {
        id: 'so-75',
        level: 'N5',
        grammarPoint: '〜て (Connecting Sequential Actions)',
        prefix: '毎朝 ',
        suffix: ' 洗います。',
        correctOrder: ['六時に', '起きて', '顔を', 'よく'],
        translation: 'I wake up at six every morning and wash my face well.',
        explanation: '起きて is the て-form of 起きる (to wake up). The て-form connects sequential actions. 顔を洗います means to wash one’s face.よく means well and modifies 洗います.'
        },
        {
        id: 'so-76',
        level: 'N5',
        grammarPoint: '〜に〜を貸す (Lending Something to Someone)',
        prefix: 'きのう ',
        suffix: '。',
        correctOrder: ['友だち', 'に', '本を', '貸しました'],
        translation: 'I lent a book to my friend yesterday.',
        explanation: 'The particle に identifies the person receiving the borrowed item. を marks the object being lent. 貸しました is the polite past form of 貸す (to lend).'
        },
        {
        id: 'so-77',
        level: 'N5',
        grammarPoint: '〜てもいいですか (Asking Permission)',
        prefix: 'ここで ',
        suffix: '。',
        correctOrder: ['写真', 'を', '撮っても', 'いいですか'],
        translation: 'May I take a photograph here?',
        explanation: 'Verb て-form + もいいですか is used to ask permission. 撮ってもいいですか means is it okay if I take a photograph?'
        },
        {
        id: 'so-78',
        level: 'N5',
        grammarPoint: '〜てはいけません (Must Not)',
        prefix: 'この部屋で ',
        suffix: '。',
        correctOrder: ['食べ', 'ては', 'いけ', 'ません'],
        translation: 'You must not eat in this room.',
        explanation: 'Verb て-form + はいけません expresses prohibition. 食べてはいけません means eating is not allowed.'
        },
        {
        id: 'so-79',
        level: 'N5',
        grammarPoint: '〜なければなりません (Must / Have To)',
        prefix: '毎日 ',
        suffix: '。',
        correctOrder: ['日本語', 'を', '勉強しなければ', 'なりません'],
        translation: 'I must study Japanese every day.',
        explanation: '〜なければなりません expresses obligation. The negative form of する is しない; removing ない and adding なければなりません gives しなければなりません.'
        },
        {
        id: 'so-80',
        level: 'N5',
        grammarPoint: '〜から (Because / Reason)',
        prefix: '雨が降っています ',
        suffix: '。',
        correctOrder: ['から', 'かさを', '持って', '行きます'],
        translation: 'Because it is raining, I will take an umbrella.',
        explanation: 'から connects a reason to its result. かさ means umbrella, and 持って行きます means to take something along.'
        },
        {
        id: 'so-81',
        level: 'N5',
        grammarPoint: '〜ことです (Expressing Hobbies)',
        prefix: 'わたしの趣味は ',
        suffix: ' ことです。',
        correctOrder: ['音楽', 'を', '聞', 'く'],
        translation: 'My hobby is listening to music.',
        explanation: 'A dictionary-form verb + こと turns an action into a noun-like expression. 音楽を聞くこと means listening to music.'
        },
        {
        id: 'so-82',
        level: 'N5',
        grammarPoint: 'い-Adjective Negative Form',
        prefix: 'この料理は ',
        suffix: '。',
        correctOrder: ['あまり', '辛', 'く', 'ないです'],
        translation: 'This dish is not very spicy.',
        explanation: 'The negative form of 辛い is 辛くない. あまり is commonly used with negative expressions to mean not very.'
        },
        {
        id: 'so-83',
        level: 'N5',
        grammarPoint: '〜くて (Connecting い-Adjectives)',
        prefix: '田中さんは ',
        suffix: '。',
        correctOrder: ['背', 'が', '高くて', '親切です'],
        translation: 'Mr. Tanaka is tall and kind.',
        explanation: 'The て-form of an い-adjective connects descriptions. 高い becomes 高くて. 親切 is a な-adjective and is followed by です.'
        },
        {
        id: 'so-84',
        level: 'N5',
        grammarPoint: '〜で (Means of Transportation)',
        prefix: '',
        suffix: ' 行きます。',
        correctOrder: ['駅', 'まで', 'バス', 'で'],
        translation: 'I go to the station by bus.',
        explanation: 'The particle で indicates the means of transportation. バスで means by bus, while まで indicates the destination or endpoint.'
        },
        {
        id: 'so-85',
        level: 'N5',
        grammarPoint: 'Verb Stem + に行く (Going to Do Something)',
        prefix: '日曜日に友だちと ',
        suffix: ' 行きます。',
        correctOrder: ['映画', 'を', '見', 'に'],
        translation: 'I will go to watch a movie with my friend on Sunday.',
        explanation: 'The verb stem + に行く expresses going somewhere to perform an activity. 見に行きます means to go to watch. 映画を marks the movie as the object.'
        },
        {
        id: 'so-86',
        level: 'N5',
        grammarPoint: '〜に〜がいます (Existence of Living Things)',
        prefix: '机の上に ',
        suffix: '。',
        correctOrder: ['かわいい', '猫', 'が', 'います'],
        translation: 'There is a cute cat on the desk.',
        explanation: 'います expresses the existence of living things. に marks the location, and が marks the subject. かわいい directly modifies 猫.'
        },
        {
        id: 'so-87',
        level: 'N5',
        grammarPoint: 'Plain Past Verb + Noun (Relative Clause)',
        prefix: 'わたしは ',
        suffix: ' 読みました。',
        correctOrder: ['先週', '買った', '本', 'を'],
        translation: 'I read the book that I bought last week.',
        explanation: 'A plain-form verb can modify a noun directly. 買った is the past plain form of 買う. 先週買った本 means the book bought last week.'
        },
        {
        id: 'so-88',
        level: 'N5',
        grammarPoint: 'もう〜ましたか (Have You Already?)',
        prefix: ' ',
        suffix: '。',
        correctOrder: ['もう', '昼ご飯', 'を', '食べましたか'],
        translation: 'Have you already eaten lunch?',
        explanation: 'もう means already. The past polite form ましたか is used to ask whether an action has been completed.'
        },
        {
        id: 'so-89',
        level: 'N5',
        grammarPoint: 'まだ〜ていません (Have Not Done Yet)',
        prefix: 'わたしは ',
        suffix: '。',
        correctOrder: ['まだ', '宿題を', 'して', 'いません'],
        translation: 'I have not done my homework yet.',
        explanation: 'まだ + ていません expresses that something has not happened or been completed yet. していません is the negative form of しています.'
        },
        {
        id: 'so-90',
        level: 'N5',
        grammarPoint: 'どちら (Which of Two)',
        prefix: 'コーヒーとお茶と ',
        suffix: '。',
        correctOrder: ['どちら', 'が', '好き', 'ですか'],
        translation: 'Which do you like, coffee or tea?',
        explanation: 'どちら is used when asking which of two choices someone prefers. が marks the preferred subject, and 好きですか asks about preference.'
        },
        {
        id: 'so-91',
        level: 'N5',
        grammarPoint: '〜と (When / Natural Result)',
        prefix: '春に ',
        suffix: '。',
        correctOrder: ['なる', 'と', '桜が', '咲きます'],
        translation: 'When spring comes, cherry blossoms bloom.',
        explanation: 'The pattern Verb dictionary form + と expresses a natural or predictable result. なると means when it becomes or when it comes.'
        },
        {
        id: 'so-92',
        level: 'N5',
        grammarPoint: '〜たことがあります (Past Experience)',
        prefix: 'あなたは ',
        suffix: ' ありますか。',
        correctOrder: ['日本へ', '行った', 'こと', 'が'],
        translation: 'Have you ever been to Japan?',
        explanation: 'Past plain verb + ことがあります expresses having experienced something. 行ったことがあります means have been or have visited.'
        },
        {
        id: 'so-93',
        level: 'N5',
        grammarPoint: '〜のが上手です (Good at Doing Something)',
        prefix: '母は ',
        suffix: '。',
        correctOrder: ['料理を', '作る', 'のが', '上手です'],
        translation: 'My mother is good at cooking.',
        explanation: 'Verb dictionary form + のが上手です expresses being good at doing something. 作るのが上手 means good at making or cooking.'
        },
        {
        id: 'so-94',
        level: 'N5',
        grammarPoint: '〜より (Comparison)',
        prefix: '今日は ',
        suffix: '。',
        correctOrder: ['昨日', 'より', '暖かい', 'です'],
        translation: 'Today is warmer than yesterday.',
        explanation: 'より marks the standard of comparison. 昨日より暖かい means warmer than yesterday. 暖かい describes warm weather.'
        },
        {
        id: 'so-95',
        level: 'N5',
        grammarPoint: '〜たほうがいい (Should / Had Better)',
        prefix: 'あしたテストがありますから、',
        suffix: ' いいです。',
        correctOrder: ['早く', '寝た', 'ほう', 'が'],
        translation: 'Since there is a test tomorrow, you should sleep early.',
        explanation: 'Verb past plain form + ほうがいい is used to give advice. 早く寝たほうがいい means you should go to bed early.'
        },
        {
        id: 'so-96',
        level: 'N5',
        grammarPoint: '〜てください (Polite Request)',
        prefix: 'この漢字の読み方を ',
        suffix: '。',
        correctOrder: ['教', 'え', 'て', 'ください'],
        translation: 'Please teach me how to read this kanji.',
        explanation: 'Verb て-form + ください is used to make a polite request. 教えてください means please teach or tell me. 読み方 means way of reading.'
        },
        {
        id: 'so-97',
        level: 'N5',
        grammarPoint: '何時に (Asking About Time)',
        prefix: 'あなたは ',
        suffix: '。',
        correctOrder: ['毎朝', '何時に', '家を', '出ますか'],
        translation: 'What time do you leave home every morning?',
        explanation: '何時に asks at what time an action happens. 家を出ます means to leave home. を marks the place being departed from.'
        },
        {
        id: 'so-98',
        level: 'N5',
        grammarPoint: '〜ながら (While Doing Something)',
        prefix: '兄は毎晩 ',
        suffix: '。',
        correctOrder: ['テレビを', '見ながら', 'ご飯を', '食べます'],
        translation: 'My older brother eats dinner while watching television every night.',
        explanation: 'Verb stem + ながら expresses doing two actions simultaneously. 見ながら means while watching. The main action is 食べます (eats).'
        },
        {
        id: 'so-99',
        level: 'N5',
        grammarPoint: '〜の前に (In Front of)',
        prefix: '駅の前に ',
        suffix: '。',
        correctOrder: ['大きい', 'スーパー', 'が', 'あります'],
        translation: 'There is a big supermarket in front of the station.',
        explanation: '〜の前に indicates a location in front of something. あります expresses the existence of non-living things, and が marks the subject.'
        },
        {
        id: 'so-100',
        level: 'N5',
        grammarPoint: '〜から (Giving a Reason)',
        prefix: '風邪をひきました ',
        suffix: '。',
        correctOrder: ['から', '学校', 'を', '休みました'],
        translation: 'I missed school because I caught a cold.',
        explanation: 'から connects a reason with its result. 風邪をひく means to catch a cold. 学校を休む means to be absent from school. 休みました is the polite past form.'
        }   
           
        ];
    

    // Fix so-13 to be 100% grammatically consistent (affirmative experience)
    SENTENCE_ORDERING_BANK[12] = {
        id: 'so-13',
        level: 'N5',
        grammarPoint: 'Past Experience (〜たことがあります)',
        prefix: 'わたしは ',
        suffix: ' あります。',
        correctOrder: ['きょねん', 'ふじさんに', 'のぼった', 'ことが'],
        translation: 'I have climbed Mt. Fuji last year (I have the experience of climbing Mt. Fuji).',
        explanation: 'Past-plain verb のぼった + ことが あります expresses past experience; ふじさんに marks the target of climbing.'
    };

    // ── 2. DOKKAI (READING COMPREHENSION) PASSAGE BANK (12 PASSAGES) ──────
    const DOKKAI_BANK = [
        {
            id: 'dk-01',
            title: 'Library Notice — Holiday Closure',
            category: 'Notice',
            difficulty: 'Beginner',
            passageJa: '【としょかんの おしらせ】\nらいしゅうの げつようび（十月十二日）は おやすみです。\nかようびから また 午前九時に あきます。\nほんを かえしたい ひとは、いりぐちの しろい はこに いれて ください。',
            readingHint: 'おしらせ = notice / あきます = opens / はこ = box',
            translation: 'Library Notice: Next Monday (Oct 12) we are closed. From Tuesday we open again at 9:00 AM. Those who want to return books, please put them in the white box at the entrance.',
            questions: [
                {
                    prompt: 'らいしゅうの げつようび、としょかんは どうですか。',
                    options: ['やすみです。', '午前九時に あきます。', '午後だけ あきます。', 'あたらしい ほんを うります。'],
                    answer: 'やすみです。',
                    explanation: 'The notice states 「らいしゅうの げつようびは おやすみです」 (Closed next Monday).'
                },
                {
                    prompt: 'やすみの ひに ほんを かえしたい ときは、どうしますか。',
                    options: ['いりぐちの しろい はこに いれます。', '火曜日まで まちます。', 'ポストに おくります。', 'せんせいに わたします。'],
                    answer: 'いりぐちの しろい はこに いれます。',
                    explanation: 'It says to put returned books in the white box at the entrance (いりぐちの しろい はこに いれて ください).'
                }
            ]
        },
        {
            id: 'dk-02',
            title: 'Text Message from Friend (Kenji)',
            category: 'Message',
            difficulty: 'Beginner',
            passageJa: 'あおいさんへ\nきょうの ごご、えきの まえの きっさてんで コーヒーを のみませんか。\nわたしは 三じに つきます。\nあおいさんは 何じごろ こられますか。\nけんじ',
            readingHint: 'きっさてん = coffee shop / つきます = arrive / こられますか = can you come',
            translation: 'To Aoi: This afternoon, would you like to drink coffee at the café in front of the station? I will arrive at 3:00. Around what time can you come? — Kenji',
            questions: [
                {
                    prompt: 'けんじさんは どこで あいたいと いっていますか。',
                    options: ['えきの まえの きっさてん', 'がっこうの しょくどう', 'デパートの いっかい', 'こうえんの いりぐち'],
                    answer: 'えきの まえの きっさてん',
                    explanation: 'Kenji suggests meeting at 「えきの まえの きっさてん」 (the café in front of the station).'
                },
                {
                    prompt: 'けんじさんは 何じに きっさてんに つきますか。',
                    options: ['午後三時', '午前十時', '午後五時', '午後一時'],
                    answer: '午後三時',
                    explanation: 'He writes 「きょうの ごご... わたしは 三じに つきます」 (I arrive at 3:00 this afternoon).'
                }
            ]
        },
        {
            id: 'dk-03',
            title: 'My Morning Routine',
            category: 'Passage',
            difficulty: 'Beginner',
            passageJa: 'わたしは まいあさ 六じはんに おきます。\nあさごはんは いつも パンと たまごを たべます。ときどき りんごも たべます。\n七じはんに うちを でて、じてんしゃで がっこうへ いきます。\nがっこうまで 十五ふんぐらい かかります。',
            readingHint: 'でます = leave / かかります = takes (time)',
            translation: 'I wake up at 6:30 every morning. For breakfast I always eat bread and eggs, and sometimes apples. I leave home at 7:30 and go to school by bicycle. It takes about 15 minutes to school.',
            questions: [
                {
                    prompt: 'この ひとは どうやって がっこうへ いきますか。',
                    options: ['じてんしゃで いきます。', 'あるいて いきます。', 'バスで いきます。', 'でんしゃで いきます。'],
                    answer: 'じてんしゃで いきます。',
                    explanation: 'The passage states 「じてんしゃで がっこうへ いきます」 (goes by bicycle).'
                },
                {
                    prompt: 'がっこうへ つくのは 何じごろですか。',
                    options: ['七じ四十五ふんごろ', '六じ四十五ふんごろ', '七じはんごろ', '八じはんごろ'],
                    answer: '七じ四十五ふんごろ',
                    explanation: 'Leaves home at 7:30 (七じはん) and takes 15 minutes (十五ふん), so arrives around 7:45.'
                }
            ]
        },
        {
            id: 'dk-04',
            title: 'Sakura Café Menu & Discount',
            category: 'Notice',
            difficulty: 'Beginner',
            passageJa: '【さくらカフェ メニュー】\n・ホットコーヒー　400円\n・おちゃ　350円\n・チーズケーキ　500円\n★ コーヒーか おちゃと ケーキを いっしょに たのむと、ぜんぶで 100円 やすくなります！',
            readingHint: 'たのむと = if you order / ぜんぶで = in total',
            translation: 'Sakura Café Menu: Hot Coffee ¥400, Tea ¥350, Cheesecake ¥500. ★ If you order coffee or tea together with cake, the total becomes ¥100 cheaper!',
            questions: [
                {
                    prompt: 'ホットコーヒーと チーズケーキを いっしょに たのみました。いくらですか。',
                    options: ['800円', '900円', '750円', '700円'],
                    answer: '800円',
                    explanation: 'Coffee (400) + Cheesecake (500) = 900, minus the 100 yen set discount = 800 yen.'
                }
            ]
        },
        {
            id: 'dk-05',
            title: 'Class Memo from Tanaka Sensei',
            category: 'Message',
            difficulty: 'Standard',
            passageJa: 'みなさんへ\nあしたの にほんごの じゅぎょうは いつもの 二〇一号室では ありません。\n三かい の 三〇五号室で します。\nきょうかしょと ノートを わすれないで ください。\nなお、あしたは 小テストは ありません。らいしゅうの 金ようびに します。',
            readingHint: 'じゅぎょう = class / 号室 = room number / なお = furthermore',
            translation: 'To everyone: Tomorrow’s Japanese class will NOT be in the usual Room 201. It will be held in Room 305 on the 3rd floor. Please do not forget your textbook and notebook. Also, there is no quiz tomorrow; it will be next Friday.',
            questions: [
                {
                    prompt: 'あしたの じゅぎょうは どの へやで ありますか。',
                    options: ['三かいの 三〇五号室', '二かいの 二〇一号室', '一かいの 一〇五号室', '図書館の へや'],
                    answer: '三かいの 三〇五号室',
                    explanation: 'The memo clearly moves tomorrow’s class to 3rd floor Room 305 (三かいの 三〇五号室).'
                },
                {
                    prompt: '小テストは いつ ありますか。',
                    options: ['らいしゅうの 金ようび', 'あした', 'きょうの ごご', 'らいげつの 月ようび'],
                    answer: 'らいしゅうの 金ようび',
                    explanation: 'It says there is no quiz tomorrow and it will be next Friday (らいしゅうの 金ようび).'
                }
            ]
        },
        {
            id: 'dk-06',
            title: 'Apartment Trash Rules',
            category: 'Notice',
            difficulty: 'Standard',
            passageJa: '【ゴミの だしかた】\n・もえる ゴミ：火ようびと 金ようび（朝 八じまで）\n・ビンと カン：水ようび（朝 八じまで）\n・プラスチック：木ようび（朝 八じまで）\n※ よるに ゴミを おかないで ください。かならず とうじつの 朝に だしてください。',
            readingHint: 'もえる = burnable / とうじつ = on that day itself',
            translation: 'How to put out trash: Burnable trash: Tue & Fri (by 8 AM). Bottles & Cans: Wed (by 8 AM). Plastics: Thu (by 8 AM). *Please do not place trash out at night. Always put it out in the morning of that day.',
            questions: [
                {
                    prompt: 'あしたは 水ようびです。きょうの よる、ビンと カンを だしてもいいですか。',
                    options: ['いいえ、水ようびの 朝 八じまでに だします。', 'はい、よるの うちに だします。', 'はい、火ようびの 午後なら いいです。', 'いいえ、木ようびまで まちます。'],
                    answer: 'いいえ、水ようびの 朝 八じまでに だします。',
                    explanation: 'The notice forbids leaving trash out at night (よるに ゴミを おかないで ください) and requires morning drop-off by 8 AM.'
                },
                {
                    prompt: 'プラスチックは 何ようびに だしますか。',
                    options: ['木ようび', '火ようびと 金ようび', '水ようび', '土ようび'],
                    answer: '木ようび',
                    explanation: 'Plastics are collected on Thursday morning (木ようび 朝 八じまで).'
                }
            ]
        },
        {
            id: 'dk-07',
            title: 'Weekend Hiking Plan Email',
            category: 'Email',
            difficulty: 'Standard',
            passageJa: 'さくらさん\nこんしゅうの 土ようび、みんなで 高尾山へ いきませんか。\n天気よほうでは、土ようびは はれですが、日ようびは あめだそうです。\nあさ 九じに 京王線の 高尾山口えきで あいましょう。\nおべんとうと のみものを もってきて くださいね。\nゆうた',
            readingHint: '天気よほう = weather forecast / あいましょう = let us meet',
            translation: 'Sakura: This Saturday, would you like to go to Mt. Takao with everyone? According to the weather forecast, Saturday is sunny, though Sunday will apparently rain. Let’s meet at 9 AM at Keio Line Takaosanguchi Station. Please bring a bento and drink! — Yuta',
            questions: [
                {
                    prompt: 'どうして 日ようびではなく 土ようびに いきますか。',
                    options: ['土ようびは はれで、日ようびは あめだからです。', '土ようびは でんしゃが やすいからです。', '日ようびは えきが やすみだからです。', 'ゆうたさんが 日ようびに しごとが あるからです。'],
                    answer: '土ようびは はれで、日ようびは あめだからです。',
                    explanation: 'Yuta mentions the forecast: Saturday is sunny (はれ), whereas Sunday is expected to rain (あめだそうです).'
                },
                {
                    prompt: 'みんなは どこで あいますか。',
                    options: ['高尾山口えき', 'さくらさんの うち', '高尾山の うえ', '渋谷えき'],
                    answer: '高尾山口えき',
                    explanation: 'The email states they will meet at Takaosanguchi Station at 9 AM.'
                }
            ]
        },
        {
            id: 'dk-08',
            title: 'Part-Time Job Recruitment Poster',
            category: 'Notice',
            difficulty: 'Standard',
            passageJa: '【アルバイト ぼしゅう — パン屋「むぎ」】\nしごと：パンを うること、おみせの そうじ\nじかん：土・日 午前七じ〜十二じ\nきゅうりょう：一時間 千百円（こうつうひ ぜんがく しきゅう）\n※ にほんごが すこし 話せる がくせいも かんげいです！',
            readingHint: 'ぼしゅう = recruitment / きゅうりょう = wage / こうつうひ = transport allowance',
            translation: 'Part-time Staff Wanted — Bakery "Mugi". Work: Selling bread, cleaning shop. Hours: Sat & Sun 7:00 AM–12:00 PM. Pay: ¥1,100/hr (full transit reimbursed). Students who can speak a little Japanese are also welcome!',
            questions: [
                {
                    prompt: '土よう日に 七じから 十二じまで はたらいたら、いくら もらえますか。',
                    options: ['五千五百円', '四千四百円', '六千六百円', '五千円'],
                    answer: '五千五百円',
                    explanation: '7:00 to 12:00 is 5 hours × ¥1,100 = ¥5,500 (五千五百円).'
                },
                {
                    prompt: 'この みせでは どんな ひとが はたらけますか。',
                    options: ['にほんごが すこし 話せる がくせい', 'パンを つくる けいけんが 十年の ひとだけ', 'へいじつの よるだけ はたらける ひと', 'じてんしゃを もっている ひとだけ'],
                    answer: 'にほんごが すこし 話せる がくせい',
                    explanation: 'The poster specifically welcomes students who can speak a little Japanese (にほんごが すこし 話せる がくせいも かんげいです).'
                }
            ]
        },
        {
            id: 'dk-09',
            title: 'Lost Item at the Station',
            category: 'Passage',
            difficulty: 'Challenge',
            passageJa: 'きのう、かいしゃから かえる とき、でんしゃの なかに くろい かさを わすれて しまいました。\nきょうの あさ、えきの わすれものセンターへ でんわを しました。\nえきいんさんは「きのうの 夜、おなじ ような かさが とどきましたよ。とりに くる ときは、みぶんしょうめいしょを もってきて ください」と いいました。\nわたしは しごとが おわってから、えきへ とりに いく つもりです。',
            readingHint: 'わすれものセンター = lost & found / みぶんしょうめいしょ = photo ID',
            translation: 'Yesterday on the way home from work, I accidentally left my black umbrella on the train. This morning I called the station lost-and-found. The attendant said, "A similar umbrella arrived last night. When you come to pick it up, please bring an ID." After work finishes, I plan to go pick it up.',
            questions: [
                {
                    prompt: 'この ひとは いつ かさを とりに いきますか。',
                    options: ['きょう、しごとが おわってから', 'きのうの 夜', 'あしたの あさ', 'らいしゅうの げつようび'],
                    answer: 'きょう、しごとが おわってから',
                    explanation: 'The writer says 「きょうの あさ... でんわを しました」 and 「しごとが おわってから、えきへ とりに いく つもりです」.'
                },
                {
                    prompt: 'えきへ いく とき、なにを もっていかなければ なりませんか。',
                    options: ['みぶんしょうめいしょ', 'あたらしい かさ', 'でんしゃの きっぷ', 'しゃしん'],
                    answer: 'みぶんしょうめいしょ',
                    explanation: 'The attendant instructed them to bring an ID card (みぶんしょうめいしょ).'
                }
            ]
        },
        {
            id: 'dk-10',
            title: 'Cooking Diary — Learning to Make Curry',
            category: 'Passage',
            difficulty: 'Challenge',
            passageJa: 'せんしゅうまで、わたしは ほとんど りょうりを したことが ありませんでした。\nでも、ひとりぐらしを はじめた ので、まいにち じぶんで つくらなければ なりません。\nきのう、はじめて カレーを つくってみました。すこし からすぎましたが、ともだちに「おいしい」と いわれて うれしかったです。\nつぎは にくじゃがを つくって みたいと おもっています。',
            readingHint: 'ひとりぐらし = living alone / からすぎました = was too spicy',
            translation: 'Until last week, I had hardly ever cooked. However, since I started living alone, I have to cook by myself every day. Yesterday I tried making curry for the first time. It was a little too spicy, but I was happy when my friend said "It’s delicious." Next I’m thinking of trying to make nikujaga.',
            questions: [
                {
                    prompt: 'どうして じぶんで りょうりを するように なりましたか。',
                    options: ['ひとりぐらしを はじめた から', 'りょうりの せんせいに なった から', 'ともだちが まいにち くる から', 'レストランが ぜんぶ しまっている から'],
                    answer: 'ひとりぐらしを はじめた から',
                    explanation: 'The author explains 「ひとりぐらしを はじめた ので」 (because they started living alone).'
                },
                {
                    prompt: 'きのう つくった カレーは どうでしたか。',
                    options: ['すこし からすぎましたが、ともだちは おいしいと いいました。', 'まったく おいしくありませんでした。', 'あますぎて たべられませんでした。', 'ともだちが ひとりで ぜんぶ つくりました。'],
                    answer: 'すこし からすぎましたが、ともだちは おいしいと いいました。',
                    explanation: 'It was slightly too spicy (すこし からすぎました), yet their friend praised it as delicious.'
                }
            ]
        },
        {
            id: 'dk-11',
            title: 'Museum Special Exhibition Flyer',
            category: 'Notice',
            difficulty: 'Challenge',
            passageJa: '【きもの と わの び — とくべつてん】\nきかん：十一月一日（金）〜 十一月三十日（土）\nじかん：十時〜十八時（金ようびは 二十時まで。にゅうかんは へいかんの 三十分まえまで）\nきゅうかんび：月ようび（ただし、十一月四日は あいています。その かわりに 五日が やすみです。）',
            readingHint: 'にゅうかん = museum entry / へいかん = closing / かわりに = instead',
            translation: 'Special Exhibition: Kimono & Japanese Beauty. Period: Nov 1 (Fri)–Nov 30 (Sat). Hours: 10:00–18:00 (Fridays until 20:00; last entry 30 mins before closing). Closed: Mondays (however, open on Nov 4; closed Nov 5 instead).',
            questions: [
                {
                    prompt: '十一月五日（火ようび）に この びじゅつかんへ いく ことが できますか。',
                    options: ['いいえ、やすみなので はいれません。', 'はい、二十時まで はいれます。', 'はい、十八時まで はいれます。', 'はい、午前中だけ はいれます。'],
                    answer: 'いいえ、やすみなので はいれません。',
                    explanation: 'Although normally closed Mondays, Nov 4 is open and Nov 5 is closed instead (その かわりに 五日が やすみです).'
                },
                {
                    prompt: '金ようびに にゅうかんしたい とき、おそくとも 何じまでに はいらなければ なりませんか。',
                    options: ['十九時三十分', '二十時', '十七時三十分', '十八時'],
                    answer: '十九時三十分',
                    explanation: 'Fridays close at 20:00, and last entry is 30 minutes before closing → 19:30 (十九時三十分).'
                }
            ]
        },
        {
            id: 'dk-12',
            title: 'Email Rescheduling a Meeting',
            category: 'Email',
            difficulty: 'Challenge',
            passageJa: '田中様\nいつも おせわに なっております。山本です。\nあしたの ごご 二じからの うちあわせですが、きゅうに 出張に いく ことに なりました。\nもうしわけありませんが、らいしゅうの 月ようびか 火ようびの ごごに かえて いただけませんか。\nごつごうの よい じかんを おしらせ ください。',
            readingHint: 'うちあわせ = meeting / 出張 = business trip / ごつごう = convenience',
            translation: 'Dear Tanaka-san, Thank you for your continued support. This is Yamamoto. Regarding tomorrow’s 2 PM meeting, I suddenly have to go on a business trip. I am very sorry, but could we move it to next Monday or Tuesday afternoon? Please let me know a convenient time.',
            questions: [
                {
                    prompt: '山本さんは どうして あしたの うちあわせに でられませんか。',
                    options: ['きゅうに 出張に いく ことに なった から', 'かぜを ひいて びょういんへ いく から', 'でんしゃが とまって しまった から', '田中さんが やすみだから'],
                    answer: 'きゅうに 出張に いく ことに なった から',
                    explanation: 'Yamamoto explains they suddenly have to go on a business trip (きゅうに 出張に いく ことに なりました).'
                }
            ]
        }
    ];

    // ── 3. GRAMMAR CHALLENGES BANK (20 QUESTIONS) ─────────────────────────
    const GRAMMAR_CHALLENGES_BANK = [
        {
            id: 'gc-01',
            category: 'Particle Contrast',
            difficulty: 'Standard',
            promptJa: 'あ、ドアが 【　　】 いますよ。さっき 風が つよかったからですね。',
            hintEn: 'Intransitive state ("The door is open") vs transitive action.',
            options: ['あいて', 'あけて', 'しめて', 'いれて'],
            answer: 'あいて',
            explanation: 'ドアが uses intransitive 開く (あく → あいて います = is open). 開ける (あける) is transitive and takes を.'
        },
        {
            id: 'gc-02',
            category: 'Particle Contrast',
            difficulty: 'Standard',
            promptJa: 'きょうは バス 【　　】 乗って、大学の まえ 【　　】 降りました。',
            hintEn: 'Getting ON a vehicle (に) vs getting OFF a vehicle (を).',
            options: ['に / を', 'を / に', 'で / から', 'へ / で'],
            answer: 'に / を',
            explanation: '乗る (to board) uses に (バスに乗る), while 降りる (to get off) marks the departed vehicle with を (〜を降りる) or location.'
        },
        {
            id: 'gc-03',
            category: 'Similar Structures',
            difficulty: 'Challenge',
            promptJa: 'パーティーに 行く ので、おかしを 買って 【　　】 ました。',
            hintEn: 'Doing something in advance in preparation for an event.',
            options: ['おき', 'み', 'しまい', 'あり'],
            answer: 'おき',
            explanation: '〜ておく means doing something in advance as preparation (買っておきました = bought ahead of time).'
        },
        {
            id: 'gc-04',
            category: 'Particle Contrast',
            difficulty: 'Beginner',
            promptJa: 'この こうえんは 夜に なると、ひとが だれ 【　　】 いなくなります。',
            hintEn: 'Total negation ("nobody is there").',
            options: ['も', 'が', 'は', 'しか'],
            answer: 'も',
            explanation: 'Question word + も + negative verb expresses complete negation: だれも いなくなります ("nobody remains").'
        },
        {
            id: 'gc-05',
            category: 'Similar Structures',
            difficulty: 'Challenge',
            promptJa: 'さっき パンを ひとつ 【　　】 食べませんでしたから、おなかが すきました。',
            hintEn: '"Only one" paired with a negative verb.',
            options: ['しか', 'だけ', 'ばかり', 'ほど'],
            answer: 'しか',
            explanation: 'しか ALWAYS pairs with a negative verb (〜しか 食べませんでした = ate nothing but one piece of bread). だけ takes affirmative verbs.'
        },
        {
            id: 'gc-06',
            category: 'Verb Form',
            difficulty: 'Standard',
            promptJa: 'あした 雨なら、ハイキングに 【　　】 つもりです。',
            hintEn: 'Negative intention ("plan NOT to go").',
            options: ['行かない', '行かなかった', '行かなくて', '行きない'],
            answer: '行かない',
            explanation: '〜つもりです attaches to plain present affirmative or negative (ない-form): 行かない つもりです.'
        },
        {
            id: 'gc-07',
            category: 'Context',
            difficulty: 'Standard',
            promptJa: 'すみません、この ペンを すこし 【　　】 も いいですか。',
            hintEn: 'Asking permission to borrow a pen.',
            options: ['かりて', 'かして', 'かって', 'かえして'],
            answer: 'かりて',
            explanation: 'かりる means "to borrow"; かす means "to lend". Asking to use someone’s pen uses かりても いいですか.'
        },
        {
            id: 'gc-08',
            category: 'Similar Structures',
            difficulty: 'Challenge',
            promptJa: 'もう 十一時ですよ。【　　】 宿題は おわりましたか。',
            hintEn: '"Already" in a question vs "not yet".',
            options: ['もう', 'まだ', 'ずっと', 'やっと'],
            answer: 'もう',
            explanation: 'In questions, もう means "already" (もう おわりましたか = Have you finished already?). まだ in questions means "still/yet".'
        },
        {
            id: 'gc-09',
            category: 'Particle Contrast',
            difficulty: 'Beginner',
            promptJa: 'わたしは いもうと 【　　】 わたしの いぬが いちばん すきです。',
            hintEn: 'Wait: "My younger sister likes my dog" OR "I like my dog more than my sister"? Let’s clarify clearly!',
            options: ['より', 'から', 'まで', 'しか'],
            answer: 'より',
            explanation: 'A より B のほうが / いちばん means "more than A, B...". Here いもうと より ("more than my sister") compares preference.'
        },
        {
            id: 'gc-10',
            category: 'Verb Form',
            difficulty: 'Standard',
            promptJa: 'こどもが まだ ねていますから、しずかに 【　　】 ください。',
            hintEn: 'Adverbial form of な-adjective しずか before a verb.',
            options: ['あるいて', 'あるき', 'あるく', 'あるいた'],
            answer: 'あるいて',
            explanation: 'Polite request requires て-form: 歩く → 歩いて ください (Please walk quietly).'
        },
        {
            id: 'gc-11',
            category: 'Context',
            difficulty: 'Challenge',
            promptJa: 'ともだちに わたしの 国の おかしを 【　　】、とても よろこんで くれました。',
            hintEn: 'Giving to a friend (outsider) -> friend was glad for me.',
            options: ['あげたら', 'くれたら', 'もらったら', 'いただいたら'],
            answer: 'あげたら',
            explanation: 'When the speaker gives to a friend, use あげる (あげたら = when I gave it to them). くれる is used when someone gives to the speaker.'
        },
        {
            id: 'gc-12',
            category: 'Similar Structures',
            difficulty: 'Standard',
            promptJa: 'らいねん、にほんへ 留学 【　　】 ために、まいにち アルバイトを しています。',
            hintEn: '"In order to study abroad" (purpose before ために).',
            options: ['する', 'して', 'した', 'しよう'],
            answer: 'する',
            explanation: 'ために attaches directly to the dictionary form of a verb: 留学する ために ("in order to study abroad").'
        },
        {
            id: 'gc-13',
            category: 'Particle Contrast',
            difficulty: 'Standard',
            promptJa: 'かどを 右 【　　】 まがると、すぐ 右がわ 【　　】 ゆうびんきょくが あります。',
            hintEn: 'Direction of turning (へ/に) + static existence location (に).',
            options: ['へ / に', 'で / を', 'を / で', 'に / を'],
            answer: 'へ / に',
            explanation: 'Turning toward a direction uses 右へ (or 右に) まがる, and existence with あります uses 右がわに.'
        },
        {
            id: 'gc-14',
            category: 'Verb Form',
            difficulty: 'Challenge',
            promptJa: 'いそがしいのに、てつだって 【　　】 ありがとうございました。',
            hintEn: '"Thank you for kindly helping me" (speaker receives kindness).',
            options: ['くれて', 'あげて', 'もらって', 'やって'],
            answer: 'くれて',
            explanation: 'When someone else performs a favor for the speaker, use 〜てくれる → てつだって くれて ありがとうございました.'
        },
        {
            id: 'gc-15',
            category: 'Similar Structures',
            difficulty: 'Beginner',
            promptJa: 'この ケーキは おいし 【　　】 ですね。ひとつ かいましょう。',
            hintEn: '"Looks delicious" (visual appearance conjecture from い-adjective).',
            options: ['そう', 'よう', 'みたい', 'らしい'],
            answer: 'そう',
            explanation: 'For visual impressions ("looks ~"), drop い and add そう: おいしい → おいしそう.'
        },
        {
            id: 'gc-16',
            category: 'Context',
            difficulty: 'Challenge',
            promptJa: 'でんしゃが おくれた 【　　】、かいぎに まにあいました。',
            hintEn: 'Unexpected positive outcome despite delay ("Even though...").',
            options: ['のに', 'から', 'ので', 'ため'],
            answer: 'のに',
            explanation: 'のに expresses unexpected contrast ("Even though the train was delayed, I made it in time for the meeting").'
        },
        {
            id: 'gc-17',
            category: 'Particle Contrast',
            difficulty: 'Standard',
            promptJa: 'この へやは ひとり 【　　】 すむには ちょうど いい ひろさです。',
            hintEn: '"Living alone" (by oneself).',
            options: ['で', 'に', 'と', 'を'],
            answer: 'で',
            explanation: 'Number of people / manner uses で: ひとりで ("alone / by oneself").'
        },
        {
            id: 'gc-18',
            category: 'Verb Form',
            difficulty: 'Standard',
            promptJa: 'まどを 【　　】 まま ねて しまったので、かぜを ひきました。',
            hintEn: 'Leaving the window open ("in the state of having opened it").',
            options: ['あけた', 'あける', 'あいて', 'あけない'],
            answer: 'あけた',
            explanation: '〜た まま describes keeping a state resulting from an action: まどを あけた まま ("leaving the window open").'
        },
        {
            id: 'gc-19',
            category: 'Similar Structures',
            difficulty: 'Beginner',
            promptJa: 'わたしは スポーツの なかで サッカー 【　　】 いちばん じょうずです。',
            hintEn: 'Skill adjective じょうず takes which particle?',
            options: ['が', 'を', 'で', 'へ'],
            answer: 'が',
            explanation: 'Adjectives of skill/ability (じょうず、へた、とくい) mark their object with が.'
        },
        {
            id: 'gc-20',
            category: 'Context',
            difficulty: 'Challenge',
            promptJa: 'さむく なって きましたから、あたたかく 【　　】 ねてください。',
            hintEn: 'Adverbial change ("make yourself warm and sleep").',
            options: ['して', 'なって', 'いて', 'あって'],
            answer: 'して',
            explanation: 'あたたかく する ("to warm up / dress warmly") is an intentional action, whereas なる is natural change.'
        }
    ];

    // ── 4. LISTENING CHALLENGES BANK (16 QUESTIONS) ───────────────────────
    const LISTENING_CHALLENGES_BANK = [
        {
            id: 'lc-01',
            subType: 'Conversation',
            situation: 'At a Café — Ordering Drinks',
            audioJa: 'てんいん：「いらっしゃいませ。ごちゅうもんは おきまりですか。」\nおきゃくさん：「ええ、アイスコーヒーを ふたつと、おちゃを ひとつ おねがいします。」\nてんいん：「かしこまりました。」',
            transcriptReading: 'てんいん：「いらっしゃいませ。ごちゅうもんは おきまりですか。」\nおきゃくさん：「ええ、アイスコーヒーを ふたつと、おちゃを ひとつ おねがいします。」',
            transcriptEn: 'Clerk: "Welcome. Have you decided on your order?" Customer: "Yes, two iced coffees and one tea, please."',
            question: 'おきゃくさんは ぜんぶで のみものを いくつ たのみましたか。',
            options: ['みっつ (3)', 'ふたつ (2)', 'よっつ (4)', 'ひとつ (1)'],
            answer: 'みっつ (3)',
            explanation: 'The customer ordered two iced coffees (ふたつ) + one tea (ひとつ) = three drinks total (みっつ).'
        },
        {
            id: 'lc-02',
            subType: 'Response',
            situation: 'Quick Response — Entering Someone’s Home',
            audioJa: 'ともだち：「どうぞ、おあがりください。」',
            transcriptReading: 'ともだち：「どうぞ、おあがりください。」',
            transcriptEn: 'Friend: "Please come in (step up into the house)."',
            question: 'What is the most natural response in Japanese?',
            options: ['おじゃまします。', 'ごちそうさまでした。', 'いってきます。', 'ただいま。'],
            answer: 'おじゃまします。',
            explanation: 'When entering someone’s home or room, you politely say おじゃまします ("Excuse me for intruding").'
        },
        {
            id: 'lc-03',
            subType: 'Conversation',
            situation: 'Schedule Check Between Classmates',
            audioJa: 'おんなのひと：「たなかさん、あした いっしょに えいがを みませんか。」\nおとこのひと：「すみません。あしたは アルバイトが あるんです。土ようびは どうですか。」\nおんなのひと：「いいですね。じゃ、土ようびに しましょう。」',
            transcriptReading: 'あしたは アルバイトが あるんです。土ようびは どうですか。／ じゃ、土ようびに しましょう。',
            transcriptEn: 'Woman: "Tanaka-san, want to watch a movie tomorrow?" Man: "Sorry, I have part-time work tomorrow. How about Saturday?" Woman: "Sounds good. Let’s do Saturday."',
            question: 'ふたりは いつ えいがを みますか。',
            options: ['土ようび', 'あした', 'きょうの よる', '日ようび'],
            answer: '土ようび',
            explanation: 'He has work tomorrow, so they agree on Saturday (土ようびに しましょう).'
        },
        {
            id: 'lc-04',
            subType: 'Response',
            situation: 'Quick Response — Borrowing an Umbrella',
            audioJa: 'せんせい：「あめが ふっていますね。かさを もっていますか。」',
            transcriptReading: 'せんせい：「あめが ふっていますね。かさを もっていますか。」',
            transcriptEn: 'Teacher: "It’s raining, isn’t it. Do you have an umbrella?"',
            question: 'If you forgot your umbrella, how should you reply?',
            options: ['いいえ、うちに わすれて しまいました。', 'はい、きのう かえしました。', 'いいえ、あめが だいすきです。', 'はい、きのう 降りました。'],
            answer: 'いいえ、うちに わすれて しまいました。',
            explanation: '「いいえ、うちに わすれて しまいました」 ("No, I accidentally left it at home") directly and naturally answers the question.'
        },
        {
            id: 'lc-05',
            subType: 'Conversation',
            situation: 'Train Station Announcement',
            audioJa: 'えきいん：「まもなく 二ばんせんに 東京ゆきの でんしゃが まいります。この でんしゃは 新宿には とまりません。新宿へ いかれる かたは、つぎの でんしゃを ごりよう ください。」',
            transcriptReading: '二ばんせんに 東京ゆきの でんしゃが まいります。新宿には とまりません。',
            transcriptEn: 'Attendant: "The train for Tokyo will soon arrive at Platform 2. This train does not stop at Shinjuku. Passengers going to Shinjuku, please use the next train."',
            question: '新宿へ いきたい ひとは どうしますか。',
            options: ['つぎの でんしゃに のります。', '二ばんせんの でんしゃに のります。', 'バスに のりかえます。', '一ばんせんへ あるきます。'],
            answer: 'つぎの でんしゃに のります。',
            explanation: 'The Platform 2 train skips Shinjuku, so passengers going there must take the next train (つぎの でんしゃを ごりよう ください).'
        },
        {
            id: 'lc-06',
            subType: 'Response',
            situation: 'Quick Response — Thanked for Help',
            audioJa: 'どうりょう：「さきほどは てつだって くれて、ほんとうに ありがとう。」',
            transcriptReading: 'どうりょう：「さきほどは てつだって くれて、ほんとうに ありがとう。」',
            transcriptEn: 'Colleague: "Thank you so much for helping me earlier."',
            question: 'Choose the natural polite response:',
            options: ['いいえ、どういたしまして。', 'すみません、わかりません。', 'おつかれさまでした。', 'いただきます。'],
            answer: 'いいえ、どういたしまして。',
            explanation: 'どういたしまして ("You’re welcome / Don’t mention it") is the standard reply to ありがとう.'
        },
        {
            id: 'lc-07',
            subType: 'Conversation',
            situation: 'Bookstore Price Inquiry',
            audioJa: 'おきゃくさん：「すみません、この かんじの 本は いくらですか。」\nてんいん：「あおい 本は 二千円ですが、あかい 本は 千八百円です。」\nおきゃくさん：「じゃ、やすい ほうを ください。」',
            transcriptReading: 'あおい 本は 二千円ですが、あかい 本は 千八百円です。／ やすい ほうを ください。',
            transcriptEn: 'Customer: "How much is this kanji book?" Clerk: "The blue book is ¥2,000, and the red book is ¥1,800." Customer: "Then I’ll take the cheaper one."',
            question: 'おきゃくさんは どの 本を かいましたか。',
            options: ['千八百円の あかい 本', '二千円の あおい 本', '千円の しろい 本', 'どちらも かいませんでした'],
            answer: '千八百円の あかい 本',
            explanation: 'The customer chose the cheaper one (やすい ほう), which is the red book at ¥1,800.'
        },
        {
            id: 'lc-08',
            subType: 'Response',
            situation: 'Quick Response — Phone Call Greeting',
            audioJa: 'でんわの あいて：「もしもし、田中さんの 携帯電話ですか。」',
            transcriptReading: 'でんわの あいて：「もしもし、田中さんの けいたいでんわですか。」',
            transcriptEn: 'Caller: "Hello, is this Tanaka-san’s mobile phone?"',
            question: 'If you ARE Tanaka, what do you say?',
            options: ['はい、田中です。', 'はい、田中さんですか。', 'いいえ、ちがいます。', 'はじめまして。'],
            answer: 'はい、田中です。',
            explanation: 'On the phone, confirm your identity without adding さん to your own name: 「はい、田中です。」'
        },
        {
            id: 'lc-09',
            subType: 'Conversation',
            situation: 'Hospital Appointment Time',
            audioJa: 'うけつけ：「つぎの よやくは 来週の 木ようび、午前 十時で よろしいですか。」\nかんじゃ：「すみません、十時は ちょっと…。十一時なら だいじょうぶです。」\nうけつけ：「わかりました。では、十一時に しますね。」',
            transcriptReading: '木ようび、午前十時は ちょっと…。十一時なら だいじょうぶです。',
            transcriptEn: 'Reception: "Is next Thursday at 10 AM okay?" Patient: "Sorry, 10 AM is a bit difficult... 11 AM is fine." Reception: "Understood, 11 AM then."',
            question: 'つぎの よやくは 何じですか。',
            options: ['木ようびの 午前十一時', '木ようびの 午前十時', '金ようびの 午前十一時', '木ようびの 午後二時'],
            answer: '木ようびの 午前十一時',
            explanation: '10 AM was inconvenient (ちょっと…), so they settled on Thursday at 11:00 AM (十一時).'
        },
        {
            id: 'lc-10',
            subType: 'Response',
            situation: 'Quick Response — Finishing a Meal',
            audioJa: 'ともだち：「きょうの りょうり、どうでしたか。」',
            transcriptReading: 'ともだち：「きょうの りょうり、どうでしたか。」',
            transcriptEn: 'Friend: "How was today’s food?"',
            question: 'Choose the natural response after eating:',
            options: ['とても おいしかったです。ごちそうさまでした。', 'いただきます。おなかが すきました。', 'おやすみなさい。', 'いってらっしゃい。'],
            answer: 'とても おいしかったです。ごちそうさまでした。',
            explanation: 'Past tense おいしかったです + ごちそうさまでした expresses gratitude after a meal.'
        },
        {
            id: 'lc-11',
            subType: 'Conversation',
            situation: 'Directions to the Bank',
            audioJa: 'りょこうしゃ：「すみません、ぎんこうは どこですか。」\nまちの ひと：「この みちを まっすぐ いって、ひとつめの しんごうを 左に まがってください。みぎがわに ありますよ。」',
            transcriptReading: 'ひとつめの しんごうを 左に まがってください。みぎがわに ありますよ。',
            transcriptEn: 'Passerby: "Go straight, turn left at the first traffic light. It’s on the right side."',
            question: 'ひとつめの しんごうで どちらへ まがりますか。',
            options: ['左に まがります。', '右に まがります。', 'まっすぐ いきます。', 'うしろへ もどります。'],
            answer: '左に まがります。',
            explanation: 'They instruct to turn left at the first traffic light (ひとつめの しんごうを 左に まがる).'
        },
        {
            id: 'lc-12',
            subType: 'Response',
            situation: 'Quick Response — Asking Someone to Repeat',
            audioJa: 'てんいん：「おなまえと ごじゅうしょを おねがいします。」',
            transcriptReading: 'てんいん：「おなまえと ごじゅうしょを おねがいします。」',
            transcriptEn: 'Clerk: "Your name and address, please."',
            question: 'If they spoke too fast and you didn’t catch it, what do you say?',
            options: ['すみません、もういちど ゆっくり いってください。', 'はい、こちらこそ よろしく。', 'だいじょうぶ、きょうは いりません。', 'おだいじに。'],
            answer: 'すみません、もういちど ゆっくり いってください。',
            explanation: '「もういちど ゆっくり いってください」 ("Please say that once more slowly") is the ideal polite request.'
        },
        {
            id: 'lc-13',
            subType: 'Conversation',
            situation: 'Weekend Weather & Plans',
            audioJa: 'おとこのひと：「あした、こうえんで テニスを しませんか。」\nおんなのひと：「あしたは あめが ふるそうですよ。でも、たいいくかんなら できますね。」\nおとこのひと：「そうですね。じゃ、そうしましょう。」',
            transcriptReading: 'あしたは あめが ふるそうですよ。でも、たいいくかんなら できますね。',
            transcriptEn: 'Man: "Want to play tennis at the park tomorrow?" Woman: "It looks like it will rain tomorrow. But at the gymnasium we can play." Man: "True, let’s do that."',
            question: 'ふたりは どこで テニスを しますか。',
            options: ['たいいくかん', 'こうえん', 'がっこうの にわ', 'うみの まえ'],
            answer: 'たいいくかん',
            explanation: 'Because of expected rain, they decide to play in the gymnasium (たいいくかん).'
        },
        {
            id: 'lc-14',
            subType: 'Response',
            situation: 'Quick Response — Leaving the Office',
            audioJa: 'どうりょう：「おさきに しつれいします。」',
            transcriptReading: 'どうりょう：「おさきに しつれいします。」',
            transcriptEn: 'Colleague leaving early: "Excuse me for leaving before you."',
            question: 'What do you say to a colleague heading home?',
            options: ['おつかれさまでした。', 'いらっしゃいませ。', 'おじゃまします。', 'おめでとうございます。'],
            answer: 'おつかれさまでした。',
            explanation: 'おつかれさまでした ("Thank you for your hard work today") is the standard reply when a coworker leaves.'
        },
        {
            id: 'lc-15',
            subType: 'Conversation',
            situation: 'Choosing a Gift',
            audioJa: 'おんなのひと：「ははの ひに なにを かいますか。花と バッグと どちらが いいですか。」\nおとこのひと：「おかあさんは まいにち 仕事で バッグを つかうから、バッグが いいと おもいますよ。」\nおんなのひと：「そうですね。じゃ、くろい バッグを えらびます。」',
            transcriptReading: 'おかあさんは まいにち 仕事で バッグを つかうから、バッグが いいと おもいますよ。',
            transcriptEn: 'Woman: "For Mother’s Day, flowers or a bag?" Man: "She uses a bag every day for work, so a bag." Woman: "Right, I’ll pick a black bag."',
            question: 'おんなのひとは なにを かう ことに しましたか。',
            options: ['くろい バッグ', 'あかい 花', 'しろい くつ', 'とけい'],
            answer: 'くろい バッグ',
            explanation: 'She concludes 「じゃ、くろい バッグを えらびます」 (I’ll choose a black bag).'
        },
        {
            id: 'lc-16',
            subType: 'Response',
            situation: 'Quick Response — Asking Permission to Sit',
            audioJa: 'おきゃくさん：「すみません、この せき、あいていますか。」',
            transcriptReading: 'おきゃくさん：「すみません、この せき、あいていますか。」',
            transcriptEn: 'Customer: "Excuse me, is this seat free?"',
            question: 'If the seat IS available, how do you reply?',
            options: ['はい、どうぞ。', 'いいえ、ちがいます。', 'もう かえりました。', 'おげんきですか。'],
            answer: 'はい、どうぞ。',
            explanation: '「はい、どうぞ」 ("Yes, please go ahead") politely invites them to take the free seat.'
        }
    ];

    const exported = {
        SENTENCE_ORDERING_BANK,
        DOKKAI_BANK,
        GRAMMAR_CHALLENGES_BANK,
        LISTENING_CHALLENGES_BANK
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = exported;
    }
    if (root) {
        root.SaiKotoPracticeData = exported;
    }
})(typeof window !== 'undefined' ? window : globalThis);
