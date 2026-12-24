// Contenu pédagogique et histoire. Aucun code d'interface ici.

// ---------- Kana ----------
// Une rangée = [id, titre, [[kana, romaji, astuce mémo], ...], conseil]
const HIRA_ROWS = [
  ['a', 'Les voyelles', [
    ['あ', 'a', 'Une <b>a</b>ntenne en croix plantée dans une grande boucle.'],
    ['い', 'i', 'Deux <b>i</b>guanes debout, face à face.'],
    ['う', 'u', 'Un loup qui hurle « <b>ou</b>uuh », le museau vers le ciel.'],
    ['え', 'e', 'Un <b>é</b>chassier qui court, la tête bien haute.'],
    ['お', 'o', 'Un petit point en <b>o</b>rbite autour d’une boucle.']],
    'Attention aux sons : « u » se dit presque « ou » et « e » se dit « é ».'],
  ['k', 'La rangée K', [
    ['か', 'ka', 'Un <b>ka</b>ratéka lève la jambe, sa ceinture vole à droite.'],
    ['き', 'ki', 'Une clé à deux dents : « <b>key</b> » en anglais.'],
    ['く', 'ku', 'Le bec grand ouvert d’un <b>cou</b>cou.'],
    ['け', 'ke', 'Un <b>quai</b> : le bord à gauche, le poteau d’arrêt à droite.'],
    ['こ', 'ko', 'Deux <b>koï</b>, les carpes japonaises, nagent l’une au-dessus de l’autre.']],
    'À l’écran, き a parfois ses deux derniers traits reliés. À la main, on les sépare.'],
  ['s', 'La rangée S', [
    ['さ', 'sa', 'Un <b>sa</b>bre tranche en biais. Un seul trait en haut, contre deux pour き.'],
    ['し', 'shi', 'La queue relevée d’un <b>chi</b>huahua.'],
    ['す', 'su', 'Une nouille fait une boucle en tombant dans la <b>sou</b>pe.'],
    ['せ', 'se', 'Une bouche et sa dent, qui dit « <b>c’est</b> bon ! ».'],
    ['そ', 'so', 'Un skieur dévale le <b>so</b>mmet en zigzag.']],
    'Il n’y a pas de « si » en japonais : la rangée fait sa, shi, su, se, so.'],
  ['t', 'La rangée T', [
    ['た', 'ta', 'On lit presque les lettres « t » et « a » collées : <b>ta</b>.'],
    ['ち', 'chi', 'Un gros ventre rond en pleine séance de taï-<b>chi</b>.'],
    ['つ', 'tsu', 'Une grande vague : un <b>tsu</b>nami.'],
    ['て', 'te', 'Une table penchée où l’on sert le <b>thé</b>.'],
    ['と', 'to', 'Un clou planté dans un <b>to</b>nneau.']],
    '« chi » se dit « tchi ». つ se dit « tsou », très court.'],
  ['n', 'La rangée N', [
    ['な', 'na', 'Un <b>na</b>vire à quai : le mât en croix, et le nœud de la corde en bas.'],
    ['に', 'ni', 'Une <b>ni</b>che vue de côté : le mur à gauche, le toit et le sol à droite.'],
    ['ぬ', 'nu', 'Des <b>nou</b>illes emmêlées, avec une petite boucle à la fin.'],
    ['ね', 'ne', 'Un chat (<b>ne</b>ko en japonais) à la queue enroulée.'],
    ['の', 'no', 'Le panneau rond barré : « <b>no</b> ! »']],
    'ぬ et ね finissent par une petite boucle. Garde ce détail en tête pour la suite.'],
  ['h', 'La rangée H', [
    ['は', 'ha', 'Un grand H suivi d’une boucle en « a » : <b>ha</b>.'],
    ['ひ', 'hi', 'Un large sourire moqueur : « <b>hi</b> hi hi ».'],
    ['ふ', 'fu', 'Le mont <b>Fu</b>ji et ses nuages de chaque côté.'],
    ['へ', 'he', 'Une colline, et quelqu’un crie « <b>hé</b> ho ! » du sommet.'],
    ['ほ', 'ho', 'は a mis un chapeau : « <b>oh</b>, joli ! »']],
    'Le « h » se souffle, comme si tu faisais de la buée sur une vitre.'],
  ['m', 'La rangée M', [
    ['ま', 'ma', 'Une <b>ma</b>man aux bras ouverts, son bébé dans la boucle.'],
    ['み', 'mi', 'Une clé de musique qui donne la note <b>mi</b>.'],
    ['む', 'mu', 'Une <b>mou</b>che s’est posée à droite de la boucle.'],
    ['め', 'me', 'Un œil <b>mé</b>fiant. « Me » veut justement dire « œil ». Pas de boucle finale, contrairement à ぬ.'],
    ['も', 'mo', 'Un hameçon et deux appâts pour pêcher la <b>mo</b>rue.']],
    'Compare め et ぬ : la petite boucle finale fait toute la différence.'],
  ['y', 'La rangée Y', [
    ['や', 'ya', 'Un <b>ya</b>k et ses cornes.'],
    ['ゆ', 'yu', 'Un poisson saute hors de l’eau : « <b>you</b>pi ! »'],
    ['よ', 'yo', 'Un <b>yo</b>-yo au bout de son fil.']],
    'Seulement trois signes : « yi » et « ye » n’existent plus.'],
  ['r', 'La rangée R', [
    ['ら', 'ra', 'Un <b>ra</b>ppeur assis, la casquette relevée.'],
    ['り', 'ri', 'Deux brins de <b>ri</b>z côte à côte.'],
    ['る', 'ru', 'Une <b>rou</b>te qui finit sur un rond-point.'],
    ['れ', 're', 'Quelqu’un fait une <b>ré</b>vérence, la jambe tendue vers l’extérieur.'],
    ['ろ', 'ro', 'La même route que る, mais sans rond-point : <b>ro</b>ute coupée.']],
    'Le « r » japonais est entre « r » et « l » : la langue tape une fois derrière les dents.'],
  ['w', 'Les derniers signes', [
    ['わ', 'wa', '<b>Wa</b>ouh, le chat ね a perdu la boucle de sa queue !'],
    ['を', 'o', 'Un pied dans l’eau glacée : « <b>oh</b> ! »'],
    ['ん', 'n', 'Un « <b>n</b> » écrit en attaché.']],
    'を se prononce « o ». Il sert uniquement à marquer l’objet du verbe. ん est la seule consonne sans voyelle.']
];
const HIRA_EXTRA = [
  ['g', 'K devient G', [['が','ga'],['ぎ','gi'],['ぐ','gu'],['げ','ge'],['ご','go']], 'Deux petits traits en haut à droite rendent le son plus sourd : か ka devient が ga. « ge » se dit « gué ».'],
  ['z', 'S devient Z', [['ざ','za'],['じ','ji'],['ず','zu'],['ぜ','ze'],['ぞ','zo']], 'Même principe : さ sa devient ざ za. Une exception : し shi devient じ ji, prononcé « dji ».'],
  ['d', 'T devient D', [['だ','da'],['ぢ','ji'],['づ','zu'],['で','de'],['ど','do']], 'た ta devient だ da. ぢ et づ sont rares et se prononcent comme じ et ず.'],
  ['b', 'H devient B', [['ば','ba'],['び','bi'],['ぶ','bu'],['べ','be'],['ぼ','bo']], 'は ha devient ば ba avec les deux petits traits.'],
  ['p', 'H devient P', [['ぱ','pa'],['ぴ','pi'],['ぷ','pu'],['ぺ','pe'],['ぽ','po']], 'Un petit rond au lieu des deux traits : は ha devient ぱ pa. Seule la rangée H le prend.'],
  ['ky', 'Petits ya, yu, yo', [['きゃ','kya'],['きゅ','kyu'],['きょ','kyo'],['しゃ','sha'],['しゅ','shu'],['しょ','sho']], 'Un petit ゃ, ゅ ou ょ fusionne avec le signe d’avant : き + ゃ se dit « kya », en un seul temps.'],
  ['cy', 'Cha, nya, hya', [['ちゃ','cha'],['ちゅ','chu'],['ちょ','cho'],['にゃ','nya'],['にゅ','nyu'],['ひょ','hyo']], 'ちゃ se dit « tcha », comme dans おちゃ, le thé.'],
  ['ry', 'Rya, gya, ja', [['りゃ','rya'],['りょ','ryo'],['ぎゅ','gyu'],['じゃ','ja'],['じゅ','ju'],['じょ','jo']], 'じゃ se dit « dja ». Tous les mélanges suivent la même règle.'],
  ['tt', 'Pause et voyelle longue', [['きて','kite'],['きって','kitte'],['まて','mate'],['まって','matte'],['ここ','koko'],['こうこう','koukou']], 'Le petit っ est une courte pause avant la consonne : きて (viens) contre きって (un timbre). Une voyelle longue dure deux temps : おう se dit « ô » allongé.']
];
const KATA_ROWS = [
  ['a', 'Les voyelles', [
    ['ア', 'a', 'Une h<b>a</b>che : la lame en haut, le manche en bas.'],
    ['イ', 'i', 'Un chevalet de peintre, pour y poser une <b>i</b>mage.'],
    ['ウ', 'u', 'Un toit et sa cheminée : <b>où</b> est la maison ?'],
    ['エ', 'e', 'Une poutrelle d’<b>é</b>chafaudage.'],
    ['オ', 'o', 'Un chanteur d’<b>o</b>péra, bras écartés.']],
    'Les katakana notent les mots venus d’ailleurs, comme ton prénom. Mêmes sons que les hiragana, avec des traits plus droits.'],
  ['k', 'La rangée K', [
    ['カ', 'ka', 'Le <b>ka</b>ratéka か, sans sa ceinture.'],
    ['キ', 'ki', 'La clé き, dont il ne reste que les dents.'],
    ['ク', 'ku', 'Un <b>cou</b>teau à large lame.'],
    ['ケ', 'ke', 'Un <b>K</b> penché en arrière.'],
    ['コ', 'ko', 'Un <b>co</b>ffre ouvert sur la gauche.']],
    'カ, キ et コ ressemblent à か, き et こ. Appuie-toi dessus.'],
  ['s', 'La rangée S', [
    ['サ', 'sa', 'Une brochette qui embroche deux <b>sa</b>rdines.'],
    ['シ', 'shi', 'Un visage penché tout sourire : c’est <b>chi</b>c ! Le long trait remonte.'],
    ['ス', 'su', 'Un patineur <b>sou</b>ple, une jambe en arrière.'],
    ['セ', 'se', 'La bouche せ, avec une dent en moins.'],
    ['ソ', 'so', 'Un petit trait <b>so</b>litaire en haut, et le long trait descend.']],
    'Le piège des katakana : dans シ le long trait monte depuis le bas, dans ソ il descend depuis le haut.'],
  ['t', 'La rangée T', [
    ['タ', 'ta', 'Le couteau ク avec une <b>ta</b>che sur la lame.'],
    ['チ', 'chi', 'Un maître de taï-<b>chi</b> en équilibre, bras écartés.'],
    ['ツ', 'tsu', 'Trois gouttes de <b>tsu</b>nami tombent du haut.'],
    ['テ', 'te', 'Un poteau <b>té</b>léphonique.'],
    ['ト', 'to', 'Un <b>to</b>tem avec une branche.']],
    'ツ et シ : les petits traits de ツ s’alignent en haut, ceux de シ s’alignent à gauche.'],
  ['n', 'La rangée N', [
    ['ナ', 'na', 'Le mât du <b>na</b>vire な, sans le nœud.'],
    ['ニ', 'ni', 'Deux traits. « <b>Ni</b> » veut dire « deux » en japonais.'],
    ['ヌ', 'nu', 'Des baguettes attrapent des <b>nou</b>illes.'],
    ['ネ', 'ne', 'Un sapin sous la <b>nei</b>ge.'],
    ['ノ', 'no', 'Le long nez de Pi<b>no</b>cchio.']],
    'ノ est le signe le plus simple du japonais : un seul trait qui descend vers la gauche.'],
  ['h', 'La rangée H', [
    ['ハ', 'ha', 'Une moustache qui rit : « <b>ha</b> ha ! »'],
    ['ヒ', 'hi', 'Quelqu’un assis de profil ricane : « <b>hi</b> hi ».'],
    ['フ', 'fu', 'Un <b>fou</b>lard qui flotte au vent.'],
    ['ヘ', 'he', 'La même colline que へ : « <b>hé</b> ho ! »'],
    ['ホ', 'ho', 'Un épouvantail et ses manches : « <b>oh</b> ! »']],
    'ヘ s’écrit pareil dans les deux alphabets. Un de moins à apprendre.'],
  ['m', 'La rangée M', [
    ['マ', 'ma', 'Un verre de <b>ma</b>rtini penché.'],
    ['ミ', 'mi', 'Trois <b>mi</b>ssiles en formation.'],
    ['ム', 'mu', 'Un bras plié… mais le muscle est tout <b>mou</b>.'],
    ['メ', 'me', 'Deux épées croisées dans la <b>mê</b>lée.'],
    ['モ', 'mo', 'L’hameçon à <b>mo</b>rue も, en plus droit.']],
    'マ et ム se ressemblent : マ a sa pointe en bas, ム a sa pointe en haut.'],
  ['y', 'La rangée Y', [
    ['ヤ', 'ya', 'Le <b>ya</b>k や, avec une corne en moins.'],
    ['ユ', 'yu', 'Un sous-marin fait surface : « <b>you</b>hou ! »'],
    ['ヨ', 'yo', 'Des étagères remplies de <b>yo</b>gourts.']],
    'ユ et コ : le trait du bas de ユ dépasse à droite.'],
  ['r', 'La rangée R', [
    ['ラ', 'ra', 'Un <b>ra</b>pace en vol, une barre au-dessus de lui.'],
    ['リ', 'ri', 'Les deux brins de <b>ri</b>z り, bien droits.'],
    ['ル', 'ru', 'Deux <b>rou</b>tes qui se séparent.'],
    ['レ', 're', 'Un rayon qui rebondit : une <b>ré</b>flexion.'],
    ['ロ', 'ro', 'La tête carrée d’un <b>ro</b>bot.']],
    'Un « l » étranger devient toujours un « r » : hôtel se dit ホテル, hoteru.'],
  ['w', 'Les derniers signes', [
    ['ワ', 'wa', 'Un verre d’eau : « <b>wa</b>ter » en anglais.'],
    ['ヲ', 'o', 'フ avec une barre de plus. Très rare, à savoir reconnaître.'],
    ['ン', 'n', 'Un seul petit trait à gauche, et le long trait remonte.']],
    'ン et ソ : dans ン le long trait monte, dans ソ il descend.']
];
const KATA_EXTRA = [
  ['g', 'K devient G', [['ガ','ga'],['ギ','gi'],['グ','gu'],['ゲ','ge'],['ゴ','go']], 'Exactement la même règle que pour les hiragana.'],
  ['z', 'S devient Z', [['ザ','za'],['ジ','ji'],['ズ','zu'],['ゼ','ze'],['ゾ','zo']], 'ジ se dit « dji », comme じ.'],
  ['d', 'T devient D', [['ダ','da'],['ヂ','ji'],['ヅ','zu'],['デ','de'],['ド','do']], 'ヂ et ヅ sont très rares.'],
  ['b', 'H devient B', [['バ','ba'],['ビ','bi'],['ブ','bu'],['ベ','be'],['ボ','bo']], 'Le « v » étranger devient souvent « b » : テレビ, terebi, la télévision.'],
  ['p', 'H devient P', [['パ','pa'],['ピ','pi'],['プ','pu'],['ペ','pe'],['ポ','po']], 'Le petit rond, comme pour ぱ.'],
  ['ky', 'Petits ya, yu, yo', [['キャ','kya'],['キュ','kyu'],['キョ','kyo'],['シャ','sha'],['シュ','shu'],['ショ','sho']], 'Très fréquents dans les mots étrangers : シャツ, shatsu, la chemise.'],
  ['cy', 'Cha, nyu, ja', [['チャ','cha'],['チュ','chu'],['チョ','cho'],['ニュ','nyu'],['ジャ','ja'],['ジュ','ju']], 'ニュース, nyuusu : les nouvelles.'],
  ['fy', 'Sons étrangers', [['ファ','fa'],['フィ','fi'],['ティ','ti'],['ディ','di'],['シェ','she'],['チェ','che']], 'Une petite voyelle crée un son qui n’existe pas en japonais : フ + ァ se dit « fa ».'],
  ['tt', 'Trait long et pause', [['ビル','biru'],['ビール','biiru'],['ケーキ','keeki'],['コーヒー','koohii'],['ベッド','beddo'],['チケット','chiketto']], 'En katakana, un simple trait ー allonge la voyelle. ビル est un immeuble, ビール une bière : la durée compte !']
];

