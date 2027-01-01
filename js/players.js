'use strict';
/* 文字產生用的樂器與演奏方式：從描述裡找出樂器、誰彈和弦誰彈旋律、怎麼彈，再把結果改成適合那種樂器的寫法。
   只處理資料，畫面在 app.js。音色都是音色庫裡原有的，沒有對應音色時用最接近的，並標上 ~ 讓畫面說明 */

/* 一行一種：代號|音色|最低音|最高音|種類|繁中|簡中|英|日|韓|西|別名（空白分開，_ 是空格）|其他奏法的音色
   種類：k 鍵盤 g 吉他類 p 撥弦與敲擊 s 持續音 b 貝斯；m 一次一個音；~ 沒有這種樂器的音色，用接近的代替 */
const PLAYT = `
piano|實錄平台鋼琴|24|100|k|鋼琴|钢琴|piano|ピアノ|피아노|piano|平台鋼琴 平台钢琴 三角鋼琴 三角钢琴 演奏琴 grand_piano acoustic_piano pianos グランドピアノ 生ピアノ 그랜드_피아노 piano_de_cola piano_acústico pianoforte
upr|實錄直立鋼琴|24|105|k|直立鋼琴|立式钢琴|upright piano|アップライトピアノ|업라이트 피아노|piano vertical|直立钢琴 立式鋼琴 upright
ep|七零舞台鋼琴|36|88|k|電鋼琴|电钢琴|electric piano|エレピ|일렉트릭 피아노|piano eléctrico|電子鋼琴 电子钢琴 數位鋼琴 数码钢琴 rhodes fender_rhodes wurlitzer wurli ローズピアノ エレクトリックピアノ 電子ピアノ 전자_피아노 일렉피아노 일렉_피아노 전자피아노 로즈_피아노 e-piano digital_piano stage_piano
hpsi|實錄大鍵琴|34|88|k|大鍵琴|大键琴|harpsichord|チェンバロ|하프시코드|clavecín|羽管鍵琴 羽管键琴 古鋼琴 古钢琴 cembalo ハープシコード 쳄발로 clavicémbalo
clav|放克電古鋼琴|36|84|k|電古鋼琴|电古钢琴|clavinet|クラビネット|클라비넷|clavinet|clavi
cele|實錄鋼片琴|60|105|p|鋼片琴|钢片琴|celesta|チェレスタ|첼레스타|celesta|
mbox|實錄鋼片琴|60|105|p~|音樂盒|音乐盒|music box|オルゴール|오르골|caja de música|八音盒 musicbox music-box 뮤직박스
epno|古典電風琴|36|88|k~|電子琴|电子琴|electronic keyboard|電子キーボード|전자 키보드|teclado|鍵盤 键盘 keyboard keyboards キーボード 키보드 teclados エレクトーン electone 전자키보드
horg|音輪管風琴|36|88|k|風琴|风琴|organ|オルガン|오르간|órgano|電風琴 电风琴 hammond hammond_organ electric_organ 해먼드 ハモンド ハモンドオルガン 전자_오르간 órgano_hammond
porg|實錄管風琴 強|36|96|s|管風琴|管风琴|pipe organ|パイプオルガン|파이프 오르간|órgano de tubos|教堂風琴 教堂管風琴 教堂管风琴 church_organ 교회_오르간 órgano_de_iglesia
harmo|實錄簧風琴|36|76|s|簧風琴|簧风琴|harmonium|ハーモニウム|하모늄|armonio|腳踏風琴 脚踏风琴 reed_organ 足踏みオルガン 리드_오르간 풍금
accor|實錄手風琴|45|81|s|手風琴|手风琴|accordion|アコーディオン|아코디언|acordeón|bandoneon bandoneón concertina squeezebox バンドネオン 반도네온
harmca|實錄口琴|60|96|ms|口琴|口琴|harmonica|ハーモニカ|하모니카|armónica|blues_harp mouth_organ ブルースハープ|vib=實錄口琴 手顫音
gtr|實錄鋼弦木吉他|40|83|g|木吉他|木吉他|acoustic guitar|アコースティックギター|통기타|guitarra acústica|吉他 吉它 guitar guitars ギター 기타 guitarra guitarras 民謠吉他 民谣吉他 鋼弦吉他 钢弦吉他 steel_guitar アコギ 어쿠스틱_기타 어쿠스틱기타 포크기타 포크_기타
ngtr|實錄尼龍弦吉他|40|83|g|古典吉他|古典吉他|classical guitar|クラシックギター|클래식 기타|guitarra clásica|尼龍弦吉他 尼龙弦吉他 西班牙吉他 佛朗明哥吉他 弗拉门戈吉他 nylon_guitar nylon-string_guitar spanish_guitar flamenco_guitar ガットギター 스페인_기타 나일론_기타 guitarra_española guitarra_flamenca
egtr|實錄電吉他 清音|40|84|g|電吉他|电吉他|electric guitar|エレキギター|일렉트릭 기타|guitarra eléctrica|清音吉他 清音電吉他 clean_guitar エレキ 일렉기타 일렉_기타 전기기타 전기_기타 guitarra_limpia
dgtr|實錄電吉他 重破音|40|84|g|破音吉他|失真吉他|distorted guitar|歪んだギター|디스토션 기타|guitarra distorsionada|失真電吉他 失真电吉他 破音電吉他 重金屬吉他 distortion_guitar overdriven_guitar overdrive_guitar fuzz_guitar metal_guitar heavy_guitar ディストーションギター
jgtr|實錄拱面爵士吉他|40|84|g|爵士吉他|爵士吉他|jazz guitar|ジャズギター|재즈 기타|guitarra de jazz|archtop archtop_guitar 재즈기타
uke|實錄烏克麗麗|60|84|g|烏克麗麗|尤克里里|ukulele|ウクレレ|우쿨렐레|ukelele|夏威夷小吉他 四弦琴 uke
banjo|實錄斑鳩琴|43|74|g|斑鳩琴|班卓琴|banjo|バンジョー|밴조|banjo|五弦琴
mando|實錄班杜里亞琴|56|96|g~|曼陀林|曼陀林|mandolin|マンドリン|만돌린|mandolina|曼多林|trem=實錄班杜里亞琴 輪音
bandu|實錄班杜里亞琴|56|96|g|班杜里亞琴|班杜里亚琴|bandurria|バンドゥリア|반두리아|bandurria||trem=實錄班杜里亞琴 輪音
lute|實錄西班牙魯特琴|44|88|g|魯特琴|鲁特琴|lute|リュート|류트|laúd|oud ウード|trem=實錄西班牙魯特琴 輪音
eb|實錄電貝斯 指彈|28|55|mb|貝斯|贝斯|bass guitar|ベース|베이스|bajo eléctrico|電貝斯 电贝斯 貝司 贝司 bass bassline bass_line electric_bass エレキベース ベースギター 베이스기타 베이스_기타 일렉베이스 일렉_베이스 línea_de_bajo guitarra_baja guitarra_bajo
sbass|實錄拍擊勾弦貝斯|28|48|mb|拍弦貝斯|击弦贝斯|slap bass|スラップベース|슬랩 베이스|bajo slap|slap 拍擊貝斯 slap_bass_guitar
abass|實錄爵士貝斯|28|60|mb~|無琴衍貝斯|无品贝斯|fretless bass|フレットレスベース|프렛리스 베이스|bajo sin trastes|無格貝斯
ub|實錄低音提琴撥奏|28|55|mb|原聲貝斯|原声贝斯|upright bass|ウッドベース|업라이트 베이스|bajo acústico|walking_bass acoustic_bass string_bass standup_bass 어쿠스틱_베이스 콘트라베이스_피치카토 アコースティックベース ウォーキングベース
synb|厚實類比貝斯|28|60|mb|合成貝斯|合成贝斯|synth bass|シンセベース|신스 베이스|bajo sintetizado|808 808_bass sub_bass subbass analog_bass 신디_베이스 サブベース bajo_de_sintetizador
vln|實錄小提琴獨奏|55|94|ms|小提琴|小提琴|violin|バイオリン|바이올린|violín|提琴 fiddle violins ヴァイオリン 바이얼린 violines|pizz=實錄小提琴獨奏 撥奏;trem=實錄小提琴獨奏 顫弓;stac=實錄小提琴獨奏 跳弓
vla|實錄中提琴群|48|84|ms|中提琴|中提琴|viola|ヴィオラ|비올라|viola|ビオラ violas|pizz=實錄中提琴群 撥奏;trem=實錄中提琴群 顫弓;stac=實錄中提琴群 跳弓
vc|實錄大提琴獨奏|36|76|ms|大提琴|大提琴|cello|チェロ|첼로|violonchelo|cellos chelo violoncello violoncelo|pizz=實錄大提琴撥奏;trem=實錄大提琴群 顫弓;stac=實錄大提琴群 跳弓
db|實錄低音提琴拉奏|28|62|ms|低音提琴|低音提琴|double bass|コントラバス|콘트라베이스|contrabajo|倍大提琴 倍低音提琴 低音大提琴 contrabass 더블베이스 더블_베이스 ダブルベース|pizz=實錄低音提琴撥奏
str|弦樂合奏|40|91|s|弦樂|弦乐|strings|ストリングス|현악|cuerdas|弦樂合奏 弦乐合奏 弦樂團 弦乐团 弦樂隊 弦乐队 弦樂四重奏 弦乐四重奏 提琴合奏 string_section string_ensemble string_quartet string_orchestra 弦楽 弦楽器 弦楽四重奏 스트링 스트링스 현악기 현악_합주 현악_사중주 cuarteto_de_cuerda cuerda sección_de_cuerdas|pizz=撥奏弦樂;trem=震弓弦樂;stac=短弓弦樂
orch|合成管弦樂|36|84|s|管弦樂|管弦乐|orchestra|オーケストラ|오케스트라|orquesta|管弦樂團 管弦乐团 交響樂團 交响乐团 交響樂 交响乐 管弦 orchestral symphony symphonic 管弦楽 交響楽 交響曲 관현악 교향악 orquestal sinfonía sinfónica sinfónico
harp|實錄豎琴|33|94|p|豎琴|竖琴|harp|ハープ|하프|arpa|harps
erhu|實錄二胡|62|81|ms|二胡|二胡|erhu|二胡|얼후|erhu|胡琴 南胡 アルフー 이호|stac=實錄二胡 短弓
haeg|實錄二胡|62|81|ms~|奚琴|奚琴|haegeum|ヘグム|해금|haegeum|高胡 板胡 中胡 京胡
matou|實錄大提琴獨奏|43|74|ms~|馬頭琴|马头琴|morin khuur|馬頭琴|마두금|morin khuur|
guzh|實錄古箏|43|84|p|古箏|古筝|guzheng|古箏|고쟁|guzheng|箏 筝|
koto|實錄古箏|43|84|p~|日本箏|日本筝|koto|琴|고토|koto|お琴 箏曲 和琴
gaya|實錄古箏|43|84|p~|伽倻琴|伽倻琴|gayageum|カヤグム|가야금|gayageum|거문고 geomungo
guqin|實錄古箏|43|79|p~|古琴|古琴|guqin|古琴|고금|guqin|七弦琴
tranh|實錄越南箏|47|84|p|越南箏|越南筝|dan tranh|ダンチャイン|단짜인|dan tranh|dan_bau|vib=實錄越南箏 揉弦;trem=實錄越南箏 輪音
pipa|實錄西班牙魯特琴|45|88|g~|琵琶|琵琶|pipa|琵琶|비파|pipa|柳琴 阮 中阮 月琴 biwa|trem=實錄西班牙魯特琴 輪音
shami|實錄斑鳩琴|43|74|g~|三味線|三味线|shamisen|三味線|샤미센|shamisen|三弦 三線 三絃
sitar|實錄西塔琴|40|79|p|西塔琴|西塔琴|sitar|シタール|시타르|sitar|
yang|實錄泰國揚琴|57|87|p|揚琴|扬琴|hammered dulcimer|揚琴|양금|salterio|洋琴 dulcimer yangqin cimbalom santur ダルシマー 덜시머
zith|實錄匈牙利齊特琴|64|94|p|齊特琴|齐特琴|zither|ツィター|치터|cítara|
lyre|實錄中世紀里拉琴|62|86|p|里拉琴|里拉琴|lyre|ライアー|리라|lira|萊雅琴 莱雅琴
fl|實錄長笛|60|94|ms|長笛|长笛|flute|フルート|플루트|flauta|flutes 플룻 flauta_travesera|stac=實錄長笛 斷奏,69,96;vib=實錄長笛 深情抖音
picc|實錄短笛|79|103|ms|短笛|短笛|piccolo|ピッコロ|피콜로|flautín|flauta_piccolo|stac=實錄短笛 斷奏
dizi|實錄竹笛|70|90|ms|竹笛|竹笛|bamboo flute|竹笛|죽적|flauta de bambú|笛子 梆笛 曲笛 中國笛 中国笛 dizi 篠笛
daeg|實錄竹笛|70|90|ms~|大笒|大笒|daegeum|テグム|대금|daegeum|소금 단소 danso
shaku|實錄排笛|59|84|ms~|尺八|尺八|shakuhachi|尺八|샤쿠하치|shakuhachi|洞簫 洞箫 簫 箫 퉁소
bans|實錄班蘇里笛|66|81|ms|班蘇里笛|班苏里笛|bansuri|バーンスリー|반수리|bansuri|
rec|實錄高音直笛|72|94|ms|直笛|竖笛|recorder|リコーダー|리코더|flauta dulce|木笛|stac=實錄直笛 斷奏
ocar|實錄陶笛|67|86|ms|陶笛|陶笛|ocarina|オカリナ|오카리나|ocarina|塤 埙
pan|實錄排笛|59|86|ms|排笛|排箫|pan flute|パンフルート|팬플루트|flauta de pan|排簫 panpipe panpipes pan_pipes zampoña zampoñas ケーナ quena
cl|實錄單簧管|50|89|ms|單簧管|单簧管|clarinet|クラリネット|클라리넷|clarinete|黑管 豎笛 clarinets bass_clarinet clarinete_bajo|stac=實錄單簧管 斷奏
ob|實錄雙簧管|58|88|ms|雙簧管|双簧管|oboe|オーボエ|오보에|oboe|oboes|stac=實錄雙簧管 斷奏
eh|實錄雙簧管|58|84|ms~|英國管|英国管|English horn|イングリッシュホルン|잉글리시 호른|corno inglés|cor_anglais コールアングレ|stac=實錄雙簧管 斷奏
suona|實錄雙簧管|60|88|ms~|嗩吶|唢呐|suona|チャルメラ|태평소|suona|嗩呐
bn|實錄低音管|36|71|ms|低音管|巴松管|bassoon|ファゴット|바순|fagot|巴松 大管 bassoons バスーン 파곳|stac=實錄低音管 斷奏
sax|實錄中音薩克斯風|49|80|ms|薩克斯風|萨克斯|saxophone|サックス|색소폰|saxofón|薩克斯 薩克斯管 萨克斯风 萨克斯管 中音薩克斯風 中音萨克斯 sax saxes saxophones alto_sax alto_saxophone サクソフォン アルトサックス 색스폰 알토_색소폰 saxo saxo_alto saxofón_alto|vib=實錄高音薩克斯風 抖音,58,88
tsax|實錄次中音薩克斯風|44|84|ms|次中音薩克斯風|次中音萨克斯|tenor saxophone|テナーサックス|테너 색소폰|saxofón tenor|tenor_sax 次中音萨克斯风 saxo_tenor|stac=實錄次中音薩克斯風 斷奏
ssax|實錄高音薩克斯風|56|88|ms|高音薩克斯風|高音萨克斯|soprano saxophone|ソプラノサックス|소프라노 색소폰|saxofón soprano|soprano_sax 高音萨克斯风 saxo_soprano|vib=實錄高音薩克斯風 抖音
bsax|實錄低音薩克斯風 飽滿|36|67|ms|低音薩克斯風|低音萨克斯|baritone saxophone|バリトンサックス|바리톤 색소폰|saxofón barítono|bari_sax baritone_sax 上低音薩克斯風 低音萨克斯风 saxo_barítono
tp|實錄小號|53|84|ms|小號|小号|trumpet|トランペット|트럼펫|trompeta|trumpets cornet flugelhorn 短號 富魯格號 trompetas|stac=實錄小號 斷奏
mtp|實錄弱音小號|56|83|ms|弱音小號|弱音小号|muted trumpet|ミュートトランペット|뮤트 트럼펫|trompeta con sordina|
tb|實錄長號|36|66|ms|長號|长号|trombone|トロンボーン|트롬본|trombón|伸縮號 trombones|stac=實錄長號 斷奏;vib=實錄長號 抖音,41,65
hn|實錄法國號|38|64|ms|法國號|圆号|French horn|ホルン|호른|trompa|圓號 法国号 horn 프렌치_호른 フレンチホルン corno_francés|stac=實錄法國號 斷奏,46,77
tuba|實錄低音號|32|60|ms|低音號|大号|tuba|チューバ|튜바|tuba|大號 低音号|stac=實錄低音號 斷奏
brs|類比合成銅管|40|84|s~|銅管|铜管|brass|ブラス|브라스|metales|銅管樂 铜管乐 管樂 管乐 brass_section horns horn_section brass_band ブラスバンド 金管 金管楽器 금관 금관악기 sección_de_vientos vientos_metal vientos
ww|實錄單簧管|52|88|ms~|木管|木管|woodwinds|木管楽器|목관악기|vientos madera|木管樂器 木管乐器 woodwind 목관 maderas
bag|實錄風笛|63|81|ms|風笛|风笛|bagpipe|バグパイプ|백파이프|gaita|bagpipes 蘇格蘭風笛 苏格兰风笛
mar|實錄馬林巴|41|96|p|馬林巴|马林巴|marimba|マリンバ|마림바|marimba|馬林巴琴 马林巴琴
vib|實錄顫音琴|53|89|p|顫音琴|颤音琴|vibraphone|ビブラフォン|비브라폰|vibráfono|鐵片琴 铁片琴 vibes vibraharp ヴィブラフォン
xyl|實錄木琴|65|108|p|木琴|木琴|xylophone|木琴|실로폰|xilófono|シロフォン シロホン 자일로폰
glo|實錄鐵琴|77|108|p|鐵琴|钟琴|glockenspiel|グロッケンシュピール|글로켄슈필|glockenspiel|鐘琴 铁琴 グロッケン 鉄琴 글로켄
tub|實錄管鐘|58|78|p|管鐘|管钟|tubular bells|チューブラーベル|튜블러 벨|campanas tubulares|鐘聲 钟声 bells bell church_bells 鐘の音 ベル campanas campana 종소리
kal|實錄卡林巴|57|84|p|卡林巴琴|卡林巴琴|kalimba|カリンバ|칼림바|kalimba|卡林巴 拇指琴 mbira thumb_piano 親指ピアノ 엄지피아노
hang|實錄手碟|55|76|p|手碟|手碟|handpan|ハンドパン|핸드팬|handpan|hang_drum 空靈鼓 空灵鼓 tongue_drum
steel|實錄鋼鼓|58|83|p|鋼鼓|钢鼓|steel drum|スティールパン|스틸 드럼|steel pan|steel_drums steelpan スチールドラム 스틸팬 tambor_metálico
choir|合唱團 啊|48|81|s|合唱|合唱|choir|合唱|합창|coro|合唱團 合唱团 唱詩班 唱诗班 chorus choral choirs コーラス クワイア 聖歌隊 합창단 콰이어 코러스 coral coros
voc|柔和女聲 啊|55|81|ms|人聲|人声|voice|ボーカル|보컬|voz|女聲 女声 female_voice vocal vocals voices human_voice 女性ボーカル 歌声 人の声 여성_보컬 목소리 voces voz_femenina
mvoc|實錄男聲 啊|50|76|ms|男聲|男声|male voice|男性ボーカル|남성 보컬|voz masculina|男性の声 male_vocal
hum|合唱團 哼唱|48|79|s|哼唱|哼唱|humming|ハミング|허밍|tarareo|
syn|復古多音|36|88|s|合成器|合成器|synth|シンセ|신디사이저|sintetizador|synthesizer synthesiser synths シンセサイザー 신스 신디 sintetizadores 電子合成器
lead|經典類比主奏|45|84|ms|合成主奏|合成主音|synth lead|シンセリード|신스 리드|lead de sintetizador|主奏合成器 lead_synth リードシンセ
pad|溫暖鋪底|40|84|s|鋪底|铺底|synth pad|シンセパッド|신스 패드|pad de sintetizador|鋪底合成器 pad pads 墊底 垫底 パッド 패드
theremin|特雷門琴|48|84|ms|特雷門琴|特雷门琴|theremin|テルミン|테레민|theremin|theremín
`;
/* 打擊類：這裡不產生鼓組，讀到時說明 */
const PDRUM = '鼓組 鼓组 爵士鼓 架子鼓 打擊樂 打击乐 打擊樂器 鼓點 鼓点 鼓聲 大鼓 小鼓 太鼓 定音鼓 drum drums drum_kit drum_beat drumbeat percussion bass_drum snare hi-hat timpani beatbox ドラム ドラムス パーカッション 打楽器 드럼 타악기 퍼커션 batería percusión tambor tambores bombo timbales cajón';
/* 「低音很重」這類說的是音高，不是貝斯這種樂器 */
const PLOW = 'deep_bass heavy_bass low_bass big_bass bass-heavy bass_heavy bass_boost bassy';
/* 沒寫是哪一種吉他、薩克斯風的字，不算特定風格；木吉他等仍帶出民謠 */
const PSTY = [[/木吉他|民[謠谣]吉他|acoustic guitar|アコギ|アコースティックギター|통기타|어쿠스틱|포크 ?기타|acústica/i, 'folk'], [/爵士|jazz|ジャズ|재즈|walking bass|ウォーキング/i, 'jazz'], [/orche?st|symphon|sinf[oó]n|orquest|管弦|交響|交响|オーケストラ|오케스트라|관현악|교향/i, 'cine'], [/metal guitar|重金屬吉他/i, 'rock'], [/acoustic bass|原[聲声]貝斯/i, '']];

