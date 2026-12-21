const fs = require('fs');
const path = require('path');
const v = require(path.resolve(process.cwd(), 'assets/vocab_n5.js'));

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

function getVerbConjugation(v) {
    const kanji = v.kanji;
    const furigana = v.furigana;

    if (kanji === 'する' || furigana === 'する') return { group: 'Group 3 (不規則)' };
    if (kanji === '来る' || furigana === 'くる') return { group: 'Group 3 (不規則)' };
    if (kanji.endsWith('する') || furigana.endsWith('する')) return { group: 'Group 3 (する複合)' };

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

    if (isIchidan) return { group: 'Group 2 (一段)' };
    return { group: 'Group 1 (五段)' };
}

const lines = rawList.split('\n');
let expected = '';
let errCount = 0;
for (let l of lines) {
  l = l.trim();
  if (!l) continue;
  if (l.includes('Godan')) { expected = 'Group 1'; continue; }
  if (l.includes('ichidan')) { expected = 'Group 2'; continue; }
  if (l.includes('irregular')) { expected = 'Group 3'; continue; }
  const p = l.split('|').map(x=>x.trim());
  const res = getVerbConjugation({ kanji: p[0], furigana: p[1] });
  if (!res.group.includes(expected)) {
    console.log('Mismatch:', p[0], 'Expected:', expected, 'Got:', res.group);
    errCount++;
  }
}
console.log('Total mismatches for all user verbs:', errCount);
