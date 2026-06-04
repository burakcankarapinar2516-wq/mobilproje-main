# GigPath 🚀

GigPath, serbest çalışanların (freelancer), dijital göçebelerin ve bağımsız profesyonellerin tüm finansal işlemlerini, müşteri portföylerini, projelerini ve faturalarını tek bir ekrandan yönetebilmelerini sağlayan gelişmiş bir profesyonel asistan uygulamasıdır. 

"Mobil Programlama" dersi proje şartnamesinde yer alan **9. GigPath (Freelancer Finans ve Portföy Yönetimi)** konseptine %100 uyumlu olarak geliştirilmiştir.

## 🌟 Proje Özeti ve Kapsam

Birden fazla platformda (Upwork, Bionluk, Fiverr vb.) veya bağımsız çalışan bir profesyonelin karşılaştığı en büyük zorluk; gelir/gider takibi, proje planlaması ve profesyonel faturalandırma süreçlerinin dağınıklığıdır. GigPath bu karmaşayı tek bir platformda çözer.

* **Hedef Kitle:** Serbest çalışan yazılımcılar, tasarımcılar, çevirmenler ve dijital göçebeler.
* **Ana Vaat:** Karmaşık finansal kayıtları basitleştirmek, tek tuşla kurumsal PDF fatura oluşturmak ve proje süreçlerini yönetmek.

## ✨ Temel Özellikler (MVP & Ekstralar)

- **Müşteri ve Proje Yönetimi (CRM):** Tüm müşterilerinizi, adaylarınızı ve devam eden projelerinizi Kanban/Liste yaklaşımıyla takip edin.
- **Finansal Takip (Gelir/Gider/Abonelikler):** Aylık ve yıllık finansal durumunuzu özel bir gösterge paneli (Dashboard) ile anlık analiz edin.
- **PDF Fatura Oluşturma (Teknik Odak):** Tamamladığınız projeler için profesyonel PDF faturaları (`jsPDF` ile uçta) anında oluşturun ve müşterilerinize göndermeye hazır hale getirin.
- **Güvenli Kimlik Doğrulama:** JWT tabanlı güvenli oturum yönetimi ile kişisel finansal verilerinizi güvenceye alın. 
- **Yerel/Bulut Veritabanı Mimarisi (SQLite):** Sistem, ders şartnamesine uygun olarak veri yönetimi için **SQLite** veritabanını (`database.sqlite`) kullanmaktadır.
- **Android & Mobil Platform Desteği (Capacitor):** Şartnameye uygun olarak proje, **Capacitor** native köprüsü ile Android uygulamasına dönüştürülebilir yapıdadır.
- **🎮 Eğlence / Bonus Özellik (Gamification):** Bir fatura başarıyla "Ödendi" olarak işaretlendiğinde, ödeme başarısını kutlayan ekrandan aşağı düşen **altın paralar** ve **Mario jeton sesi efekti**! 🪙🔊

## 🛠️ Kullanılan Teknolojiler ve Mimari

* **Mobil/Önyüz (Frontend):** React (Cross-Platform SPA uyumlu), TypeScript, Tailwind CSS, Framer Motion (Animasyonlar), Lucide Icons, jsPDF.
* **Arkayüz (Backend/Local Server):** Node.js, Express, JWT (JSON Web Token), bcrypt.
* **Veritabanı Katmanı:** SQLite3 (`sqlite` & `sqlite3` modülleri ile ilişkisel veritabanı).
* **Mobil Köprü Altyapısı:** @capacitor/core & @capacitor/android (Android Studio ve Gradle entegrasyonlu native çıktı).
* **Mimari Yaklaşım:** MVVM ve Clean Architecture prensiplerinden ilham alınarak, iş mantığı (Store/Context) ile arayüz (UI Components) birbirinden izole edilmiştir. Kapsamlı State Management için Zustand (useStore) kullanılmıştır.

## 📱 Ekran Görüntüleri

| Dashboard (Gösterge Paneli) | Fatura Yönetimi (PDF) | Müşteri Portföyü |
|:---:|:---:|:---:|
| <img src="./assets/dashboard.png" width="200"/> | <img src="./assets/invoices.png" width="200"/> | <img src="./assets/clients.png" width="200"/> |

## 🚀 Kurulum ve Çalıştırma

### 1. Yerel Web Geliştirme Ortamı
Projeyi yerel tarayıcı ortamınızda çalıştırmak için aşağıdaki adımları izleyebilirsiniz:

```bash
# Bağımlılıkları yükleyin
npm install

# Projeyi derleyin ve Express backend + Vite frontend sunucusunu başlatın
npm run dev
```

### 2. Android Mobil Derleme (Capacitor & Android Studio)
Şartnameye uygun olarak projeyi Android platformunda çalıştırmak veya bir APK paketi elde etmek için:

```bash
# 1. Projenin üretim dağıtımını (production bundle) oluşturun
npm run build

# 2. Üretilen dosyaları Android projesine aktarın ve senkronize edin
npx cap sync

# 3. Android Studio'yu açıp projeyi çalıştırın veya derleyin
npx cap open android
```

## 🏆 Değerlendirme Kriterleri Uyumluluğu

* **Teknik Yetkinlik ve Mimari (%35):** Uygulama Clean Architecture mantığına uygun modüler bir `src` klasör yapısına sahiptir. Veri saklama işlemleri şartnamede belirtildiği gibi gerçek bir **SQLite** veritabanı üzerinde SQL sorgularıyla yürütülmektedir.
* **Kullanıcı Deneyimi ve Eğlence (%25):** Modern, duyarlı (responsive) UI tasarımı, PWA özellikleri ve mikro animasyonlar (altın yağmuru vb.) mevcuttur.
* **Problem Çözme ve İnovasyon (%20):** Freelancer'ların finansal karmaşası tek ekranda çözülmüştür.
* **Kariyer ve Profesyonellik (%20):** Bu README belgesi, sürdürülebilir commit geçmişi ve düzenli kod yapısı, portföyünüz için profesyonel bir standart sunar.

---
*Bu proje "Mobil Programlama" dersi proje şartnamesine uygun olarak geliştirilmiştir.*
