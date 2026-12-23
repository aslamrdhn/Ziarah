export type RubrikVerificationLevel =
  | 'fakta_sejarah'
  | 'riwayat_tutur'
  | 'doa_bersumber';

export interface RubrikItem {
  id: string;
  siteId: string;
  siteName: string;
  location: string;
  category: 'Manuskrip' | 'Kisah Rahasia' | 'Hikmah & Karomah';
  title: string;
  content: string;
  source: string;
  readTime: string;
  verificationLevel?: RubrikVerificationLevel;
  sourceUrl?: string;
  additionalSources?: string[];
  factCheckNotes?: string;
  status?: 'draft' | 'published';
}

export const CURATED_RUBRIK_ENTRIES: RubrikItem[] = [
  {
    id: 'rubrik-habib-anis-solo-masjid-riyadh-dua-generasi',
    siteId: 'habib-anis-solo',
    siteName: 'Habib Anis bin Alwi Al-Habsyi & Habib Alwi bin Ali Al-Habsyi',
    location: 'Surakarta, Jawa Tengah',
    category: 'Hikmah & Karomah',
    verificationLevel: 'riwayat_tutur',
    title: 'Masjid Riyadh Pasar Kliwon: Amanah Dakwah dari Habib Alwi kepada Habib Anis',
    content:
      "1. Akar Nasab, Kelahiran & Latar Keluarga\n\nKisah Masjid Riyadh di Pasar Kliwon bertaut dengan sebuah keluarga dari Seiwun, Hadramaut. Di kota itulah Habib Alwi bin Ali Al-Habsyi lahir. Ayahnya, Habib Ali bin Muhammad Al-Habsyi, dikenal luas sebagai penyusun kitab maulid Simthud Durar. Tahun kelahiran Habib Alwi tidak tercatat secara pasti dalam rujukan yang kami baca.\n\nPutranya, Habib Anis, lahir di Garut pada 5 Mei 1928 dari pernikahan Habib Alwi dengan Syarifah Khadijah. Ketika berusia sekitar sembilan tahun ia sudah berpindah ke Solo. Keluarga ini mula-mula tinggal di Kampung Gading, lalu menetap di Gurawan, Pasar Kliwon, di atas tanah wakaf dari Habib Muhammad Al-Aydrus.\n\n2. Jejaring Sanad, Guru & Perjalanan Menuntut Ilmu\n\nSetelah ayahnya wafat pada 1913, Habib Alwi berhijrah ke Nusantara. Urutan persinggahannya diceritakan berbeda. Satu kajian jurnal menyebut ia singgah di Betawi, di rumah kakaknya, lalu pindah ke Garut sebelum ke Solo. Tulisan di Alif.id menyebut Jakarta, kemudian Semarang, baru Surakarta.\n\nBagi Habib Anis, guru pertamanya adalah sang ayah. Ia juga menempuh pendidikan di Madrasah Ar-Ribathah di Gurawan. Ilmu yang diterimanya di rumah dan di madrasah itu kelak menjadi bekal memimpin majelis besar pada usia yang masih sangat muda.\n\n3. Kiprah Dakwah, Karya & Warisan Institusi\n\nHabib Alwi mendirikan Masjid Riyadh dan memberinya nama seperti masjid ayahnya di Hadramaut. Tentang tahun berdirinya ada perbedaan: Alif.id mencatat 1934, sedangkan Good News From Indonesia menyebut 1916. Dari masjid ini pembacaan maulid Simthud Durar tumbuh di Solo.\n\nHabib Alwi wafat pada 1953, dan amanah masjid serta zawiyah berpindah ke pundak Habib Anis. Usianya baru pertengahan dua puluhan, hingga adiknya menggambarkannya sebagai pemuda yang berpakaian orang tua. Di bawah asuhannya jamaah terus bertambah. Haul Habib Ali, Khatmil Bukhari, dan maulid tetap berjalan, dan sejumlah ulama ternama pernah hadir, di antaranya Tuan Guru Zaini Abdul Ghani dan Abuya Dimyati.\n\n4. Kisah Keteladanan, Akhlak & Riwayat Hikmah\n\nSebelum sepenuhnya mengurus dakwah, Habib Anis berdagang batik di kiosnya di Pasar Klewer, dibantu adiknya. Usaha itu kemudian ia lepaskan karena kesibukan di masjid kian padat. Babak ini memperlihatkan seorang ulama yang pernah akrab dengan pasar dan urusan nafkah. Dalam penuturan orang-orang dekatnya, ia juga membagikan sarung kepada para tetangga menjelang Lebaran, termasuk tetangga non-Muslim, dan mengajarkan bahwa tidak menawar dagangan pun bisa diniatkan sebagai sedekah.\n\nDalam penuturan cucunya, Habib Muhammad bin Husein, Habib Anis muda gemar membaca. Pada malam hari ia menekuni untaian nasihat kakeknya, Habib Ali, terkadang sampai menangis. Narasumber lain mengenang caranya menghadapi tuduhan bid'ah: ia tidak meladeninya dengan perdebatan, melainkan diam dan tetap istiqamah mengajar. Wajahnya dikenang murah senyum, dan setiap tamu dihormati tanpa dibedakan kedudukannya.\n\n5. Tradisi Doa, Wirid & Amalan yang Dihidupkan\n\nTradisi yang paling lekat dengan Masjid Riyadh adalah maulid Simthud Durar, yang dibaca setiap malam Jumat, disertai pengajian bulanan pada malam Jumat Legi. Habib Anis menambahkan iringan rebana gaya Banjar pada sebagian qasidah agar pembacaan yang panjang tetap terasa hidup. Ada pula rauhah, pembacaan kitab para ulama salaf antara Asar dan Magrib pada rangkaian haul. Adab yang dapat dibawa pulang: bershalawat dengan hati yang hadir, lalu menerjemahkan kecintaan kepada Rasulullah SAW menjadi akhlak sehari-hari.\n\n6. Wafat, Haul & Pelajaran Tauhid bagi Peziarah\n\nHabib Alwi wafat di Palembang pada 1953 ketika menghadiri pernikahan kerabat, dan sesuai pesannya dimakamkan di samping Masjid Riyadh. Habib Anis wafat karena sakit jantung pada Senin, 14 Syawal 1427 H atau 6 November 2006, dalam usia 78 tahun. Makam keduanya berada di kompleks masjid, bersama makam Habib Ahmad bin Alwi. Haul besar yang digelar di sana adalah haul Habib Ali Al-Habsyi, tercatat pada 20–21 Rabiul Akhir, yang sekaligus menjadi saat mengenang Habib Alwi dan Habib Anis. Jadwal tiap tahun sebaiknya dipastikan kepada pengelola.\n\nAda tiga pelajaran untuk peziarah. Pertama, amanah dapat datang lebih cepat daripada kesiapan yang kita bayangkan, maka siapkan diri dengan ilmu. Kedua, tidak setiap tuduhan perlu dibalas dengan suara keras; istiqamah sering lebih fasih. Ketiga, di hadapan makam orang saleh, doakan mereka dan mintalah hanya kepada Allah SWT, sebab Dialah yang memberi taufik kepada mereka dan kepada kita.",
    source:
      'Aly Mashar, Indonesian Journal of Islamic Literature and Muslim Society (2017); Alif.id, Sejarah Masuknya Simthud Durar di Indonesia; NU Online',
    sourceUrl: 'https://core.ac.uk/download/201712532.pdf',
    additionalSources: [
      'https://alif.id/wp-content/uploads/kalins-pdf/singles/Sejarah%20Masuknya%20Simthud%20Durar%20di%20Indonesia.pdf',
      'https://nu.or.id/tokoh/empat-konsep-dakwah-ala-habib-anis-solo-56Av7',
      'https://www.goodnewsfromindonesia.id/2025/01/07/mengenal-makan-keturunan-habib-ali-di-masjid-riyadh-solo',
    ],
    readTime: '4 menit',
    status: 'draft',
    factCheckNotes:
      '(1) Habib Anis lahir Garut 5 Mei 1928, wafat 6 November 2006 [jurnal]. (2) Jurnal menyebut usianya 23 tahun saat memimpin pada 1953; dengan tahun lahir 1928 seharusnya 24-25. (3) Tahun berdiri Masjid Riyadh: 1934 (Alif.id) vs 1916 (GNFI, terbaca sebagian). (4) Rute hijrah Habib Alwi berbeda antarsumber; GNFI menyebut Palembang dan Jakarta. (5) Kisah akhlak bersumber dari wawancara. Tanggal haul berasal dari skripsi 2009 yang dikutip jurnal.',
  },
  {
    id: 'rubrik-habib-ahmad-sapuro-dari-hajren-ke-sapuro',
    siteId: 'habib-ahmad-sapuro',
    siteName: 'Al-Habib Ahmad bin Abdullah bin Thalib Al-Attas',
    location: 'Kota Pekalongan, Jawa Tengah',
    category: 'Hikmah & Karomah',
    verificationLevel: 'fakta_sejarah',
    title: 'Dari Hajren ke Sapuro: Ilmu, Ibadah, dan Ketegasan Habib Ahmad Al-Attas',
    content:
      "1. Akar Nasab, Kelahiran & Latar Keluarga\n\nHabib Ahmad bin Abdullah bin Thalib Al-Attas lahir di Hajren, Hadramaut, pada 1255 H, kurang lebih bertepatan dengan 1839–1840 M menurut perkiraan konversi. Ayahnya Habib Abdullah bin Thalib Al-Attas, ibunya Syarifah Zaenah binti Ahmad Al-Kaf. Dari keduanya ia menerima pendidikan agama yang pertama. Rumah menjadi madrasah awal sebelum ia melangkah ke majelis para ulama.\n\n2. Jejaring Sanad, Guru & Perjalanan Menuntut Ilmu\n\nMasa belajarnya berlanjut kepada para ulama Hadramaut, lalu ke Makkah selama kurang lebih dua belas tahun. Salah satu gurunya di sana adalah Sayyid Ahmad Zaini Dahlan, yang mendorongnya mulai berdakwah. Ia pun mengajar di pinggiran Makkah selama sekitar tujuh tahun.\n\nPerjalanan berikutnya membawanya ke Nusantara, sekitar 1295–1300 H, dan Pekalongan menjadi tempat ia menetap hingga akhir hayat. Urutan ini menarik direnungkan: belajar lama, berlatih mengabdi, barulah berlabuh di negeri yang jauh dari tanah kelahiran.\n\n3. Kiprah Dakwah, Karya & Warisan Institusi\n\nDi Pekalongan, Habib Ahmad berdakwah dan mengajar. Ia membangun sejumlah masjid serta madrasah bercorak salafiyah. Kediamannya di Jalan H. Agus Salim nomor 29, dengan Masjid Raudah di bagian depan, masih menjadi tempat kegiatan keagamaan dan disinggahi banyak tamu.\n\nWarisan itu tidak berhenti pada bangunan. Keturunannya meneruskan peringatan haul beserta pembacaan manakib. Pada Haul ke-93 tahun 2019, manakib dibacakan oleh Habib Abdullah Bagir Al-Attas, cicit beliau, di hadapan jamaah yang datang dari berbagai daerah.\n\n4. Kisah Keteladanan, Akhlak & Riwayat Hikmah\n\nDua sisi akhlaknya menonjol dalam catatan: lembut kepada tamu dan tegas terhadap kemungkaran. Ia dikenal baik budi, ramah, dan memuliakan orang yang datang, sekaligus tidak segan menegur secara terbuka apa yang dipandangnya menyimpang dari syariat. Hidupnya berlangsung pada masa penjajahan, ketika menegakkan sikap keagamaan bukan perkara ringan.\n\nNU Online juga mencatat kekaguman seorang ulama Hadramaut, Habib Ahmad bin Hasan Al-Attas. Ia heran sekaligus takjub bahwa Habib Ahmad mampu menjalankan syariat di negeri asing yang sedang terjajah. Bagi pembaca masa kini, teladannya terletak pada keteguhan. Adapun cara menasihati hendaknya tetap mengikuti hikmah, kelembutan, dan hukum yang berlaku.\n\n5. Tradisi Doa, Wirid & Amalan yang Dihidupkan\n\nAmalan hariannya dicatat dengan cukup rinci, dengan merujuk kitab Taj al-A'ras karya Habib Ali bin Husein Al-Attas. Beliau menjaga tahajud setiap malam sambil membaca satu juz Al-Qur'an, dan membaca satu juz lagi saat shalat dhuha. Pagi dan petang beliau membaca ratib susunan Habib Umar bin Abdurrahman Al-Attas serta wirid Habib Abdullah Al-Haddad. Yang patut ditiru lebih dahulu adalah kesinambungannya. Mulailah dari bacaan yang sanggup dijaga, pahami artinya, lalu tambah perlahan di bawah bimbingan guru.\n\n6. Wafat, Haul & Pelajaran Tauhid bagi Peziarah\n\nMakam beliau berada di kompleks pemakaman Sapuro, Kelurahan Sapuro Kebulen, Pekalongan Barat, dan dikenal ramai oleh peziarah. Tahun wafatnya tidak tercatat secara pasti dalam rujukan yang kami baca. Haulnya rutin digelar setiap 14 Sya'ban.\n\nTiga bekal dapat dibawa dari Sapuro. Ilmu perlu waktu, sebagaimana belasan tahun yang beliau lalui di Makkah. Dakwah perlu ditopang ibadah yang dijaga ketika tidak ada yang melihat. Lalu ziarah hendaknya menguatkan tauhid: kita mendoakan beliau, mengambil teladannya, dan menggantungkan segala hajat hanya kepada Allah SWT.",
    source: 'NU Online, Mengenang Habib Ahmad (1) dan (2); Portal Pemerintah Provinsi Jawa Tengah (2019)',
    sourceUrl:
      'https://www.nu.or.id/fragmen/mengenang-habib-ahmad-bin-abdullah-bin-thalib-al-athas-pekalongan-1-UEI8F',
    additionalSources: [
      'https://jatengprov.go.id/beritadaerah/ribuan-orang-hadiri-haul-habib-ahmad/',
      'https://www.nu.or.id/fragmen/mengenang-habib-ahmad-bin-abdullah-bin-thalib-al-athas-pekalongan-2-Pk3Lq',
    ],
    readTime: '3 menit',
    status: 'draft',
    factCheckNotes:
      "(1) Lahir Hajren 1255 H [NU Online, Jatengprov]. (2) Guru Sayyid Ahmad Zaini Dahlan; datang ke Indonesia sekitar 1295-1300 H [NU Online]. (3) Haul 14 Sya'ban [Jatengprov]. (4) Tahun wafat tidak ditemukan; jangan dihitung dari nomor haul. (5) NU Online dan Jatengprov tampak bersumber dari manakib yang sama, jadi belum sepenuhnya independen. Halaman NU bagian 2 hanya terbaca sebagian lewat hasil pencarian.",
  },
  {
    id: 'rubrik-habib-basirih-banjarmasin-jukung-khalwat-dan-kubah',
    siteId: 'habib-basirih-banjarmasin',
    siteName: 'Al-Habib Hamid bin Abbas Bahasyim (Habib Basirih)',
    location: 'Banjarmasin Barat, Kalimantan Selatan',
    category: 'Hikmah & Karomah',
    verificationLevel: 'riwayat_tutur',
    title: 'Habib Basirih: Kayuhan Jukung Menuju Guru dan Kubah di Tepi Sungai',
    content:
      "1. Akar Nasab, Kelahiran & Latar Keluarga\n\nHabib Hamid bin Abbas Bahasyim lebih akrab disapa Habib Basirih. Nasabnya, melalui ayahnya Abbas bin Abdullah, tercatat bersambung hingga Muhammad Shahib Mirbath. Nama ibunya disebut Syarifah Sya'anah.\n\nMasa kelahiran dan masa mudanya hampir tidak terdokumentasi. Sebuah kajian dari Universitas Lambung Mangkurat memperkirakan beliau lahir sekitar 1849, berdasarkan perkiraan usia sekitar seratus tahun saat wafat. Angka itu perkiraan, bukan catatan kelahiran. Menurut cicitnya, Habib Faturahman, julukan Basirih melekat karena beliaulah orang pertama yang menetap di kawasan tersebut.\n\n2. Jejaring Sanad, Guru & Perjalanan Menuntut Ilmu\n\nSatu nama guru tercatat dengan jelas, yaitu Tuan Guru Surgi Mufti Jamaluddin di Sungai Jingah. Disebutkan bahwa Habib Hamid menempuh perjalanan dengan jukung dari Basirih setiap hari untuk belajar kepadanya. Di kota seribu sungai, kayuhan perahu itu menjadi gambaran kesungguhan seorang penuntut ilmu.\n\nPerjalanan belajar lain ke Hadramaut atau Tanah Suci tidak tercatat secara pasti dalam rujukan yang tersedia.\n\n3. Kiprah Dakwah, Karya & Warisan Institusi\n\nJejak beliau hari ini terasa di sekitar kubah, di Jalan Keramat, Basirih. Kubah yang dibangun keluarga setelah beliau wafat itu berbentuk segi enam dengan warna hijau dan putih, tidak jauh dari jembatan Basirih.\n\nDi lingkungan kubah dan masjid yang menyandang namanya berjalan beberapa majelis: pengajian di Masjid Habib Hamid, majelis hari Sabtu yang diisi shalawat, yasinan kaum ibu, dan majelis haul. Warga bergotong royong menyiapkan haul dan Maulid serta membersihkan kawasan menjelang Ramadan dan Idulfitri. Sejak 2018 digelar pula Festival Basirih atas prakarsa Habib Faturahman, dengan ziarah, pengajian kisah, dan susur sungai.\n\n4. Kisah Keteladanan, Akhlak & Riwayat Hikmah\n\nMenurut riwayat tutur masyarakat, Habib Hamid lama berkhalwat di sebuah tempat sederhana yang jauh dari keramaian. Sesudah masa itu perilakunya dipandang tidak seperti kebanyakan orang, dan masyarakat memaknainya sebagai tanda kewalian. Penilaian tersebut adalah keyakinan yang hidup di tengah warga, bukan sesuatu yang dapat dibuktikan secara sejarah.\n\nBeredar pula sejumlah kisah karomah. Kami tidak menuturkannya ulang karena belum dapat ditelusuri asalnya. Yang lebih mudah diteladani adalah kisah jukung tadi: ilmu dijemput, bukan ditunggu. Beliau dikaruniai empat anak, tiga perempuan dan satu laki-laki, dan dari keturunannya sebagian ingatan tentang dirinya terus diceritakan.\n\n5. Tradisi Doa, Wirid & Amalan yang Dihidupkan\n\nWirid atau ratib khusus yang diamalkan Habib Basirih tidak tercatat secara pasti dalam rujukan yang tersedia. Yang tercatat adalah kegiatan yang sekarang hidup di sekitar kubah, yakni shalawat, yasinan, pengajian, dan peringatan Maulid. Peziarah dapat mengikutinya dengan tertib, menyimak dengan niat mencari ilmu, dan tidak menganggap suatu tempat lebih menentukan daripada keikhlasan doa kepada Allah SWT.\n\n6. Wafat, Haul & Pelajaran Tauhid bagi Peziarah\n\nMenurut keturunannya, Habib Hamid wafat karena sakit pada Kamis, 17 Maret 1949, bertepatan dengan 18 Jumadil Awwal 1368 H. Rujukan lain menyebut tahun 1946 dalam usia 90 tahun. Haul diperingati setiap 18 Jumadil Awwal dan menjadi acara terbesar di kubah.\n\nPelajaran yang bisa dibawa pulang: bersungguh-sungguhlah mendatangi ilmu meski jalannya tidak mudah; sisihkan waktu untuk menyepi bersama Allah dalam batas syariat, tanpa meninggalkan kewajiban kepada keluarga dan masyarakat; dan bila berziarah, doakan beliau serta mintalah segala keperluan hanya kepada Allah SWT.",
    source:
      'Jurnal Universitas Lambung Mangkurat (Jamaluddin dkk.); skripsi UIN Antasari; buku/naskah syiar Islam repositori UIN Antasari',
    sourceUrl: 'https://ppjp.ulm.ac.id/journals/index.php/kss/article/download/2038/1691',
    additionalSources: [
      'https://idr.uin-antasari.ac.id/23618/7/7.%20BAB%20IV.pdf',
      'https://idr.uin-antasari.ac.id/19518/1/buku%20syiar%20islam%20.pdf',
    ],
    readTime: '3 menit',
    status: 'draft',
    factCheckNotes:
      '(1) Wafat: 17 Maret 1949 / 18 Jumadil Awwal 1368 H (keturunan, dikutip jurnal ULM) vs 1946 usia 90 (skripsi). (2) Lahir sekitar 1849 hanya perkiraan. (3) Guru: Surgi Mufti Jamaluddin [skripsi UIN, merujuk media daring]. (4) Lokasi: cuplikan Sonora, iNews, dan ensiklopedia daring menyebut Banjarmasin Barat, bukan Banjarmasin Selatan; konfirmasi ke pengelola. (5) Kisah karomah dan klaim berguru kepada Nabi Khidir sengaja tidak dimuat.',
  },
  {
    id: 'rubrik-habib-husein-luar-batang-antara-arsip-dan-hikayat',
    siteId: 'habib-husein-luar-batang',
    siteName: 'Al-Habib Husein bin Abubakar Alaydrus',
    location: 'Penjaringan, Jakarta Utara',
    category: 'Hikmah & Karomah',
    verificationLevel: 'riwayat_tutur',
    title: 'Habib Husein Luar Batang: Jejak Dakwah di Pelabuhan Batavia, antara Catatan dan Hikayat',
    content:
      "1. Akar Nasab, Kelahiran & Latar Keluarga\n\nHabib Husein bin Abubakar Alaydrus berasal dari Migrab, dekat Hazam, di Hadramaut. Ia termasuk keluarga Alawiyin bermarga Alaydrus. Tahun kelahirannya tidak tercatat secara pasti dalam rujukan yang kami baca, demikian pula kisah rinci tentang orang tua dan masa kecilnya.\n\n2. Jejaring Sanad, Guru & Perjalanan Menuntut Ilmu\n\nIa merantau ke Batavia pada usia sekitar dua puluh tahun. Sejumlah penuturan menyebut ia lebih dulu singgah di Gujarat. Medcom menambahkan Aceh, Surabaya, dan Cirebon sebagai persinggahan sebelum Batavia. Nama guru-gurunya tidak tercatat secara pasti dalam rujukan yang tersedia.\n\nKedatangannya berlangsung pada masa VOC, ketika Sunda Kelapa dan sekitarnya menjadi simpul niaga. Disebutkan bahwa ia berdagang pada siang hari dan berdakwah selepas petang.\n\n3. Kiprah Dakwah, Karya & Warisan Institusi\n\nDi kawasan pelabuhan itu pengikutnya terus bertambah. Dakwahnya digambarkan damai dan merangkul berbagai lapisan, termasuk penduduk pribumi dan para budak. Masjid yang dikaitkan dengannya semula bernama An Nur, sebuah bangunan kayu sederhana. Tahun 1739 lazim disebut sebagai masa berdirinya, sejalan dengan prasasti pintu bertahun 1916 yang menyebut penyelesaian pada 20 Muharam 1152 H atau 29 April 1739.\n\nSejarah masjid ini juga memuat babak yang jarang dibicarakan. Sejak sekitar 1870-an terjadi sengketa mengenai dana sedekah peziarah, yang dikenal sebagai perkara Luar Batang. Habib Usman bin Yahya memfatwakan bahwa keturunan Habib Husein berhak atasnya. Sengketa itu baru berakhir pada 1905.\n\n4. Kisah Keteladanan, Akhlak & Riwayat Hikmah\n\nMenurut legenda setempat, Habib Husein pernah ditahan penguasa VOC di Glodok karena pengaruhnya yang membesar. Konon ia terlihat memimpin shalat di ruang tahanan lain, padahal sekaligus tampak tidur di selnya yang terkunci, lalu dibebaskan. Cerita ini hidup sebagai tradisi lisan dan tidak dapat diperlakukan sebagai catatan sejarah. Hikmah yang aman dipetik adalah keteguhan berdakwah di bawah tekanan.\n\nNama Luar Batang pun punya dua penjelasan. Menurut riwayat tutur masyarakat, jenazah beliau berkali-kali tidak lagi berada di dalam peti ketika dibawa ke pemakaman lain, sehingga akhirnya dikuburkan di lokasi sekarang. Penjelasan lain mengaitkannya dengan balok kayu penghalang di pelabuhan Sunda Kelapa: perahu yang menunggu di luarnya disebut berada di luar batang, lalu tumbuh permukiman di sana. Penjelasan kedua lebih bertumpu pada keadaan pelabuhan, meski kepastiannya tetap belum ada.\n\n5. Tradisi Doa, Wirid & Amalan yang Dihidupkan\n\nWirid, ratib, atau kitab maulid yang secara khas diamalkan Habib Husein tidak tercatat secara pasti dalam rujukan yang tersedia. Masjid Luar Batang sendiri terus menjadi tempat ibadah, pendidikan agama, dan kegiatan sosial. Peziarah dapat menghidupkannya dengan shalat berjamaah, membaca Al-Qur'an, bershalawat, dan menjaga ketenangan bagi jamaah lain.\n\n6. Wafat, Haul & Pelajaran Tauhid bagi Peziarah\n\nTanggal wafatnya memiliki lebih dari satu versi. Versi yang banyak dikutip adalah 27 Ramadan 1169 H atau 24 Juni 1756. Surat kabar Bataviaasche Courant tahun 1827 memberi perkiraan sekitar 1796. Makamnya berada di kompleks Masjid Luar Batang, Penjaringan, yang ramai terutama pada akhir pekan dan saat haul. Tanggal haul tahunan perlu dikonfirmasi kepada pengurus.\n\nDari Luar Batang kita belajar tiga hal. Berdagang dan berdakwah dapat berjalan beriringan bila keduanya dijaga kejujurannya. Menghormati ulama tidak mengharuskan kita mempercayai setiap cerita tanpa ditimbang. Dan nazar, doa, serta harapan hanya layak ditujukan kepada Allah SWT; di maqbarah kita mendoakan beliau dan mengingat bahwa kita pun akan pulang.",
    source:
      'Wikipedia bahasa Inggris, Luar Batang Mosque (merujuk a.l. Alwi Shahab); CNN Indonesia (2026); Medcom.id',
    sourceUrl: 'https://en.wikipedia.org/wiki/Luar_Batang_Mosque',
    additionalSources: [
      'https://www.cnnindonesia.com/gaya-hidup/20260312091615-269-1337100/masjid-luar-batang-di-jakarta-kisah-tauladan-hingga-aura-yang-magis',
      'https://www.medcom.id/telusur/medcom-files/VNxJYZdk-hikayat-hadrami-di-tanah-betawi',
    ],
    readTime: '3 menit',
    status: 'draft',
    factCheckNotes:
      '(1) Asal Migrab dekat Hazam [Wikipedia, Medcom]. (2) Wafat 24 Juni 1756 vs sekitar 1796 [Wikipedia]; cuplikan lain menyebut 17 Ramadan 1169 H dan nisan bertahun 1798. (3) Kisah tahanan Glodok dan keranda adalah tutur lisan. (4) Wikipedia menyebut koreksi kiblat oleh Syekh Arsyad al-Banjari pada 1827; mustahil karena beliau wafat 1812, maka tidak dimuat. (5) Guru dan amalan khusus tidak ditemukan.',
  },
  {
    id: 'rubrik-habib-ahmad-bin-alwi-al-haddad-kopiah-kuncung-di-kalibata',
    siteId: 'habib-ahmad-bin-alwi-al-haddad',
    siteName: 'Al-Habib Ahmad bin Alwi Al-Haddad (Habib Kuncung)',
    location: 'Jakarta Selatan, DKI Jakarta',
    category: 'Hikmah & Karomah',
    verificationLevel: 'riwayat_tutur',
    title: 'Habib Kuncung Kalibata: Sosok di Balik Kopiah yang Menjadi Julukan',
    content:
      "1. Akar Nasab, Kelahiran & Latar Keluarga\n\nHabib Ahmad bin Alwi Al-Haddad lebih dikenal sebagai Habib Kuncung. Riwayat manakib yang beredar menyebut ia lahir di Gurfha, Hadramaut, pada 26 Sya'ban 1254 H, sekitar tahun 1838 M menurut perkiraan konversi. Rincian tentang masa kecil dan keluarganya sangat terbatas.\n\n2. Jejaring Sanad, Guru & Perjalanan Menuntut Ilmu\n\nGuru pertamanya disebut sang ayah, Habib Alwi Al-Haddad. Ia juga belajar kepada Habib Ali bin Husein Al-Haddad. Kapan dan bagaimana ia sampai ke Nusantara tidak tercatat secara pasti dalam rujukan yang tersedia.\n\nDi Batavia ia disebut sering hadir di majelis para habaib yang berpusat di kediaman Habib Ali Al-Habsyi, Kwitang.\n\n3. Kiprah Dakwah, Karya & Warisan Institusi\n\nMasjid, madrasah, atau karya tulis yang beliau dirikan tidak tercatat dalam rujukan yang kami baca. Jejaknya hari ini terutama berupa maqbarah di pemakaman keluarga Al-Haddad, di samping Masjid Jami At-Taubah, Rawajati Timur II, Pancoran. Lahan itu milik Habib Abdullah bin Ja'far Al-Haddad, sahabat beliau, dan kini dikelola keturunannya.\n\n4. Kisah Keteladanan, Akhlak & Riwayat Hikmah\n\nMenurut riwayat yang beredar, julukan Kuncung berasal dari kopiah berkuncung yang selalu dikenakannya. Satu versi manakib menyebut panggilan itu diberikan oleh gurunya, Habib Abdullah bin Muhsin Al-Attas.\n\nDalam penuturan masyarakat, beliau dikenang sederhana dan dermawan, serta kerap muncul saat orang membutuhkan pertolongan. Banyak cerita luar biasa dilekatkan kepadanya, tetapi kebenarannya sulit dibuktikan. Karena itu yang layak dibawa pulang adalah sisi yang dapat diteladani: hidup tidak berlebihan dan ringan tangan membantu sesama.\n\n5. Tradisi Doa, Wirid & Amalan yang Dihidupkan\n\nWirid atau amalan khusus beliau tidak tercatat secara pasti. Di maqbarahnya diadakan peringatan Maulid Nabi setiap Ahad ketiga bulan Rabiul Awal selepas Asar. Ikutilah dengan memperbanyak shalawat, menjaga adab, dan meneladani akhlak Rasulullah SAW.\n\n6. Wafat, Haul & Pelajaran Tauhid bagi Peziarah\n\nHabib Kuncung wafat pada 29 Sya'ban 1345 H. Banyak tulisan menyandingkannya dengan tahun 1926, padahal menurut hitungan kalender tanggal tersebut kira-kira jatuh pada awal Maret 1927. Usianya pun disebut berbeda, ada yang menulis 93 tahun dan ada yang hanya menyebut 90-an.\n\nDi makam ini sebagian peziarah meyakini air dari gentong membawa berkah. Penting diingat, air itu air biasa. Berziarahlah untuk mendoakan beliau, mengingat kematian, dan memperbarui keyakinan bahwa pertolongan, kesembuhan, dan rezeki datang hanya dari Allah SWT.",
    source: 'Tirto.id (2017); Alif.id, Spiritualisme Habib Kuncung; SINDOnews',
    sourceUrl: 'https://tirto.id/mencari-berkah-dengan-berziarah-ke-makam-habib-crEF',
    additionalSources: [
      'https://alif.id/read/cs/spiritualisme-habib-kuncung-b230409p/',
      'https://kalam.sindonews.com/read/1099863/786/silsilah-habib-kuncung-ulama-yang-disebut-sebagai-ahli-darkah-1684231504',
      'https://sites.google.com/site/pustakapejaten/manaqibbiografi/6-habaib-nusantara/al-habib-ahmad-bin-alwy-al-hadad-kuncung',
    ],
    readTime: '2 menit',
    status: 'draft',
    factCheckNotes:
      "(1) Lahir 26 Sya'ban 1254 H, guru, dan wafat 29 Sya'ban 1345 H hanya dari Alif.id/SINDOnews yang terbaca sebagian lewat hasil pencarian dan tampak bersumber dari teks yang sama. (2) 29 Sya'ban 1345 H kira-kira 4 Maret 1927, bukan 1926. (3) Usia 93 tidak cocok dengan 1254-1345 H (sekitar 91 tahun Hijriah). (4) Julukan dan kisah adalah tutur lisan. (5) Data paling tipis dari lima tokoh; perlu manakib dari pengelola makam.",
  },
  {
    id: 'rubrik-habib-ali-kwitang-penggembala-sanad',
    siteId: 'habib-ali-kwitang',
    siteName: 'Al-Habib Ali bin Abdurrahman Al-Habsyi',
    location: 'Kwitang, Jakarta Pusat',
    category: 'Kisah Rahasia',
    verificationLevel: 'fakta_sejarah',
    title: 'Dari Penggembala Kambing di Hadramaut hingga Majelis Taklim Kwitang',
    content:
      'Habib Ali bin Abdurrahman Al-Habsyi lahir di Kwitang, Jakarta Pusat, pada 20 April 1870 dan ditinggal wafat sang ayah ketika masih kecil. Memenuhi wasiat ayahnya agar menuntut ilmu ke Hadramaut dan Tanah Suci, beliau berangkat belajar kepada para ulama besar, termasuk Habib Ali bin Muhammad Al-Habsyi (penulis Maulid Simthud Durar) di Seiwun.\n\nKarena memahami keterbatasan ekonomi sang ibu, selama menimba ilmu di Hadramaut beliau tidak gengsi bekerja sebagai penggembala kambing demi mencukupi kebutuhan hidup sehari-hari. Sepulang ke Tanah Air dan berdakwah, beliau tetap menjaga kesederhanaan dengan berdagang kecil di Pasar Tanah Abang, sekaligus mendirikan Masjid Al-Riyadh, Madrasah Unwanul Falah, dan Majelis Taklim Kwitang yang menjadi salah satu pelopor majelis taklim di Indonesia.\n\nKeteladanan beliau bukan hanya pada kedalaman ilmu, melainkan juga pada adab kepada ibu, kesederhanaan hidup, serta keramahan kepada semua kalangan—termasuk kepada orang yang tidak menyukainya. Beliau wafat pada 13 Oktober 1968 di usia 98 tahun.',
    source: 'Laduni.id & Riset Sejarah Habib Ali Kwitang (ResearchGate)',
    sourceUrl:
      'https://www.laduni.id/post/read/259/biografi-habib-ali-bin-abdurrahman-al-habsyi-habib-ali-kwitang',
    readTime: '3 menit',
    status: 'draft',
  },
  {
    id: 'rubrik-habib-sholeh-tanggul-shalawat-mansub',
    siteId: 'habib-sholeh-tanggul-jember',
    siteName: 'Al-Habib Sholeh bin Muhsin Al-Hamid',
    location: 'Tanggul, Jember, Jawa Timur',
    category: 'Hikmah & Karomah',
    verificationLevel: 'riwayat_tutur',
    title: 'Sejarah Shalawat Mansub dan Masa Khalwat Habib Sholeh Tanggul',
    content:
      "Habib Sholeh bin Muhsin Al-Hamid lahir di Wadi 'Amd, Hadramaut, pada 17 Jumadil Awal 1313 H (1895 M), lalu berhijrah ke Indonesia pada tahun 1921 sebelum akhirnya menetap di Tanggul, Jember. Di sebelah selatan Stasiun Tanggul, beliau membangun dan mewakafkan Masjid Riyadhus Shalihin yang hingga kini menjadi pusat ibadah dan ziarah.\n\nNama beliau sangat erat dengan tradisi bacaan Shalawat Mansub. Menurut riwayat tutur dan tradisi lisan para murid yang diteliti dalam kajian akademik, ada dua versi asal-usul bacaan tersebut: sebagian menuturkan diterima saat berkhalwat ketika berziarah di Madinah, dan sebagian lain mengaitkannya dengan masa uzlah beliau di Tanggul.\n\nShalawat Mansub diajarkan secara lisan oleh Habib Sholeh kepada masyarakat yang meminta didoakan agar hati tenang dan urusan dimudahkan Allah SWT. Sebagai peziarah, sikap terbaik adalah meluruskan niat: berdoa hanya kepada Allah dan menjadikan ketekunan dzikir serta shalawat beliau sebagai teladan. Beliau wafat pada 9 Syawal 1396 H (3 Oktober 1976).",
    source: 'Wikipedia & Kajian Akademik Tradisi Sholawat Mansub (ResearchGate)',
    sourceUrl:
      'https://www.researchgate.net/publication/343383406_Tradisi_Sholawat_Mansub_Habib_Sholeh_Bin_Muhsin_Al-Hamid_di_Tempeh_Tengah_Lumajang',
    readTime: '3 menit',
    status: 'draft',
  },
  {
    id: 'rubrik-habib-abu-bakar-gresik-majelis-rauhah',
    siteId: 'habib-abu-bakar-gresik',
    siteName: 'Al-Qutb Al-Habib Abu Bakar bin Muhammad Assegaf',
    location: 'Gresik, Jawa Timur',
    category: 'Manuskrip',
    verificationLevel: 'fakta_sejarah',
    title: 'Tradisi Majelis Rauhah dan Pembacaan Hadis di Kampung Arab Gresik',
    content:
      "Di Kampung Arab, dekat Masjid Jami' Alun-Alun Gresik, Al-Habib Abu Bakar bin Muhammad Assegaf menghidupkan tradisi ilmiah bernama Majelis Rauhah—yaitu majelis pembacaan kitab-kitab klasik dan hadis shahih yang umumnya digelar sore hari sebagai ruang penyegaran ilmu dan ruhani.\n\nDari kediaman beliau di Gresik, majelis ini melahirkan banyak murid dan ulama yang kemudian melanjutkan estafet dakwah serta pengajaran adab ke berbagai penjuru Nusantara. Hingga kini, tradisi peringatan haul beliau rutin diperingati dengan tertib setiap tanggal 17–18 Dzulhijjah, beberapa hari usai Iduladha.\n\nWarisan terbesar Majelis Rauhah bukan sekadar keramaian acara tahunan, melainkan budaya menjaga sanad pembacaan kitab, ketekunan bermajelis ilmu, dan sikap adab terhadap para guru.",
    source: 'Arsip Reportase Pesantren Dalwa & Jadwal Haul Gresik (Sholawat Mania)',
    sourceUrl: 'https://www.sholawatmania.id/haul/haul-habib-abu-bakar-assegaf-gresik',
    readTime: '2 menit',
    status: 'draft',
  },
  {
    id: 'rubrik-habib-abdullah-empang-bogor-hafal-quran',
    siteId: 'habib-abdullah-empang-bogor',
    siteName: 'Al-Habib Abdullah bin Mukhsin Al-Attas',
    location: 'Empang, Bogor, Jawa Barat',
    category: 'Manuskrip',
    verificationLevel: 'fakta_sejarah',
    title: "Hafal Al-Qur'an di Usia 17 Tahun hingga Menggerakkan Majelis Empang Bogor",
    content:
      "Habib Abdullah bin Mukhsin Al-Attas lahir di Haurah, kawasan Al-Kasri, Hadramaut, Yaman, pada 20 Jumadil Awal 1265 H. Sejak belia beliau mendapat pendidikan agama ketat dari ayahnya dan para guru terkemuka di Hadramaut, di antaranya Syekh Umar bin Faraj bin Sabah, hingga berhasil menghafal Al-Qur'an pada usia 17 tahun.\n\nPada tahun 1282 H beliau menunaikan ibadah haji pertamanya dan memanfaatkan perjalanan di Tanah Suci untuk berdialog ilmu dengan para ulama besar. Di Nusantara, dakwah beliau berpusat di kawasan Empang, Bogor, yang kelak dikenal luas melalui Masjid Keramat Empang dan tradisi pembacaan Ratib Al-Attas serta Ratib Al-Haddad yang terus diwariskan lintas generasi.\n\nBeliau wafat pada 29 Dzulhijjah 1351 H di Bogor. Di mata para santri dan ulama Bogor, warisan utamanya adalah kecintaan pada Al-Qur'an, kedisiplinan wirid harian, serta keteladanan dalam membina masyarakat.",
    source: 'Laduni.id & Arsip Sejarah Keramat Empang Bogor (indo.hadhramaut.info)',
    sourceUrl:
      'https://www.laduni.id/post/read/65023/ziarah-di-makam-habib-abdullah-bin-mukhsin-habib-keramat-dari-empang-bogor',
    readTime: '3 menit',
    status: 'draft',
  },
  {
    id: 'rubrik-habib-idrus-al-jufri-guru-tua-alkhairaat',
    siteId: 'habib-idrus-bin-salim-al-jufri-palu',
    siteName: 'Al-Habib Sayyid Idrus bin Salim Al-Jufri (Guru Tua)',
    location: 'Kamonji, Palu Barat, Kota Palu',
    category: 'Kisah Rahasia',
    verificationLevel: 'fakta_sejarah',
    title: 'Menembus Lautan Tanpa Lelah: Kisah Guru Tua dan Ratusan Madrasah Alkhairaat',
    content:
      'Habib Idrus bin Salim Al-Jufri—akrab disapa Guru Tua—lahir di Hadramaut, Yaman, pada Maret 1892 (sebagian sumber mencatat 13 Maret, sebagian lain 15 Maret 1892) dari ayah seorang mufti dan ibu yang memiliki hubungan kekerabatan dengan Raja Wajo, Sulawesi Selatan. Pada 1930 beliau menetap di Palu, Sulawesi Tengah, dan mendirikan lembaga pendidikan Islam Alkhairaat.\n\nCatatan sejarah pariwisata dan pendidikan Sulawesi Tengah merekam ketabahan luar biasa beliau dalam menyebarkan ilmu ke kawasan timur Indonesia: perjalanan dakwah ditempuh berbulan-bulan mengarungi laut, bahkan berjalan kaki bila tidak ada kendaraan. Hingga akhir hayatnya pada 22 Desember 1969, ia tercatat mendirikan 420 madrasah di wilayah Sulawesi Tengah—dan berkembang menjadi lebih dari 1.500 sekolah serta madrasah di Indonesia Timur pada dekade-dekade berikutnya.\n\nBahkan pada 1968 ketika sakit parah dan selama delapan bulan hanya meminum jus kurma, beliau tetap istiqamah mengajar. Atas jasanya di bidang pendidikan dan kebangsaan, namanya diabadikan sebagai nama bandara di Kota Palu.',
    source: 'Dinas Pariwisata Provinsi Sulawesi Tengah & Republika Khazanah',
    sourceUrl:
      'https://www.pariwisata.sultengprov.go.id/data-pariwisata/destinasi-pariwisata/daya-tarik-wisata/dtw-kota-palu/216-wisata-religi-kota-palu-guru-tua-tokoh-pendidikan-agama-islam-yang-bangkitkan-pendidikan-di-indonesia-timur.html',
    readTime: '3 menit',
    status: 'draft',
  },
];
