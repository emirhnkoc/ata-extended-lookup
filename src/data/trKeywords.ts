export interface TurkishChapterEntry {
  trTitle: string;
  keywords: string[];
}

export const TR_CHAPTER_META: Record<string, TurkishChapterEntry> = {
  '00': {
    trTitle: 'Ürün - Genel',
    keywords: ['genel', 'emniyet', 'güvenlik', 'pim', 'kapak', 'topraklama', 'statik', 'yayın'],
  },
  '04': {
    trTitle: 'Uçuşa Elverişlilik Limitleri (ALI / CMR)',
    keywords: ['elverişlilik', 'limit', 'yorulma', 'ömür', 'sertifikasyon', 'MRBR'],
  },
  '05': {
    trTitle: 'Planlı / Plansız Bakım ve Süre Limitleri',
    keywords: ['bakım', 'periyodik', 'çek', 'check', 'süre limiti', 'ağır bakım', 'plansız'],
  },
  '06': {
    trTitle: 'Boyutlar ve Bölgeler (Zone)',
    keywords: ['boyut', 'ölçü', 'bölge', 'zon', 'zone', 'istasyon', 'referans'],
  },
  '07': {
    trTitle: 'Kaldırma, Destekleme ve Kurtarma (Jacking)',
    keywords: ['kaldırma', 'kriko', 'jack', 'destekleme', 'askı', 'kurtarma', 'taşıma'],
  },
  '08': {
    trTitle: 'Teraziye Alma ve Tartma (Ağırlık & Denge)',
    keywords: ['terazi', 'tartım', 'ağırlık', 'denge', 'cg', 'ağırlık merkezi', 'leveling'],
  },
  '09': {
    trTitle: 'Çekme, İtme ve Taksi (Towing)',
    keywords: ['çekme', 'towing', 'pushback', 'taksi', 'manevra', 'towbar'],
  },
  '10': {
    trTitle: 'Park Etme, Bağlama ve Depolama',
    keywords: ['park', 'bağlama', 'takoz', 'depolama', 'muhafaza', 'servis dönüşü'],
  },
  '11': {
    trTitle: 'Plakalar ve İşaretlemeler',
    keywords: ['plaka', 'etiket', 'işaret', 'uyarı yazısı', 'boya', 'stencilling'],
  },
  '12': {
    trTitle: 'Servis İşlemleri (İkmal & Yağlama)',
    keywords: ['servis', 'ikmal', 'doldurma', 'boşaltma', 'yağlama', 'temizlik', 'lastik hava'],
  },
  '14': {
    trTitle: 'Yükleme ve Boşaltma',
    keywords: ['yükleme', 'boşaltma', 'kargo yükleme', 'konfigürasyon'],
  },
  '15': {
    trTitle: 'Uçuş Ekibi Bilgileri',
    keywords: ['mürettebat', 'ekip', 'kokpit bilgisi', 'crew'],
  },
  '16': {
    trTitle: 'Görev / Rol Değişimi',
    keywords: ['rol değişimi', 'görev dönüşümü', 'modifikasyon'],
  },
  '18': {
    trTitle: 'Titreşim ve Gürültü Analizi',
    keywords: ['titreşim', 'vibrasyon', 'gürültü', 'balans', 'sönümleme'],
  },
  '20': {
    trTitle: 'Standart Bakım Uygulamaları - Gövde',
    keywords: ['standart uygulama', 'tork', 'emniyet teli', 'konnektör', 'kablo'],
  },
  '21': {
    trTitle: 'İklimlendirme ve Basınçlandırma (ECS)',
    keywords: ['klima', 'iklimlendirme', 'basınçlandırma', 'kabin basıncı', 'pack', 'ısıtma', 'soğutma', 'havalandırma'],
  },
  '22': {
    trTitle: 'Otomatik Uçuş (Otopilot)',
    keywords: ['otopilot', 'autopilot', 'otomatik gaz', 'autothrottle', 'uçuş direktörü', 'trim'],
  },
  '23': {
    trTitle: 'Haberleşme Sistemleri',
    keywords: ['haberleşme', 'telsiz', 'vhf', 'hf', 'satcom', 'interkom', 'anons', 'cvr', 'statik deşarj', 'fitil'],
  },
  '24': {
    trTitle: 'Elektrik Güç Sistemi',
    keywords: ['elektrik', 'jeneratör', 'akü', 'batarya', 'alternatör', 'bar', 'bus', 'ac', 'dc', 'harici güç', 'gpu', 'tru'],
  },
  '25': {
    trTitle: 'Kabin Donanımı ve Koltuklar',
    keywords: ['koltuk', 'kabin', 'mutfak', 'galley', 'tuvalet', 'halı', 'acil durum ekipmanı', 'slide', 'kaydırak'],
  },
  '26': {
    trTitle: 'Yangın Koruma Sistemi',
    keywords: ['yangın', 'duman', 'dedektör', 'yangın tüpü', 'söndürme', 'halon', 'aşırı ısınma'],
  },
  '27': {
    trTitle: 'Uçuş Kumandaları',
    keywords: ['uçuş kumandası', 'aileron', 'elevator', 'rudder', 'flap', 'slat', 'spoiler', 'hız freni', 'yatay stabilize', 'dümen', 'kanatçık'],
  },
  '28': {
    trTitle: 'Yakıt Sistemi',
    keywords: ['yakıt', 'yakıt tankı', 'depo', 'yakıt pompası', 'ikmal', 'boşaltma', 'crossfeed', 'miktar göstergesi'],
  },
  '29': {
    trTitle: 'Hidrolik Güç Sistemi',
    keywords: ['hidrolik', 'pompa', 'akümülatör', 'rezervuar', 'skydrol', 'aktuatör', 'basınç'],
  },
  '30': {
    trTitle: 'Buz ve Yağmurdan Koruma',
    keywords: ['buz', 'buzlanma', 'buz çözme', 'de-ice', 'anti-ice', 'silecek', 'pitot ısıtma', 'ön cam ısıtma'],
  },
  '31': {
    trTitle: 'Gösterge ve Kayıt Sistemleri',
    keywords: ['gösterge', 'ekran', 'saat', 'fdr', 'kara kutu', 'uyarı', 'ecam', 'eicas', 'efis', 'kayıt'],
  },
  '32': {
    trTitle: 'İniş Takımları',
    keywords: ['iniş takımı', 'teker', 'tekerlek', 'lastik', 'fren', 'dikme', 'amortisör', 'burun tekeri', 'ana iniş takımı', 'kapak', 'antiskid'],
  },
  '33': {
    trTitle: 'Aydınlatma Sistemleri',
    keywords: ['ışık', 'lamba', 'aydınlatma', 'iniş farı', 'strobe', 'beacon', 'navigasyon ışığı', 'kokpit ışığı', 'acil çıkış'],
  },
  '34': {
    trTitle: 'Seyrüsefer (Navigasyon)',
    keywords: ['navigasyon', 'seyrüsefer', 'pitot', 'statik', 'altimetre', 'pusula', 'gps', 'irs', 'ils', 'vor', 'tcas', 'egpws', 'transponder', 'hava radarı'],
  },
  '35': {
    trTitle: 'Oksijen Sistemi',
    keywords: ['oksijen', 'maske', 'oksijen tüpü', 'pax oksijen', 'ekip oksijeni'],
  },
  '36': {
    trTitle: 'Pnömatik Sistem (Hava Besleme)',
    keywords: ['pnömatik', 'hava', 'bleed air', 'hava kaçağı', 'kanal', 'valf'],
  },
  '37': {
    trTitle: 'Vakum Sistemi',
    keywords: ['vakum', 'emme', 'jiroskop vakum'],
  },
  '38': {
    trTitle: 'Su ve Atık Sistemi',
    keywords: ['su', 'temiz su', 'atık', 'lavabo', 'tuvalet', 'vakum tuvalet', 'potable water'],
  },
  '39': {
    trTitle: 'Taarruz Sistem Yönetimi',
    keywords: ['taarruz', 'askeri', 'görev bilgisayarı', 'saldırı yönetimi'],
  },
  '40': {
    trTitle: 'Operasyonel Taarruz Fonksiyonları',
    keywords: ['operasyonel taarruz', 'atış', 'askeri görev'],
  },
  '41': {
    trTitle: 'Su Balastı Sistemi',
    keywords: ['balast', 'su balastı', 'denge ağırlığı'],
  },
  '42': {
    trTitle: 'Entegre Modüler Aviyonik (IMA) / Çapraz Taarruz',
    keywords: ['aviyonik', 'ima', 'çekirdek işlemci', 'veri ağı', 'taarruz', 'durumsal farkındalık'],
  },
  '43': {
    trTitle: 'Taktik Haberleşme',
    keywords: ['taktik telsiz', 'kripto', 'askeri haberleşme', 'veri linki'],
  },
  '44': {
    trTitle: 'Kabin Sistemleri (IFE & Yönetim)',
    keywords: ['kabin sistemi', 'eğlence', 'ife', 'kabin ağı', 'aydınlatma kontrol'],
  },
  '45': {
    trTitle: 'Merkezi Bakım Sistemi (CMS)',
    keywords: ['cms', 'arıza tespiti', 'bakım bilgisayarı', 'bite', 'diagnostik'],
  },
  '46': {
    trTitle: 'Bilgi Sistemi / Sistem Entegrasyonu ve Ekran',
    keywords: ['bilgi sistemi', 'efb', 'uçuş çantası', 'bakım terminali', 'sunucu', 'entegrasyon'],
  },
  '47': {
    trTitle: 'Sıvı Azot / İnert Gaz Sistemi (OBIGGS)',
    keywords: ['azot', 'nitrojen', 'inert', 'yakıt tankı koruma', 'obiggs'],
  },
  '48': {
    trTitle: 'Havada Yakıt İkmali (Tanker)',
    keywords: ['havada ikmal', 'tanker', 'boom', 'hortum', 'yakıt aktarımı'],
  },
  '49': {
    trTitle: 'Yardımcı Güç Ünitesi (APU)',
    keywords: ['apu', 'yardımcı güç', 'yerde elektrik', 'yerde hava'],
  },
  '50': {
    trTitle: 'Kargo ve Aksesuar Kompartımanları',
    keywords: ['kargo', 'ambarı', 'zemin', 'kargo yükleme', 'aksesuar bölmesi'],
  },
  '51': {
    trTitle: 'Standart Yapısal Uygulamalar',
    keywords: ['yapısal tamir', 'srm', 'perçin', 'korozyon', 'kompozit', 'ndt', 'hasarsız muayene', 'boya'],
  },
  '52': {
    trTitle: 'Kapılar',
    keywords: ['kapı', 'yolcu kapısı', 'kargo kapısı', 'acil çıkış', 'iniş takımı kapısı', 'kilit'],
  },
  '53': {
    trTitle: 'Gövde (Fuselage)',
    keywords: ['gövde', 'frame', 'stringer', 'bulkhead', 'burun', 'kuyruk konisi', 'skin'],
  },
  '54': {
    trTitle: 'Motor Kaportaları ve Pilonlar (Nacelle / Pylon)',
    keywords: ['nacelle', 'kaporta', 'pilon', 'motor askısı', 'cowling'],
  },
  '55': {
    trTitle: 'Stabilizatörler (Kuyruk)',
    keywords: ['stabilize', 'yatay stabilize', 'dikey stabilize', 'kuyruk', 'fin'],
  },
  '56': {
    trTitle: 'Pencereler ve Kanopiler',
    keywords: ['pencere', 'cam', 'ön cam', 'windshield', 'kanopi', 'kokpit camı'],
  },
  '57': {
    trTitle: 'Kanatlar',
    keywords: ['kanat', 'spar', 'rib', 'winglet', 'hücum kenarı', 'firar kenarı'],
  },
  '60': {
    trTitle: 'Standart Uygulamalar - Pervane ve Rotor',
    keywords: ['pervane bakım', 'rotor bakım', 'balans', 'izleme', 'tracking'],
  },
  '61': {
    trTitle: 'Pervaneler / İticiler',
    keywords: ['pervane', 'pala', 'spinner', 'pitch', 'hatve', 'senkronizasyon'],
  },
  '62': {
    trTitle: 'Ana Rotorlar (Helikopter)',
    keywords: ['ana rotor', 'helikopter palası', 'rotor başı', 'swashplate'],
  },
  '63': {
    trTitle: 'Ana Rotor Aktarma Organları',
    keywords: ['rotor dişli kutusu', 'şanzıman', 'ana şaft', 'rotor freni'],
  },
  '64': {
    trTitle: 'Kuyruk Rotoru',
    keywords: ['kuyruk rotoru', 'fenestron'],
  },
  '65': {
    trTitle: 'Kuyruk Rotoru Aktarma Organları',
    keywords: ['kuyruk şaftı', 'kuyruk dişli kutusu'],
  },
  '66': {
    trTitle: 'Katlanır Palalar ve Pilon',
    keywords: ['katlanır pala', 'katlanır kuyruk', 'helikopter gemi'],
  },
  '67': {
    trTitle: 'Rotor Uçuş Kumandaları',
    keywords: ['cyclic', 'collective', 'pedallar', 'helikopter kumanda'],
  },
  '68': {
    trTitle: 'Entegre Uçuş ve İtki Kumandaları',
    keywords: ['entegre kumanda', 'vtol', 'eVTOL', 'tiltrotor'],
  },
  '70': {
    trTitle: 'Standart Uygulamalar - Motor',
    keywords: ['motor standart', 'temizleme', 'tork', 'muayene', 'motor söküm'],
  },
  '71': {
    trTitle: 'Güç Ünitesi (Power Plant)',
    keywords: ['güç ünitesi', 'motor montaj', 'cowling', 'mount', 'firewall', 'yangın duvarı'],
  },
  '72': {
    trTitle: 'Motor (Türbin / Pistonlu / Elektrikli)',
    keywords: ['motor', 'jet', 'turbofan', 'turboprop', 'pistonlu', 'elektrik motoru', 'kompresör', 'yanma odası', 'türbin', 'fan'],
  },
  '73': {
    trTitle: 'Motor Yakıt ve Kontrol Sistemi (FADEC)',
    keywords: ['fadec', 'eec', 'hmu', 'yakıt kontrol', 'nozul', 'enjektör', 'yakıt ısıtıcı'],
  },
  '74': {
    trTitle: 'Ateşleme Sistemi (Ignition)',
    keywords: ['ateşleme', 'buji', 'igniter', 'manyeto', 'exciter'],
  },
  '75': {
    trTitle: 'Motor Hava Sistemi',
    keywords: ['motor havası', 'bleed', 'soğutma havası', 'anti-ice', 'vbv', 'vsv'],
  },
  '76': {
    trTitle: 'Motor Kumandaları',
    keywords: ['gaz kolu', 'throttle', 'thrust lever', 'acil kapatma', 'fuel cutoff'],
  },
  '77': {
    trTitle: 'Motor Göstergeleri',
    keywords: ['n1', 'n2', 'egt', 'itt', 'torkmetre', 'yakıt akışı', 'motor titreşim'],
  },
  '78': {
    trTitle: 'Egzoz ve İtki Tersleyici (Thrust Reverser)',
    keywords: ['egzoz', 'reverser', 'thrust reverser', 'itki tersleyici', 'gürültü bastırıcı'],
  },
  '79': {
    trTitle: 'Motor Yağlama Sistemi',
    keywords: ['yağ', 'motor yağı', 'yağ tankı', 'yağ soğutucu', 'chip detector', 'talaş dedektörü'],
  },
  '80': {
    trTitle: 'Motor Çalıştırma (Starting)',
    keywords: ['marş', 'starter', 'hava marşı', 'cranking', 'start valfi'],
  },
  '81': {
    trTitle: 'Türbinler (Pistonlu Motor Turboşarj)',
    keywords: ['turboşarj', 'turbo', 'supercharger', 'güç geri kazanım'],
  },
  '82': {
    trTitle: 'Su Enjeksiyonu',
    keywords: ['su enjeksiyonu', 'su-metanol'],
  },
  '83': {
    trTitle: 'Aksesuar Dişli Kutuları (AGB)',
    keywords: ['dişli kutusu', 'agb', 'pto', 'harici dişli'],
  },
  '84': {
    trTitle: 'İtki Artırma (Afterburner / JATO)',
    keywords: ['afterburner', 'art yakıcı', 'itki artırma'],
  },
  '85': {
    trTitle: 'Yakıt Pili Sistemi (Fuel Cell)',
    keywords: ['yakıt pili', 'hidrojen', 'fuel cell', 'elektrokimyasal'],
  },
  '86': {
    trTitle: 'Kaldırma İtki Sistemi (STOVL / Lift)',
    keywords: ['dikey iniş', 'stovl', 'lift fan', 'kaldırma sistemi'],
  },
  '87': {
    trTitle: 'İtki Bataryası Sistemi',
    keywords: ['itki bataryası', 'hibrit', 'elektrikli uçak', 'yüksek voltaj pil', 'şarj'],
  },
  '90': {
    trTitle: 'Kurtarma ve Paraşüt Sistemleri',
    keywords: ['kurtarma', 'paraşüt', 'fren paraşütü', 'drag chute'],
  },
  '91': {
    trTitle: 'Hava Aracı Kablolama (EWIS)',
    keywords: ['kablolama', 'ewis', 'kablo demeti', 'harness', 'pin', 'bağlantı'],
  },
  '92': {
    trTitle: 'Radar Sistemleri',
    keywords: ['radar', 'askeri radar', 'anten', 'atış kontrol radarı'],
  },
  '93': {
    trTitle: 'Gözetleme ve Keşif',
    keywords: ['gözetleme', 'keşif', 'flir', 'termal', 'hedefleme', 'pod'],
  },
  '94': {
    trTitle: 'Silah Sistemleri',
    keywords: ['silah', 'mühimmat', 'salan', 'pylon', 'top', 'bomba'],
  },
  '95': {
    trTitle: 'Mürettebat Kurtarma ve Emniyet (Fırlatma Koltuğu)',
    keywords: ['fırlatma koltuğu', 'ejection seat', 'paraşüt', 'hayatta kalma'],
  },
  '96': {
    trTitle: 'Füze, İHA ve Telemetri',
    keywords: ['füze', 'drone', 'iha', 'telemetri', 'hedef'],
  },
  '97': {
    trTitle: 'Görüntü Kayıt Sistemleri',
    keywords: ['görüntü kayıt', 'kamera', 'hud kayıt', 'keşif kamerası'],
  },
  '98': {
    trTitle: 'Meteorolojik ve Atmosferik Araştırma',
    keywords: ['meteoroloji', 'hava araştırması', 'türbülans ölçüm', 'kirlilik'],
  },
  '99': {
    trTitle: 'Elektronik Harp (EW)',
    keywords: ['elektronik harp', 'ew', 'karıştırma', 'jammer', 'chaff', 'flare', 'elint', 'rwr'],
  },
};