/* 奏法：代號|繁中|簡中|英|日|韓|西|別名 */
const ARTT = `
brok|分解和弦|分解和弦|broken chords|分散和音|분산화음|acordes rotos|broken_chord 分散コード ブロークンコード 펼침화음 펼친_화음 acorde_roto acordes_quebrados
arpg|琶音|琶音|arpeggio|アルペジオ|아르페지오|arpegio|arpeggios arpeggiated arpeggiating 琶奏 アルペッジョ 아르페지오로 arpegios arpegiado arpegiados arpegiada
block|柱式和弦|柱式和弦|block chords|ブロックコード|블록 코드|acordes en bloque|block_chord 塊狀和弦 块状和弦 ブロック和音 블록코드
strum|刷奏|扫弦|strumming|ストローク|스트로크|rasgueo|掃弦 刷弦 刷和弦 刷扣 strum strummed strums ジャカジャカ かき鳴らす かき鳴らし 스트럼 스트러밍 rasgueado rasgueada rasgueos
pluck|撥弦|拨弦|plucked|ピチカート|피치카토|pizzicato|撥奏 拨奏 pizz pluck plucking plucks ピッチカート 뜯는 뜯기 pellizcado pellizcada pellizcadas punteado
fing|指彈|指弹|fingerpicking|フィンガーピッキング|핑거스타일|punteo|指弹奏 指法彈奏 fingerpicked finger-picked fingerstyle finger-style finger-picking finger_picking フィンガースタイル 指弾き 핑거피킹 핑거링 arpegio_con_dedos
stac|斷奏|断奏|staccato|スタッカート|스타카토|staccato|跳音 頓音 顿音 跳弓 短音 短促 spiccato short_notes 歯切れよく 歯切れのいい 끊어서 picado picados
leg|連奏|连奏|legato|レガート|레가토|ligado|圓滑奏 圆滑奏 圓滑 连贯 連貫 滑らか なめらか 이어서 부드럽게_이어 ligados smooth
long|長音|长音|long notes|ロングトーン|긴 음|notas largas|延長音 延长音 持續音 持续音 長長的音 sustained sustain sustained_notes held_notes long_tones ロング音 伸ばす 伸ばした 지속음 길게 notas_sostenidas sostenido_largo notas_tenidas
trill|顫音|颤音|trill|トリル|트릴|trino|trills trilled trinos
trem|震音|震音|tremolo|トレモロ|트레몰로|trémolo|輪指 轮指 輪音 轮音 顫弓 颤弓 震弓 trémolos
vibr|揉弦|揉弦|vibrato|ビブラート|비브라토|vibrato|抖音 顫吟 颤吟 ヴィブラート 농현
slide|滑音|滑音|slides|グリッサンド|글리산도|glissando|滑奏 刮奏 slide sliding gliss portamento glide gliding スライド ポルタメント ずり上げ 포르타멘토 슬라이드 glissandos deslizando deslizado
sync|切分|切分|syncopated|シンコペーション|싱코페이션|sincopado|切分音 切分節奏 切分节奏 syncopation off-beat offbeat 裏拍 당김음 엇박 엇박자 síncopa síncopas sincopada
swing|搖擺|摇摆|swing|スウィング|스윙|swing|搖擺感 摇摆感 swinging swung shuffle スイング シャッフル 셔플 swingueado
soft|輕柔|轻柔|softly|やわらかく|부드럽게|suavemente|やわらかい やわらかな 柔らかな 부드러운 부드럽고 輕輕 轻轻 輕聲 轻声 輕彈 轻弹 小聲 小声 弱奏 soft gently gentle quietly pianissimo 柔らかい 柔らかく 優しく そっと 弱く 살살 여리게 약하게 suave
hard|用力|用力|forcefully|力強く|강하게|con fuerza|大力 重彈 重弹 有力 強奏 强奏 重音 loudly loud accented fortissimo hard-hitting 強く アクセント 힘차게 세게 힘있게 fuerte fuertes acentuado acentuados
`;
/* 和弦／旋律由誰負責 */
const PROLE = [['ch', '伴奏 和弦 節奏 节奏 背景 襯底 衬底 accompaniment accompany accompanies accompanying accompanied chord chords backing rhythm comping harmony 和音 コード バッキング 반주 코드 화음 배경 acompañamiento acompaña acompañado acorde acordes armonía fondo base'], ['me', '主旋律 旋律 主奏 主角 獨奏 独奏 主音 melody melodies melodic lead leads solo solos tune メロディー メロディ 主旋律 ソロ リード 멜로디 선율 솔로 독주 주선율 melodía melodías solista principal']];

