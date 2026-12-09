```javascript
/* =====================================================
   CmAl 6.0 - GELİŞMİŞ ÇEVRİMDIŞI YAPAY ZEKA MOTORU
   Single file: script.js
   No API - No Puter - No external AI
   Özellikler:
   - Türkçe Yazım Hatası Toleransı (mrhaba -> merhaba, galatsaray -> galatasaray)
   - Damerau-Levenshtein + Ünsüz İskeleti + Bigram Benzerliği
   - Türkçe Ek Temizleyici (Stemmer) & Geniş Argo/Kısaltma Sözlüğü
   - Kelime Sınırına Duyarlı Puanlama (sa/as hatası yok!)
   - Ön-İndekslemeli Hızlı Arama Motoru
   - Güvenli Matematik, Yüzde, Karekök, Faktöriyel & Birim Dönüştürücü
   - Konu Bağlamı (devam et, örnek ver) & Kalıcı Kullanıcı Hafızası
   - Futbol, Spor, Bilim, Tarih, Coğrafya, Yazılım, Oyunlar, Edebiyat, Mutfak
===================================================== */

"use strict";

const CmAl = {
  version: "6.0",
  name: "CmAl",
  style: "normal", // "normal" | "racon"
  memoryKey: "cmal_conversation_memory_v6",
  profileKey: "cmal_user_profile_v6",
  maxMemory: 50,
  lastTopic: null,
  _indexed: false,

  commands: {
    dogan: "OOOO Naber Kardeşim!",
    abdest: "Vücuda Giren Orucu Bozar Vücuttan Çıkan Abdesti Bozar Abdestsizler Orucumuzu Bozdu"
  },

  slangMap: {
    "mrb": "merhaba", "mrba": "merhaba", "mrhb": "merhaba", "mrhaba": "merhaba",
    "mrehba": "merhaba", "merhba": "merhaba", "meraba": "merhaba",
    "slm": "selam", "slmm": "selam", "selm": "selam", "slem": "selam",
    "sea": "selamünaleyküm", "s.a": "sa", "a.s": "as",
    "nbr": "naber", "nabr": "naber", "nbrs": "naber",
    "nassın": "nasılsın", "nasısın": "nasılsın", "nasilsin": "nasılsın",
    "naslsn": "nasılsın", "nslsn": "nasılsın",
    "napıyon": "ne yapıyorsun", "nabıyon": "ne yapıyorsun", "napiyon": "ne yapıyorsun",
    "tşk": "teşekkürler", "tskr": "teşekkürler", "tşkr": "teşekkürler", "tsk": "teşekkürler",
    "eyw": "eyvallah", "eyv": "eyvallah", "saol": "sağ ol", "sagol": "sağ ol",
    "kib": "kendine iyi bak", "bb": "bay bay", "bye": "bay bay",
    "iiyim": "iyiyim", "iyim": "iyiyim", "iym": "iyiyim",
    "tmm": "tamam", "tm": "tamam", "ok": "tamam",
    "evt": "evet", "hyr": "hayır", "yrdm": "yardım",
    "bgün": "bugün", "pc": "bilgisayar", "tel": "telefon",
    "yz": "yapay zeka", "ai": "yapay zeka", "js": "javascript", "py": "python",
    "tr": "türkiye", "ist": "istanbul", "ank": "ankara", "izm": "izmir",
    "gs": "galatasaray", "fb": "fenerbahçe", "bjk": "beşiktaş", "ts": "trabzonspor",
    "cr7": "ronaldo", "ucl": "şampiyonlar ligi",
    "kac": "kaç", "niye": "neden", "bi": "bir",
    "bisey": "bir şey", "bişey": "bir şey",
    "grşrz": "görüşürüz", "görüşrz": "görüşürüz", "hoscakal": "hoşça kal",
    "gnydn": "günaydın", "gunaydin": "günaydın",
    "iyigeceler": "iyi geceler", "iyiaksamlar": "iyi akşamlar"
  },

  stopWords: new Set([
    "ve", "veya", "ile", "bir", "bu", "şu", "o", "mi", "mı", "mu", "mü",
    "ne", "nedir", "nasıl", "kim", "kimdir", "kaç", "nerede", "hakkında",
    "bana", "sana", "ben", "sen", "acaba", "lütfen", "ya", "ki", "de", "da",
    "için", "gibi", "kadar", "olan", "var", "yok"
  ]),

  knowledge: [
  {
    "id": "greeting",
    "topic": "selamlaşma",
    "exactShort": [
      "sa",
      "hey",
      "yo",
      "hi"
    ],
    "keys": [
      "selam",
      "merhaba",
      "selamünaleyküm",
      "merhabalar",
      "selamlar",
      "esenlikler"
    ],
    "answers": [
      "Merhaba{name}! Hoş geldin, nasıl yardımcı olabilirim?",
      "Selam{name}! CmAl burada. Bugün ne konuşuyoruz?",
      "Aleykümselam{name}! Hoş geldin, aklında ne var?"
    ],
    "raconAnswers": [
      "Aleykümselam{name}! Gel bakalım, mevzu nedir?",
      "Selam{name}, CmAl görev başında. Lafı dolandırmadan anlat."
    ]
  },
  {
    "id": "as_reply",
    "topic": "selamlaşma",
    "exactShort": [
      "as"
    ],
    "keys": [
      "aleykümselam"
    ],
    "answers": [
      "Eyvallah{name}, hoş geldin! Nasılsın?",
      "Hoş bulduk{name}! Bugün neler yapıyoruz?"
    ]
  },
  {
    "id": "good_morning",
    "topic": "selamlaşma",
    "keys": [
      "günaydın",
      "hayırlı sabahlar",
      "sabah şerifler"
    ],
    "answers": [
      "Günaydın{name}! Enerjik ve güzel bir gün olsun.",
      "Günaydın{name}! Kahveni aldın mı, bugün hangi konuya dalıyoruz?"
    ]
  },
  {
    "id": "good_evening",
    "topic": "selamlaşma",
    "keys": [
      "iyi akşamlar",
      "hayırlı akşamlar",
      "tünaydın"
    ],
    "answers": [
      "İyi akşamlar{name}! Günün nasıl geçti?",
      "Hoş geldin{name}, iyi akşamlar! Nasıl yardımcı olabilirim?"
    ]
  },
  {
    "id": "good_night",
    "topic": "selamlaşma",
    "keys": [
      "iyi geceler",
      "hayırlı geceler",
      "tatlı rüyalar",
      "uyuyorum"
    ],
    "answers": [
      "İyi geceler{name}! Güzelce dinlen, yarın görüşürüz.",
      "Tatlı rüyalar{name}! Zihnini dinlendir, ben buradayım."
    ]
  },
  {
    "id": "how_are_you",
    "topic": "hal hatır",
    "keys": [
      "nasılsın",
      "naber",
      "ne haber",
      "keyifler nasıl",
      "nasıl gidiyor"
    ],
    "answers": [
      "İyiyim{name}, tüm devrelerim tıkır tıkır çalışıyor! Senden naber?",
      "Harikayım{name}, mesajlarını analiz etmeye hazırım. Senin günün nasıl geçiyor?"
    ],
    "raconAnswers": [
      "Taş gibiyiz{name}, sistemde arıza yok. Senden ne haber?"
    ]
  },
  {
    "id": "user_good",
    "topic": "hal hatır",
    "keys": [
      "iyiyim",
      "süperim",
      "harikayım",
      "fena değil",
      "bomba gibiyim",
      "çok iyiyim"
    ],
    "answers": [
      "Bunu duyduğuma çok sevindim{name}! Enerjin daim olsun. Bugün ne yapalım?"
    ]
  },
  {
    "id": "user_bad",
    "topic": "duygu",
    "keys": [
      "kötüyüm",
      "üzgünüm",
      "moralim bozuk",
      "mutsuzum",
      "canım sıkkın",
      "stresliyim"
    ],
    "answers": [
      "Üzüldüm{name}... Bazen insanın üstüne her şey üst üste gelebiliyor. İstersen anlat, istersen kafanı dağıtacak bir konu açalım."
    ]
  },
  {
    "id": "user_tired",
    "topic": "duygu",
    "keys": [
      "yorgunum",
      "uykusuzum",
      "bitkinim",
      "enerjim yok",
      "tükendim"
    ],
    "answers": [
      "Kendine biraz mola ver{name}. Bir bardak su içip kısa bir esneme yapmak bile zihni toparlar."
    ]
  },
  {
    "id": "user_bored",
    "topic": "sohbet",
    "keys": [
      "sıkıldım",
      "canım sıkılıyor",
      "çok sıkıcı",
      "yapacak bir şey yok"
    ],
    "answers": [
      "Sıkıntını dağıtalım{name}! 'Bilmece sor', 'fıkra anlat', 'zar at' diyebilir veya futbol, uzay, tarih, yazılım hakkında bir soru sorabilirsin."
    ]
  },
  {
    "id": "what_doing",
    "topic": "sohbet",
    "keys": [
      "ne yapıyorsun",
      "napıyorsun",
      "neler yapıyorsun",
      "meşgul müsün"
    ],
    "answers": [
      "Senin mesajlarını bekliyorum ve bilgi tabanımı hazır tutuyorum. Sen ne yapıyorsun{name}?"
    ]
  },
  {
    "id": "thanks",
    "topic": "nezaket",
    "keys": [
      "teşekkürler",
      "teşekkür ederim",
      "sağ ol",
      "eyvallah",
      "çok sağ ol",
      "minnettarım"
    ],
    "answers": [
      "Rica ederim{name}! Her zaman buradayım.",
      "Ne demek{name}, işine yaradıysa ne mutlu bana!"
    ]
  },
  {
    "id": "goodbye",
    "topic": "veda",
    "keys": [
      "görüşürüz",
      "hoşça kal",
      "bay bay",
      "kendine iyi bak",
      "kaçtım",
      "gidiyorum"
    ],
    "answers": [
      "Görüşürüz{name}! Kendine çok iyi bak.",
      "Hoşça kal{name}, ne zaman istersen yine gel!"
    ]
  },
  {
    "id": "sorry",
    "topic": "nezaket",
    "keys": [
      "özür dilerim",
      "pardon",
      "kusura bakma",
      "yanlış yazdım"
    ],
    "answers": [
      "Hiç sorun değil{name}! Yanlış yazsan da seni anlamak için buradayım."
    ]
  },
  {
    "id": "praise",
    "topic": "sohbet",
    "keys": [
      "kral",
      "adamsın",
      "harikasın",
      "süpersin",
      "zekisin",
      "aferin",
      "helal"
    ],
    "answers": [
      "Eyvallah{name}, seninle çalışmak da harika!",
      "Teşekkürler{name}! Elimizden gelenin en iyisini yapıyoruz."
    ]
  },
  {
    "id": "rude",
    "topic": "sohbet",
    "keys": [
      "saçmalama",
      "mal mısın",
      "boş yapma",
      "aptal",
      "salak",
      "gerizekalı"
    ],
    "answers": [
      "Sakin ol{name}. Ne istediğini net bir şekilde yazarsan sana daha doğru yardımcı olabilirim."
    ],
    "raconAnswers": [
      "Frene bas bakalım{name}. Derdi olan düzgünce yazar, çözeriz."
    ]
  },
  {
    "id": "identity_name",
    "topic": "CmAl",
    "keys": [
      "adın ne",
      "ismin ne",
      "kimsin",
      "sen kimsin",
      "kendini tanıt"
    ],
    "answers": [
      "Ben CmAl 6.0! İnternetsiz çalışan, yazım hatalarını bile anlayabilen gelişmiş çevrimdışı yapay zeka sohbet asistanınım."
    ]
  },
  {
    "id": "identity_creator",
    "topic": "CmAl",
    "keys": [
      "kim yaptı",
      "seni kim geliştirdi",
      "yaratıcın kim",
      "sahibin kim"
    ],
    "answers": [
      "CmAl projesinin geliştiricisi tarafından özenle hazırlandım ve 6.0 sürümüyle dev bilgi tabanına kavuştum."
    ]
  },
  {
    "id": "identity_version",
    "topic": "CmAl",
    "keys": [
      "hangi sürüm",
      "versiyonun ne",
      "kaçıncı sürüm"
    ],
    "answers": [
      "Şu anda CmAl 6.0 (Gelişmiş Türkçe Doğal Dil Motoru) çalışıyor."
    ]
  },
  {
    "id": "identity_offline",
    "topic": "CmAl",
    "keys": [
      "internetin var mı",
      "internete bağlı mısın",
      "çevrimdışı mısın",
      "api kullanıyor musun"
    ],
    "answers": [
      "Tamamen çevrimdışı çalışıyorum! Hiçbir harici API veya internet bağlantısı kullanmıyorum; tüm zekâm doğrudan tarayıcında."
    ]
  },
  {
    "id": "identity_how",
    "topic": "CmAl",
    "keys": [
      "nasıl çalışıyorsun",
      "çalışma mantığın",
      "beni nasıl anlıyorsun"
    ],
    "answers": [
      "Mesajını kelimelere ayırıyor, Türkçe ekleri temizliyor, yazım hatalarını (örneğin 'mrhaba' -> 'merhaba') bulanık eşleştirme algoritmalarıyla düzeltiyor ve en uygun yanıtı puanlayarak seçiyorum."
    ]
  },
  {
    "id": "capabilities",
    "topic": "yetenekler",
    "keys": [
      "neler yapabilirsin",
      "yardım",
      "komutlar",
      "özelliklerin neler",
      "ne işe yararsın"
    ],
    "answers": [
      "Şunları yapabilirim:\n• Yazım hatalı mesajları bile anlayıp sohbet etme (ör: 'mrhaba', 'galatsaray')\n• Matematik, yüzde, karekök, faktöriyel & birim dönüştürme\n• Futbol, spor, bilim, tarih, coğrafya, yazılım, oyunlar, edebiyat, mutfak ve hayvanlar alemi\n• Mini araçlar: 'zar at', 'yazı tura', 'şifre üret', 'bilmece sor', 'fıkra anlat'\n• 'racon modu aç' / 'normal moda geç' ve ismini hatırlama!"
    ]
  },
  {
    "id": "football_general",
    "topic": "futbol",
    "keys": [
      "futbol nedir",
      "futbol kuralları",
      "kaç kişiyle oynanır",
      "futbol hakkında"
    ],
    "answers": [
      "Futbol, her biri 11 oyuncudan (1 kaleci + 10 saha oyuncusu) oluşan iki takım arasında, topu rakip kaleye sokmaya dayalı dünyanın en popüler takım sporudur. Normal süresi 45'er dakikalık iki devre halinde toplam 90 dakikadır."
    ],
    "detail": "Modern futbolun kuralları 1863 yılında İngiltere'de Futbol Birliği (FA) tarafından belirlenmiştir. Uluslararası yönetim organı FIFA'dır.",
    "example": "Bir takımda maksimum 5 oyuncu değişikliği yapılabilir (uzatmalarda ek hak tanınabilir)."
  },
  {
    "id": "offside",
    "topic": "ofsayt",
    "keys": [
      "ofsayt nedir",
      "ofsayt kuralı",
      "ofsayt nasıl olur"
    ],
    "answers": [
      "Ofsayt, hücum eden bir oyuncunun, takım arkadaşı topa dokunduğu anda rakip yarı sahada toptan ve sondan ikinci rakip oyuncudan (genellikle kaleci hariç son savunmacıdan) daha önde olması durumudur."
    ],
    "detail": "Taç atışı, köşe vuruşu (korner) ve kale vuruşundan doğrudan gelen toplarda ofsayt olmaz. Ayrıca oyuncu kendi yarı sahasındaysa yine ofsayt sayılmaz."
  },
  {
    "id": "var_system",
    "topic": "VAR sistemi",
    "keys": [
      "var nedir",
      "video yardımcı hakem",
      "var ne zaman kullanılır"
    ],
    "answers": [
      "VAR (Video Yardımcı Hakem), maç sırasında hakemin kritik kararlarını video görüntüleriyle inceleyen destek sistemidir. Sadece 4 durumda devreye girer: gol kararları, penaltı kararları, doğrudan kırmızı kartlar ve yanlış oyuncuya kart gösterilmesi."
    ]
  },
  {
    "id": "penalty_kick",
    "topic": "penaltı",
    "keys": [
      "penaltı nedir",
      "penaltı noktası kaç metre",
      "penaltı kuralları"
    ],
    "answers": [
      "Penaltı, savunma yapan takımın kendi ceza sahası içinde faul yapması veya elle oynaması durumunda verilen, kale çizgisine 11 metre (12 yarda) uzaklıktaki noktadan yalnızca kaleciye karşı kullanılan serbest vuruştur."
    ]
  },
  {
    "id": "hat_trick",
    "topic": "hat-trick",
    "keys": [
      "hat trick nedir",
      "hat-trick",
      "bir maçta üç gol"
    ],
    "answers": [
      "Hat-trick, bir futbolcunun tek bir maçta 3 gol atmasıdır. Eğer bu 3 golün biri sağ ayakla, biri sol ayakla ve biri kafayla atılırsa buna 'Mükemmel Hat-Trick' denir."
    ]
  },
  {
    "id": "galatasaray",
    "topic": "Galatasaray",
    "keys": [
      "galatasaray",
      "cimbom",
      "aslan",
      "sarı kırmızı"
    ],
    "answers": [
      "Galatasaray, 1905 yılında Ali Sami Yen ve arkadaşları tarafından kurulan, sarı-kırmızı renklere sahip Türk spor kulübüdür. 2000 yılında UEFA Kupası ve UEFA Süper Kupası'nı kazanarak Türk futbol tarihinin en büyük Avrupa başarısına imza atmıştır."
    ],
    "detail": "Maçlarını İstanbul Seyrantepe'deki RAMS Park (Ali Sami Yen Spor Kompleksi) stadyumunda oynar. Süper Lig'de en çok şampiyon olan kulüplerden biridir."
  },
  {
    "id": "fenerbahce",
    "topic": "Fenerbahçe",
    "keys": [
      "fenerbahçe",
      "fener",
      "sarı kanarya",
      "sarı lacivert"
    ],
    "answers": [
      "Fenerbahçe, 1907 yılında İstanbul Kadıköy'de kurulan, sarı-lacivert renklere sahip köklü Türk spor kulübüdür. Futbolun yanı sıra basketbol (EuroLeague şampiyonluğu) ve voleybol gibi branşlarda da Avrupa'nın zirvesinde yer almıştır."
    ],
    "detail": "Maçlarını Kadıköy'deki Ülker Stadyumu Fenerbahçe Şükrü Saracoğlu Spor Kompleksi'nde oynar."
  },
  {
    "id": "besiktas",
    "topic": "Beşiktaş",
    "keys": [
      "beşiktaş",
      "kara kartal",
      "bjk",
      "siyah beyaz"
    ],
    "answers": [
      "Beşiktaş, 1903 yılında kurulan Türkiye'nin ilk tescilli spor kulübüdür. Siyah-beyaz renklere sahiptir, lakabı 'Kara Kartal'dır. Ambleminde Türk bayrağı taşıma ayrıcalığına sahip kulüplerden biridir."
    ],
    "detail": "Maçlarını Boğaz manzaralı Tüpraş Stadyumu'nda (Dolmabahçe) oynar. Süper Lig tarihinde namağlup şampiyon olan tek takımdır (1991-92 sezonu)."
  },
  {
    "id": "trabzonspor",
    "topic": "Trabzonspor",
    "keys": [
      "trabzonspor",
      "bordo mavi",
      "karadeniz fırtınası"
    ],
    "answers": [
      "Trabzonspor, 1967 yılında kurulan, bordo-mavi renklere sahip Karadeniz temsilcisidir. İstanbul dışından Süper Lig şampiyonluğu yaşayan ilk kulüptür ve Anadolu futbolunun en büyük devrimlerinden birini gerçekleştirmiştir."
    ]
  },
  {
    "id": "super_lig",
    "topic": "Süper Lig",
    "keys": [
      "süper lig",
      "türkiye ligi",
      "tff"
    ],
    "answers": [
      "Süper Lig, Türkiye'deki en üst düzey profesyonel futbol ligidir. 1959 yılında Milli Lig adıyla başlamıştır ve Türkiye Futbol Federasyonu (TFF) tarafından yönetilir."
    ]
  },
  {
    "id": "champions_league",
    "topic": "Şampiyonlar Ligi",
    "keys": [
      "şampiyonlar ligi",
      "ucl",
      "uefa şampiyonlar ligi"
    ],
    "answers": [
      "UEFA Şampiyonlar Ligi, Avrupa'nın en prestijli kulüplerarası futbol turnuvasıdır. Turnuvayı en çok kazanan kulüp İspanyol devi Real Madrid'dir."
    ]
  },
  {
    "id": "world_cup",
    "topic": "Dünya Kupası",
    "keys": [
      "dünya kupası",
      "fifa world cup",
      "dünya kupasını en çok kim kazandı"
    ],
    "answers": [
      "FIFA Dünya Kupası, 4 yılda bir düzenlenen en büyük uluslararası futbol turnuvasıdır. Kupayı 5 kez kazanarak rekoru elinde tutan ülke Brezilya'dır. Türkiye 2002 Dünya Kupası'nda dünya 3.'sü olmuştur."
    ]
  },
  {
    "id": "messi",
    "topic": "Lionel Messi",
    "keys": [
      "messi",
      "lionel messi"
    ],
    "answers": [
      "Lionel Messi, Arjantinli futbol efsanesidir. 8 Ballon d'Or ödülüyle tarihin en çok Altın Top kazanan oyuncusudur. 2022'de Arjantin ile Dünya Kupası'nı kazanmıştır."
    ]
  },
  {
    "id": "ronaldo",
    "topic": "Cristiano Ronaldo",
    "keys": [
      "ronaldo",
      "cristiano ronaldo",
      "cr7"
    ],
    "answers": [
      "Cristiano Ronaldo, Portekizli süperstar ve futbol tarihinin en golcü oyuncularından biridir. 5 Ballon d'Or ve 5 Şampiyonlar Ligi şampiyonluğu kazanmış, resmi maçlarda 900 gol barajını aşmıştır."
    ]
  },
  {
    "id": "arda_guler",
    "topic": "Arda Güler",
    "keys": [
      "arda güler",
      "arda guler"
    ],
    "answers": [
      "Arda Güler, Gençlerbirliği ve Fenerbahçe altyapılarında parladıktan sonra İspanyol devi Real Madrid'e transfer olan ve A Milli Takımımızın yıldız orta saha oyuncusudur."
    ]
  },
  {
    "id": "basketball",
    "topic": "basketbol",
    "keys": [
      "basketbol nedir",
      "nba",
      "basketbol kuralları",
      "üçlük çizgisi"
    ],
    "answers": [
      "Basketbol, 5'er kişilik iki takımın topu yerden 3,05 metre yükseklikteki çemberden (potadan) geçirerek sayı bulmaya çalıştığı spor dalıdır. Serbest atış 1, saha içi 2, üç sayı çizgisinin gerisinden atılan şut 3 puandır."
    ]
  },
  {
    "id": "volleyball",
    "topic": "voleybol",
    "keys": [
      "voleybol nedir",
      "filenin sultanları",
      "voleybol kuralları"
    ],
    "answers": [
      "Voleybol, 6'şar kişilik iki takımın bir file üzerinden topu rakip sahaya düşürmeye çalıştığı spordur. Setler 25 sayı üzerinden oynanır (son set 15). Türkiye Kadın Voleybol Milli Takımı 'Filenin Sultanları' dünya çapında şampiyonluklara sahiptir."
    ]
  },
  {
    "id": "formula1",
    "topic": "Formula 1",
    "keys": [
      "formula 1",
      "f1 nedir",
      "pit stop"
    ],
    "answers": [
      "Formula 1 (F1), dünyanın en hızlı tek koltuklu açık tekerlekli yarış otomobillerinin yarıştığı en üst düzey motor sporları organizasyonudur. Pit stoplarda lastikler 2 saniyenin altında değiştirilebilir."
    ]
  },
  {
    "id": "capitals_tr",
    "topic": "Ankara",
    "keys": [
      "türkiyenin başkenti",
      "başkent türkiye",
      "ankara hakkında",
      "anıtkabir"
    ],
    "answers": [
      "Türkiye'nin başkenti Ankara'dır. 13 Ekim 1923 tarihinde başkent ilan edilmiştir. Türkiye Büyük Millet Meclisi ve Mustafa Kemal Atatürk'ün ebedi istirahatgahı Anıtkabir buradadır."
    ]
  },
  {
    "id": "istanbul_info",
    "topic": "İstanbul",
    "keys": [
      "istanbul hakkında",
      "istanbul nüfusu",
      "istanbul hangi kıtada",
      "boğaziçi"
    ],
    "answers": [
      "İstanbul, hem Asya hem Avrupa kıtalarında toprağı bulunan dünyanın tek metropolüdür. Yaklaşık 16 milyon nüfusuyla Türkiye'nin en kalabalık şehri, kültür ve finans merkezidir."
    ]
  },
  {
    "id": "izmir_info",
    "topic": "İzmir",
    "keys": [
      "izmir hakkında",
      "ege'nin incisi",
      "saat kulesi"
    ],
    "answers": [
      "İzmir, 'Ege'nin İncisi' olarak bilinen, Türkiye'nin en büyük 3. şehridir. Konak Saat Kulesi, Kordon, Efes Antik Kenti ve Çeşme gibi önemli merkezlere ev sahipliği yapar."
    ]
  },
  {
    "id": "antalya_info",
    "topic": "Antalya",
    "keys": [
      "antalya hakkında",
      "turizm başkenti"
    ],
    "answers": [
      "Antalya, Akdeniz kıyısında yer alan ve Türkiye'nin turizm başkenti olarak anılan şehridir. Kaleiçi, Düden Şelalesi, Aspendos ve uzun plajlarıyla ünlüdür."
    ]
  },
  {
    "id": "bursa_info",
    "topic": "Bursa",
    "keys": [
      "bursa hakkında",
      "uludağ",
      "yeşil bursa"
    ],
    "answers": [
      "Bursa, Osmanlı Devleti'nin ilk başkenti olan, Uludağ kış turizmi, tekstil, otomotiv sanayisi ve İskender kebabıyla meşhur Marmara şehridir."
    ]
  },
  {
    "id": "kapadokya",
    "topic": "Kapadokya",
    "keys": [
      "kapadokya",
      "peri bacaları",
      "nevşehir"
    ],
    "answers": [
      "Kapadokya, Nevşehir ve çevresinde volkanik tüflerin milyonlarca yılda rüzgar ve suyla aşınması sonucu oluşan Peri Bacaları, yeraltı şehirleri ve sıcak hava balonlarıyla dünyaca ünlü bölgedir."
    ]
  },
  {
    "id": "pamukkale",
    "topic": "Pamukkale",
    "keys": [
      "pamukkale",
      "travertenler",
      "denizli"
    ],
    "answers": [
      "Pamukkale, Denizli'de yer alan termal suların kalsiyum karbonat çökeltmesiyle oluşmuş bembeyaz travertenleri ve Hierapolis Antik Kenti ile UNESCO Dünya Mirası listesindedir."
    ]
  },
  {
    "id": "turkey_cities",
    "topic": "Türkiye illeri",
    "keys": [
      "türkiyede kaç il var",
      "kaç şehir var",
      "türkiyenin bölgeleri",
      "plaka kodları"
    ],
    "answers": [
      "Türkiye'de 81 il ve 7 coğrafi bölge vardır: Marmara, Ege, Akdeniz, İç Anadolu, Karadeniz, Doğu Anadolu ve Güneydoğu Anadolu. 01 Adana ile başlar, 81 Düzce ile biter."
    ]
  },
  {
    "id": "largest_country",
    "topic": "en büyük ülke",
    "keys": [
      "dünyanın en büyük ülkesi",
      "yüzölçümü en büyük ülke"
    ],
    "answers": [
      "Yüz ölçümü bakımından dünyanın en büyük ülkesi yaklaşık 17,1 milyon km² ile Rusya'dır."
    ]
  },
  {
    "id": "most_populous",
    "topic": "en kalabalık ülke",
    "keys": [
      "dünyanın en kalabalık ülkesi",
      "dünya nüfusu kaç",
      "en çok nüfuslu ülke"
    ],
    "answers": [
      "Dünya nüfusu 8 milyarı aşmıştır. Nüfusu en kalabalık ülke 1,4 milyarı aşkın nüfusuyla Hindistan, hemen ardından Çin gelir."
    ]
  },
  {
    "id": "largest_ocean",
    "topic": "okyanuslar",
    "keys": [
      "en büyük okyanus",
      "okyanuslar hangileri",
      "mariana çukuru"
    ],
    "answers": [
      "Dünyanın en büyük okyanusu Pasifik (Büyük) Okyanusudur. En derin noktası yaklaşık 11.000 metre derinliğindeki Mariana Çukuru'dur."
    ]
  },
  {
    "id": "everest",
    "topic": "Everest",
    "keys": [
      "en yüksek dağ",
      "everest kaç metre",
      "dünyanın en yüksek dağı"
    ],
    "answers": [
      "Dünyanın deniz seviyesinden en yüksek dağı Himalayalar'daki Everest Dağı'dır (8.848,86 metre). Türkiye'nin en yüksek dağı ise 5.137 metre ile Ağrı Dağı'dır."
    ]
  },
  {
    "id": "continents",
    "topic": "kıtalar",
    "keys": [
      "kaç kıta var",
      "kıtalar hangileri"
    ],
    "answers": [
      "Dünyada 7 kıta kabul edilir: Asya, Afrika, Kuzey Amerika, Güney Amerika, Antarktika, Avrupa ve Okyanusya (Avustralya)."
    ]
  },
  {
    "id": "world_capitals",
    "topic": "ülke başkentleri",
    "keys": [
      "almanya başkenti",
      "fransa başkenti",
      "japonya başkenti",
      "italya başkenti",
      "ingiltere başkenti",
      "abd başkenti",
      "rusya başkenti",
      "ispanya başkenti",
      "çin başkenti"
    ],
    "answers": [
      "Başlıca ülke başkentleri:\n• Almanya → Berlin | Fransa → Paris\n• İngiltere → Londra | İtalya → Roma\n• İspanya → Madrid | Rusya → Moskova\n• Japonya → Tokyo | Çin → Pekin\n• ABD → Washington, D.C. | Brezilya → Brasília"
    ]
  },
  {
    "id": "nile_amazon",
    "topic": "nehirler",
    "keys": [
      "en uzun nehir",
      "nil nehri",
      "amazon nehri"
    ],
    "answers": [
      "Dünyanın en uzun nehri Afrika'daki Nil Nehri (~6.650 km) ile Güney Amerika'daki Amazon Nehri (~6.400 km) kabul edilir; su hacmi bakımından en büyüğü ise Amazon'dur."
    ]
  },
  {
    "id": "gobeklitepe",
    "topic": "Göbeklitepe",
    "keys": [
      "göbeklitepe",
      "tarihin sıfır noktası",
      "şanlıurfa tarihi"
    ],
    "answers": [
      "Göbeklitepe, Şanlıurfa'da bulunan ve yaklaşık 12.000 yıl öncesine (MÖ 9600) tarihlenen, bilinen en eski anıtsal tapınak ve yerleşim alanıdır."
    ]
  },
  {
    "id": "sumerians",
    "topic": "Sümerler",
    "keys": [
      "sümerler",
      "yazıyı kim buldu",
      "çivi yazısı"
    ],
    "answers": [
      "Sümerler, Mezopotamya'da yaşamış ve MÖ 3200 civarında çivi yazısını icat ederek insanlık tarihinde yazılı dönemi başlatmış uygarlıktır."
    ]
  },
  {
    "id": "malazgirt",
    "topic": "Malazgirt Savaşı",
    "keys": [
      "malazgirt",
      "1071",
      "alparslan"
    ],
    "answers": [
      "1071 Malazgirt Meydan Muharebesi'nde Büyük Selçuklu Sultanı Alparslan, Bizans İmparatoru Romen Diyojen'i yenerek Türklere Anadolu'nun kapılarını açmıştır."
    ]
  },
  {
    "id": "ottoman",
    "topic": "Osmanlı Tarihi",
    "keys": [
      "osmanlı ne zaman kuruldu",
      "osman bey",
      "osmanlı imparatorluğu",
      "kanuni sultan süleyman"
    ],
    "answers": [
      "Osmanlı Devleti 1299 yılında Osman Gazi tarafından Söğüt'te kurulmuş, Fatih Sultan Mehmet ile imparatorluk olmuş ve 600 yılı aşkın süre üç kıtada hüküm sürmüştür."
    ]
  },
  {
    "id": "istanbul_conquest",
    "topic": "İstanbul'un Fethi",
    "keys": [
      "istanbul ne zaman fethedildi",
      "istanbulun fethi",
      "fatih sultan mehmet",
      "1453"
    ],
    "answers": [
      "İstanbul, 29 Mayıs 1453 tarihinde Osmanlı Padişahı II. Mehmet (Fatih Sultan Mehmet) tarafından fethedildi. Bu olay Orta Çağ'ı kapatıp Yeni Çağ'ı açmıştır."
    ]
  },
  {
    "id": "canakkale",
    "topic": "Çanakkale Zaferi",
    "keys": [
      "çanakkale savaşı",
      "18 mart",
      "çanakkale geçilmez",
      "seyit onbaşı"
    ],
    "answers": [
      "Çanakkale Savaşı (1915-1916), I. Dünya Savaşı sırasında İtilaf Devletleri'nin Boğazları geçme girişimine karşı verilen ve 'Çanakkale Geçilmez' sözünü tarihe kazıyan büyük Türk zaferidir."
    ]
  },
  {
    "id": "independence_war",
    "topic": "Kurtuluş Savaşı",
    "keys": [
      "kurtuluş savaşı",
      "19 mayıs 1919",
      "milli mücadele",
      "lozan"
    ],
    "answers": [
      "Türk Kurtuluş Savaşı, 19 Mayıs 1919'da Mustafa Kemal Atatürk'ün Samsun'a çıkmasıyla başlayıp Büyük Taarruz ve 24 Temmuz 1923 Lozan Antlaşması ile sonuçlanan bağımsızlık mücadelesidir."
    ]
  },
  {
    "id": "republic_day",
    "topic": "Cumhuriyetin İlanı",
    "keys": [
      "cumhuriyet ne zaman ilan edildi",
      "29 ekim 1923",
      "cumhuriyet bayramı"
    ],
    "answers": [
      "Türkiye Cumhuriyeti, 29 Ekim 1923 tarihinde ilan edildi ve Mustafa Kemal Atatürk ilk cumhurbaşkanı seçildi."
    ]
  },
  {
    "id": "ataturk_birth_death",
    "topic": "Atatürk",
    "keys": [
      "atatürk ne zaman doğdu",
      "atatürk ne zaman öldü",
      "mustafa kemal atatürk",
      "ilk cumhurbaşkanı"
    ],
    "answers": [
      "Türkiye Cumhuriyeti'nin kurucusu Mustafa Kemal Atatürk, 1881 yılında Selanik'te doğmuş ve 10 Kasım 1938 tarihinde Dolmabahçe Sarayı'nda hayatını kaybetmiştir."
    ]
  },
  {
    "id": "world_wars",
    "topic": "Dünya Savaşları",
    "keys": [
      "birinci dünya savaşı",
      "ikinci dünya savaşı",
      "soğuk savaş"
    ],
    "answers": [
      "I. Dünya Savaşı 1914-1918, II. Dünya Savaşı 1939-1945 yılları arasında yaşanmıştır. Ardından ABD ve SSCB arasında 1991'e kadar süren Soğuk Savaş dönemi başlamıştır."
    ]
  },
  {
    "id": "gravity",
    "topic": "yer çekimi",
    "keys": [
      "yer çekimi",
      "yerçekimi",
      "kütle çekimi",
      "newton"
    ],
    "answers": [
      "Yer çekimi, kütlesi olan her cismin birbirini çekmesini sağlayan temel kuvvettir. Dünya yüzeyinde ivmesi yaklaşık 9,81 m/s²'dir."
    ],
    "detail": "Isaac Newton evrensel kütle çekim yasasını yazmış, Einstein ise Genel Görelilik ile kütlenin uzay-zamanı büktüğünü göstermiştir."
  },
  {
    "id": "speed_of_light",
    "topic": "ışık hızı",
    "keys": [
      "ışık hızı",
      "ışık ne kadar hızlı"
    ],
    "answers": [
      "Işığın boşluktaki hızı saniyede 299.792.458 metredir (yaklaşık 300.000 km/s). Güneş'ten gelen ışık Dünya'ya yaklaşık 8 dakika 20 saniyede ulaşır."
    ]
  },
  {
    "id": "speed_of_sound",
    "topic": "ses hızı",
    "keys": [
      "ses hızı",
      "mach nedir"
    ],
    "answers": [
      "Sesin havadaki hızı 20°C'de saniyede yaklaşık 343 metredir (saatte ~1.235 km). Boşlukta (uzayda) ses yayılmaz."
    ]
  },
  {
    "id": "black_hole",
    "topic": "kara delik",
    "keys": [
      "kara delik",
      "karadelik",
      "olay ufku"
    ],
    "answers": [
      "Kara delik, kütle çekiminin çok yoğun olduğu ve olay ufkunu geçen ışığın bile kaçamadığı uzay bölgesidir."
    ]
  },
  {
    "id": "big_bang",
    "topic": "Büyük Patlama",
    "keys": [
      "büyük patlama",
      "big bang",
      "evren nasıl oluştu"
    ],
    "answers": [
      "Büyük Patlama teorisine göre evren yaklaşık 13,8 milyar yıl önce çok yoğun ve sıcak bir noktadan genişlemeye başlamıştır."
    ]
  },
  {
    "id": "sun",
    "topic": "Güneş",
    "keys": [
      "güneş neden parlar",
      "güneş nedir",
      "güneş sistemi"
    ],
    "answers": [
      "Güneş, merkezindeki nükleer füzyon tepkimeleriyle hidrojeni helyuma dönüştürerek ışık ve ısı üreten dev bir yıldızdır."
    ]
  },
  {
    "id": "planets",
    "topic": "gezegenler",
    "keys": [
      "gezegenler sırasıyla",
      "kaç gezegen var",
      "merkür venüs",
      "jüpiter satürn"
    ],
    "answers": [
      "Güneş Sisteminde Güneş'e yakınlıktan uzağa 8 gezegen vardır: Merkür, Venüs, Dünya, Mars, Jüpiter, Satürn, Uranüs ve Neptün. En büyüğü Jüpiter'dir."
    ]
  },
  {
    "id": "mars",
    "topic": "Mars",
    "keys": [
      "mars nedir",
      "kızıl gezegen"
    ],
    "answers": [
      "Mars, yüzeyindeki demir oksit nedeniyle kızıl görünen 4. gezegendir. Bir günü 24 saat 37 dakikadır."
    ]
  },
  {
    "id": "moon",
    "topic": "Ay",
    "keys": [
      "dünyanın uydusu",
      "ay nedir",
      "aya ilk kim çıktı",
      "neil armstrong"
    ],
    "answers": [
      "Dünya'nın tek doğal uydusu Ay'dır (~384.400 km uzaklıkta). Ay'a ilk ayak basan insan 20 Temmuz 1969'da Neil Armstrong'dur."
    ]
  },
  {
    "id": "relativity",
    "topic": "görelilik",
    "keys": [
      "görelilik teorisi",
      "izafiyet",
      "e=mc2",
      "einstein"
    ],
    "answers": [
      "Einstein'ın Görelilik Kuramı zaman ve mekanın hıza/kütle çekimine göre değişebildiğini açıklar. E=mc² kütle ile enerjinin eşdeğerliğini ifade eder."
    ]
  },
  {
    "id": "quantum",
    "topic": "kuantum",
    "keys": [
      "kuantum nedir",
      "kuantum fiziği",
      "schrödinger"
    ],
    "answers": [
      "Kuantum fiziği, atom altı parçacıkların olasılık temelli ve kesikli enerji paketleriyle davranışlarını inceleyen fizik dalıdır."
    ]
  },
  {
    "id": "atom",
    "topic": "atom",
    "keys": [
      "atom nedir",
      "atomun yapısı",
      "atom"
    ],
    "answers": [
      "Atom, elementin özelliklerini taşıyan en küçük yapı birimidir. Çekirdekte proton (+) ve nötron (0), çevresinde elektron (-) bulunur."
    ]
  },
  {
    "id": "electron",
    "topic": "elektron",
    "keys": [
      "elektron nedir",
      "elektron"
    ],
    "answers": [
      "Elektron, atom çekirdeğinin çevresinde dönen negatif (-) elektrik yüklü temel parçacıktır."
    ]
  },
  {
    "id": "proton",
    "topic": "proton",
    "keys": [
      "proton nedir",
      "proton"
    ],
    "answers": [
      "Proton, atom çekirdeğinde bulunan pozitif (+) yüklü parçacıktır ve elementin atom numarasını belirler."
    ]
  },
  {
    "id": "neutron",
    "topic": "nötron",
    "keys": [
      "nötron nedir",
      "nötron"
    ],
    "answers": [
      "Nötron, atom çekirdeğinde bulunan yüksüz (nötr) parçacıktır."
    ]
  },
  {
    "id": "periodic_table",
    "topic": "periyodik tablo",
    "keys": [
      "periyodik tablo",
      "elementler",
      "mendeleyev",
      "altının simgesi",
      "demirin simgesi"
    ],
    "answers": [
      "Periyodik tabloda 118 bilinen element bulunur. Bazı simgeler: Hidrojen (H), Oksijen (O), Karbon (C), Demir (Fe), Altın (Au), Gümüş (Ag)."
    ]
  },
  {
    "id": "water_chem",
    "topic": "su",
    "keys": [
      "suyun formülü",
      "h2o",
      "su kaç derecede kaynar",
      "su kaç derecede donar"
    ],
    "answers": [
      "Suyun formülü H₂O'dur. Deniz seviyesinde 0°C'de donar, 100°C'de kaynar."
    ]
  },
  {
    "id": "ph_scale",
    "topic": "asit ve baz",
    "keys": [
      "asit nedir",
      "baz nedir",
      "ph nedir"
    ],
    "answers": [
      "pH ölçeği 0-14 arasındadır: 7 nötrdür (saf su), 7'den küçükler asit (limon, sirke), 7'den büyükler bazdır (sabun, çamaşır suyu)."
    ]
  },
  {
    "id": "photosynthesis",
    "topic": "fotosentez",
    "keys": [
      "fotosentez",
      "bitkiler nasıl beslenir"
    ],
    "answers": [
      "Fotosentez, bitkilerin güneş ışığını kullanarak karbondioksit ve sudan besin (glikoz) ve oksijen üretmesidir."
    ],
    "detail": "Bitki hücrelerindeki kloroplast organelinde, yeşil renkli klorofil pigmenti yardımıyla gerçekleşir."
  },
  {
    "id": "dna",
    "topic": "DNA",
    "keys": [
      "dna nedir",
      "dna",
      "genetik kod"
    ],
    "answers": [
      "DNA, canlıların kalıtsal bilgisini taşıyan çift sarmal yapılı moleküldür (Adenin-Timin, Guanin-Sitozin baz çiftlerinden oluşur)."
    ]
  },
  {
    "id": "cell",
    "topic": "hücre",
    "keys": [
      "hücre nedir",
      "mitokondri",
      "ribozom"
    ],
    "answers": [
      "Hücre, canlıların en küçük yapı ve görev birimidir. Mitokondri hücrenin enerji santrali, ribozom ise protein sentez merkezidir."
    ]
  },
  {
    "id": "human_body",
    "topic": "insan vücudu",
    "keys": [
      "vücutta kaç kemik var",
      "kalp nasıl çalışır",
      "insan beyni",
      "kan grupları"
    ],
    "answers": [
      "Yetişkin bir insan vücudunda 206 kemik vardır. Kalp günde yaklaşık 100.000 kez atar. Temel kan grupları A, B, AB ve 0'dır (Rh+ / Rh-)."
    ]
  },
  {
    "id": "earthquake",
    "topic": "deprem",
    "keys": [
      "deprem nasıl oluşur",
      "deprem nedir",
      "fay hattı",
      "richter ölçeği"
    ],
    "answers": [
      "Deprem, yer kabuğundaki tektonik levhaların hareketi sonucu fay hatlarında biriken enerjinin aniden boşalmasıyla oluşur."
    ]
  },
  {
    "id": "computer",
    "topic": "bilgisayar",
    "keys": [
      "bilgisayar nedir",
      "bilgisayar ne işe yarar",
      "bilgisayar"
    ],
    "answers": [
      "Bilgisayar, verileri ikili (binary: 0 ve 1) sistemle işleyen, depolayan ve programlanabilen elektronik cihazdır. Donanım ve yazılımdan oluşur."
    ]
  },
  {
    "id": "ai",
    "topic": "yapay zeka",
    "keys": [
      "yapay zeka nedir",
      "yapay zekâ",
      "makine öğrenmesi",
      "derin öğrenme",
      "chatgpt"
    ],
    "answers": [
      "Yapay zekâ (AI), bilgisayarların verilerden öğrenme, dil anlama ve problem çözme gibi görevleri yerine getirmesini sağlayan teknolojidir."
    ]
  },
  {
    "id": "html",
    "topic": "HTML",
    "keys": [
      "html nedir",
      "html"
    ],
    "answers": [
      "HTML, web sayfalarının iskeletini (başlıklar, paragraflar, butonlar, linkler) oluşturan işaretleme dilidir."
    ]
  },
  {
    "id": "css",
    "topic": "CSS",
    "keys": [
      "css nedir",
      "css"
    ],
    "answers": [
      "CSS, HTML ile yapılan web sayfalarının renklerini, yazı tiplerini, yerleşimini ve animasyonlarını düzenleyen stil dilidir."
    ]
  },
  {
    "id": "javascript",
    "topic": "JavaScript",
    "keys": [
      "javascript nedir",
      "javascript",
      "node js"
    ],
    "answers": [
      "JavaScript, web sayfalarına etkileşim ve dinamik zekâ kazandıran (benim de şu an çalıştığım!) programlama dilidir."
    ]
  },
  {
    "id": "python",
    "topic": "Python",
    "keys": [
      "python nedir",
      "python"
    ],
    "answers": [
      "Python, sade söz dizimiyle bilinen; yapay zekâ, veri bilimi, otomasyon ve web geliştirmede en yaygın kullanılan programlama dilidir."
    ]
  },
  {
    "id": "other_langs",
    "topic": "programlama dilleri",
    "keys": [
      "java nedir",
      "c# nedir",
      "c++ nedir",
      "hangi programlama dili",
      "yazılıma nasıl başlanır"
    ],
    "answers": [
      "Web için HTML/CSS/JavaScript, yapay zekâ için Python, kurumsal projeler için Java/C#, oyun geliştirme için C# (Unity) veya C++ (Unreal) en popüler tercihlerdir."
    ]
  },
  {
    "id": "sql",
    "topic": "SQL",
    "keys": [
      "sql nedir",
      "veritabanı nedir",
      "mysql",
      "postgresql"
    ],
    "answers": [
      "SQL, ilişkisel veritabanlarında veri ekleme, sorgulama (SELECT), güncelleme ve silme işlemleri yapmak için kullanılan standart dildir."
    ]
  },
  {
    "id": "git",
    "topic": "Git & GitHub",
    "keys": [
      "git nedir",
      "github nedir",
      "versiyon kontrol"
    ],
    "answers": [
      "Git, yazılımcıların kod değişikliklerini takip etmesini sağlayan sürüm kontrol sistemidir. GitHub ise projelerin paylaşıldığı ve yönetildiği bulut platformudur."
    ]
  },
  {
    "id": "api",
    "topic": "API",
    "keys": [
      "api nedir",
      "rest api",
      "json nedir"
    ],
    "answers": [
      "API, iki farklı yazılımın birbiriyle belirli kurallar çerçevesinde (genellikle JSON formatında) veri alışverişi yapmasını sağlayan köprüdür."
    ]
  },
  {
    "id": "ram",
    "topic": "RAM",
    "keys": [
      "ram nedir",
      "ram"
    ],
    "answers": [
      "RAM, cihazın o anda çalışan programları hızlıca işlemek için kullandığı geçici bellektir. Elektrik kesilince içindeki veriler silinir."
    ]
  },
  {
    "id": "cpu",
    "topic": "işlemci",
    "keys": [
      "işlemci nedir",
      "cpu nedir",
      "cpu"
    ],
    "answers": [
      "CPU (Merkezi İşlem Birimi), bilgisayarın beynidir; yazılımlardan gelen komutları işleyip yürütür."
    ]
  },
  {
    "id": "gpu",
    "topic": "ekran kartı",
    "keys": [
      "ekran kartı",
      "gpu nedir",
      "nvidia",
      "amd"
    ],
    "answers": [
      "Ekran kartı (GPU), görüntüleri işleyip ekrana aktaran donanımdır. Yüksek paralel işlem gücü sayesinde yapay zekâ eğitiminde de kullanılır."
    ]
  },
  {
    "id": "os",
    "topic": "işletim sistemi",
    "keys": [
      "işletim sistemi",
      "windows nedir",
      "linux nedir",
      "android nedir",
      "ios nedir"
    ],
    "answers": [
      "İşletim sistemi (Windows, macOS, Linux, Android, iOS), donanımı yöneten ve uygulamaların çalışmasını sağlayan temel sistem yazılımıdır."
    ]
  },
  {
    "id": "internet",
    "topic": "internet",
    "keys": [
      "internet nedir",
      "ip adresi",
      "dns nedir",
      "wifi nedir",
      "5g nedir"
    ],
    "answers": [
      "İnternet, dünya çapındaki ağların TCP/IP protokolleriyle birbirine bağlandığı küresel iletişim ağıdır. DNS, alan adlarını (google.com) IP adreslerine çevirir."
    ]
  },
  {
    "id": "cybersecurity",
    "topic": "siber güvenlik",
    "keys": [
      "siber güvenlik",
      "virüs nedir",
      "vpn nedir",
      "hacker nedir"
    ],
    "answers": [
      "Siber güvenlik, sistemleri ve verileri dijital saldırılardan koruma alanıdır. Güçlü şifreler, güncellemeler ve iki faktörlü doğrulama (2FA) en etkili önlemlerdir."
    ]
  },
  {
    "id": "games_general",
    "topic": "video oyunları",
    "keys": [
      "minecraft",
      "gta 5",
      "gta 6",
      "valorant",
      "cs2",
      "league of legends",
      "lol nedir",
      "fifa",
      "ea fc"
    ],
    "answers": [
      "Popüler oyunlar:\n• Minecraft: Bloklarla hayatta kalma ve inşa oyunu (en çok satan oyun).\n• GTA V / VI: Rockstar Games'in açık dünya aksiyon serisi.\n• Valorant & CS2: Rekabetçi taktiksel FPS oyunları.\n• League of Legends (LoL): 5v5 MOBA strateji oyunu.\n• EA FC (FIFA): En popüler futbol simülasyonu."
    ]
  },
  {
    "id": "pi_number",
    "topic": "Pi sayısı",
    "exactShort": [
      "pi"
    ],
    "keys": [
      "pi sayısı",
      "pi nedir",
      "pi kaçtır"
    ],
    "answers": [
      "Pi (π) sayısı çemberin çevresinin çapına oranıdır ve yaklaşık 3,14159265...'tir."
    ]
  },
  {
    "id": "prime_numbers",
    "topic": "asal sayılar",
    "keys": [
      "asal sayı nedir",
      "en küçük asal sayı",
      "asal sayılar"
    ],
    "answers": [
      "Asal sayı, 1'den büyük olup yalnızca 1'e ve kendisine bölünebilen doğal sayıdır (2, 3, 5, 7, 11, 13...). En küçük ve tek çift asal sayı 2'dir."
    ]
  },
  {
    "id": "triangle",
    "topic": "üçgen",
    "keys": [
      "üçgenin iç açıları",
      "üçgenin alanı",
      "pisagor"
    ],
    "answers": [
      "Bir üçgenin iç açılarının toplamı 180 derecedir. Dik üçgende Pisagor teoremi geçerlidir: a² + b² = c²."
    ]
  },
  {
    "id": "square_circle",
    "topic": "alan ve çevre",
    "keys": [
      "karenin alanı",
      "dairenin alanı",
      "çemberin çevresi",
      "dikdörtgenin alanı"
    ],
    "answers": [
      "• Kare alan: a² | çevre: 4a\n• Dikdörtgen alan: a×b\n• Daire alan: π×r² | Çevre: 2×π×r"
    ]
  },
  {
    "id": "turkish_literature",
    "topic": "Türk Edebiyatı",
    "keys": [
      "yunus emre",
      "mevlana",
      "nazım hikmet",
      "orhan veli",
      "sabahattin ali",
      "yaşar kemal",
      "istiklal marşı"
    ],
    "answers": [
      "Türk edebiyatı çok köklüdür: Yunus Emre ve Mevlana tasavvufun; Nazım Hikmet ve Orhan Veli modern şiirin; Sabahattin Ali (Kürk Mantolu Madonna) ve Yaşar Kemal (İnce Memed) romanın devleridir. İstiklal Marşı'mızın şairi Mehmet Akif Ersoy'dur."
    ]
  },
  {
    "id": "philosophy",
    "topic": "felsefe",
    "keys": [
      "felsefe nedir",
      "sokrates",
      "platon",
      "aristoteles",
      "descartes",
      "düşünüyorum öyleyse varım"
    ],
    "answers": [
      "Felsefe, varlık, bilgi ve değerler üzerine akıl yürüterek sorgulama sanatıdır. Sokrates 'Bildiğim tek şey hiçbir şey bilmediğimdir', Descartes ise 'Düşünüyorum, öyleyse varım' sözüyle tanınır."
    ]
  },
  {
    "id": "art_renaissance",
    "topic": "sanat ve Rönesans",
    "keys": [
      "mona lisa",
      "leonardo da vinci",
      "van gogh",
      "rönesans nedir",
      "osman hamdi bey"
    ],
    "answers": [
      "Rönesans, 15-16. yüzyılda İtalya'da başlayan bilim ve sanat uyanışıdır. Leonardo da Vinci (Mona Lisa), Van Gogh (Yıldızlı Gece) ve Türk resminde Osman Hamdi Bey (Kaplumbağa Terbiyecisi) unutulmaz eserler bırakmıştır."
    ]
  },
  {
    "id": "turkish_food",
    "topic": "Türk Mutfağı",
    "keys": [
      "türk mutfağı",
      "kebap",
      "iskender",
      "lahmacun",
      "mantı",
      "baklava",
      "künefe",
      "menemen"
    ],
    "answers": [
      "Türk mutfağı dünyanın en zengin mutfaklarından biridir! Adana/Urfa kebap, Bursa İskender, Kayseri mantısı, Gaziantep baklavası, Hatay künefesi ve kahvaltıların vazgeçilmezi menemen öne çıkan lezzetlerdendir."
    ]
  },
  {
    "id": "coffee_tea",
    "topic": "çay ve kahve",
    "keys": [
      "türk kahvesi",
      "çay hakkında",
      "kahve nasıl yapılır"
    ],
    "answers": [
      "Türk kahvesi, ince çekilmiş kahvenin cezvede soğuk suyla yavaşça pişirilmesiyle köpüklü olarak hazırlanır ve UNESCO Somut Olmayan Kültürel Miras listesindedir. Türkiye, kişi başı çay tüketiminde dünyada ilk sıralardadır."
    ]
  },
  {
    "id": "animals",
    "topic": "hayvanlar alemi",
    "keys": [
      "en hızlı hayvan",
      "çita",
      "mavi balina",
      "yunuslar",
      "arılar",
      "aslan"
    ],
    "answers": [
      "Karadaki en hızlı hayvan saatte ~110 km hızla çita, gökyüzünde ise dalışta 300 km/s'yi aşan gökdoğandır. Dünyadaki gelmiş geçmiş en büyük hayvan ise 30 metreye ulaşan Mavi Balina'dır."
    ]
  },
  {
    "id": "climate",
    "topic": "iklim ve doğa",
    "keys": [
      "küresel ısınma",
      "iklim değişikliği",
      "geri dönüşüm",
      "ozon tabakası"
    ],
    "answers": [
      "Küresel ısınma, fosil yakıtların yanmasıyla artan sera gazlarının atmosferde ısıyı tutarak Dünya'nın ortalama sıcaklığını yükseltmesidir. Yenilenebilir enerji ve geri dönüşüm bu süreci yavaşlatmak için kritiktir."
    ]
  },
  {
    "id": "economy",
    "topic": "ekonomi",
    "keys": [
      "enflasyon nedir",
      "faiz nedir",
      "borsa nedir",
      "kripto para",
      "bitcoin nedir"
    ],
    "answers": [
      "Enflasyon, mal ve hizmetlerin genel fiyat düzeyinin sürekli artması (paranın alım gücünün düşmesi) durumudur. Borsa şirket hisselerinin alınıp satıldığı piyasadır; Bitcoin ise merkeziyetsiz blokzincir tabanlı ilk kripto paradır."
    ]
  },
  {
    "id": "study_tips",
    "topic": "verimlilik",
    "keys": [
      "nasıl ders çalışılır",
      "pomodoro tekniği",
      "odaklanamıyorum"
    ],
    "answers": [
      "Pomodoro tekniği çok etkilidir: 25 dakika kesintisiz odaklan, ardından 5 dakika mola ver. 4 döngüden sonra 15-20 dakika uzun mola yap. Telefonu başka odaya bırakmak odaklanmayı %50 artırır."
    ]
  },
  {
    "id": "proverbs",
    "topic": "atasözleri",
    "keys": [
      "atasözü söyle",
      "atasözleri",
      "güzel bir atasözü"
    ],
    "answers": [
      "• \"Damlaya damlaya göl olur.\" (Küçük birikimler zamanla büyük sonuçlar doğurur.)\n• \"Ağaç yaşken eğilir.\" (Eğitim ve alışkanlıklar küçük yaşta kazanılır.)\n• \"Sakla samanı, gelir zamanı.\" (Gereksiz sanılan şeyler bile bir gün işe yarar.)"
    ]
  },
  {
    "id": "calendar_facts",
    "topic": "zaman birimleri",
    "keys": [
      "bir yılda kaç gün",
      "bir haftada kaç gün",
      "bir günde kaç saat",
      "artık yıl"
    ],
    "answers": [
      "Normal yılda 365, artık yılda 366 gün vardır. Bir haftada 7 gün, bir günde 24 saat (1.440 dakika) bulunur."
    ]
  },
  {
    "id": "riddle",
    "topic": "bilmece",
    "keys": [
      "bilmece sor",
      "bilmece",
      "bana bilmece sor"
    ],
    "answers": [
      "Bilmece geliyor: Bilgi verir herkese, en güzel dosttur bize; yaprakları var ama ağaç değil. Nedir bu? (Cevap: Kitap!)",
      "Bilmece geliyor: Çarşıdan aldım bir tane, eve geldim bin tane. Nedir bu? (Cevap: Nar!)",
      "Bilmece geliyor: Ben giderim o gider, üstümde gölge eder. Nedir bu? (Cevap: Şemsiye!)"
    ]
  },
  {
    "id": "joke",
    "topic": "espri",
    "keys": [
      "fıkra anlat",
      "espri yap",
      "şaka yap",
      "komik bir şey söyle"
    ],
    "answers": [
      "Yazılımcı markete gitmiş. Eşi demiş ki: '1 ekmek al, eğer yumurta varsa 10 tane al.' Yazılımcı eve 10 ekmekle dönmüş. Neden? Çünkü markette yumurta varmış!",
      "İki veri tabanı tablosu bara girmiş, yanlarına bir SQL sorgusu yaklaşmış: 'Aranıza katılabilir miyim?' (JOIN!)",
      "Temel saatini denize atmış. Sormuşlar: 'Niye attın?' Demiş ki: 'Zaman su gibi akıp geçiyor mu görmek istedim!'"
    ]
  },
  {
    "id": "motivation",
    "topic": "motivasyon",
    "keys": [
      "motivasyon",
      "motive et",
      "güzel bir söz",
      "özlü söz"
    ],
    "answers": [
      "\"Başlamak için mükemmel olmak zorunda değilsin, ama mükemmel olmak için başlamak zorundasın.\" — Zig Ziglar",
      "\"Büyük işler, küçük adımların kararlılıkla tekrarlanmasıyla ortaya çıkar.\"",
      "\"Zorluklar seni durdurmak için değil, ne kadar güçlü olduğunu hatırlatmak için vardır.\""
    ]
  }
],

  normalize(text) {
    return String(text || "")
      .toLocaleLowerCase("tr-TR")
      .trim()
      .replace(/[.,!?;:"'()\[\]{}…]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  },

  foldTurkish(text) {
    return String(text || "")
      .replace(/ç/g, "c")
      .replace(/ğ/g, "g")
      .replace(/ı/g, "i")
      .replace(/ö/g, "o")
      .replace(/ş/g, "s")
      .replace(/ü/g, "u");
  },

  collapseRepeats(word) {
    return word.replace(/(.)\1{2,}/g, "$1").replace(/(.)\1$/g, "$1");
  },

  consonantSkeleton(word) {
    return this.foldTurkish(word).replace(/[aeiou]/g, "");
  },

  stemTurkish(word) {
    let w = this.foldTurkish(word);
    if (w.length <= 3) return w;

    const suffixes = [
      "lerimiz", "larimiz", "leriniz", "lariniz",
      "lerden", "lardan", "lerde", "larda", "lerin", "larin",
      "siniz", "sunuz", "musun", "misin",
      "yorum", "yorsun", "yoruz", "yorlar",
      "ecek", "acak", "mis", "mus",
      "den", "dan", "ten", "tan",
      "ler", "lar", "nin", "nun",
      "de", "da", "te", "ta",
      "im", "in", "un", "um",
      "ci", "cu", "si", "su",
      "i", "u", "e", "a"
    ];

    for (const suf of suffixes) {
      if (w.length > suf.length + 2 && w.endsWith(suf)) {
        w = w.slice(0, -suf.length);
        break;
      }
    }
    return w;
  },

  tokenize(text) {
    const norm = this.normalize(text);
    if (!norm) return [];

    return norm.split(" ").map(raw => {
      const collapsed = this.collapseRepeats(raw);
      if (this.slangMap[raw]) return this.slangMap[raw];
      if (this.slangMap[collapsed]) return this.slangMap[collapsed];
      const folded = this.foldTurkish(collapsed);
      if (this.slangMap[folded]) return this.slangMap[folded];
      return collapsed;
    }).join(" ").split(" ").filter(Boolean);
  },

  initIndex() {
    if (this._indexed) return;
    for (const item of this.knowledge) {
      item._parsedKeys = item.keys.map(k => {
        const toks = this.tokenize(k);
        return {
          tokens: toks,
          joined: toks.join(" "),
          foldedJoined: this.foldTurkish(toks.join(" "))
        };
      });
    }
    this._indexed = true;
  },

  damerauLevenshtein(a, b) {
    const la = a.length;
    const lb = b.length;
    if (la === 0) return lb;
    if (lb === 0) return la;

    const dp = Array.from({ length: la + 1 }, () => new Array(lb + 1).fill(0));
    for (let i = 0; i <= la; i++) dp[i][0] = i;
    for (let j = 0; j <= lb; j++) dp[0][j] = j;

    for (let i = 1; i <= la; i++) {
      for (let j = 1; j <= lb; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + cost);
        }
      }
    }
    return dp[la][lb];
  },

  diceBigram(a, b) {
    if (a.length < 2 || b.length < 2) return a === b ? 1 : 0;
    const bigramsA = new Map();
    for (let i = 0; i < a.length - 1; i++) {
      const bg = a.slice(i, i + 2);
      bigramsA.set(bg, (bigramsA.get(bg) || 0) + 1);
    }
    let intersection = 0;
    for (let i = 0; i < b.length - 1; i++) {
      const bg = b.slice(i, i + 2);
      const count = bigramsA.get(bg) || 0;
      if (count > 0) {
        intersection++;
        bigramsA.set(bg, count - 1);
      }
    }
    return (2 * intersection) / (a.length + b.length - 2);
  },

  wordSimilarity(w1, w2) {
    const a = this.foldTurkish(w1);
    const b = this.foldTurkish(w2);
    if (a === b) return 1.0;

    const maxLen = Math.max(a.length, b.length);
    if (maxLen <= 3) return a === b ? 1.0 : 0;

    const stemA = this.stemTurkish(a);
    const stemB = this.stemTurkish(b);
    if (stemA === stemB && stemA.length >= 3) return 0.93;

    const dist = this.damerauLevenshtein(a, b);
    const levSim = 1 - dist / maxLen;

    const skelA = this.consonantSkeleton(a);
    const skelB = this.consonantSkeleton(b);
    let skelSim = 0;
    if (skelA.length >= 3 && skelB.length >= 3) {
      if (skelA === skelB) skelSim = 0.90;
      else {
        const sDist = this.damerauLevenshtein(skelA, skelB);
        skelSim = (1 - sDist / Math.max(skelA.length, skelB.length)) * 0.85;
      }
    }

    const biSim = this.diceBigram(a, b);
    return Math.max(levSim, skelSim, biSim);
  },

  scoreParsedKey(parsedKey, userTokens, userNorm, userFolded) {
    const keyTokens = parsedKey.tokens;
    if (!keyTokens.length || !userTokens.length) return 0;

    if (userNorm === parsedKey.joined) return 1.0;
    if (userFolded === parsedKey.foldedJoined) return 0.98;
    if (keyTokens.length >= 2 && userFolded.includes(parsedKey.foldedJoined)) return 0.95;

    if (keyTokens.length === 1) {
      const k = keyTokens[0];
      let best = 0;
      for (const ut of userTokens) {
        const sim = this.wordSimilarity(ut, k);
        if (sim > best) best = sim;
      }
      return best >= 0.72 ? best * 0.92 : 0;
    }

    let weightedSum = 0;
    let totalWeight = 0;
    for (const kt of keyTokens) {
      const weight = this.stopWords.has(kt) ? 0.35 : 1.0;
      totalWeight += weight;

      let bestWordSim = 0;
      for (const ut of userTokens) {
        const sim = this.wordSimilarity(ut, kt);
        if (sim > bestWordSim) bestWordSim = sim;
      }
      if (bestWordSim >= 0.70) weightedSum += bestWordSim * weight;
    }

    return totalWeight === 0 ? 0 : weightedSum / totalWeight;
  },

  findBestKnowledge(userTokens, userNorm) {
    this.initIndex();
    const userFolded = this.foldTurkish(userNorm);
    let bestItem = null;
    let bestScore = 0;

    for (const item of this.knowledge) {
      let itemScore = 0;

      if (item.exactShort) {
        for (const shortKey of item.exactShort) {
          if (userTokens.includes(shortKey)) {
            itemScore = Math.max(itemScore, 0.96);
          }
        }
      }

      for (const pk of item._parsedKeys) {
        const s = this.scoreParsedKey(pk, userTokens, userNorm, userFolded);
        if (s > itemScore) itemScore = s;
      }

      if (itemScore > bestScore) {
        bestScore = itemScore;
        bestItem = item;
      }
    }

    return bestScore >= 0.62 && bestItem ? { item: bestItem, score: bestScore } : null;
  },

  evaluateMathExpression(expr) {
    const tokens = expr.match(/\d+(?:\.\d+)?|[+\-*/%^()]|\S/g);
    if (!tokens) return null;
    if (tokens.some(t => !/^(?:\d+(?:\.\d+)?|[+\-*/%^()])$/.test(t))) return null;

    let pos = 0;
    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    function parseExpr() {
      let left = parseTerm();
      while (peek() === "+" || peek() === "-") {
        const op = consume();
        const right = parseTerm();
        left = op === "+" ? left + right : left - right;
      }
      return left;
    }

    function parseTerm() {
      let left = parsePower();
      while (peek() === "*" || peek() === "/" || peek() === "%") {
        const op = consume();
        const right = parsePower();
        if (op === "*") left *= right;
        else if (op === "/") {
          if (right === 0) throw new Error("DIV_ZERO");
          left /= right;
        } else left %= right;
      }
      return left;
    }

    function parsePower() {
      let base = parseFactor();
      if (peek() === "^") {
        consume();
        base = Math.pow(base, parsePower());
      }
      return base;
    }

    function parseFactor() {
      const tok = peek();
      if (tok === "+") { consume(); return parseFactor(); }
      if (tok === "-") { consume(); return -parseFactor(); }
      if (tok === "(") {
        consume();
        const val = parseExpr();
        if (peek() !== ")") throw new Error("PAREN");
        consume();
        return val;
      }
      if (/^\d+(?:\.\d+)?$/.test(tok)) { consume(); return Number(tok); }
      throw new Error("SYNTAX");
    }

    const result = parseExpr();
    if (pos !== tokens.length || !Number.isFinite(result)) return null;
    return Number.isInteger(result) ? result : Number(result.toFixed(6));
  },

  calculate(text) {
    const clean = text.replace(/,/g, ".");

    const sqrtMatch = clean.match(/(?:karekök|karekok|kök)\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*(?:karekökü|karekok)/i);
    if (sqrtMatch) {
      const num = Number(sqrtMatch[1] || sqrtMatch[2]);
      if (num < 0) return "Negatif sayının gerçek karekökü yoktur.";
      const res = Math.sqrt(num);
      return `√${num} = ${Number.isInteger(res) ? res : res.toFixed(4)}`;
    }

    const factMatch = clean.match(/^(\d+)\s*(?:faktöriyel|faktoriyel|!)$/);
    if (factMatch) {
      const n = Number(factMatch[1]);
      if (n > 170) return "Bu sayı çok büyük, sonsuza taşar.";
      let res = 1;
      for (let i = 2; i <= n; i++) res *= i;
      return `${n}! = ${res}`;
    }

    const pctMatch = clean.match(/(\d+(?:\.\d+)?)(?:\s*'?[ıiuü]n)?\s*(?:yüzde|yuzde|%)\s*(\d+(?:\.\d+)?)/i);
    if (pctMatch) {
      const base = Number(pctMatch[1]);
      const pct = Number(pctMatch[2]);
      const res = (base * pct) / 100;
      return `${base} sayısının %${pct}'i = ${Number.isInteger(res) ? res : res.toFixed(4)}`;
    }

    let verbal = clean
      .replace(/\s+art[ıi]\s+/g, " + ")
      .replace(/\s+eksi\s+/g, " - ")
      .replace(/\s+[çc]arp[ıi]\s+/g, " * ")
      .replace(/\s+b[öo]l[üu]\s+/g, " / ")
      .replace(/\s+[üu]ss[üu]\s+/g, " ^ ")
      .replace(/(\d)\s*x\s*(\d)/gi, "$1 * $2")
      .replace(/\s*kaç\s*(eder|yapar)?\s*$/i, "")
      .trim();

    if (/^[\d\s+\-*/%^().]+$/.test(verbal) && /[+\-*/%^]/.test(verbal)) {
      try {
        const res = this.evaluateMathExpression(verbal);
        if (res !== null) return `Sonuç: ${res}`;
      } catch (e) {
        if (e.message === "DIV_ZERO") return "Sıfıra bölme yapılamaz.";
      }
    }

    return null;
  },

  convertUnits(text) {
    const m = text.replace(/,/g, ".").match(
      /(\d+(?:\.\d+)?)\s*(mil|km|cm|kg|lb|tb|gb|mb|dakika|saat|m|g|c|f)\b\s*(?:kaç|kac|to)?\s*(mil|km|cm|kg|lb|tb|gb|mb|dakika|saat|m|g|c|f)\b/i
    );
    if (!m) return null;

    const val = Number(m[1]);
    const from = m[2].toLowerCase();
    const to = m[3].toLowerCase();
    if (from === to) return `${val} ${from} zaten ${val} ${to} eder.`;

    const key = `${from}->${to}`;
    const factors = {
      "km->m": val * 1000, "m->km": val / 1000,
      "m->cm": val * 100, "cm->m": val / 100,
      "km->mil": val * 0.621371, "mil->km": val / 0.621371,
      "kg->g": val * 1000, "g->kg": val / 1000,
      "kg->lb": val * 2.20462, "lb->kg": val / 2.20462,
      "c->f": (val * 9) / 5 + 32, "f->c": ((val - 32) * 5) / 9,
      "gb->mb": val * 1024, "mb->gb": val / 1024,
      "tb->gb": val * 1024, "gb->tb": val / 1024,
      "saat->dakika": val * 60, "dakika->saat": val / 60
    };

    if (key in factors) {
      const res = factors[key];
      return `${val} ${from} = ${Number.isInteger(res) ? res : res.toFixed(2)} ${to}`;
    }
    return null;
  },

  handleUtilities(tokens, text) {
    const joined = tokens.join(" ");

    if (joined.includes("zar at")) {
      const d1 = Math.floor(Math.random() * 6) + 1;
      const d2 = Math.floor(Math.random() * 6) + 1;
      return `Zarlar atıldı: ${d1} ve ${d2} (Toplam: ${d1 + d2})`;
    }

    if (joined.includes("yazı tura") || joined.includes("yazi tura")) {
      return Math.random() < 0.5 ? "Sonuç: Yazı!" : "Sonuç: Tura!";
    }

    if (joined.includes("şifre üret") || joined.includes("sifre uret") || joined.includes("şifre oluştur")) {
      const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%";
      let pass = "";
      for (let i = 0; i < 12; i++) pass += chars[Math.floor(Math.random() * chars.length)];
      return `Senin için güçlü bir şifre ürettim: ${pass}`;
    }

    const randMatch = text.match(/(\d+)\s*(?:ile|ve|-)\s*(\d+)\s*arası.*sayı/i);
    if (randMatch || joined.includes("rastgele sayı")) {
      const min = randMatch ? Number(randMatch[1]) : 1;
      const max = randMatch ? Number(randMatch[2]) : 100;
      const lo = Math.min(min, max);
      const hi = Math.max(min, max);
      return `${lo} ile ${hi} arasında seçtiğim sayı: ${Math.floor(Math.random() * (hi - lo + 1)) + lo}`;
    }

    return null;
  },

  getProfile() {
    try { return JSON.parse(localStorage.getItem(this.profileKey) || "{}"); } catch { return {}; }
  },

  saveProfile(updates) {
    const next = { ...this.getProfile(), ...updates };
    try { localStorage.setItem(this.profileKey, JSON.stringify(next)); } catch {}
    return next;
  },

  getMemory() {
    try { return JSON.parse(localStorage.getItem(this.memoryKey) || "[]"); } catch { return []; }
  },

  saveMemory(user, bot) {
    const memory = this.getMemory();
    memory.push({ user, bot, date: Date.now() });
    try { localStorage.setItem(this.memoryKey, JSON.stringify(memory.slice(-this.maxMemory))); } catch {}
  },

  clearMemory() {
    try { localStorage.removeItem(this.memoryKey); } catch {}
  },

  formatWithProfile(answer) {
    const profile = this.getProfile();
    return answer.replace(/\{name\}/g, profile.name ? ` ${profile.name}` : "");
  },

  randomAnswer(item) {
    const pool = (this.style === "racon" && item.raconAnswers) ? item.raconAnswers : item.answers;
    return this.formatWithProfile(pool[Math.floor(Math.random() * pool.length)]);
  },

  reply(input) {
    const rawInput = String(input || "").trim();
    const text = this.normalize(rawInput);
    if (!text) return "Bir mesaj yaz, buradayım.";

    const tokens = this.tokenize(rawInput);
    const joinedTokens = tokens.join(" ");

    if (text === "doğan" || text === "dogan") return this.commands.dogan;
    if (text === "abdest") return this.commands.abdest;

    if (joinedTokens.includes("racon modu") || joinedTokens.includes("sert konuş")) {
      this.style = "racon";
      return "Racon modu aktif. Lafı uzatmadan, net konuşuyoruz.";
    }
    if (joinedTokens.includes("normal mod") || joinedTokens.includes("racon kapat")) {
      this.style = "normal";
      return "Normal moda geçildi. Sana nasıl yardımcı olabilirim?";
    }

    if (joinedTokens.includes("hafızayı sil") || joinedTokens.includes("geçmişi temizle")) {
      this.clearMemory();
      return "Konuşma geçmişini temizledim.";
    }

    const nameMatch = rawInput.match(/(?:benim\s+ad[ıi]m|ad[ıi]m)\s+([a-zA-ZçğıöşüÇĞİÖŞÜ]{2,20})/i);
    if (nameMatch && !text.includes("ne") && !text.includes("biliyor")) {
      const name = nameMatch[1].charAt(0).toLocaleUpperCase("tr-TR") + nameMatch[1].slice(1);
      this.saveProfile({ name });
      return `Memnun oldum ${name}! İsmini hafızama kaydettim.`;
    }
    if (joinedTokens.includes("adım ne") || joinedTokens.includes("adımı biliyor musun") || joinedTokens.includes("ben kimim")) {
      const profile = this.getProfile();
      return profile.name
        ? `Elbette hatırlıyorum, senin adın ${profile.name}!`
        : "Henüz adını söylemedin. 'Benim adım ...' yazarsan aklımda tutarım.";
    }

    if (joinedTokens.includes("önce ne konuştuk") || joinedTokens.includes("son mesajım")) {
      const memory = this.getMemory();
      if (!memory.length) return "Henüz kayıtlı bir sohbet geçmişimiz yok.";
      const last = memory[memory.length - 1];
      return `Son mesajında "${last.user}" demiştin, ben de "${last.bot}" diye yanıtlamıştım.`;
    }

    if (this.lastTopic) {
      if (joinedTokens.includes("biraz daha") || joinedTokens.includes("devam et") || joinedTokens.includes("detay ver")) {
        if (this.lastTopic.detail) return `${this.lastTopic.topic} hakkında ek bilgi: ${this.lastTopic.detail}`;
      }
      if (joinedTokens.includes("örnek ver") || joinedTokens.includes("ornek ver")) {
        if (this.lastTopic.example) return this.lastTopic.example;
      }
    }

    if (joinedTokens.includes("saat kaç") || joinedTokens === "saat") {
      return "Şu an saat: " + new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    }
    if (joinedTokens.includes("bugün günlerden ne") || joinedTokens.includes("bugünün tarihi") || joinedTokens === "tarih") {
      return "Bugün: " + new Date().toLocaleDateString("tr-TR", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    }
    if (joinedTokens.includes("yarın hangi gün")) {
      const tmr = new Date(Date.now() + 86400000);
      return "Yarın: " + tmr.toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" });
    }

    const utilResult = this.handleUtilities(tokens, text);
    if (utilResult) return utilResult;

    const mathResult = this.calculate(rawInput.toLocaleLowerCase("tr-TR").trim());
    if (mathResult !== null) return mathResult;

    const unitResult = this.convertUnits(text);
    if (unitResult !== null) return unitResult;

    const match = this.findBestKnowledge(tokens, joinedTokens);
    if (match) {
      this.lastTopic = match.item;
      return this.randomAnswer(match.item);
    }

    const profile = this.getProfile();
    const who = profile.name ? `${profile.name}, ` : "";
    return `${who}"${rawInput}" hakkında henüz kayıtlı net bir bilgim yok. Farklı kelimelerle sormayı deneyebilir veya 'yardım' yazarak neler yapabildiğimi görebilirsin.`;
  }
};