// ---------- Mots ---------- [kana, français, texte à prononcer si différent]
const WORD_SETS = [
  ['Premiers mots', 'h-t1', [['いえ','la maison'],['えき','la gare'],['あか','le rouge'],['あお','le bleu'],['かお','le visage'],['こえ','la voix'],['いいえ','non'],['おおきい','grand'],['いけ','l’étang'],['かい','le coquillage']]],
  ['Autour de la table', 'h-t2', [['すし','les sushis'],['さけ','le saké'],['あさ','le matin'],['いす','la chaise'],['くつ','les chaussures'],['うた','la chanson'],['そと','dehors'],['ちかてつ','le métro'],['あつい','chaud'],['たかい','cher, haut']]],
  ['Bêtes et jardin', 'h-t3', [['いぬ','le chien'],['ねこ','le chat'],['はな','la fleur'],['ひと','la personne'],['ほし','l’étoile'],['なに','quoi'],['にく','la viande'],['さかな','le poisson'],['ふね','le bateau'],['はし','les baguettes','箸']]],
  ['Dehors', 'h-t4', [['やま','la montagne'],['うみ','la mer'],['あめ','la pluie','雨'],['ゆき','la neige'],['みせ','le magasin'],['なまえ','le nom'],['まち','la ville'],['やすい','pas cher'],['のむ','boire'],['よむ','lire']]],
  ['Le quotidien', 'h-t5', [['わたし','je, moi'],['にほん','le Japon','日本'],['ほん','le livre'],['くるま','la voiture'],['よる','la nuit'],['さくら','le cerisier'],['とり','l’oiseau'],['ふろ','le bain'],['へや','la chambre'],['みる','regarder']]],
  ['Avec les gens', 'h-t6', [['みず','l’eau'],['ごはん','le riz, le repas'],['ともだち','l’ami'],['かぞく','la famille'],['でんわ','le téléphone'],['てがみ','la lettre (courrier)'],['かばん','le sac'],['えんぴつ','le crayon'],['まど','la fenêtre'],['たべる','manger']]],
  ['Sons mêlés', 'h-t7', [['おちゃ','le thé'],['きょう','aujourd’hui','今日'],['しゃしん','la photo'],['でんしゃ','le train'],['りょこう','le voyage'],['がっこう','l’école'],['きっぷ','le ticket'],['ざっし','le magazine'],['べんきょう','les études'],['びょういん','l’hôpital','病院']]],
  ['Mots venus d’ailleurs', 'k-t5', [['トイレ','les toilettes'],['ホテル','l’hôtel'],['カメラ','l’appareil photo'],['アイス','la glace'],['ワイン','le vin'],['レストラン','le restaurant'],['ミルク','le lait'],['スマホ','le smartphone'],['メモ','la note, le mémo'],['テスト','le test']]],
  ['Au café', 'k-t7', [['コーヒー','le café'],['ケーキ','le gâteau'],['パン','le pain'],['バス','le bus'],['タクシー','le taxi'],['ビール','la bière'],['ジュース','le jus'],['メニュー','le menu'],['チケット','le billet'],['スーパー','le supermarché']]]
];

