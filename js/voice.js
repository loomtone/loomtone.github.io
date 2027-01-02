'use strict';
/* ───── 帶名稱的語音指令 ─────
   動作加上名稱：{t} 音軌、{i} 音色、{f} 效果、{n} 數字。名稱由 app.js 從目前的專案、音色庫與效果清單帶進來，
   這裡不列出任何音色，以後新增的音色會自動支援。每個指令的語言順序和 VOC 相同 */
const VOX2 = [
  ['音色', [
    ['seti', '換成{i}|改成{i}|改用{i}|音色換成{i}|{t}換成{i}|{t}改成{i}|{t}改用{i}', '换成{i}|改成{i}|改用{i}|音色换成{i}|{t}换成{i}|{t}改成{i}|{t}改用{i}', 'change to {i}|switch to {i}|use {i}|change {t} to {i}|switch {t} to {i}', '{i}に変更|{i}に変えて|{t}を{i}に変更|{t}を{i}に変えて', '{i}로 바꿔|{i}으로 바꿔|{t}를 {i}로 바꿔|{t}을 {i}로 바꿔|{t} {i}로 바꿔', 'cambiar a {i}|usar {i}|cambiar {t} a {i}'],
    ['addi', '新增{i}音軌|新增{i}軌|新增{i}|加一條{i}音軌|加一條{i}', '新增{i}音轨|新增{i}轨|新增{i}|加一条{i}音轨|加一条{i}', 'add {i} track|add a {i} track|new {i} track', '{i}トラックを追加|{i}のトラックを追加', '{i} 트랙 추가', 'añadir pista de {i}|nueva pista de {i}'],
  ]],
  ['效果', [
    ['fxadd', '加上{f}|加入{f}|加{f}|新增{f}|{t}加上{f}|{t}加入{f}|{t}加{f}', '加上{f}|加入{f}|加{f}|新增{f}|{t}加上{f}|{t}加入{f}|{t}加{f}', 'add {f}|add {f} to {t}', '{f}を追加|{f}をかけて|{t}に{f}を追加|{t}に{f}をかけて', '{f} 추가|{t}에 {f} 추가', 'añadir {f}|añadir {f} a {t}'],
    ['fxoff', '關掉{f}|關閉{f}|{f}關掉|{t}關掉{f}|{t}關閉{f}|關掉{t}的{f}|關閉{t}的{f}', '关掉{f}|关闭{f}|{f}关掉|{t}关掉{f}|{t}关闭{f}|关掉{t}的{f}|关闭{t}的{f}', 'turn off {f}|{f} off|turn off {f} on {t}', '{f}をオフ|{t}の{f}をオフ', '{f} 끄기|{f} 꺼|{t} {f} 끄기', 'desactivar {f}|apagar {f}|desactivar {f} en {t}'],
    ['fxon', '打開{f}|開啟{f}|{f}打開|{t}打開{f}|{t}開啟{f}|打開{t}的{f}|開啟{t}的{f}', '打开{f}|开启{f}|{f}打开|{t}打开{f}|{t}开启{f}|打开{t}的{f}|开启{t}的{f}', 'turn on {f}|{f} on|turn on {f} on {t}', '{f}をオン|{t}の{f}をオン', '{f} 켜기|{f} 켜|{t} {f} 켜기', 'activar {f}|encender {f}|activar {f} en {t}'],
    ['fxdel', '移除{f}|刪除{f}|拿掉{f}|{t}移除{f}|{t}刪除{f}|移除{t}的{f}|刪除{t}的{f}', '移除{f}|删除{f}|拿掉{f}|{t}移除{f}|{t}删除{f}|移除{t}的{f}|删除{t}的{f}', 'remove {f}|delete {f}|remove {f} from {t}', '{f}を削除|{t}の{f}を削除', '{f} 삭제|{f} 제거|{t} {f} 삭제', 'quitar {f}|eliminar {f}|quitar {f} de {t}'],
    ['fxup', '{f}多一點|{f}大一點|{f}重一點|{t}{f}多一點|{t}的{f}多一點', '{f}多一点|{f}大一点|{f}重一点|{t}{f}多一点|{t}的{f}多一点', 'more {f}|more {f} on {t}', '{f}を強く|{f}を増やして|{t}の{f}を強く', '{f} 더 많이|{f} 올려|{t} {f} 더 많이', 'más {f}|más {f} en {t}'],
    ['fxdn', '{f}少一點|{f}小一點|{f}輕一點|{t}{f}少一點|{t}的{f}少一點', '{f}少一点|{f}小一点|{f}轻一点|{t}{f}少一点|{t}的{f}少一点', 'less {f}|less {f} on {t}', '{f}を弱く|{f}を減らして|{t}の{f}を弱く', '{f} 더 적게|{f} 내려|{t} {f} 더 적게', 'menos {f}|menos {f} en {t}'],
    ['fxset', '{f} {n}%|{f}百分之 {n}|{f}調到 {n}%|{f}調到百分之 {n}|{t}{f} {n}%|{t}{f}百分之 {n}|{t}的{f} {n}%', '{f} {n}%|{f}百分之 {n}|{f}调到 {n}%|{f}调到百分之 {n}|{t}{f} {n}%|{t}{f}百分之 {n}|{t}的{f} {n}%', '{f} {n}%|{f} {n} percent|set {f} to {n}%|set {f} to {n} percent|{t} {f} {n}%|{t} {f} {n} percent', '{f} {n}%|{f} {n} パーセント|{f}を {n}% に|{f}を {n} パーセントに|{t}の{f} {n}%|{t}の{f} {n} パーセント', '{f} {n}%|{f} {n} 퍼센트|{t} {f} {n}%|{t} {f} {n} 퍼센트', '{f} {n}%|{f} al {n}%|{f} {n} por ciento|{f} al {n} por ciento'],
  ]],
  ['指定音軌', [
    ['selt', '選{t}|選取{t}|選擇{t}|切到{t}', '选{t}|选取{t}|选择{t}|切到{t}', 'select {t}', '{t}を選択|{t}を選んで', '{t} 선택', 'seleccionar {t}|elegir {t}'],
    ['mutet', '靜音{t}|{t}靜音', '静音{t}|{t}静音', 'mute {t}', '{t}をミュート|{t}ミュート', '{t} 음소거|{t} 뮤트', 'silenciar {t}'],
    ['mutet0', '取消靜音{t}|{t}取消靜音|取消{t}靜音', '取消静音{t}|{t}取消静音|取消{t}静音', 'unmute {t}', '{t}のミュートを解除|{t}ミュート解除', '{t} 음소거 해제', 'activar sonido de {t}|quitar silencio de {t}'],
    ['solot', '獨奏{t}|{t}獨奏', '独奏{t}|{t}独奏', 'solo {t}', '{t}をソロ|{t}ソロ', '{t} 솔로', 'solo {t}'],
    ['solot0', '取消獨奏{t}|{t}取消獨奏|取消{t}獨奏', '取消独奏{t}|{t}取消独奏|取消{t}独奏', 'unsolo {t}', '{t}のソロを解除|{t}ソロ解除', '{t} 솔로 해제', 'quitar solo de {t}'],
    ['loudt', '{t}大聲一點|{t}音量大一點', '{t}大声一点|{t}音量大一点', 'turn up {t}|{t} louder', '{t}の音量を上げて|{t}を大きく', '{t} 크게|{t} 볼륨 올려', 'subir {t}|{t} más alto'],
    ['softt', '{t}小聲一點|{t}音量小一點', '{t}小声一点|{t}音量小一点', 'turn down {t}|{t} quieter', '{t}の音量を下げて|{t}を小さく', '{t} 작게|{t} 볼륨 내려', 'bajar {t}|{t} más bajo'],
  ]],
];
/* 效果的其他說法。名稱本身不用寫在這裡；同一個說法有好幾個效果時會問 */
const VFXAL = {
  zh: { comp: '壓縮', reverb: '混響|迴響', eq: '等化器|等化|EQ', eq8: '等化器|等化|EQ', deq: '等化器|等化|EQ', dist: '失真|破音', chorus: '合聲|和聲', delay: '延遲', tape: '延遲', filter: '濾波|濾波器', lim: '限制器|限幅', gate: '噪音門|噪訊閘', flanger: '鑲邊', phaser: '相位', sat: '飽和器', vib: '顫音', tune: '修音|自動修音', crush: '位元', pan: '自動左右' },
  hans: { comp: '压缩', reverb: '回响', eq: '均衡器|均衡|等化器|EQ', eq8: '均衡器|均衡|等化器|EQ', deq: '均衡器|均衡|等化器|EQ', dist: '失真|破音', chorus: '合声|和声', delay: '延迟', tape: '延迟', filter: '滤波|滤波器', lim: '限制器|限幅', gate: '噪音门|噪声门', flanger: '镶边', phaser: '相位', sat: '饱和器', vib: '颤音', tune: '修音|自动修音', crush: '位', pan: '自动左右' },
  en: { comp: 'compression', eq: 'EQ|equalizer', eq8: 'EQ|equalizer', deq: 'EQ|equalizer', dist: 'overdrive', delay: 'delay', tape: 'delay', filter: 'filter', gate: 'noise gate', sat: 'saturation', tune: 'auto tune|pitch correction', duck: 'sidechain' },
  ja: { comp: 'コンプ', eq: 'イコライザー|EQ', eq8: 'イコライザー|EQ', deq: 'イコライザー|EQ', dist: '歪み|オーバードライブ', delay: 'ディレイ', tape: 'ディレイ', filter: 'フィルター', gate: 'ゲート', sat: 'サチュレーション', tune: 'オートチューン' },
  ko: { comp: '컴프', eq: '이퀄라이저|EQ', eq8: '이퀄라이저|EQ', deq: '이퀄라이저|EQ', dist: '오버드라이브', delay: '딜레이', tape: '딜레이', filter: '필터', gate: '게이트', tune: '오토튠' },
  es: { comp: 'compresión', reverb: 'reverberación', eq: 'ecualizador|EQ', eq8: 'ecualizador|EQ', deq: 'ecualizador|EQ', delay: 'delay|eco', tape: 'delay', filter: 'filtro', gate: 'puerta', sat: 'saturación', tune: 'autotune', chorus: 'coro' },
};
/* 中文字的讀音，不分聲調。用來找出「唸起來一樣」的指令，例如「雇主」和「鼓組」。
   整理自 pinyin-pro（MIT License，Copyright (c) 2022-present zh-lx） */