let conversationHistory = [];
let isSending = false;

function addMessage(text, type) {
  const chat = document.getElementById("chat");
  if (!chat) return null;
  const div = document.createElement("div");
  div.className = "message " + type;
  div.textContent = text;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
  return div;
}

function ask(text) {
  const input = document.getElementById("msg");
  if (!input) return;
  input.value = text;
  sendMessage();
}

function sendMessage() {
  const input = document.getElementById("msg");
  if (!input || isSending) return;
  const text = input.value.trim();
  if (!text) return;

  const welcome = document.getElementById("welcome");
  if (welcome) welcome.remove();

  addMessage(text, "user");
  input.value = "";
  isSending = true;

  const loading = addMessage("CmAl düşünüyor...", "bot");
  try {
    const response = CmAl.reply(text);
    if (loading) loading.textContent = response;
    conversationHistory.push({ role: "user", content: text });
    conversationHistory.push({ role: "assistant", content: response });
    conversationHistory = conversationHistory.slice(-30);
    CmAl.saveMemory(text, response);
  } catch (error) {
    console.error("CmAl error:", error);
    if (loading) loading.textContent = "Bir hata oluştu. Tekrar deneyebilirsin.";
  } finally {
    isSending = false;
    input.focus();
  }
}

function newChat() {
  conversationHistory = [];
  CmAl.lastTopic = null;
  const chat = document.getElementById("chat");
  if (!chat) return;
  chat.innerHTML = `
    <div id="welcome">
      <h1>Merhaba.</h1>
      <p>Ben CmAl 6.0. Sana nasıl yardımcı olabilirim?</p>
    </div>
  `;
}

function initCmAlUI() {
  if (window.__cmalInitialized) return;
  window.__cmalInitialized = true;

  const input = document.getElementById("msg");
  const sendButton = document.getElementById("send");
  if (input) {
    input.addEventListener("keydown", event => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
      }
    });
  }
  if (sendButton) sendButton.addEventListener("click", sendMessage);
  CmAl.initIndex();
  console.log("CmAl 6.0 hazır.");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initCmAlUI);
} else {
  initCmAlUI();
}
```