// ---------- Phrases ---------- [mots séparés par des espaces, français, texte à prononcer]
const PHRASES = [
  ['Dire ce que c’est', 'は … です', 'Le modèle de base : <b>A は B です</b> veut dire « A est B ». は annonce de quoi on parle. Ici il se prononce « wa », même s’il s’écrit avec は. です se met à la fin et rend la phrase polie.', [
    ['わたし は がくせい です','Je suis étudiant(e).','私は学生です'],['これ は みず です','C’est de l’eau (près de moi).','これは水です'],['それ は ほん です','Ça, c’est un livre (près de toi).','それは本です'],['わたし は せんせい です','Je suis professeur.','私は先生です'],['これ は えき です','C’est la gare.','これは駅です'],['それ は おちゃ です','Ça, c’est du thé.','それはお茶です']]],
  ['Demander et nier', 'か · じゃない', 'Ajoute <b>か</b> à la fin : la phrase devient une question, sans changer l’ordre des mots. Pour dire « ce n’est pas », remplace です par <b>じゃない です</b>.', [
    ['これ は なん です か','Qu’est-ce que c’est ?','これは何ですか'],['それ は おちゃ です か','Est-ce que ça, c’est du thé ?','それはお茶ですか'],['はい おちゃ です','Oui, c’est du thé.','はい、お茶です'],['いいえ おちゃ じゃない です','Non, ce n’est pas du thé.','いいえ、お茶じゃないです'],['わたし は せんせい じゃない です','Je ne suis pas professeur.','私は先生じゃないです'],['これ は さけ です か','Est-ce que c’est du saké ?','これは酒ですか']]],
  ['À qui ? Moi aussi', 'の · も', '<b>の</b> relie deux noms, le propriétaire d’abord : わたし の ほん, « mon livre ». <b>も</b> prend la place de は pour dire « aussi ».', [
    ['これ は わたし の かばん です','C’est mon sac.','これは私のかばんです'],['わたし も がくせい です','Moi aussi, je suis étudiant(e).','私も学生です'],['これ は だれ の ほん です か','À qui est ce livre ?','これは誰の本ですか'],['ともだち の くるま です','C’est la voiture d’un ami.','友達の車です'],['にほん の おちゃ です','C’est du thé japonais.','日本のお茶です'],['それ も わたし の です','Ça aussi, c’est à moi.','それも私のです']]],
  ['Agir sur les choses', 'を … ます', 'Le verbe se met toujours <b>à la fin</b>. <b>を</b> (prononcé « o ») suit ce qui subit l’action : すし を たべます, « je mange des sushis ». Pour nier, ます devient <b>ません</b>.', [
    ['すし を たべます','Je mange des sushis.','寿司を食べます'],['みず を のみます','Je bois de l’eau.','水を飲みます'],['ほん を よみます','Je lis un livre.','本を読みます'],['てがみ を かきます','J’écris une lettre.','手紙を書きます'],['わたし は さかな を たべません','Je ne mange pas de poisson.','私は魚を食べません'],['なに を のみます か','Que buvez-vous ?','何を飲みますか']]],
  ['Aller quelque part', 'に · で', '<b>に</b> marque la destination : きょうと に いきます, « je vais à Kyōto ». <b>で</b> marque le moyen de transport, ou le lieu où se passe l’action.', [
    ['きょうと に いきます','Je vais à Kyōto.','京都に行きます'],['でんしゃ で いきます','J’y vais en train.','電車で行きます'],['あした うみ に いきます','Demain, je vais à la mer.','明日、海に行きます'],['どこ に いきます か','Où allez-vous ?','どこに行きますか'],['いえ に かえります','Je rentre à la maison.','家に帰ります'],['へや で ほん を よみます','Je lis un livre dans la chambre.','部屋で本を読みます']]],
  ['Dire qu’il y a', 'が あります · います', '« Il y a » se dit <b>あります</b> pour les choses et <b>います</b> pour ce qui est vivant. On met <b>が</b> juste avant.', [
    ['えき が あります','Il y a une gare.','駅があります'],['ねこ が います','Il y a un chat.','猫がいます'],['えき は どこ です か','Où est la gare ?','駅はどこですか'],['へや に まど が あります','Il y a une fenêtre dans la chambre.','部屋に窓があります'],['いす の うえ に ねこ が います','Il y a un chat sur la chaise.','椅子の上に猫がいます'],['おかね が ありません','Je n’ai pas d’argent.','お金がありません']]],
  ['Décrire et aimer', 'adjectif + です', 'Un adjectif en い se place avant le nom, ou juste avant です : <b>たかい かばん</b>, « un sac cher ». Pour dire qu’on aime : ce qu’on aime + <b>が すき です</b>.', [
    ['さくら が すき です','J’aime les cerisiers.','桜が好きです'],['この すし は おいしい です','Ces sushis sont délicieux.','この寿司は美味しいです'],['きょう は あつい です','Il fait chaud aujourd’hui.','今日は暑いです'],['この かばん は たかい です','Ce sac est cher.','このかばんは高いです'],['やすい へや が あります か','Y a-t-il une chambre pas chère ?','安い部屋がありますか'],['ねこ が すき です か','Aimez-vous les chats ?','猫が好きですか']]],
  ['Hier, et mes envies', 'ました · ください · たい', 'Au passé, ます devient <b>ました</b>. Pour demander un objet : <b>… を ください</b>. Pour une envie, ます devient <b>たい です</b> : いきます (aller), いきたい です (je veux aller).', [
    ['きのう すし を たべました','Hier, j’ai mangé des sushis.','昨日、寿司を食べました'],['きょうと に いきました','Je suis allé(e) à Kyōto.','京都に行きました'],['みず を ください','De l’eau, s’il vous plaît.','水をください'],['これ を ください','Ceci, s’il vous plaît.','これをください'],['にほん に いきたい です','Je veux aller au Japon.','日本に行きたいです'],['しゃしん を とりました','J’ai pris une photo.','写真を撮りました']]]
];