const VPIN = 'a呵啊腌阿 ai哀哎唉噯埃愛挨捱曖爱璦癌皑皚矮碍礙艾蔼藹隘靄 an俺厂安岸广庵按暗案氨胺菴諳銨鞍鵪黯 ang仰昂盎肮骯 ao傲凹嗷嚣奥奧媼懊拗敖澳熬翱聱袄襖遨鏖鼇 ba八叭吧坝壩巴扒把抜拔捌灞爸疤笆罢罷耙芭跋霸靶 bai伯佰拜摆擘擺敗柏白百稗襬败 ban伴办半姅扮扳拌搬斑板版班瓣瘢絆绊舨般辦鈑闆阪頒颁 bang傍帮幫彭旁梆棒榜磅綁绑膀蚌謗谤邦鎊镑 bao保刨剝剥包堡報宝寶报抱暴曝瀑炮爆胞苞葆薄褒褓豹鉋鑤雹飽饱鮑鲍 bei倍備勃北卑备孛悖悲惫憊揹杯焙狈狽盃碑箄背臂蓓被貝贝輩辈邶鋇钡陂 ben夯奔本畚笨苯賁 beng崩泵甭繃绷蚌蹦迸 bi佛俾匕嗶壁妣婢币幣庇弊弼彼必愎拂敝斃比毕毖毙沘泌璧畢痹痺睥碧祕秘笔筆篦紕臂荸蓖蔽薜裨襞詖賁蹕辟逼避鄙鉍閉闭陛鼻 bian便匾卞变変弁扁汴砭編编蝙褊變貶贬辨辩辫辮辯边遍邊釆鞭 biao婊彪杓标標膘表錶鏢鑣鰾 bie別别彆憋瘪癟鱉鳖 bin份儐宾彬摈斌檳殯滨濒濱瀕繽臏豳賓頻频鬢 bing丙並併兵冰屏并摒枋柄檳炳病秉稟鉼餅饼 bo亳伯剝剥勃博卜孛帛拨搏撥播擘柏檗泊波渤玻礴箔簸簿缽脖膊般舶菠蔔蕃薄蘗跛鈸鉑钵钹铂駁驳 bu不佈卜哺埔埠堡布怖捕步簿补補誧部鈽 ca拆擦 cai彩才採材猜睬綵纔菜蔡裁財财踩采 can参參孱惨惭慘慚掺残殘灿燦璨蚕蠶餐 cang仓倉傖沧滄舱艙苍蒼藏 cao嘈操曹槽漕糙草 ce侧側冊册厕廁惻测測策 cen参參岑涔笒 ceng层層曾蹭 cha刹剎叉喳察岔差插搽查碴茬茶詫诧镲 chai儕差拆柴豺釵 chan产儳剷单單嬋孱崭嶄巉懺掺搀摻攙毚潺澶產禅禪纏缠羼蝉蟬蟾諂讒谗鏟铲闡阐顫颤饞馋 chang倀倘倡偿償厂唱嘗嚐场場娼嫦尝常廠徜悵敞昌暢氅淌猖畅肠腸萇裳長长鯧 chao剿勦吵嘲巢抄晁朝潮炒綽绰超鈔钞 che坼尺彻徹扯掣撤澈車车 chen傖塵宸尘忱晨櫬沈沉琛疢瞋称稱臣衬襯諶讖趁辰郴陈陳 cheng丞乘净呈城惩懲成承抢搶撐撑橙淨澄盛瞠秤称程稱誠诚逞鎗鐺騁骋 chi侈匙叱吃呎啻喫嗤墀尺弛恥持敕斥柢歯池炽熾痴癡笞翅耻蚩褫豉赤踟迟遅遲飭馳驰魑齒齿 chong充冲宠寵崇憧沖涌种舂虫蟲衝重 chou丑仇儔惆愁抽畴疇瞅稠筹籌綢绸臭裯踌躊酬醜 chu储儲出初助厨处廚怵搐杵楚楮橱櫥歜滁畜矗础礎絀芻處褚触觸躇鋤锄除雏雛黜齣 chuai啜揣踹 chuan串传傳喘川椽穿舛船釧 chuang创創幢床愴疮瘡窗闖闯 chui吹垂捶椎槌炊箠錘鎚锤陲 chun唇春椿淳純纯肫脣蠢醇鶉 chuo啜戳淖綽绰輟鏃齪 ci伺兹刺差慈次此瓷疵磁祠茨詞词賜赐辞辭雌 cong丛从匆叢囪囱從樅淙聪聰葱蔥 cou凑湊輳 cu促卒簇粗趋趣趨蹙蹴醋 cuan攒爨窜竄篡蹿 cui催崔悴摧淬璀瘁粹翠脆萃衰隹 cun吋存寸忖村皴蹲 cuo厝嵯挫措搓撮磋蹉銼錯错 da大怛惮憚打搭疸瘩答褡达達靼韃 dai代傣呆大岱带帶待怠戴棣歹殆毒玳袋貸贷迨逮隸黛 dan丹但单単啖啗單弹弾彈惮憚担掸撢擔旦氮淡澹疸石簞耽胆膽蛋訑誕诞郸 dang儅党噹当挡擋档檔當盪荡蕩襠讜鐺黨 dao倒刀到叨导導岛島悼捣搗燾盗盜祷禱稻裯蹈道 de地底得德的 dei得 deng凳嶝澄灯燈登瞪磴等蹬邓鄧 di低嘀地堤娣嫡帝底弟抵提敌敵柢棣氐涤滌滴牴狄的砥笛第締缔翟荻蒂詆諦迪递遞適邸鏑隄 dian佃典垫墊奠巔店惦掂殿淀滇澱点玷电甸癲碘鈿電靛顛颠點 diao凋刁叼吊弔彫掉碉調调貂釣钓雕鯛鳥 die佚叠喋爹牒疊碟絰耋蝶諜谍跌軼迭 ding丁仃叮定盯訂订酊釘錠钉锭頂顶鼎 diu丟丢 dong东侗冬冻凍动動咚峒恫懂東栋棟洞湩胴董鼕 dou兜吋抖斗枓瀆痘竇脰蚪读豆逗都闘陡鬥 du嘟堵妒度杜櫝毒渡瀆牘犊犢独獨督睹竺篤肚蠹讀读賭赌都鍍镀頓顿髑黷 duan断斷段短端緞缎耑鍛锻 dui兌兑堆对對敦碓追队隊 dun吨噸囤墩惇敦沌燉盹盾蹲躉遁鈍钝頓顿 duo剁咄哆垛堕墮多夺奪度惰掇朵綞舵跺踱躲鐸隋馱驮 e俄厄呃哦啞噩堊娥婀峨恶惡愕扼萼蛾訛讹軛遏鄂鍔阿額顎额餓饿鱷鵝鹅 en恩 er二儿兒尔洱爾而耳貳贰邇餌饵 fa乏伐发法珐琺發砝筏罚罰醱閥阀髮 fan凡反墦帆幡拚梵樊氾汎泛烦煩犯番矾礬範繁繙翻范蕃藩販贩返釩钒飯饭 fang仿倣坊妨彷房放方枋紡纺肪舫芳訪访防 fei匪吠啡妃屝废廢扉斐沸痱翡肥肺腓芾菲誹诽費费霏非飛飞 fen份分吩噴坟墳奋奮忿愤憤棻氛汾焚粉粪糞紛纷芬酚 feng丰俸冯凤奉封峰枫楓烽疯瘋縫缝蜂諷讽豐逢鋒锋風风馮鳳 fo佛 fou不否缶 fu付伏伕佛俘俯傅副匐咐复夫妇婦孚孵富幅府弗彿復怫扶抚拂撫敷斧服氟浮涪父甫福符紱紼縛缚肤脯腐腑腹膚芙芣芾菔蝠袱複覆訃讣負賦賻负赋赴趺輔輻辅辐釜鈇阜附頫馥駙麩 ga伽呷咖嘎噶夹夾尬戛胳軋轧 gai丐垓改概溉盖芥蓋該该賅鈣钙 gan乾坩尷干幹感敢杆柑桿榦橄淦甘疳秆稈竿肝贛赣赶趕 gang亢冈刚剛岗岡崗扛杠槓港綱纲缸肛釭鋼钢 gao告搞杲槁皋睪稿篙糕縞羔膏誥鎬镐高 ge个個割各合咯哥戈搁擱格歌疙盖箇紇胳膈葛蓋蛤鉻鎘铬閣閤阁隔革骼鬲鴿鸽 gei給给 gen亙根艮跟 geng哽埂庚更梗羹耕耿賡颈 gong供公共功宫宮工巩廾弓恭拱攻汞紅红肱蚣貢贛贡躬鞏龔龚 gou佝勾句垢够夠媾拘搆构枸構沟溝狗苟詬購购遘鉤钩雊 gu估僱古呱咕固姑孤故沽牯瞽穀箍罟股菇菰蛄蛊蠱詁谷賈贾轂辜鈷錮雇顧顾骨鴣鼓 gua刮剐卦呱寡括挂掛瓜褂颳 guai乖怪拐枴 guan倌关冠官惯慣斡棺灌琯盥矜管綸纶罐莞觀观貫贯關館馆鰥鸛 guang光广廣洸犷獷胱逛 gui傀刽劊匱圭归晷柜桂檜櫃歸珪瑰癸皈硅規规詭诡貴贵跪軌轨閨闺鬼鮭鱖龜龟 gun棍滚滾袞輥辊鯀 guo国國堝幗摑果槨涡渦猓聒蟈裹过過郭鍋锅 ha哈虾蛤蝦 hai亥咳嗨孩害氦海还還駭骇骸 han函厂含喊寒悍憨憾捍撼旱汉汗涵漢瀚焊笒罕翰蚶邯酣銲韓韩頷鼾 hang亢吭夯巷杭桁沆航行 hao号嗥嚎壕好昊毫浩濠皋皓耗蒿號蠔豪貉郝鄗鎬镐顥 he何劾合吓呵和喝嚇壑曷核河涸盍盒盖禾紇翮苛荷菏蓋褐訶貉賀贺赫郃閡閤闔阂頜鶴鹤 hei嗨嘿黑 hen很恨狠痕 heng亨哼恆恒桁横橫行衡 hng哼 hong哄宏弘泓洪烘紅红薨虹訌轟轰閎鬨鴻鸿黌 hou侯候厚后吼喉堠後猴篌逅鱟 hu乎互呼和唬囫壶壺弧忽惚戏戲戶户扈护斛核楛沍沪湖滬濩狐琥瑚瓠糊胡葫虎蝴護许鬍鵠 hua划劃化华哗嘩樺滑猾画畫花華話譁话豁 huai坏壞徊怀懐懷槐淮踝 huan唤喚奐宦寰幻患换換桓欢歡洹涣渙澴焕煥环環痪瘓緩缓豢还還鍰 huang凰幌徨恍惶慌晃湟煌璜皇磺篁簧肓荒蝗謊谎遑隍韹黃黄 hui会匯卉喙回堕墮彗彙徽恢悔惠慧挥揮晦暉會檜毀毁汇溃潰灰烩燬燴琿秽穢繪绘茴蕙虺蛔詼誨諱讳诲賄贿輝辉迴麾 hun婚昏棍浑混渾湣琿荤葷餛魂 huo伙和夥惑或擭活濩火獲祸禍穫获豁貨货霍 ji乩亟伋伎其冀几击剂劑勣即及吉唧嘰圾基奇妓姬嫉季寂寄屐岌嵇己幾忌急悸戟戢技挤擊據擠既暨期机极棘楫極機汲洎济激濟犄璣畸畿疾瘠磯祭积稷稽積箕籍系紀級給緝績繫繼级纪给继绩缉羈肌脊芰蓟薊薺藉覬計記譏计讥记跡蹟躋輯辑迹际際集雞霽革飢饑饥驥髻鯽鸡麂齐 jia价伽佳假傢價加嘉夹夾嫁家戛拮挟挾架枷浹甲痂稼胛茄荚莢葭袈豭賈贾迦鉀钾頰颊駕驾 jian件俭健僭儉兼减剑剪劍囝坚堅堑塹奸姦尖建拣捡揀撿柬检槛檢檻歼殲毽浅涧渐減湔溅漸澗濺煎监監瞼硷碱笺筧简箋箭簡緘縑繭缄肩腱舰艦艰艱茧荐菅薦見见諫賤贱践踐鉴鍵鑑鑒键閒間间韉餞饯鵑鹼 jiang僵匠奖姜将將強强彊桨槳江浆港漿獎疆絳蒋蔣薑虹講讲酱醬降韁 jiao交侥僥剿勦叫喬嘐嚼姣娇嬌搅攪教校椒浇澆焦狡皎矫矯礁窖絞繳绞缴胶脚腳膠蕉蛟覺觉角跤較轎轿较郊酵醮鉸铰餃饺驕骄鮫 jie介价借傑價劫嗟她姐孑家屆届戒截拮捷接揭杰桀桔楷洁潔界疥皆睫碣秸竭節結结羯节芥藉街解訐詰誡诫阶階頡 jin仅今僅儘劲勁噤尽巾斤晉晋津浸烬燼瑾盡矜禁笒筋紧緊縉襟覲觔謹谨近进進金錦锦靳饉 jing井京兢净劲勁境径徑惊憬敬旌景晶涇淨璟痉痙睛竞竟競粳精經经茎荆荊莖菁警逕鏡镜阱靖静靜頸颈驚鯨鲸 jiong炯窘迥 jiu久九厩咎啾就廄揪救旧柩灸玖疚究糾纠臼舅舊赳酒韭鳩鸠 ju且举侷俱倨具剧劇句咀局居屨巨惧懼拒拘据掬據枸柜桔橘沮渠炬狙疽瞿矩砠聚舉苣莒菊距跼踞車车遽鉅鋸锯鞠颶駒驹齟 juan倦卷圈娟捐捲涓狷眷絹绢鐫雋鹃 jue倔决劂厥噱嚼孓崛抉掘撅攫決爵獗玨絕绝脚蕨覺觉角觼訣譎诀蹶鴃 jun俊军君均峻浚濬竣筠菌軍郡鈞钧雋駿骏龜龟 ka卡咖咯喀 kai凯凱剴岂开愒愷愾慨揩楷豈開 kan侃刊勘坎堪崁嵌戡槛檻看瞰砍 kang亢伉康慷扛抗炕糠 kao拷烤犒考銬靠 ke克刻剋可咳嗑坷壳客恪柯棵殼渴溘瞌磕科稞窠緙苛蚵蝌課课軻顆颗髁 kei剋 ken啃垦墾恳懇肯 keng吭坑鏗阬 kong倥孔崆恐控硿空 kou口叩寇扣抠釦 ku哭库庫挎枯楛窟苦裤褲酷骷 kua垮夸挎胯誇跨 kuai会侩儈块塊快會筷膾 kuan宽寬梡款髖 kuang况劻匡壙旷曠框況狂眶矿礦筐誑 kui亏傀匱喟夔奎岿愧揆溃潰盔睽窥窺簣葵虧逵餽馈魁 kun困坤崑捆昆梱焜琨睏綑錕髡 kuo廓扩括擴蛞适闊阔 la剌啦喇垃拉腊臘落蜡蠟辣邋 lai來徠来瀨癘癩睞籟莱萊賴赖 lan兰婪嵐懒懶拦揽攔攬斕栏榄欄欖滥澜濫瀾烂爛篮籃籣纜缆蓝藍蘭襤覽览谰闌阑 lang廊朗榔浪狼琅瑯螂郎 lao佬劳勞嘮姥捞撈涝潦烙牢癆絡络老落酪 le乐了勒叻楽樂肋 lei儡勒垒壘嫘擂泪涙淚磊类累縲羸耒肋蕾鐳镭雷類 leng冷愣棱楞稜 li丽例俐俚傈儷利力励勵历厉厘厲吏哩唳喱壢娌慄戾曆李栗梨欐歷沥浬溧漓澧瀝犁犛狸理琍璃痢癘砾礪礫礼禮离立笠篱籬粒罹荔莉蒞蜊蠡蠣裏裡貍邐酈醴里釐鋰鎘隶隸離靂驪鬲鯉鲤麗黎 lia俩倆 lian奩帘廉怜恋憐戀敛斂楝殮涟漣濂瀲炼煉簾練练联聯脸臉莲蓮连連鍊鏈鐮链镰鰱 liang两亮俩倆兩凉晾梁樑涼粮粱糧良諒谅輛辆量魎 liao了僚嘹寥寮廖撂撩料暸潦燎疗療瞭繚聊辽遼镣 lie冽列劣咧捩洌烈猎獵裂鬣 lin临凛凜吝懍拎林淋燐琳璘痳磷臨藺賃赁躪轔遴邻鄰霖鱗鳞麟 ling令伶凌另岭嶺昤棱櫺泠灵玲稜綾羚翎聆苓菱蔆蛉鈴铃陵零靈領领鴒齡龄 liu六刘劉柳榴流浏溜瀏琉留瘤硫碌遛陆霤餾馏 long咙嚨垄壟弄拢攏朧瓏矓窿笼籠聋聾胧陇隆隴龍龙 lou嘍娄婁搂摟楼樓漏瘺篓簍螻鏤陋露髏 lu僇六卢卤嚕庐廬录戮掳擄櫓滷潞瀘炉爐盧碌祿禄穋绿臚芦蘆虏虜賂赂路錄録鑪陆陸露顱颅魯鱸鲁鷺鹵鹿麓 luan乱亂卵孪孿峦巒挛攣滦灤鑾鸞 lun仑伦侖倫崙抡掄沦淪綸纶論论輪轮 luo儸咯囉洛漯烙犖玀珞箩籮絡络罗羅萝落蘿螺裸詻逻邏鏍鑼锣雒駱騾骆骡 lv侣侶吕呂屡屢履律慮旅櫚氯滤濾率綠縷绿缕膂虑褸鋁铝閭驢驴 lve掠略 ma么吗嗎嘛妈媽抹摩玛瑪痲痳码碼罵蚂螞蟆馬马骂麻 mai买卖埋脈脉買賣迈邁霾麥麦 man埋屘幔慢曼满滿漫瞒瞞縵蔓蛮蠻谩鏝饅馒鰻 mang忙杗氓盲芒茫莽蟒 mao冒卯帽懋毛泖犛猫瑁矛耄茂茅茆貌貓貿贸鉚錨铆锚髦 me么麼 mei妹媒媚寐昧枚梅楣每沒没沬湄煤玫眉糜美莓袂谜酶鎂镁霉魅黴 men们們悶懣捫汶燜瞒瞞門门闷 meng夢孟懵朦梦檬氓濛猛甍盟矇艋萌蒙虻蜢蟒錳锰 mi冪咪密幂弥弭彌敉汨泌瀰眯瞇祕秘米糜糸羋蜜覓觅謎謐谜迷醚靡麋 mian偭免冕勉娩棉沔湎澠眠綿緬绵缅面靦麵 miao妙庙廟描杪渺眇瞄秒緲繆苗藐邈 mie咩滅灭篾蔑 min岷悯愍憫抿敏民泯湣玟皿閔閩闽 ming冥名命明暝瞑茗螟酩銘铭鳴鸣 miu繆謬谬 mo万么冒嘿墨嬤寞抹摩摸摹无末模歿沒没沫漠磨秣糢脉膜茉莫蘑蟆謨貉貊陌驀魔麼默 mou哞某牟眸繆謀谋 mu亩募墓姆姥幕慕拇暮木模母沐牟牡牧畝目睦穆苜莫 n唔 na内南吶呐哪娜拿捺納纳那鈉钠 nai乃哪奈奶妳氖耐能迺 nan南喃囝楠男赧难難 nang囊曩 nao呶恼惱挠撓橈淖瑙脑腦蟯鐃闹鬧 ne吶呢哪訥 nei內内那餒馁 nen嫩 neng能 ng唔嗯 ni你倪匿呢妮妳尼怩拟擬旎暱泥溺疑睨腻膩逆霓 nian唸年廿念拈捻撚撵攆涊碾粘蔫輦辗黏 niang娘孃酿釀 niao嬝尿溺裊鳥鸟 nie啮囁孽捏捻摄攝涅聂聶臬躡鎳鑷镊镍齧 nin您 ning佞凝嚀宁寧拧擰柠檸泞濘狞獰苧 niu妞忸扭拗牛紐纽鈕钮 nong儂农噥弄浓濃穠脓膿農 nou耨 nu努奴帑弩怒駑 nuan暖 nuo娜懦挪糯諾诺难 nv女 nve疟瘧虐 o哦喔噢 ou偶区區呕嘔欧歐殴毆沤甌禺耦藕鷗鸥 pa啪帕怕扒杷爬琶耙葩趴 pai俳徘拍排派湃牌箄迫 pan判叛扳拌拚攀槃潘畔番盘盤盼磐胖般蟠蹣闆 pang乓庞彷徬旁滂磅耪胖膀螃龐 pao刨匏咆庖抛拋泡炮皰砲袍跑 pei佩呸坏培妃沛珮胚裴賠赔轡配陪 pen喷噴盆 peng亨彭抨捧朋棚澎烹砰硼碰篷膨苹蓬踫鵬鹏 pi丕仳僻劈匹否啤坏坯埤媲屁批披枇毗琵疋疲痞癖皮睥砒紕罢罷脾被裨譬辟鈹闢陂陴霹鼙 pian便偏扁片篇翩胼駢騙骗 piao剽嫖朴漂瓢瞟票縹飄飘驃 pie撇瞥 pin品姘嬪拚拼牝聘蘋貧贫頻顰频 ping乒冯凭坪娉屏平憑枰瓶苹萍蘋評评鉼馮 po叵坡婆朴泊泼潑珀破粕繁迫鄱醱釙陂頗颇魄 pou剖裒 pu仆僕匍卜噗圃埔堡扑撲普暴曝朴樸浦溥濮瀑璞脯莆菩葡蒲譜谱蹼鋪铺 qi七乞亟企伎俟其凄启啟器圻奇契妻岂岐崎弃悽愒慼憩戚揭旗期杞枝柒栖棄棋棲槭欺歧气気氣汽沏泣淇淒漆琦琪畦砌磧祁祇祈祺稽綺緝缉耆脐臍萋薺訖讫豈起蹊迄錡騎骑鰭麒齊齐 qia卡恰掐洽 qian乾仟倩前千堑塹嵌愆扦搴欠歉浅淺潛潜牵牽签箝簽籤縴纤虔謙譴谦谴迁遣遷鈐鉗鉛錢钎钱钳铅阡韆騫黔 qiang呛嗆墙将強强彊戕抢搶枪槍檣牆疆繈羌腔蔷薔鎗鏘 qiao乔侨俏僑喬壳峭巧悄愀憔撬敲桥樵橇橋橾殼瞧窍竅翘翹誚譙蹺鍬锹雀鞘 qie且伽切契妾怯愜挈砌窃竊茄鍥 qin亲侵勤噙寝寢嶔撳擒欽沁琴矜禽秦芹覃親钦 qing亲倾傾卿庆情慶擎晴檠氢氫氰清磬罄蜻親請请輕轻青頃顷鯖 qiong琼瓊穷穹窮 qiu丘仇囚梂毬求泅球秋蚯裘邱酋鞦鰍龜龟 qu劬区區去取娶屈嶇戌曲渠璩瞿苣蛆蛐衢趋趣趨躯軀驅驱麴齲龋 quan佺全券劝勸圈拳捲权權泉犬畎痊荃蜷詮踡醛銓颧 que却卻榷炔瘸确確缺芍闋闕雀鵲鹊 qun群裙 ran冉染然燃苒髯 rang嚷壤攘瓤禳讓让 rao嬈扰擾橈繞绕饒饶 re惹热熱若 ren人仁仞任刃壬妊忍稔紉纫荏衽認认軔韌韧飪 reng仍扔 ri日 rong冗容嶸戎榕榮溶熔絨绒茸荣蓉融鎔 rou揉柔肉蹂鞣 ru乳儒入嚅女如孺汝濡茹蠕褥辱 ruan軟软阮 rui兌兑瑞睿蕊銳锐 run润潤閏闰 ruo偌弱篛若鶸 sa卅撒洒灑萨薩颯 sai塞思腮賽赛鰓鳃 san三伞傘叁散糝 sang丧喪嗓桑 sao嫂扫掃搔梢繅騷骚 se嗇塞槭涩澀瑟穡色薔 sen森 seng僧 sha傻刹剎厦啥廈杀杉殺沙煞砂紗纱莎裟霎鯊 shai晒曬筛篩色 shan删刪单善單姍山扇掸擅杉柵栅汕潸煽珊疝禅禪縿繕缮羶膳舢芟苫衫訕贍赡跚閃闪陕陝鱔 shang上伤傷商墒尚晌殤汤湯裳觴賞赏 shao勺召哨少捎杓梢烧燒稍紹绍芍邵鞘韶 she奢射慑懾折拾捨摄攝歙涉社舌舍蛇設设賒赊赦麝 shei誰谁 shen什伸信参參呻哂娠婶嬸审審慎沈深渗滲瀋甚申砷神糝紳绅肾脤腎莘蜃身 sheng乘剩勝升圣声昇澠牲生甥甸盛省笙繩绳聖聲胜賸陞 shi世事什仕似使侍势勢匙十史嗜嘘噓噬塒士失奭始实室實尸屍屎峙市师師式弒恃拭拾施时是時柿栅殖氏泽湿溼澤濕狮獅矢石硕碩示筮耆舐虱蚀蝕蝨螫視视試詩誓識识试诗豕軾适逝適释釋食飾饰駛驶 shou兽受售壽守寿手授收熟狩獸瘦綬首 shu书俞倏叔塾墅孰属屬庶恕戍抒数數暑曙書朮术朱束枢树梳樞樹橾殊淑漱熟疋疏竖署舒菽蔬薯藷蜀術豎贖赎輸输述黍鼠 shua刷耍 shuai帅帥摔率甩蟀衰 shuan拴栓涮閂 shuang双塽孀爽雙霜 shui水睡稅税說誰说谁 shun吮瞬舜順顺 shuo妁数數朔烁爍硕碩說说鑠 si丝伺似俟兕司嗣嘶四姒寺巳廝思撕斯死泗祀私糸絲耜肆食飴飼饲駟鷥 song宋崧嵩忪怂悚慫松淞耸聳訟誦讼诵送頌颂鬆 sou叟嗽嗾搜擞擻艘蒐藪颼餿 su俗僳嗉囌塑夙宿溯甦穌簌粟素縮缩肃肅苏蘇訴诉速酥 suan痠算蒜酸 sui尿岁歲燧睢碎祟穗綏绥虽誶遂邃隋随隧隨雖髓 sun孙孫损損榫笋筍蓀飧 suo些唆唢嗦嗩娑所梭琐瑣簑索縮缩莎蓑鎖锁 ta他塌塔她它拓挞撻榻漯牠獭獺踏蹋躂遝遢 tai台太态態抬檯汰泰胎臺苔薹跆酞颱 tan叹嘆坍坛坦壇弹弾彈探摊攤曇檀歎毯滩潭澹灘炭痰瘫癱碳罈袒覃談譚谈谭貪贪 tang倘儻唐堂塘帑搪棠汤淌湯烫燙瑭糖膛螳趟躺醣鏜 tao叨啕套掏桃檮洮涛淘滔濤絛绦萄討讨跳逃陶韜饕 te慝特貸 teng滕疼籐腾藤誊謄騰 ti体剃剔啼嚏屉屜弟悌惕戻提替梯棣涕緹踢蹄逖銻锑題题體 tian佃填天忝恬添甜田甸畋腆舔闐 tiao佻啁挑条條眺窕蜩覜調调跳迢鯈 tie帖貼贴鉄鐵铁餮 ting亭停厅听婷庭廳廷挺梃汀烃聽艇蜓霆 tong侗僮同峒彤恫慟捅桐桶洞潼痛瞳童筒統统通酮銅铜 tou偷头愉投透頭骰 tu兔凸吐图圖土塗屠徒涂禿秃突荼菟途酴 tuan团團揣湍糰 tui弟推腿蛻蜕褪退頹颓 tun吞囤屯臀褪豚飩 tuo佗唾妥托拓拖柝椭橢沱脫脱託跎陀馱駝驮驼鴕鸵 wa凹哇娃媧挖洼瓦窪蛙袜襪鮭 wai外崴歪 wan万丸剜婉完宛弯彎惋挽晚汍湾灣烷玩皖碗綰腕莞萬蔓蜿豌輓頑顽 wang亡妄尢往忘惘旺望枉汪王網网罔輞魍 wei为伟伪位倭偉偎偽卫危味唯喂围圍圩委威娓尉尾崴巍帷幃微惟慰未桅洧渭潍濰為煨猥畏痿維緯纬维胃苇萎葦蔚薇衛褽諉謂谓违逶違遗闈隹韋韦餵魏鮪 wen刎吻問塭抆文汶温溫玟瘟稳穏穩紊紋纹聞蚊问闻雯 weng嗡瓮甕翁蓊 wo倭卧喔我挝握撾斡沃涡渥渦窝窩臥萵蜗蝸齷 wu乌五亡伍侮兀务務勿午吳吴吾呜唔嗚圬坞塢嫵寤屋巫恶悟惡憮戊捂於无晤梧武毋汙污烏無物舞芜蕪蜈誣誤诬误鎢钨雾霧騖鵡鼯 xi习係僖兮吸唏喜嘻夕奚媳嬉希席徙息悉惜愾戏戲昔晞晰曦析栖檄歙汐洒洗淅溪潟烯熄熙熹牺犀犧璽矽硒禧稀系細繫细羲習翕腊膝蓆蜥蟋袭襲西譆谿蹊釐銑錫铣锡隙鳃 xia下侠俠匣厦吓呷唬嚇夏夹夾峡峽廈暇柙煆狎狭狹瑕瞎虾蝦轄辖遐霞黠 xian仙僩先县咸啣嫌嫻宪峴弦憲掀掺显暹洗涎献獻现現祆秈絃線縣纖纤线羡羨腺舷莧蘚蜆衔見见賢贤銑銜铣锨閑閒闲限险陷險霰顯餡馅鮮鲜鹹 xiang乡享像厢向响嚮巷庠廂想橡湘瓖相祥箱羊翔襄詳详象鄉鑲镶降響項项餉饗香 xiao俏傚削哮啸嘐嘯嚣囂姣孝宵小崤效晓曉校梟消淆瀟硝笑箫篠簫肖萧蕭詨逍銷销霄驍 xie些偕写勰协協卸叶契寫屑懈挟挾携擷攜斜械楔榭歇泄泻洩瀉燮紲胁脅蝎蟹蠍血褻解諧謝谐谢邂邪鞋鮭 xin信心忻新昕欣芯莘薪衅訢辛釁鋅锌馨 xing倖兴刑型姓幸形性悻惺星杏猩省硎腥興行邢醒陘 xiong兄兇凶匈汹洶熊胸雄 xiu休修咻嗅宿岫朽溴秀繡绣羞脩臭袖鏽锈 xu休勗卹叙吁嘘噓圩墟婿序徐恤戌敘旭栩洫煦燸畜絮緒續绪续胥蓄蓿虚虛訏許许酗需須頊须鬚 xuan券县喧宣悬懸旋晅暄渲漩炫煖玄璿癣癬眩絢縣绚萱諼軒轩选選鉉 xue削噱学學穴薛血雪靴 xun勋勛勳埙塤壎孙孫寻尋巡巽徇循旬殉汛洵浚潠潯濬熏燻荀蕈薰訊訓詢训讯询迅逊遜醺馴驯 ya丫亚亞压呀哑啞壓崖押氬涯牙琊疋碣芽蚜衙訝讶軋轧邪雅鴉鴨鸦鸭 yan严偃儼兗厌厭咽唁嚥嚴堰奄妍嫣宴岩巖延彥彦掩晏檐殷沿淹湮演炎烟焉焰煙燄燕盐眼研砚硯筵簷縯胭腌艳艷菸蜒衍言諺谚豔贗郾醃釅铅閻阉阎雁顏颜饜驗验魘鹽鼴 yang仰佯养央徉怏恙扬揚暘杨样楊樣殃氧泱洋漾烊煬疡痒瘍癢秧羊详鍚阳陽鞅颺養鴦鸯 yao乐侥僥吆咬堯夭妖姚尧搖摇曜杳榣樂爻瑤瑶疟瘧窈窑窕窯約约耀肴腰舀药藥要謠谣遙遥邀钥陶餚鷂 ye业也倻冶叶咽喝噎夜射拽掖暍曄曳椰業液爷爺耶腋葉謁邪鄴野靨頁页 yi一义乙亦亿以仪伊佚佾依倚偯儀億刈劓医咦咿噫囈圯壹夷奕姨宜射尾屹已帟异弈弋彝役忆怡意憶懿抑揖旖易栘椅毅沂泄浥溢漪異疑疙疫痍益睪矣移縊繹绎義羿翌翳翼肄胰臆艺艾藝蚁蛇蛾蜴蟻衣裔詣誼譯議议译诣谊貽軼迆迤逸遗遺邑醫鎰铱頤颐食飴驛 yin印吟因圻垠夤姻寅尹引慇殷氤淫湮癮縯胤茵荫蔭蚓鄞銀银阴陰隐隱霪音飲饮齦 ying嚶塋婴嬰嬴应影應映景楹樱櫻瀛熒營瑛瑩瓔盈硬穎縈纓缨罌膺英荧莹萤营蝇螢蠅贏赢迎郢颖鶯鷹鸚鹰 yo哟唷喲育 yong佣俑傭勇咏壅庸恿慵拥擁永泳涌湧用甬痈臃蛹詠踊踴邕鄘雍 you优佑侑優又友右囿宥尢尤幼幽忧悠憂攸有柚油游牖犹猶猷由疣祐莠誘诱遊邮郵酉釉鈾铀魷黝鼬 yu与予于余俞吁吾喻圄圉域堉奥奧妤娛娱嫗宇寓尉屿峪嶼庾御愈愉愚慾敔於昱榆欲歟毓浴淤渔渝漁澦煜熨燠狱獄玉瑜瘀瘉癒盂禦禹禺竽籲粥紆羽聿育腴臾舆與芋萸蔚虞蝓裕褕覦誉語諛諭譽语谷豫輿迂逾遇郁隅雨雩預预餘馭驭鬱魚鱼齬 yuan元冤原员員园圆園圓垣媛宛怨愿援沅淵渊湲源爰猿緣缘苑袁轅辕远遠院願騵鳶鴛鸳 yue乐兌兑刖岳嶽悅悦曰月楽樂玥籥粤粵約约說说越跃躍軏鑰钥閱阅 yun云允勻匀员員孕慍昀晕暈氳熨筠紜耘芸蕴蘊运運郧酝醞陨隕雲韵韻 za偺匝咋咱扎杂砸紮臢雑雜 zai仔再哉在宰栽災灾載载 zan偺咱堑攒暂暫瓚簪讚贊赞鏨 zang奘脏臟臧葬藏贓赃髒 zao凿噪早枣棗澡灶燥皂糟藻蚤譟躁造遭鑿 ze仄侧側则則咋嘖択择擇泽澤睪笮責责 zei賊贼 zen怎 zeng增憎曾綜繒综贈赠 zha乍吒咋喋喳扎搾札柞查栅榨渣炸眨砟紮蚱蜡詐诈軋轧铡閘闸 zhai侧债側債宅寨择摘擇斋祭窄翟責责齊齋 zhan佔占展崭嶄战戦戰斩斬栈棧毡氈沾湛盏盞瞻站粘綻绽蘸詹譫輾辗霑颤 zhang丈仗帐帳幛张張彰掌杖樟涨漲漳獐璋瘴章胀脹蟑賬账長长障 zhao兆召啁嘲找招昭朝棹櫂沼濯炤照爪着罩肇詔赵趙釗 zhe哲折摺浙着者著蔗蛰蜇螫褶謫赭輒轍辙这這適遮锗鷓 zhei这 zhen侦偵圳填帧幀振斟朕枕楨榛珍甄甽疹真砧禎箴縝臻診诊貞賑贞針鎮针镇阵陣震鴆 zheng丁争崢征徵怔拯挣掙政整正爭狰猙症癥睁睜筝箏蒸証諍證证郑鄭錚 zhi之侄值制卮只吱咫址執姪峙帜幟徵志执拓指挚掷摭摯擲支旨智枝梔植櫛止殖氏汁治泜滞滯炙痔痣直知祇祉祗秩稚窒紙緻織纸织置职職肢胝脂至致芝芷蛭蜘衹製誌識识質质趾躑躓輊隻雉 zhong中仲众冢塚忠忪盅眾种種終终肿腫蚣衷踵重鍾鐘钟 zhou冑周咒啁妯宙州帚昼晝洲皱皺籀粥紂縐肘胄舟诌调軸轴週驟骤 zhu主佇住侏助嘱囑属屬拄朮术朱杼柱株注渚烛煮燭猪珠瞩矚硃祝竹竺筑箸築苧茱著蛀蛛褚註誅諸诛诸豬貯贮跦躅逐銖鑄铸駐驻 zhua抓挝撾爪 zhuai拽转 zhuan专传傳僎囀專撰沌砖磚篆耑賺赚轉转顓 zhuang僮壮壯奘妆妝幢庄撞桩樁状狀莊装裝贛 zhui坠墜惴揣椎綴缀贅赘追錐锥隊隹 zhun准屯淳準肫諄谆 zhuo卓啄拙捉擢斫桌棹浊涿淖濁濯灼琢着繳缴茁著酌鐲 zi仔兹吱咨姊姿子字孜孳恣梓淄渍滋滓漬玆籽紫緇自茲訾諮貲資资輜錙髭齐齜 zong傯宗從总棕樅粽綜縱總纵综踪蹤鬃 zou奏揍走邹鄒鄹陬 zu俎卒族祖租組组詛诅足鏃阻 zuan纂賺赚鑽钻 zui咀嘴最罪蕞醉 zun尊撙樽遵 zuo佐作做坐左座撮昨柞琢祚笮';
/* 讀音不像、但實際上常聽成這樣的詞 */
const VMIS = { 鼓組: ['屋主', '午組', '物主'], 鼓组: ['屋主', '午组', '物主'] }, VLAT = { midi: 'mi di', eq: 'yi qiu', loop: 'lu pu' };
let vPinM = null; const vPin = c => { if (!vPinM) { vPinM = new Map(); for (const w of VPIN.split(' ')) { const k = w.match(/^[a-z]+/)[0]; for (const x of w.slice(k.length)) vPinM.has(x) ? vPinM.get(x).push(k) : vPinM.set(x, [k]); } } return vPinM.get(c); };
/* 文字變成一個一個音節；每個音節是可能的讀音。數字換成中文唸法 */
function vSyl(s) {
  const o = []; for (const m of vNorm(s, 'zh').matchAll(/[a-z]+|\d+|./gu)) { const x = m[0];
    if (/^\d/.test(x)) { const w = x.length < 4 && +x ? vNum.zh(+x)[0] : x; for (const c of w) o.push(vPin(c) || [c]); } else if (/^[a-z]/.test(x)) o.push(...(VLAT[x] ? VLAT[x].split(' ') : [x]).map(y => [y])); else o.push(vPin(x) || [x]); } return o;
}
/* 兩個音節差多少：0 一樣，.3 常見的混淆，.6 子音相近，1 不同 */
const vSplit = s => { const m = /^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(.*)$/.exec(s); return [m[1] || '', m[2]]; }, V1 = { zh: 'z', ch: 'c', sh: 's', n: 'l' }, V2 = { ing: 'in', eng: 'en', ang: 'an', uang: 'uan', iang: 'ian' }, V3 = ['bp', 'dt', 'gk', 'fh', 'rl', 'jq', 'zc', 'qx', 'jz', 'qc', 'xs'], vDist = {};
function vSd(a, b) {
  let r = 1; for (const x of a) for (const y of b) { if (x === y) return 0; const k = x < y ? x + ' ' + y : y + ' ' + x; let d = vDist[k]; if (d == null) { const [i, f] = vSplit(x), [j, g] = vSplit(y), i1 = V1[i] || i, j1 = V1[j] || j, s = (V2[f] || f) === (V2[g] || g); d = !f || !g || !s ? 1 : i1 === j1 ? .3 : V3.some(p => p.includes(i1) && p.includes(j1) && i1 && j1) ? .6 : 1; vDist[k] = d; } if (d < r) r = d; } return r;
}
const vCost = (A, p, B, max) => { let c = 0; for (let i = 0; i < B.length; i++) { const d = vSd(A[p + i], B[i]); if (d === 1 || (c += d) > max) return 9; } return c; };
/* 名稱前面的「實錄」不用說 */
const VSTRIP = /^(實錄|实录|Sampled|サンプル|샘플)\s*|\s*samplead[oa]s?$/i, VTAIL = { zh: /(效果器|效果|音色|的聲音)$/, hans: /(效果器|效果|音色|的声音)$/, en: /(effect|sound)$/, ja: /(エフェクト|の音)$/, ko: /(효과|소리)$/, es: /^(efecto|sonido)/ };
/* 一份名稱清單。a：[{ k 代號, n 名稱, s 其他說法, g 所屬分類 }] */
class VNames {
  constructor(a, l, extra = []) {
    this.ex = extra; this.l = l; this.a = a; this.C = new Map(); this.min = /zh|hans|ja|ko/.test(l) ? 2 : 3;
    for (const [i, x] of a.entries()) { x.o = i; x.N = vNorm(x.n, l); const b = x.n.replace(VSTRIP, ''); x.A = new Set([x.N, vNorm(b, l), ...(x.s || []).map(s => vNorm(s, l))]); x.G = new Set((x.g || []).map(s => vNorm(s, l))); x.b = b; }
  }
  /* 一個說法對應到哪些。r：0 完整名稱，1 分類或名稱的一部分 */
  get(q) { let r = this.C.get(q); if (r === undefined) { r = this.find(q); if (!r) { const t = q.replace(VTAIL[this.l], ''); if (t && t !== q) r = this.find(t); } this.C.set(q, r); } return r; }
  find(q) {
    if (!q) return null; let L = this.a.filter(x => x.N === q); if (!L.length) L = this.a.filter(x => x.A.has(q)); if (L.length) return { L, r: 0 }; if ([...q].length < this.min) return null;
    L = this.a.filter(x => x.G.has(q)); const H = new Set(L); L.push(...this.a.filter(x => !H.has(x) && [...x.A].some(s => s.includes(q)))); return L.length ? { L, r: 1, H } : null;
  }
  /* 名稱裡常出現的詞，例如「小提琴」。從名稱算出來，給電腦版辨識與讀音比對用 */
  get words() {
    if (this.W) return this.W; const c = new Map(), cjk = /zh|hans/.test(this.l); for (const x of this.a) { const S = new Set(); for (const w of x.b.split(/\s+/)) if (cjk) { const u = [...w]; for (let i = 0; i < u.length; i++) for (let j = i + 2; j <= Math.min(u.length, i + 5); j++) S.add(u.slice(i, j).join('')); } else if (w.length > 3) S.add(w); for (const s of S) c.set(s, (c.get(s) || 0) + 1); }
    let L = [...c].filter(([s, n]) => n > 2 && !/^[\d\W]*$/u.test(s.replace(/[\p{L}]/gu, 'a'))); if (cjk) L = L.filter(([s, n]) => !L.some(([t, m]) => t !== s && m === n && t.includes(s))); return this.W = L.map(x => x[0]);
  }
  get forms() { if (!this.F) { const S = new Set(); for (const x of this.a) { S.add(x.n); S.add(x.b); (x.s || []).forEach(s => S.add(s)); (x.g || []).forEach(s => S.add(s)); } this.words.forEach(s => S.add(s)); for (const s of this.ex) { const k = vNorm(s, this.l); if (k.length >= this.min && this.a.some(x => [...x.A].some(n => n.includes(k)))) S.add(s); } const Z = new Set(); this.F = [...S].filter(s => { const k = vNorm(s, this.l); if (!k || Z.has(k)) return false; Z.add(k); return true; }); } return this.F; }
  /* 讀音：同一個長度的放在一起 */
  get syl() {
    if (this.Y) return this.Y; const Y = this.Y = new Map(), put = (s, t, c) => { const y = vSyl(s); if (y.length < 2) return; if (!Y.has(y.length)) Y.set(y.length, []); Y.get(y.length).push({ y, t, c }); };
    for (const s of this.forms) { put(s, s, 0); for (const m in VMIS) if (s.includes(m)) for (const w of VMIS[m]) put(s.replace(m, w), s, .3); } return Y;
  }
}
const vPat = {};
function vPats(l) {
  if (vPat[l]) return vPat[l]; const R = []; for (const [, L] of VOX2) for (const c of L) for (const s of vSay(c, l)) { const P = s.split(/(\{[a-z]\})/).map(x => /^\{/.test(x) ? { k: x[1] } : { s: vNorm(x, l), t: x }).filter(x => x.k || x.s); R.push({ id: c[0], P, w: P.reduce((a, x) => a + (x.s?.length || 0), 0) }); } return vPat[l] = R;
}
/* 照文字比對，整句要相符。傳回 { id, n, t, i, f, r }；t、i、f 是找到的名稱 */
function vText(text, l, X) {
  const M = vTab(l).M, a = vNorm(text, l), b = a.replace(VFILL[l], ''), c = b.replace(/^(把|將|将)/, ''); let best = null;
  for (const t of new Set([a, b, c])) if (t) for (const p of vPats(l)) { const P = p.P, go = (i, at, B, r) => {
    if (i === P.length) { if (at === t.length) { const v = { id: p.id, r, w: p.w, ...B }; if (!best || v.r < best.r || v.r === best.r && v.w > best.w) best = v; } return; } const x = P[i]; if (x.s) { if (t.startsWith(x.s, at)) go(i + 1, at + x.s.length, B, r); return; }
    for (let z = t.length - P.slice(i + 1).reduce((a, x) => a + (x.s?.length || 1), 0); z > at; z--) { const q = t.slice(at, z); if (x.k === 'n') { const n = /^\d{1,3}$/.test(q) ? +q : M.get(q); if (n != null) go(i + 1, z, { ...B, n }, r); } else { const h = X[x.k].get(q); if (h) go(i + 1, z, { ...B, [x.k]: h, [x.k + 'q']: q }, r + h.r); } } };
    go(0, 0, {}, 0); }
  return best;
}
/* 照讀音比對（中文）。傳回由近到遠的候選，每個有 c（差多少）與 say（修正後的說法） */
function vSound(text, l, X, max = .35) {
  if (l !== 'zh' && l !== 'hans') return []; const t0 = vNorm(text, l).replace(VFILL[l], '').replace(/^(把|將|将)/, ''), A = vSyl(t0), n = A.length, O = new Map(); if (n < 2 || n > 24) return []; const lim = max * n + 1e-6;
  vSound.Y ||= {}; const Y = vSound.Y[l] ||= (() => { const R = []; for (const [, L] of VOC) for (const c of L) for (const s of vSay(c, l)) R.push({ id: c[0], P: s.split(/(\{n\})/).filter(x => x.trim()).map(x => x === '{n}' ? { k: 'n' } : { y: vSyl(x), t: x.trim() }) }); for (const p of vPats(l)) R.push({ id: p.id, P: p.P.map(x => x.k ? x : { y: vSyl(x.s), t: x.t }) });
    const N = []; for (let k = 1; k <= 240; k++) for (const w of vNum[l](k)) if (!w.endsWith('號') && !w.endsWith('号')) { const y = vSyl(w); (N[y.length] ||= []).push({ y, n: k }); } return { R, N }; })();
  for (const p of Y.R) { const P = p.P, go = (i, at, B, c, s) => {
    if (i === P.length) { if (at === n) { const k = p.id + '|' + s.replace(/\s/g, ''), o = O.get(k); if (!o || c < o.c) O.set(k, { id: p.id, c, say: s, ...B }); } return; } const x = P[i], last = i === P.length - 1;
    if (x.y) { if (at + x.y.length > n || last && at + x.y.length !== n) return; const d = vCost(A, at, x.y, lim - c); if (d < 9) go(i + 1, at + x.y.length, B, c + d, s + x.t); return; }
    if (x.k === 'n') { for (let z = last ? n - at : 1; at + z <= n && z < 7; z++) for (const q of Y.N[z] || []) if (vCost(A, at, q.y, 0) === 0) go(i + 1, at + z, { ...B, n: q.n }, c, s + ' ' + q.n + ' '); return; }   /* 數字要完全一樣，「四」和「十」不能混 */
    for (const [len, L] of X[x.k].syl) { if (at + len > n || last && at + len !== n) continue; for (const q of L) { const d = q.c + vCost(A, at, q.y, lim - c); if (c + d <= lim) go(i + 1, at + len, { ...B, [x.k]: X[x.k].get(vNorm(q.t, l)), [x.k + 'q']: q.t }, c + d, s + q.t); } } };
    go(0, 0, {}, 0, ''); }
  const key = o => o.id + JSON.stringify([o.n, ...['t', 'i', 'f'].map(k => o[k]?.L.map(x => x.o))]), S = new Set(); return [...O.values()].sort((a, b) => a.c - b.c || a.say.length - b.say.length).filter(o => { const k = key(o); if (S.has(k)) return false; S.add(k); o.say = o.say.replace(/\s+/g, ' ').trim(); return true; });
}
/* 一句話（辨識服務給的幾種可能）→ 要做什麼。
   o.voice：用說的（才比對讀音）；o.strict：連續聽或播放中，要求更嚴格；o.loose：句子裡有指令就算。
   傳回 { q, id, … }、{ q, ask: [候選] } 或 null */
function vHear(A, l, X, o = {}) {
  for (const s of A) { const r = vParse(s, l, false); if (r) return { q: s, ...r }; }
  let b = null; for (const s of A) { const r = vText(s, l, X); if (r && (!b || r.r < b.r)) b = { q: s, ...r }; } if (b) return b;
  if (o.voice) {
    let L = []; for (const s of A) for (const r of vSound(s, l, X).slice(0, 4)) L.push({ q: s, n0: vSyl(s).length, ...r }); L.sort((x, y) => x.c - y.c); const Z = new Set(); L = L.filter(r => !Z.has(r.say) && Z.add(r.say)); const f = L[0];
    if (f) { const near = L.filter(x => x.c < f.c + .3), lim = o.strict ? .1 * f.n0 : .3 * Math.ceil(f.n0 / 2); if (near.length === 1 && f.c <= lim + 1e-6 && f.id !== 'fxdel') return f; if (!o.strict || f.n0 > 2 && f.c < .2 * f.n0) return { q: f.q, ask: near.slice(0, 4) }; }
  }
  /* 說了名稱但專案裡沒有：不可以把名稱忽略，改到目前選取的音軌 */
  if (o.loose && !vNoTrk(A, l, X)) for (const s of A) { const r = vParse(s, l, true); if (r) return { q: s, ...r }; }
  return null;
}
/* 句子是對的，只是沒有那個名稱的音軌 */
const vNoTrk = (A, l, X) => A.some(s => vText(s, l, { ...X, t: { get: () => ({ L: [], r: 0 }) } })?.t);
/* 給電腦版辨識的名稱與句型；給手機辨識服務的提示詞 */
const vGram2 = (l, X) => ({ a: vAlias(l), s: { t: X.t.forms.slice(0, 400), i: X.i.forms.slice(0, 2500), f: X.f.forms.slice(0, 400) }, p: VOX2.flatMap(([, L]) => L.flatMap(c => vSay(c, l))), h: l === 'zh' || l === 'hans' ? vHomo(l) : [] });
/* 中文引擎唸不好「MIDI」，所以另外放幾種照讀音寫的句子，聽到時換回原本的指令 */
const vAlias = l => l !== 'zh' && l !== 'hans' ? [] : VOC.flatMap(([, L]) => L.flatMap(c => vSay(c, l))).filter(s => /MIDI/.test(s)).flatMap(s => [l === 'zh' ? '謎底' : '谜底', '迷地', '迷滴', '咪低'].map(w => [s.replace(/ ?MIDI ?/, w), s]));
/* 「新增低音軌」和「新增 MIDI 音軌」唸起來很像，電腦版常聽錯，所以先問 */
const vNearMidi = (r, l) => { if (r.id !== 'addi' || !/zh|hans/.test(l)) return false; const y = vSyl(r.iq || ''); return y.length === 2 && y.some(K => K.some(k => /[^aeou]i$/.test(k))); };
/* 固定指令的同音寫法，寫成比對用的樣式。聽寫贏過指令、但唸起來就是指令時，用來認回來 */
function vHomo(l) {
  vPin('一'); const B = {}; for (const [c, K] of vPinM) for (const k of K) (B[k] ||= new Set()).add(c); const R = []; for (const s of [...VOC.flatMap(([, L]) => L.flatMap(c => vSay(c, l))), ...vAlias(l).map(x => x[0])]) { if (/[^\u4e00-\u9fff]/.test(s)) continue; R.push([s, '^' + [...s].map(x => { const S = new Set([x]); for (const k of vPin(x) || []) for (const y of B[k]) S.add(y); return '[' + [...S].join('') + ']'; }).join('') + '$']); } return R;
}
const vBias = (l, X) => [...new Set([...X.t.a.map(x => x.n), ...X.f.a.map(x => x.n), ...X.i.a.flatMap(x => x.g || []), ...X.i.words, ...VOC.flatMap(([, L]) => L.map(c => vSay(c, l)[0])).filter(s => !s.includes('{'))])].slice(0, 300);
