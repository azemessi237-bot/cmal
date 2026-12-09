
/* =====================================================
   CmAl 5.0 - OFFLINE CHAT ENGINE
   Single file: script.js
   No API - No Puter - No external AI
===================================================== */

"use strict";

// =====================================================
// CONFIGURATION
// =====================================================

const CmAl = {
  version: "5.0",
  name: "CmAl",
  style: "racon",
  memoryKey: "cmal_conversation_memory_v5",
  maxMemory: 30,

  commands: {
    dogan: "OOOO Naber Kardeşim!",
    abdest: "Vücuda Giren Orucu Bozar Vücuttan Çıkan Abdesti Bozar Abdestsizler Orucumuzu Bozdu"
  },

  // =================================================
  // KNOWLEDGE DATABASE
  // =================================================

  knowledge: [

    // SELAMLAŞMA
    {
      keys: ["selam", "merhaba", "selamünaleyküm", "sa", "hey"],
      answers: [
        "Aleykümselam! Nasılsın?",
        "Selam! CmAl burada.",
        "OOO selam! Ne konuşuyoruz?"
      ]
    },
    {
      keys: ["aleykümselam", "as"],
      answers: ["Eyvallah, hoş geldin!"]
    },
    {
      keys: ["günaydın"],
      answers: ["Günaydın! Güzel bir gün olsun."]
    },
    {
      keys: ["iyi geceler"],
      answers: ["İyi geceler!"]
    },

    // GÜNLÜK SOHBET
    {
      keys: ["nasılsın", "naber", "ne haber"],
      answers: [
        "İyidir, CmAl görev başında. Senden naber?",
        "Sistemler çalışıyor. Sen nasılsın?",
        "İyiyim, anlat bakalım."
      ]
    },
    {
      keys: ["ne yapıyorsun", "napıyorsun"],
      answers: [
        "Buradayım, mesajlarını bekliyorum.",
        "CmAl sistemleri çalışıyor. Sen ne yapıyorsun?"
      ]
    },
    {
      keys: ["sıkıldım", "canım sıkılıyor"],
      answers: [
        "Bir konu açalım. Bilim, tarih veya teknoloji?",
        "Hadi biraz sohbet edelim. Aklında ne var?"
      ]
    },
    {
      keys: ["teşekkürler", "teşekkür ederim", "sağ ol", "eyvallah"],
      answers: ["Rica ederim!", "Eyvallah, her zaman."]
    },
    {
      keys: ["görüşürüz", "hoşça kal", "bay bay"],
      answers: ["Görüşürüz!", "Kendine iyi bak."]
    },
    {
      keys: ["özür dilerim", "pardon"],
      answers: ["Sorun değil, devam edelim."]
    },

    // CmAl KİMLİĞİ
    {
      keys: ["adın ne", "ismin ne", "kimsin"],
      answers: ["Ben CmAl. Çevrimdışı çalışan kural tabanlı bir sohbet asistanıyım."]
    },
    {
      keys: ["kim yaptı", "seni kim geliştirdi"],
      answers: ["CmAl projesinin geliştiricisi tarafından hazırlandım."]
    },
    {
      keys: ["kaç yaşındasın"],
      answers: ["Ben bir yazılımım. İnsanlar gibi yaşım yok."]
    },
    {
      keys: ["hangi sürüm", "versiyonun ne"],
      answers: ["CmAl 5.0 kullanıyorsun."]
    },
    {
      keys: ["gerçek misin", "robot musun"],
      answers: ["Ben bir yazılım asistanıyım. İnsan değilim."]
    },
    {
      keys: ["internetin var mı", "internete bağlı mısın"],
      answers: ["Hayır. Bu sürüm internet veya harici API kullanmıyor."]
    },
    {
      keys: ["nasıl çalışıyorsun", "çalışma mantığın"],
      answers: ["Mesajındaki kelimeleri bilgi tabanımdaki kurallarla karşılaştırıyorum."]
    },

    // BİLİM
    {
      keys: ["yer çekimi", "yerçekimi"],
      answers: ["Yer çekimi, kütlelerin birbirini çekmesini sağlayan temel fiziksel etkileşimdir."]
    },
    {
      keys: ["ışık hızı"],
      answers: ["Işığın boşluktaki hızı yaklaşık saniyede 299.792 kilometredir."]
    },
    {
      keys: ["atom nedir", "atom"],
      answers: ["Atom, kimyasal elementlerin özelliklerini taşıyan en küçük yapı birimidir."]
    },
    {
      keys: ["elektron nedir", "elektron"],
      answers: ["Elektron, negatif elektrik yüküne sahip temel parçacıklardan biridir."]
    },
    {
      keys: ["proton nedir", "proton"],
      answers: ["Proton, atom çekirdeğinde bulunan pozitif yüklü parçacıktır."]
    },
    {
      keys: ["nötron nedir", "nötron"],
      answers: ["Nötron, atom çekirdeğinde bulunan yüksüz parçacıktır."]
    },
    {
      keys: ["fotosentez"],
      answers: ["Fotosentez, bitkilerin ışık enerjisini kullanarak besin üretmesidir."]
    },
    {
      keys: ["dna nedir", "dna"],
      answers: ["DNA, canlıların kalıtsal bilgilerinin büyük bölümünü taşıyan moleküldür."]
    },
    {
      keys: ["kara delik"],
      answers: ["Kara delik, kütle çekiminin çok güçlü olduğu ve ışığın bile kaçamadığı uzay bölgesidir."]
    },
    {
      keys: ["güneş neden parlar"],
      answers: ["Güneş, çekirdeğindeki nükleer füzyon tepkimeleri sayesinde enerji üretir."]
    },
    {
      keys: ["deprem nasıl oluşur"],
      answers: ["Depremler, yer kabuğundaki faylarda biriken enerjinin aniden açığa çıkmasıyla oluşabilir."]
    },
    {
      keys: ["ses hızı"],
      answers: ["Sesin havadaki hızı sıcaklığa bağlıdır; 20°C civarında yaklaşık 343 m/s'dir."]
    },

    // COĞRAFYA
    {
      keys: ["dünyanın en büyük ülkesi"],
      answers: ["Yüz ölçümü bakımından dünyanın en büyük ülkesi Rusya'dır."]
    },
    {
      keys: ["en büyük okyanus"],
      answers: ["Dünyanın en büyük okyanusu Pasifik Okyanusu'dur."]
    },
    {
      keys: ["başkent türkiye", "türkiyenin başkenti"],
      answers: ["Türkiye'nin başkenti Ankara'dır."]
    },
    {
      keys: ["başkent almanya"],
      answers: ["Almanya'nın başkenti Berlin'dir."]
    },
    {
      keys: ["başkent fransa"],
      answers: ["Fransa'nın başkenti Paris'tir."]
    },
    {
      keys: ["başkent japonya"],
      answers: ["Japonya'nın başkenti Tokyo'dur."]
    },
    {
      keys: ["başkent italya"],
      answers: ["İtalya'nın başkenti Roma'dır."]
    },
    {
      keys: ["başkent brezilya"],
      answers: ["Brezilya'nın başkenti Brasília'dır."]
    },
    {
      keys: ["en yüksek dağ"],
      answers: ["Dünyanın deniz seviyesinden en yüksek dağı Everest'tir."]
    },
    {
      keys: ["kaç kıta var"],
      answers: ["Genellikle yedi kıta kabul edilir."]
    },

    // TARİH
    {
      keys: ["istanbul ne zaman fethedildi", "istanbulun fethi"],
      answers: ["İstanbul, 29 Mayıs 1453 tarihinde Osmanlı Padişahı II. Mehmet tarafından fethedildi."]
    },
    {
      keys: ["cumhuriyet ne zaman ilan edildi"],
      answers: ["Türkiye Cumhuriyeti 29 Ekim 1923 tarihinde ilan edildi."]
    },
    {
      keys: ["atatürk ne zaman doğdu"],
      answers: ["Mustafa Kemal Atatürk 1881 yılında Selanik'te doğdu."]
    },
    {
      keys: ["atatürk ne zaman öldü"],
      answers: ["Mustafa Kemal Atatürk 10 Kasım 1938 tarihinde hayatını kaybetti."]
    },
    {
      keys: ["kurtuluş savaşı"],
      answers: ["Türk Kurtuluş Savaşı, 1919-1922 yılları arasında yürütülen bağımsızlık mücadelesidir."]
    },
    {
      keys: ["osmanlı ne zaman kuruldu"],
      answers: ["Osmanlı Beyliği geleneksel kabulde 1299 yılında kurulmuş sayılır."]
    },
    {
      keys: ["ilk cumhurbaşkanı"],
      answers: ["Türkiye Cumhuriyeti'nin ilk cumhurbaşkanı Mustafa Kemal Atatürk'tür."]
    },

    // TEKNOLOJİ
    {
      keys: ["yapay zeka nedir"],
      answers: ["Yapay zekâ, bilgisayar sistemlerinin öğrenme, tahmin ve problem çözme gibi görevleri yerine getirmesini sağlayan teknolojiler bütünüdür."]
    },
    {
      keys: ["html nedir", "html"],
      answers: ["HTML, web sayfalarının yapısını oluşturmak için kullanılan işaretleme dilidir."]
    },
    {
      keys: ["css nedir", "css"],
      answers: ["CSS, web sayfalarının görünümünü ve tasarımını düzenler."]
    },
    {
      keys: ["javascript nedir", "javascript"],
      answers: ["JavaScript, web sayfalarına etkileşim kazandıran programlama dilidir."]
    },
    {
      keys: ["python nedir", "python"],
      answers: ["Python, okunabilir sözdizimiyle bilinen genel amaçlı bir programlama dilidir."]
    },
    {
      keys: ["android nedir"],
      answers: ["Android, Google tarafından geliştirilen mobil işletim sistemidir."]
    },
    {
      keys: ["işletim sistemi"],
      answers: ["İşletim sistemi, bilgisayarın donanımını ve yazılımlarını yöneten temel sistem yazılımıdır."]
    },
    {
      keys: ["ram nedir", "ram"],
      answers: ["RAM, cihazın çalışırken kullandığı geçici bellektir."]
    },
    {
      keys: ["işlemci nedir", "cpu"],
      answers: ["CPU, bilgisayarın komutları işleyen temel işlem birimidir."]
    },
    {
      keys: ["ekran kartı"],
      answers: ["Ekran kartı, görüntülerin işlenmesini ve ekrana aktarılmasını sağlar."]
    },
    {
      keys: ["internet nedir"],
      answers: ["İnternet, dünya çapında birbirine bağlı ağlardan oluşan küresel iletişim sistemidir."]
    },

    // MATEMATİK
    {
      keys: ["pi sayısı", "pi nedir"],
      answers: ["Pi sayısı yaklaşık 3,14159265'tir."]
    },
    {
      keys: ["asal sayı nedir"],
      answers: ["Asal sayı, 1'den büyük ve yalnızca 1'e ve kendisine bölünebilen doğal sayıdır."]
    },
    {
      keys: ["üçgenin iç açıları"],
      answers: ["Bir üçgenin iç açılarının toplamı 180 derecedir."]
    },
    {
      keys: ["karenin alanı"],
      answers: ["Karenin alanı bir kenar uzunluğunun kendisiyle çarpılmasıyla bulunur."]
    },

    // GENEL KÜLTÜR
    {
      keys: ["dünyanın uydusu"],
      answers: ["Dünya'nın doğal uydusu Ay'dır."]
    },
    {
      keys: ["bir yılda kaç gün"],
      answers: ["Normal yılda 365, artık yılda 366 gün vardır."]
    },
    {
      keys: ["bir haftada kaç gün"],
      answers: ["Bir haftada 7 gün vardır."]
    },
    {
      keys: ["bir günde kaç saat"],
      answers: ["Bir günde 24 saat vardır."]
    },
    {
      keys: ["su kaç derecede kaynar"],
      answers: ["Deniz seviyesinde saf su yaklaşık 100°C'de kaynar."]
    },
    {
      keys: ["su kaç derecede donar"],
      answers: ["Normal atmosfer basıncında saf su 0°C'de donar."]
    },

    // RACON MODU
    {
      keys: ["racon modu", "sert konuş"],
      answers: ["Racon modu aktif. Lafı uzatmadan konuşalım."]
    },
    {
      keys: ["saçmalama", "mal mısın"],
      answers: ["Sakin ol. Ne istediğini açıkça yaz, bakalım."]
    },
    {
      keys: ["boş yapma"],
      answers: ["Tamam, doğrudan konuya geçelim."]
    },
    {
      keys: ["kral", "adamsın"],
      answers: ["Eyvallah, devam edelim."]
    }
  ],

  // =================================================
  // TEXT NORMALIZATION
  // =================================================

  normalize(text) {
    return String(text)
      .toLocaleLowerCase("tr-TR")
      .trim()
      .replace(/[.,!?;:]/g, "")
      .replace(/\s+/g, " ");
  },

  // =================================================
  // RANDOM ANSWER
  // =================================================

  randomAnswer(answers) {
    return answers[Math.floor(Math.random() * answers.length)];
  },

  // =================================================
  // CALCULATOR
  // =================================================

  calculate(text) {
    const match = text.match(
      /^(-?\d+(?:[.,]\d+)?)\s*([+\-*/x])\s*(-?\d+(?:[.,]\d+)?)$/
    );

    if (!match) return null;

    const a = Number(match[1].replace(",", "."));
    const b = Number(match[3].replace(",", "."));
    const op = match[2];

    let result;

    switch (op) {
      case "+": result = a + b; break;
      case "-": result = a - b; break;
      case "*":
      case "x": result = a * b; break;
      case "/":
        if (b === 0) return "Sıfıra bölme yapılamaz.";
        result = a / b;
        break;
      default: return null;
    }

    return "Sonuç: " + result;
  },

  // =================================================
  // MEMORY
  // =================================================

  getMemory() {
    try {
      return JSON.parse(
        localStorage.getItem(this.memoryKey) || "[]"
      );
    } catch {
      return [];
    }
  },

  saveMemory(user, bot) {
    const memory = this.getMemory();

    memory.push({
      user: user,
      bot: bot,
      date: Date.now()
    });

    localStorage.setItem(
      this.memoryKey,
      JSON.stringify(memory.slice(-this.maxMemory))
    );
  },

  clearMemory() {
    localStorage.removeItem(this.memoryKey);
  },

  // =================================================
  // MAIN RESPONSE ENGINE
  // =================================================

  reply(input) {
    const text = this.normalize(input);

    if (!text) return "Bir mesaj yaz.";

    // ÖZEL KOMUTLAR
    if (text === "doğan" || text === "dogan") {
      return this.commands.dogan;
    }

    if (text === "abdest") {
      return this.commands.abdest;
    }

    // SAAT
    if (text === "saat kaç" || text === "şu an saat kaç") {
      return "Saat: " + new Date().toLocaleTimeString("tr-TR");
    }

    // TARİH
    if (text === "bugün günlerden ne" || text === "bugünün tarihi") {
      return "Tarih: " + new Date().toLocaleDateString("tr-TR");
    }

    // HESAPLAMA
    const calculation = this.calculate(text);
    if (calculation !== null) return calculation;

    // BİLGİ TABANI
    for (const item of this.knowledge) {
      if (item.keys.some(key => text.includes(key))) {
        return this.randomAnswer(item.answers);
      }
    }

    // İSİM SORUSU
    if (text.startsWith("benim adım ")) {
      const name = input.trim().slice(11);
      if (name) {
        return "Memnun oldum, " + name + ".";
      }
    }

    // HAFIZA KONTROLÜ
    if (text.includes("önce ne konuştuk")) {
      const memory = this.getMemory();

      if (!memory.length) {
        return "Henüz kayıtlı sohbet geçmişim yok.";
      }

      return "Son konuşmamız: " +
        memory[memory.length - 1].user;
    }

    // BİLİNMEYEN SORULAR
    return "Bu konuda henüz kayıtlı bilgim yok. Sana yanlış bilgi vermek istemem. Bilgi tabanıma bu konuyu eklemem gerekiyor.";
  }
};

// =====================================================
// CHAT INTERFACE
// =====================================================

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

// =====================================================
// SEND MESSAGE
// =====================================================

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

    loading.textContent = response;

    conversationHistory.push({
      role: "user",
      content: text
    });

    conversationHistory.push({
      role: "assistant",
      content: response
    });

    conversationHistory = conversationHistory.slice(-30);

    CmAl.saveMemory(text, response);

  } catch (error) {
    console.error("CmAl error:", error);

    loading.textContent =
      "Bir hata oluştu. Tekrar deneyebilirsin.";
  }

  isSending = false;
  input.focus();
}

// =====================================================
// NEW CHAT
// =====================================================

function newChat() {
  conversationHistory = [];

  const chat = document.getElementById("chat");
  if (!chat) return;

  chat.innerHTML = `
    <div id="welcome">
      <h1>Merhaba.</h1>
      <p>Ben CmAl. Sana nasıl yardımcı olabilirim?</p>
    </div>
  `;
}

// =====================================================
// KEYBOARD
// =====================================================

document.addEventListener("DOMContentLoaded", () => {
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

  if (sendButton) {
    sendButton.addEventListener("click", sendMessage);
  }

  console.log("CmAl 5.0 hazır.");
});