// ---------- Voyage ---------- « | » coupe un mot pour la prononciation sans espace visible
// scène : ['npc', japonais, français, à prononcer] ou ['moi', consigne, index de la bonne phrase, [mauvais index]]
const TRAVEL = [
  ['Saluer', 'Tout commence par un bonjour.', [
    ['こんにち|は','Bonjour.','こんにちは'],['おはよう ございます','Bonjour (le matin).','おはようございます'],['こんばん|は','Bonsoir.','こんばんは'],['ありがとう ございます','Merci beaucoup.','ありがとうございます'],['すみません','Excusez-moi, pardon.','すみません'],['はい','Oui.','はい']],
    'Kenta, le contrôleur', [['npc','こんにち|は','Bonjour.','こんにちは'],['moi','Rends-lui son bonjour.',0,[2,3]],['npc','きっぷ を どうぞ','Voici votre billet.','切符をどうぞ'],['moi','Remercie-le.',3,[4,0]],['npc','にほん は はじめて です か','C’est votre première fois au Japon ?','日本は初めてですか'],['moi','Réponds que oui.',5,[4,2]]]],
  ['Se présenter', 'Kenta aimerait savoir qui tu es.', [
    ['はじめまして','Enchanté(e).','はじめまして'],['フランス から きました','Je viens de France.','フランスから来ました'],['おなまえ は なん です か','Comment vous appelez-vous ?','お名前は何ですか'],['にほんご が すこし わかります','Je comprends un peu le japonais.','日本語が少し分かります'],['えいご が わかります か','Comprenez-vous l’anglais ?','英語が分かりますか'],['よろしく おねがいします','Ravi(e) de faire votre connaissance.','よろしくお願いします']],
    'Kenta, le contrôleur', [['npc','はじめまして けんた です','Enchanté, je suis Kenta.','はじめまして、健太です'],['moi','Dis que tu es enchanté(e).',0,[2,4]],['npc','どこ から きました か','D’où venez-vous ?','どこから来ましたか'],['moi','Dis que tu viens de France.',1,[3,5]],['npc','にほんご が わかります か','Comprenez-vous le japonais ?','日本語が分かりますか'],['moi','Dis que tu comprends un peu.',3,[4,0]]]],
  ['À la supérette', 'Il est tard, le konbini brille au coin de la rue.', [
    ['これ を ください','Ceci, s’il vous plaît.','これをください'],['いくら です か','C’est combien ?','いくらですか'],['ふくろ を ください','Un sac, s’il vous plaît.','袋をください'],['ふくろ は いりません','Je n’ai pas besoin de sac.','袋はいりません'],['カード で いい です か','Je peux payer par carte ?','カードでいいですか'],['だいじょうぶ です','C’est bon, ça ira.','大丈夫です']],
    'La caissière', [['npc','いらっしゃいませ','Bienvenue !','いらっしゃいませ'],['moi','Montre l’onigiri : tu veux celui-ci.',0,[3,1]],['npc','ふくろ は いります か','Vous faut-il un sac ?','袋はいりますか'],['moi','Dis que tu n’en as pas besoin.',3,[4,1]],['npc','ごひゃくえん です','Cinq cents yens.','五百円です'],['moi','Demande si tu peux payer par carte.',4,[2,3]]]],
  ['Au restaurant', 'Une lanterne rouge, une odeur de bouillon.', [
    ['ふたり です','Nous sommes deux.','二人です'],['メニュー を ください','Le menu, s’il vous plaît.','メニューをください'],['おすすめ は なん です か','Que me conseillez-vous ?','おすすめは何ですか'],['おいしい です','C’est délicieux.','美味しいです'],['おかいけい を おねがいします','L’addition, s’il vous plaît.','お会計をお願いします'],['ごちそうさま でした','Merci pour ce repas.','ごちそうさまでした']],
    'La patronne', [['npc','なんめい さま です か','Combien êtes-vous ?','何名様ですか'],['moi','Dis que vous êtes deux.',0,[3,5]],['npc','こちら へ どうぞ','Par ici, je vous prie.','こちらへどうぞ'],['moi','Demande le menu.',1,[4,3]],['npc','おいしい です か','C’est bon ?','美味しいですか'],['moi','Dis que c’est délicieux.',3,[2,0]],['npc','ありがとう ございます','Merci beaucoup.','ありがとうございます'],['moi','Demande l’addition.',4,[1,2]]]],
  ['À la gare', 'Des dizaines de quais, un seul train pour Kyōto.', [
    ['えき は どこ です か','Où est la gare ?','駅はどこですか'],['きょうと まで おねがいします','Jusqu’à Kyōto, s’il vous plaît.','京都までお願いします'],['この でんしゃ は きょうと に いきます か','Ce train va-t-il à Kyōto ?','この電車は京都に行きますか'],['なんばんせん です か','C’est quelle voie ?','何番線ですか'],['いま なんじ です か','Quelle heure est-il ?','今何時ですか'],['きっぷ を ください','Un ticket, s’il vous plaît.','切符をください']],
    'Au guichet', [['npc','どこ まで です か','Jusqu’où allez-vous ?','どこまでですか'],['moi','Dis que tu vas jusqu’à Kyōto.',1,[0,4]],['npc','いちまんえん です','Dix mille yens.','一万円です'],['moi','Demande de quelle voie il part.',3,[5,4]],['npc','さんばんせん です','C’est la voie 3.','三番線です'],['moi','Sur le quai, vérifie que ce train va à Kyōto.',2,[0,3]]]],
  ['À l’auberge', 'Un ryokan, des tatamis, et l’odeur du bois.', [
    ['よやく が あります','J’ai une réservation.','予約があります'],['チェックイン を おねがいします','Je voudrais m’enregistrer.','チェックインをお願いします'],['へや は どこ です か','Où est la chambre ?','部屋はどこですか'],['おふろ は なんじ まで です か','Le bain est ouvert jusqu’à quelle heure ?','お風呂は何時までですか'],['あさごはん は なんじ です か','À quelle heure est le petit-déjeuner ?','朝ご飯は何時ですか'],['かぎ を なくしました','J’ai perdu la clé.','鍵をなくしました']],
    'L’aubergiste', [['npc','いらっしゃいませ','Bienvenue !','いらっしゃいませ'],['moi','Dis que tu as une réservation.',0,[5,2]],['npc','かぎ を どうぞ','Voici la clé.','鍵をどうぞ'],['moi','Demande où est la chambre.',2,[4,1]],['npc','にかい です','Au premier étage (le « 2e niveau » au Japon).','二階です'],['moi','Demande jusqu’à quand le bain est ouvert.',3,[4,5]]]],
  ['Trouver son chemin', 'Les ruelles de Kyōto se ressemblent toutes.', [
    ['トイレ は どこ です か','Où sont les toilettes ?','トイレはどこですか'],['みぎ です か','C’est à droite ?','右ですか'],['ひだり です か','C’est à gauche ?','左ですか'],['まっすぐ です か','C’est tout droit ?','まっすぐですか'],['ちかい です か','Est-ce que c’est près ?','近いですか'],['みち に まよいました','Je me suis perdu(e).','道に迷いました']],
    'Une passante', [['npc','だいじょうぶ です か','Est-ce que ça va ?','大丈夫ですか'],['moi','Explique que tu t’es perdu(e).',5,[4,0]],['npc','どこ に いきます か','Où allez-vous ?','どこに行きますか'],['moi','Demande si l’atelier est tout droit.',3,[1,2]],['npc','いいえ ひだり です','Non, c’est à gauche.','いいえ、左です'],['moi','Demande si c’est près.',4,[0,1]]]],
  ['En cas de souci', 'Mieux vaut le savoir, et ne jamais s’en servir.', [
    ['たすけて ください','Aidez-moi, s’il vous plaît.','助けてください'],['びょういん は どこ です か','Où est l’hôpital ?','病院はどこですか'],['おなか が いたい です','J’ai mal au ventre.','お腹が痛いです'],['わかりません','Je ne comprends pas.','分かりません'],['もう いちど おねがいします','Encore une fois, s’il vous plaît.','もう一度お願いします'],['ゆっくり はなして ください','Parlez lentement, s’il vous plaît.','ゆっくり話してください']],
    'Un policier du quartier', [['npc','どう しました か','Que se passe-t-il ?','どうしましたか'],['moi','Dis que tu as mal au ventre.',2,[3,4]],['npc','びょういん は あそこ です','L’hôpital est là-bas.','病院はあそこです'],['moi','Dis que tu ne comprends pas.',3,[0,1]],['npc','はい ゆっくり はなします','D’accord, je parle lentement.','はい、ゆっくり話します'],['moi','Demande-lui de répéter une fois.',4,[2,0]]]]
];

