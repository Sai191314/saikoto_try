const fs = require('fs');
const path = require('path');
const v = require(path.resolve(process.cwd(), 'assets/vocab_n5.js'));

// Read the user prompt's list
const rawList = `
1. Godan
行く | いく | iku | To go
帰る | かえる | kaeru | To return
飲む | のむ | nomu | To drink
読む | よむ | yomu | To read
書く | かく | kaku | To write
聞く | きく | kiku | To listen / ask
話す | はなす | hanasu | To speak
買う | かう | kau | To buy
会う | あう | au | To meet
待つ | まつ | matsu | To wait
持つ | もつ | motsu | To hold
立つ | たつ | tatsu | To stand
座る | すわる | suwaru | To sit
作る | つくる | tsukuru | To make
取る | とる | toru | To take
撮る | とる | toru | To take a photograph
送る | おくる | okuru | To send
売る | うる | uru | To sell
切る | きる | kiru | To cut
入る | はいる | hairu | To enter
走る | はしる | hashiru | To run
帰る | かえる | kaeru | To go back
知る | しる | shiru | To know
住む | すむ | sumu | To live / reside
休む | やすむ | yasumu | To rest
働く | はたらく | hataraku | To work
歩く | あるく | aruku | To walk
泳ぐ | およぐ | oyogu | To swim
急ぐ | いそぐ | isogu | To hurry
遊ぶ | あそぶ | asobu | To play
呼ぶ | よぶ | yobu | To call
飛ぶ | とぶ | tobu | To fly
死ぬ | しぬ | shinu | To die
消す | けす | kesu | To switch off / erase
貸す | かす | kasu | To lend
返す | かえす | kaesu | To return something
渡す | わたす | watasu | To hand over
探す | さがす | sagasu | To search
押す | おす | osu | To push
引く | ひく | hiku | To pull
弾く | ひく | hiku | To play an instrument
磨く | みがく | migaku | To polish / brush
洗う | あらう | arau | To wash
使う | つかう | tsukau | To use
歌う | うたう | utau | To sing
習う | ならう | narau | To learn
もらう | もらう | morau | To receive
思う | おもう | omou | To think
言う | いう | iu | To say
違う | ちがう | chigau | To differ
手伝う | てつだう | tetsudau | To help
吸う | すう | suu | To smoke / inhale
払う | はらう | harau | To pay
渡る | わたる | wataru | To cross
曲がる | まがる | magaru | To turn
止まる | とまる | tomaru | To stop
始まる | はじまる | hajimaru | To begin
終わる | おわる | owaru | To finish
決まる | きまる | kimaru | To be decided
困る | こまる | komaru | To be troubled
曇る | くもる | kumoru | To become cloudy

2.ichidan doshi
食べる | たべる | taberu | To eat
見る | みる | miru | To see
起きる | おきる | okiru | To wake up
寝る | ねる | neru | To sleep
いる | いる | iru | To exist (living things)
着る | きる | kiru | To wear
借りる | かりる | kariru | To borrow
降りる | おりる | oriru | To get off
開ける | あける | akeru | To open
閉める | しめる | shimeru | To close
教える | おしえる | oshieru | To teach
忘れる | わすれる | wasureru | To forget
覚える | おぼえる | oboeru | To remember
出る | でる | deru | To leave / come out
入れる | いれる | ireru | To put in
出かける | でかける | dekakeru | To go out
つける | つける | tsukeru | To turn on
消える | きえる | kieru | To disappear / go off
見せる | みせる | miseru | To show
始める | はじめる | hajimeru | To begin
やめる | やめる | yameru | To stop / quit
答える | こたえる | kotaeru | To answer
考える | かんがえる | kangaeru | To think
疲れる | つかれる | tsukareru | To get tired
調べる | しらべる | shiraberu | To investigate
浴びる | あびる | abiru | To take a shower
足りる | たりる | tariru | To be enough
できる | できる | dekiru | To be able to
生きる | いきる | ikiru | To live
降りる | おりる | oriru | To descend / get off

irregular
する | する | suru | To do
来る | くる | kuru | To come
勉強する | べんきょうする | benkyou suru | To study
運動する | うんどうする | undou suru | To exercise
散歩する | さんぽする | sanpo suru | To take a walk
旅行する | りょこうする | ryokou suru | To travel
料理する | りょうりする | ryouri suru | To cook
掃除する | そうじする | souji suru | To clean
洗濯する | せんたくする | sentaku suru | To do laundry
電話する | でんわする | denwa suru | To telephone
結婚する | けっこんする | kekkon suru | To marry
買い物する | かいものする | kaimono suru | To go shopping
質問する | しつもんする | shitsumon suru | To ask a question
練習する | れんしゅうする | renshuu suru | To practise
コピーする | コピーする | kopii suru | To photocopy
`;

// Extract function directly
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
        const ichidanRoots = ['食べる', '見る', '起きる', '寝る', '開ける', '閉める', '教える', '忘れる', '答える', '疲れる', '浴びる', '着る', '降りる', '借りる', '出かける', '見せる', '入れる', '上げる', '消える', '晴れる', '並べる', '覚える', '掛ける', '締める'];
        const isIchidan = ichidanRoots.includes(kanji) || (furigana.endsWith('る') && /[いきえけしちにてひみり]る$/.test(furigana) && !['入る', '走る', '知る', '帰る', '要る', '掛かる', '曲がる', '終わる', '止まる', '閉まる'].includes(kanji));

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

const lines = rawList.split('\n');
let expectedGroup = '';
let mismatches = [];

for (let l of lines) {
  l = l.trim();
  if (!l) continue;
  if (l.includes('Godan')) { expectedGroup = 'Group 1'; continue; }
  if (l.includes('ichidan')) { expectedGroup = 'Group 2'; continue; }
  if (l.includes('irregular')) { expectedGroup = 'Group 3'; continue; }
  const p = l.split('|').map(x=>x.trim());
  const vObj = { kanji: p[0], furigana: p[1], romaji: p[2], meaning: p[3] };
  const conj = getVerbConjugation(vObj);
  if (!conj.group.includes(expectedGroup)) {
    mismatches.push({ v: vObj, expected: expectedGroup, got: conj.group, conj });
  }
}

console.log('Mismatches with user expectation:', mismatches.length);
mismatches.forEach(m => console.log('Mismatch:', m.v.kanji, m.v.furigana, 'Expected:', m.expected, 'Got:', m.got));