const PLAIN = s => s.replace(/[À-ɏ]/g, c => c.normalize('NFD')[0]);   // 去掉重音符號，長度不變
const PWORD = L => { const E = L.map(([w, k]) => [PLAIN(w.normalize('NFKC')).toLowerCase(), k]).filter(x => x[0]).sort((a, b) => b[0].length - a[0].length), M = new Map(E.slice().reverse()), lat = w => /^[\x00-\x7f]+$/.test(w), q = w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[ -]?'); return { M, re: new RegExp(E.map(([w]) => lat(w) ? `${q(w)}(?![a-z0-9])` : q(w)).join('|'), 'gi') }; };
const PLAY = {}, ARTS = {};
for (const r of PLAYT.trim().split('\n')) { const [k, p, lo, hi, f, zh, hans, en, ja, ko, es, al, alt] = r.split('|'), a = {}; for (const x of (alt || '').split(';').filter(Boolean)) { const [q, v] = x.split('='), [n, l, h] = v.split(','); a[q] = { p: n, lo: l ? +l : +lo, hi: h ? +h : +hi }; } PLAY[k] = { k, p, lo: +lo, hi: +hi, t: f.match(/[kgpsb]/)[0], mono: f.includes('m'), near: f.includes('~'), n: { zh, hans, en, ja, ko, es }, a, w: [zh, hans, en, ja, ko, es, ...(al || '').split(' ').map(x => x.replace(/_/g, ' '))].filter(Boolean) }; }
for (const r of ARTT.trim().split('\n')) { const [k, zh, hans, en, ja, ko, es, al] = r.split('|'); ARTS[k] = { k, n: { zh, hans, en, ja, ko, es }, w: [zh, hans, en, ja, ko, es, ...al.split(' ').map(x => x.replace(/_/g, ' '))] }; }
const PSP = s => s.split(' ').map(x => x.replace(/_/g, ' ')), PINS = PWORD([...Object.values(PLAY).flatMap(x => x.w.map(w => [w, x.k])), ...PSP(PDRUM).map(w => [w, '!drum']), ...PSP(PLOW).map(w => [w, '!low'])]), PART = PWORD(Object.values(ARTS).flatMap(x => x.w.map(w => [w, x.k]))), PROL = PWORD(PROLE.flatMap(([k, w]) => PSP(w).map(x => [x, k])));
/* 否定：字的前面，或日文、韓文與「鋼琴不要」這種寫在後面的 */
const PNB = /(?:不要|不想要?|不需要|不用|不能有|不加|不含|不是|不使用|避免|避开|避開|除了|別用|别用|別|别|勿|沒有|没有|無|去掉|拿掉|(?:^|[^a-z])(?:not?|never|without|avoid|excluding|except|skip|remove|less|don['’]?t|sin|evita\w*|nada de|excepto|menos))(?:用|使用|有|放|加|出現|出现|任何|太多|彈|弹|\s+(?:want|need|use|using|like|add|any|a|an|the|much|quiero|usar|uses|use|pongas|el|la|los|las|un|una|de|with))*\s*$/i;
const PNA = /^\s?(?:の音)?(?:は|を|が|も|는|은|를|을|이|가|도)?\s?(?:なし|無し|抜き|使わな|入れな|いらな|要らな|ない|なく|以外|없이|없는|없고|말고|빼고|제외|안 ?쓰|쓰지|넣지|不要(?=[\s，。,.、;；!！]|$)|免了)/;
const PAND = /^\s*(?:和|或|跟|與|与|及|還是|还是|、|\/|&|or|and|nor|y|o|u|ni|と|や|か|와|과|나|이나|하고|랑|이랑)\s*(?:the|a|an|el|la|los|las|un|una)?\s*$/i;
const PCUT = /[，。,.;；!！?？\n]/;

/* 讀出樂器、奏法與分工。傳回的 s 把樂器的字蓋掉，後面判斷心情時才不會把「低音提琴」看成低音 */
function readPlay(s) {
  const base = PLAIN(s).toLowerCase(), J = [], mask = (t, a, n) => t.slice(0, a) + '\u0001'.repeat(n) + t.slice(a + n), scan = (W, txt, kind) => { const o = []; W.re.lastIndex = 0; for (const m of txt.matchAll(W.re)) { const w = m[0]; if (/[a-z0-9]/.test(w[0]) && /[a-z0-9]/.test(txt[m.index - 1] || '')) continue; const k = W.M.get(w) ?? W.M.get(w.replace(/-/g, ' ')) ?? W.M.get(w.replace(/ /g, '-')) ?? [...W.M].find(([q]) => q.replace(/[ -]/g, '') === w.replace(/[ -]/g, ''))?.[1]; if (k) o.push({ i: m.index, n: w.length, w: s.slice(m.index, m.index + w.length), k, kind }); } return o; };
  const I = scan(PINS, base, 'ins').filter(x => !(x.w === '琴' && !/[ぁ-んァ-ヶ]/.test(s)) && !(x.w === '기타' && /^\s?(?:등|여러)/.test(base.slice(x.i + 2)))); let b2 = base, out = s; for (const x of I) { b2 = mask(b2, x.i, x.n); out = mask(out, x.i, x.n); }
  const A = scan(PART, b2, 'art'), all = [...I, ...A].sort((a, b) => a.i - b.i); let b3 = b2; for (const x of A) { b3 = mask(b3, x.i, x.n); if (!/^(swing|soft|hard)$/.test(x.k)) out = mask(out, x.i, x.n); }
  for (const x of all) { x.pre = PNB.test(base.slice(Math.max(0, x.i - 30), x.i)); x.post = PNA.test(base.slice(x.i + x.n)); x.no = x.pre || x.post; }
  const joined = (a, b) => PAND.test(base.slice(a.i + a.n, b.i)); for (let i = 1; i < all.length; i++) if (all[i - 1].no && all[i - 1].pre && joined(all[i - 1], all[i])) { all[i].no = all[i].pre = true; } for (let i = all.length - 2; i >= 0; i--) if (all[i + 1].no && all[i + 1].post && joined(all[i], all[i + 1]) && !/[、\/]/.test(base.slice(all[i].i + all[i].n, all[i + 1].i))) { all[i].no = all[i].post = true; }
  const ins = all.filter(x => x.kind === 'ins' && x.k[0] !== '!'), pos = ins.filter(x => !x.no), role = scan(PROL, b3, 'role').filter(r => !PNB.test(base.slice(Math.max(0, r.i - 30), r.i)));
  /* 一個字詞屬於哪一種樂器：同一句裡最近的，前面的優先；「旋律用小提琴」「melody on violin」看後面 */
  const gap = (a, b) => base.slice(a, b), own = (t, L) => { let best = null; for (const x of L) { const before = x.i < t.i, g = before ? gap(x.i + x.n, t.i) : gap(t.i + t.n, x.i); if (PCUT.test(g)) continue; let c = g.length; if (/^\s*(?:和|跟|與|与|、|and|y|with|con|と|와|과)\s*(?=\S|$)/i.test(g) && !(!before && /^\s*(?:with|con)/i.test(g))) c += 9; if (L.some(z => z !== x && (before ? z.i > x.i && z.i < t.i : z.i < x.i && z.i > t.i))) c += 9; if (!before) c += /^\s*(?:用|是|由|以|交給|交给|改用|:|：|は|は、|은|는|on|by|with|for|from|de|del|con|en|played|tocad[oa])/i.test(g) ? .5 : 5; if (!best || c < best.c) best = { c, x }; } return best && best.c < 24 ? best.x : null; };
  let ch = null, me = null; for (const r of role) { const x = own(r, pos); if (!x) continue; if (r.k === 'ch') ch ??= x.k; else me ??= x.k; }
  const uniq = L => [...new Set(L)], kinds = uniq(pos.map(x => x.k)), sty = []; for (const x of pos) for (const [re, t] of PSTY) if (re.test(x.w)) { if (t && !sty.includes(t)) sty.push(t); break; }
  const arts = []; for (const x of A) { const t = kinds.length > 1 ? own(x, pos)?.k || null : null; if (!arts.some(y => y.k === x.k && y.no === x.no && y.t === t)) arts.push({ k: x.k, no: x.no, w: x.w, t }); }
  return { s: out, ins: kinds, noi: uniq(ins.filter(x => x.no).map(x => x.k)).filter(k => !kinds.includes(k)), ch, me, arts, sty, drum: I.some(x => x.k === '!drum' && !x.no), low: I.some(x => x.k === '!low' && !x.no), hit: uniq(pos.map(x => x.w)), no: uniq(all.filter(x => x.no && x.k !== '!low').map(x => x.w)), any: all.some(x => x.k !== '!low') };
}

/* 決定和弦、旋律、貝斯各用什麼音色與彈法。what：both | ch | me。why 是要在畫面說明的事。nb：不另外做貝斯（貼上 AI 的回覆時只有和弦與旋律） */
function planPlay(q, what, nb = false) {
  if (!q || !q.ins.length && !q.noi.length && !q.arts.length) return null; const why = [], L = q.ins.map(k => PLAY[k]), pos = q.arts.filter(a => !a.no), neg = q.arts.filter(a => a.no), ord = { k: 4, g: 3, p: 2, s: 1, b: 0 }; let ch = PLAY[q.ch] || null, me = PLAY[q.me] || null, ba = null;
  const plk = pos.some(a => /^(strum|fing|pluck)$/.test(a.k)), def = () => { const c = [...(plk ? ['gtr', 'ngtr'] : []), 'piano', 'ngtr', 'ep', 'harp', 'pad'].find(k => !q.noi.includes(k)); return PLAY[c]; }, pick = L.filter(x => x !== ch && x !== me), bass = pick.find(x => x.t === 'b');
  if (bass && what !== 'me' && !nb) { ba = bass; pick.splice(pick.indexOf(bass), 1); }
  if (!ch && !me && pick.length > 1) { const S = pick.slice().sort((a, b) => (b.mono ? -1 : ord[b.t]) - (a.mono ? -1 : ord[a.t])), c = S[0].mono ? null : S[0]; if (what !== 'me') ch = c; if (what !== 'ch') me = pick.find(x => x !== c && x.mono && x.t !== 'b') || pick.find(x => x !== c) || null; if (what === 'both') why.push(['auto']); }
  const rest = () => pick.filter(x => x !== ch && x !== me);
  if (!ch && !me && pick.length === 1) { const x = pick[0], ar = pos.some(a => /^(brok|arpg)$/.test(a.k)); if (what === 'me') me = x; else if (what === 'ch') ch = x; else if (!x.mono) ch = me = x; else if (ar) ch = x; else me = x; }
  if (what !== 'me' && !ch) { ch = rest().find(x => !x.mono) || (me && !me.mono && !ba ? me : def()); if (me?.mono && L.length === 1) why.push(['solo', me.k, ch.k]); }
  if (what !== 'ch' && !me) me = rest()[0] || (ch && !ch.mono ? ch : def());
  if (what === 'me') ch = null; if (what === 'ch') me = null;
  if (!L.length && (ch || me).k !== 'piano') why.push(['def', (ch || me).k]); if (ch?.mono) why.push(['line', ch.k]); const used = [ch, me, ba].filter(Boolean), off = L.filter(x => !used.includes(x)); if (off.length) why.push(['off', off.map(x => x.k)]);
  const part = (x, r) => { if (!x) return null; const A = {}, N = {}; for (const a of pos) if (!a.t || a.t === x.k || !used.includes(PLAY[a.t])) A[a.k] = 1; for (const a of neg) if (!a.t || a.t === x.k) N[a.k] = 1; for (const k in A) if (N[k] && neg.some(a => a.k === k && a.t === x.k)) delete A[k]; for (const [a, b] of [['stac', 'leg'], ['soft', 'hard'], ['stac', 'long']]) if (A[a] && A[b]) { const i = pos.findIndex(z => z.k === a), j = pos.findIndex(z => z.k === b); delete A[i < j ? a : b]; if (!why.some(w => w[0] === 'both' && w[1] === a && w[2] === b)) why.push(['both', a, b, i < j ? b : a]); }
    let v = null; const alt = [['pluck', 'pizz'], ['trem', 'trem'], ['stac', 'stac'], ['vibr', 'vib']].find(([k, z]) => A[k] && x.a[z]); if (alt) v = { ...x.a[alt[1]], art: alt[0] };
    return { k: x.k, r, p: v?.p || x.p, lo: v?.lo ?? x.lo, hi: v?.hi ?? x.hi, t: v?.art === 'pluck' ? 'p' : x.t, mono: x.mono, near: x.near, alt: v?.art || '', A, N }; };
  const o = { ch: part(ch, 'ch'), me: part(me, 'me'), ba: part(ba, 'ba'), why }, P1 = [o.ch, o.me, o.ba].filter(Boolean), has = k => P1.some(p => p.A[k]);
  for (const k of new Set(P1.filter(p => p.near).map(p => p.k))) why.push(['near', k, P1.find(p => p.k === k).p]);
  const lost = []; if (has('slide')) { if (o.me?.A.slide) why.push(['slide']); else lost.push('slide'); } if (has('trill') && !o.me?.A.trill) lost.push('trill'); if (lost.length) why.push(['nome', lost]); const nc = ['brok', 'arpg', 'block', 'strum', 'fing'].filter(k => has(k) && !o.ch?.A[k]); if (nc.length) why.push(['noch', nc]); if (P1.some(p => p.A.trem && p.alt !== 'trem')) why.push(['trem']);
  for (const p of P1) { if (p.A.vibr && p.alt !== 'vibr') why.push(['novib', p.k]); if (p.A.pluck && p.alt !== 'pluck' && /[sk]/.test(p.t)) why.push(['nopl', p.k]); }
  if (q.drum) why.push(['drum']); o.arts = [...new Set(pos.map(a => a.k))].filter(k => has(k) && !lost.includes(k) && !nc.includes(k)); return o;
}
/* 伴奏的彈法：寫了奏法就照奏法，沒寫就看樂器適合什麼。ban 是「不要…」 */
function playBp(pl, G, k, walz) {
  const c = pl.ch; if (!c) return G[k % G.length]; const A = c.A, N = c.N, w = []; if (A.brok) w.push('arp', 'alb'); if (A.arpg) w.push('arp16', 'arp16'); if (A.block) w.push('block'); if (A.strum) w.push('strum'); if (A.fing) w.push('finger'); if (A.long) w.push('pad'); if (A.sync) w.push('sync', 'bossa');
  const L0 = c.mono ? ['arp', 'alb'] : c.t === 's' ? ['pad', G[0], 'pad', G[1]] : c.t === 'g' ? ['finger', 'strum', G[0], 'arp'] : c.t === 'p' ? ['arp', 'arp16', 'alb', 'sync'] : walz ? ['walz', G[1], 'walz'] : G, no = b => N.brok && /^(arp|alb|finger)/.test(b) || N.arpg && /^(arp|finger)/.test(b) || N.block && /^(block|pulse|pad)$/.test(b) || N.strum && b === 'strum' || N.fing && b === 'finger' || N.long && b === 'pad' || N.sync && /^(sync|bossa|off|jazz)$/.test(b) || N.stac && b === 'off' || A.stac && b === 'pad' && !A.long || (c.t === 'p' || c.alt === 'pluck') && b === 'pad' && !A.long && !A.trem || c.mono && !/^(arp|alb|pad)/.test(b);
  let L = (w.length ? w : L0).filter(b => !no(b)); if (!L.length) L = ['arp', 'pulse', 'strum', 'sync', 'pad', 'alb', 'walz'].filter(b => !no(b)); return L.length ? L[k % L.length] : 'pulse';
}
/* 寫完音符之後，移到樂器的音域並加上奏法。cn 裡 b 是低音。up(p, d) 是音階裡相鄰的音 */
function playFit(pl, cn, mn, { len, bpm, up, C }) {
  const fold = (p, lo, hi) => { while (p < lo) p += 12; while (p > hi) p -= 12; return p < lo ? null : p; }, E = 1e-6, o = { cn, mn, bn: [] };
  const one = L => { L.sort((a, b) => a.s - b.s || b.p - a.p); const r = []; for (const n of L) { const z = r[r.length - 1]; if (z && Math.abs(z.s - n.s) < E) continue; if (z && z.s + z.d > n.s) z.d = n.s - z.s; r.push(n); } return r; };
  if (pl.ba) { o.bn = one(cn.filter(n => n.b).map(n => ({ ...n, p: fold(n.p, pl.ba.lo, pl.ba.hi) })).filter(n => n.p != null)); o.cn = cn.filter(n => !n.b); }
  if (pl.ch) {
    const c = pl.ch, low = !pl.ba && !c.mono && c.lo <= 43, k = 12 * Math.round((clamp(58, c.lo + 5, Math.max(c.lo + 5, c.hi - 14)) - 58) / 12), M = new Map(); for (const n of o.cn) { if (n.b && !low) continue; const p = n.b ? fold(n.p, c.lo, Math.max(c.lo + 11, 50)) : fold(n.p + k, c.lo, c.hi); if (p == null) continue; const q = `${p}@${n.s.toFixed(4)}`, z = M.get(q); if (z) z.d = Math.max(z.d, n.d); else M.set(q, { ...n, p }); }
    let L = [...M.values()]; const lim = c.t === 'g' ? c.k === 'uke' ? 4 : 6 : c.t === 'p' ? 4 : 99, by = new Map(); for (const n of L) { const q = n.s.toFixed(4); by.has(q) ? by.get(q).push(n) : by.set(q, [n]); } L = []; for (const g of by.values()) { g.sort((a, b) => a.p - b.p); while (g.length > lim) g.splice(1, 1); if (!c.mono && (c.A.strum || c.t === 'g' && c.A.block !== 1) && g.length > 2) { const dn = Math.abs(g[0].s % 1) < E, st = Math.min(.02 * bpm / 60, .09); g.forEach((n, i) => { const f = (dn ? i : g.length - 1 - i) * st; n.s += f; n.d = Math.max(.08, n.d - f); }); } L.push(...g); } o.cn = c.mono ? one(L) : L;
  }
  const soft = p => p.A.soft || p.N.hard ? -20 : p.A.hard || p.N.soft ? 18 : 0, tail = (L, c, mono) => {   // 每一部共同的長短、力度與震音
    if (!c) return L; const v = soft(c); if (v) for (const n of L) n.v = clamp(n.v + v, 18, 127);
    if (c.A.stac || c.A.pluck && c.t !== 'g') for (const n of L) n.d = Math.max(.1, Math.min(n.d * .42, .6)); else if (c.A.leg || c.N.stac) { const S = [...new Set(L.map(n => +n.s.toFixed(4)))].sort((a, b) => a - b); for (const n of L) { const nx = S.find(s => s > n.s + (mono ? E : .12)) ?? len, e = C.find(x => n.s >= x.s - E && n.s < x.s + x.d - E), end = c.r === 'me' ? nx : Math.min(nx, e ? e.s + e.d : len); if (end - n.s - n.d < (c.r === 'me' ? .6 : 9) && end > n.s) n.d = Math.max(n.d, end - n.s); } }
    if (c.A.trem && c.alt !== 'trem') { const g = len > 64 || bpm > 140 ? .25 : .125, r = []; for (const n of L) { if (n.d < .45) { r.push(n); continue; } const k = Math.max(2, Math.floor(n.d / g + .01)); for (let i = 0; i < k; i++) r.push({ ...n, s: n.s + i * g, d: g * .9, v: clamp(n.v - (i % 2 ? 12 : 4), 18, 127) }); } L = r; } return L; };
  o.cn = tail(o.cn, pl.ch, pl.ch?.mono); o.bn = tail(o.bn, pl.ba, true); o.mn = tail(o.mn, pl.me, true);
  const m = pl.me; if (m && m.A.trill && !(m.A.trem && m.alt !== 'trem')) { const g = bpm > 130 ? .25 : .125, r = []; for (const n of o.mn) { const u = up(n.p, 1), q = u != null && u <= m.hi ? u : up(n.p, -1); if (n.d < .85 || q == null || q < m.lo) { r.push(n); continue; } const k = Math.floor(n.d / g + .01), z = k - (k % 2 ? 0 : 1); for (let i = 0; i < z; i++) r.push({ ...n, p: i % 2 ? q : n.p, s: n.s + i * g, d: i === z - 1 ? n.d - i * g : g * .96, v: clamp(n.v - (i ? 10 : 0), 18, 127) }); } o.mn = r; }
  if (m && m.A.slide) { const r = []; o.mn.sort((a, b) => a.s - b.s); o.mn.forEach((n, i) => { r.push(n); const x = o.mn[i + 1]; if (!x || Math.abs(x.p - n.p) < 3 || x.s - n.s < .45) return; const d = Math.sign(x.p - n.p), Q = []; let p = x.p; for (let j = 0; j < 3; j++) { p = up(p, -d); if (p == null || (p - n.p) * d <= 0) break; Q.unshift(p); } if (!Q.length) return; const g = .0833, s = x.s - Q.length * g; n.d = Math.min(n.d, s - n.s); Q.forEach((p, j) => r.push({ ...n, p, s: s + j * g, d: g, v: clamp(n.v - 14, 18, 127) })); }); o.mn = r; }
  /* 同一個音不重疊、不重複 */
  const same = L => { const by = new Map(), drop = new Set(); for (const n of L.sort((a, b) => a.s - b.s || b.d - a.d)) { const z = by.get(n.p); if (z && n.s - z.s < .03) { z.d = Math.max(z.d, n.d); drop.add(n); continue; } if (z && z.s + z.d > n.s) z.d = n.s - z.s; by.set(n.p, n); } return L.filter(n => !drop.has(n)); };
  o.cn = same(o.cn); o.bn = same(o.bn); o.mn = same(o.mn); return o;
}