// ---------- Histoire et étapes ----------
const INTRO = 'Un colis est arrivé du Japon. Dedans, un pinceau, un carnet aux pages vides et un mot : « Je suis trop vieille pour écrire à ta place. Remplis ce carnet de ta main, et viens me le lire à Kyōto. » C’est signé Haru, calligraphe.';
const LINES = [
  {id:'h', name:'Hiragana', kana:'ひらがな', sub:'La ligne de Kyōto', what:'Lire et écrire le premier alphabet', color:'var(--c1)',
   stages:[
    ['Tōkyō','東京',2,'Le train part dans une heure. Sur les panneaux, pas une lettre que tu connaisses. Tu ouvres le carnet et tu poses le pinceau sur la première page.','あか, « rouge ». Le premier mot du carnet est de la couleur du sceau de Haru.'],
    ['Yokohama','横浜',2,'Le port défile. Ta voisine de siège mange des sushis et te montre l’étiquette, amusée de te voir déchiffrer.','すし. Tu l’as lu avant qu’elle te le dise. Elle t’en offre un.'],
    ['Odawara','小田原',2,'Un chat dort sur le quai, sous son propre nom écrit à la craie.','ねこ. Tu recopies le mot, puis tu dessines le chat à côté.'],
    ['Shizuoka','静岡',2,'Ce matin, le mont Fuji sort des nuages. Tout le wagon se tait.','やま, « montagne ». Deux signes suffisent pour tout ça.'],
    ['Nagoya','名古屋',2,'Un message de Haru : « Il te manque les derniers signes. Après, plus aucun hiragana ne t’arrêtera. »','Les quarante-six signes sont dans le carnet. Tu relis la première page : elle te paraît facile.'],
    ['Hikone','彦根',5,'Le train longe le lac Biwa. De petits traits apparaissent au coin des signes, comme des gouttes sur la vitre.','みず, « l’eau ». Deux gouttes d’encre, et le son change.'],
    ['Kyōto','京都',4,'L’atelier est au fond d’une ruelle. Haru t’attend, une tasse à la main. « Alors, lis-moi. »','Tu lis tout, sans t’arrêter. Haru appose son sceau rouge sur la dernière page. « Maintenant, tu peux écrire. »']]},
  {id:'k', name:'Katakana', kana:'カタカナ', sub:'Les enseignes d’Ōsaka', what:'Lire et écrire l’alphabet des mots étrangers', color:'var(--c2)',
   stages:[
    ['Umeda','梅田',2,'Mei peint des enseignes à la main. Il lui faut un apprenti avant la fête du quartier. « Ici, tout est en katakana. »','Première enseigne posée. Un peu de travers, mais Mei fait semblant de ne rien voir.'],
    ['Nakazakichō','中崎町',2,'Un petit café a perdu les lettres de sa vitrine pendant l’orage.','アイス, « glace ». Le patron vous paie en boules à la vanille.'],
    ['Shinsaibashi','心斎橋',2,'Sous la galerie couverte, シ et ツ se disputent la même enseigne.','Mei vérifie deux fois. Tu n’as pas confondu シ et ツ. Elle te tend le grand pinceau.'],
    ['Dōtonbori','道頓堀',2,'Les néons se reflètent dans le canal. Il y a trop de mots pour tout lire d’un coup.','Depuis le pont, tu lis les enseignes une par une, à voix haute.'],
    ['Namba','難波',2,'La fête est demain. Il reste les tout derniers signes à peindre.','ホテル, レストラン, カメラ : la rue entière est devenue lisible.'],
    ['Shinsekai','新世界',5,'Au pied de la vieille tour, les menus se couvrent de petits traits et de petits ronds.','パン, « pain ». Comme en français, ou presque.'],
    ['Tennōji','天王寺',4,'La dernière enseigne est la plus longue. Mei tient l’échelle.','On allume. Toute la rue applaudit. En bas à droite, Mei a peint ton prénom en katakana.']]},
  {id:'m', name:'Les mots', kana:'ことば', sub:'L’atelier de Haru', what:'Écrire et retenir des mots simples', color:'var(--c3)',
   stages:[
    ['Le papier','かみ',3,'Haru pose une feuille devant toi. « Un signe tout seul ne dit rien. Assemble-les. »','Trente mots sèchent sur le fil, comme du linge.'],
    ['L’encre','すみ',3,'Aujourd’hui, Haru dicte. Elle ne répète qu’une fois, ou deux si tu demandes poliment.','« Ton trait hésite moins », dit-elle. Venant d’elle, c’est énorme.'],
    ['Le pinceau','ふで',3,'La dernière leçon mélange les deux alphabets. Haru te laisse son meilleur pinceau.','Le carnet est plein de mots. Il en faut maintenant pour faire des phrases.']]},
  {id:'p', name:'Les phrases', kana:'ぶん', sub:'Lettres à Haru', what:'Comprendre la grammaire et écrire des phrases', color:'var(--c4)', req:'h-t6',
   stages:[
    ['Premières lettres','てがみ',4,'Tu as repris la route. Haru demande une lettre par semaine, même courte.','Sa réponse tient en deux mots : よく できました. « Bien joué. »'],
    ['Longues lettres','ながい てがみ',4,'Cette fois, elle veut savoir où tu vas, ce que tu vois et ce que tu manges.','Haru a encadré ta dernière lettre dans l’atelier. Elle dit que c’est pour cacher une fissure.']]},
  {id:'v', name:'Le voyage', kana:'たび', sub:'Sur la route avec Kenta', what:'Écouter, parler et se débrouiller sur place', color:'var(--c5)', req:'h-t1',
   stages:[
    ['L’arrivée','とうちゃく',4,'Kenta, le contrôleur, a remarqué ton carnet. « L’écrire, c’est bien. Le dire, c’est mieux. »','Au comptoir, la patronne répond sans repasser à l’anglais. Kenta lève son verre.'],
    ['La route','みち',4,'Kenta descend ici. Pour la suite, c’est toi qui demanderas ton chemin.','Une carte postale de Kenta : « On m’a dit que tu renseignes les touristes, maintenant. »']]}
];

// Signes que l'on confond : servent de pièges dans les choix
const CONFUSE = ['さきち','はほけに','ぬめあお','ねれわ','るろそ','いりこ','しつもく','まもよ','たなに','むすみ','うらつち','えんそ','てとそ','やかせ','ゆめの','ひとし','ふそう','をちと',
  'シツンソノ','クケタワ','ワウフラヲ','コユヨロ','チテラ','スヌマムメ','ナメオホ','アマヤ','ルレノ','エニコ','イトリ','セヤサ','カキヌ','ハヘリ','ミシサ','モヨネ','ネホス','ヒセエ'];
