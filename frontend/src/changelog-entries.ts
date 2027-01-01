import type { ChangelogEntry } from './changelog';

// The release notes themselves, kept apart from changelog.ts so that the app can
// decide whether there is anything unseen without carrying every entry ever written
// in its startup bundle. Newest first.
export const CHANGELOG: ChangelogEntry[] = [
  {
    timestamp: "2027-01-01T22:16:23.000Z",
    changes: [{
      emoji: "🌍",
      sv: "Appen finns nu på spanska! Välj Español under Inställningar eller på inloggningssidan. Mejlen från appen kommer också på spanska om det är det språk du använder.",
      en: "The app is now available in Spanish! Choose Español under Settings or on the sign-in page. Emails from the app also arrive in Spanish if that is the language you use.",
      tr: "Uygulama artık İspanyolca kullanılabiliyor! Ayarlar bölümünde veya giriş sayfasında Español seçeneğini seçin. Uygulamayı İspanyolca kullanıyorsanız uygulamadan gelen e-postalar da İspanyolca olur.",
      ja: "アプリがスペイン語に対応しました！設定またはログイン画面で「Español」を選んでください。アプリをスペイン語でお使いの場合は、アプリからのメールもスペイン語で届きます。",
      es: "¡La app ya está disponible en español! Elige Español en Ajustes o en la página de inicio de sesión. Los correos de la app también llegan en español si es el idioma que usas.",
    }, {
      emoji: "✏️",
      sv: "Svenska ord som hade blivit kvar i de engelska och turkiska teknikbeskrivningarna är nu översatta. Flera turkiska beskrivningar är också omskrivna så att de går att förstå. Rubriker och menyval börjar också med stor bokstav överallt.",
      en: "Swedish words left behind in the English and Turkish technique descriptions have now been translated. Several Turkish descriptions have also been reworded so that they make sense. Headings and menu items now start with a capital letter everywhere too.",
      tr: "İngilizce ve Türkçe teknik açıklamalarında kalmış olan İsveççe sözcükler artık çevrildi. Bazı Türkçe açıklamalar da anlaşılır olacak şekilde yeniden yazıldı. Başlıklar ve menü seçenekleri de artık her yerde büyük harfle başlıyor.",
      ja: "英語とトルコ語の技の説明に残っていたスウェーデン語を翻訳しました。トルコ語の説明の一部も、意味が伝わるように書き直しました。見出しとメニュー項目の大文字表記も統一しました。",
      es: "Ya se han traducido las palabras suecas que quedaban en las descripciones de técnicas en inglés y turco. También se han reescrito varias descripciones en turco para que se entiendan. Además, los títulos y las opciones de menú empiezan ahora con mayúscula en todas partes.",
    }],
  },
  {
    timestamp: "2026-12-27T18:11:00.714Z",
    changes: [{
      emoji: "📖",
      sv: "Kihon i Fördjupning visas nu som en sammanhängande läsvy med alla avsnitt öppna. Tydligare grupprubriker och en sökning på romaji, kanji och förklaringar hjälper dig att hitta rätt.",
      en: "Kihon in Further study now has a continuous reading view with every section open. Clearer group headings and search by romaji, kanji and explanations help you find your way.",
      tr: "Derinlemesine çalışma bölümündeki Kihon artık tüm bölümlerin açık olduğu kesintisiz bir okuma görünümünde sunuluyor. Daha belirgin grup başlıkları ve romaji, kanji ya da açıklamayla arama, aradığınızı bulmanıza yardımcı oluyor.",
      ja: "詳しく学ぶの「基本」が、すべての項目を開いたまま読める画面になりました。グループの見出しが見やすくなり、ローマ字・漢字・説明で検索できます。",
      es: "Kihon, en Profundización, se muestra ahora como una lectura continua con todas las secciones abiertas. Los títulos de grupo más claros y la búsqueda por romaji, kanji y explicaciones te ayudan a encontrar lo que buscas.",
    }],
  },
  {
    timestamp: "2026-12-27T10:15:00.000Z",
    changes: [{
      emoji: "👋",
      sv: "Inloggning och kontoskapande har fått tydligare ingångar. När du ansöker om konto ser du vilket steg du är på och vad som händer efter att ansökan har skickats.",
      en: "Signing in and creating an account now have clearer entry points. When applying for an account, you can see your current step and what happens after you submit your application.",
      tr: "Giriş yapma ve hesap oluşturma seçenekleri artık daha belirgin. Hesap başvurusu yaparken hangi adımda olduğunuzu ve başvurunuzu gönderdikten sonra ne olacağını görebilirsiniz.",
      ja: "ログインとアカウント作成の入口がわかりやすくなりました。アカウントを申請する際に、現在の手順と送信後の流れを確認できます。",
      es: "Iniciar sesión y crear una cuenta tienen ahora accesos más claros. Al solicitar una cuenta ves en qué paso estás y qué ocurre después de enviar la solicitud.",
    }, {
      emoji: "🔑",
      sv: "Använder du mejlkod kan du nu göra din första inloggning via länken i välkomstmejlet efter att din ansökan har godkänts. Länken gäller i 24 timmar och används en gång. Vanlig inloggning finns kvar om länken har gått ut.",
      en: "If you use email codes, you can now sign in for the first time through the link in your welcome email after your application is approved. The link is valid for 24 hours and can be used once. Ordinary sign-in remains available if it has expired.",
      tr: "E-posta kodu kullanıyorsanız başvurunuz onaylandıktan sonra hoş geldiniz e-postasındaki bağlantıyla ilk kez giriş yapabilirsiniz. Bağlantı 24 saat geçerlidir ve bir kez kullanılabilir. Süresi dolduysa normal giriş seçeneği kullanılabilir.",
      ja: "メールコードをご利用の方は、申請の承認後、お迎えのメール内のリンクから初回ログインできるようになりました。リンクは24時間有効で、1回のみ使用できます。期限切れの場合も、通常の方法でログインできます。",
      es: "Si usas códigos por correo, ahora puedes iniciar sesión por primera vez con el enlace del correo de bienvenida, una vez aprobada tu solicitud. El enlace es válido durante 24 horas y se usa una sola vez. Si ha caducado, puedes iniciar sesión como siempre.",
    }],
  },
  {
    timestamp: "2026-12-27T09:48:16.000Z",
    changes: [{
      emoji: "📖",
      sv: "Kihon under Teori → Fördjupning har fått tydligare rubriker och lugna bakgrundsytor som håller ihop tekniker och förklaringar. Teknikgrupper heter nu Kenkei.",
      en: "Kihon under Theory → Further study has clearer headings and subtle backgrounds that keep techniques and explanations together. Technique groups is now called Kenkei.",
      tr: "Teori → Derinlemesine çalışma altındaki Kihon, teknikleri ve açıklamalarını bir arada tutan daha belirgin başlıklar ve sade arka planlarla yenilendi. Teknik gruplarının adı artık Kenkei.",
      ja: "理論 → 詳しく学ぶの「基本」で、見出しを見やすくし、技と説明を淡い背景でまとめました。「技術グループ」の名称は「拳系」になりました。",
      es: "Kihon, en Teoría → Profundización, tiene títulos más claros y fondos suaves que mantienen juntas las técnicas y sus explicaciones. Los grupos de técnicas se llaman ahora Kenkei.",
    }],
  },
  {
    timestamp: "2026-12-18T19:30:00.000Z",
    changes: [{
      emoji: "📣",
      sv: "Administratörer: det går att skicka notiser från appen igen. Sedan förra helgen misslyckades det med ett felmeddelande, oavsett mottagare.",
      en: "Administrators: sending notifications from the app works again. Since last weekend it failed with an error message, whoever the recipients were.",
      tr: "Yöneticiler: uygulamadan yeniden bildirim gönderilebiliyor. Geçen hafta sonundan beri, alıcılar kim olursa olsun gönderim bir hata mesajıyla başarısız oluyordu.",
      ja: "管理者の方へ：アプリから通知を再び送信できるようになりました。先週末から、送信先にかかわらず、エラーメッセージが表示されて送信できない状態でした。",
      es: "Administradores: ya se pueden volver a enviar notificaciones desde la app. Desde el fin de semana pasado fallaba con un mensaje de error, fueran quienes fueran los destinatarios.",
    }],
  },
  {
    timestamp: "2026-12-17T09:43:37.000Z",
    changes: [{
      emoji: "🔔",
      sv: "Notiser stängs inte längre av när appen uppdateras eller installeras om. Vi har också rättat fel som kunde göra att notiser inte kom fram till vissa telefoner och webbläsare. Om notiserna redan har stängts av hos dig behöver du aktivera dem en gång till under Inställningar.",
      en: "Notifications are no longer turned off when the app is updated or reinstalled. We have also fixed errors that could keep notifications from reaching some phones and browsers. If yours have already been turned off, you need to enable them once more under Settings.",
      tr: "Uygulama güncellendiğinde veya yeniden yüklendiğinde bildirimler artık kapanmıyor. Bildirimlerin bazı telefonlara ve tarayıcılara ulaşmasını engelleyebilen hataları da düzelttik. Bildirimleriniz zaten kapandıysa Ayarlar bölümünden bir kez daha etkinleştirmeniz gerekir.",
      ja: "アプリの更新や再インストールで通知がオフになることがなくなりました。また、一部のスマートフォンやブラウザに通知が届かないことがある不具合も修正しました。すでに通知がオフになっている場合は、設定からもう一度有効にしてください。",
      es: "Las notificaciones ya no se desactivan al actualizar o reinstalar la app. También hemos corregido errores que podían impedir que llegaran a algunos teléfonos y navegadores. Si las tuyas ya se habían desactivado, tienes que volver a activarlas en Ajustes.",
    }],
  },
  {
    timestamp: "2026-12-16T23:00:00.000Z",
    changes: [{
      emoji: "🔑",
      sv: "Administratörer: en klubbadministratör som byter klubb är inte längre administratör för den gamla klubben. Tidigare följde rollen med utan att synas. Medlemmens sida visar nu alla roller, även för andra klubbar och förbund.",
      en: "Administrators: a branch administrator who changes branches no longer administers the old one. The role used to stay without being visible. A member's page now shows all their roles, including those for other branches and federations.",
      tr: "Yöneticiler: kulüp değiştiren bir kulüp yöneticisi artık eski kulübünün yöneticisi olarak kalmıyor. Önceden bu rol görünmeden devam ediyordu. Üyenin sayfası artık diğer kulüpler ve federasyonlar için olanlar dahil tüm rolleri gösteriyor.",
      ja: "管理者の方へ：支部管理者が支部を変わると、元の支部の管理者ではなくなるようになりました。これまでは、表示されないまま権限が残っていました。会員のページには、他の支部や連盟のものも含め、すべての権限が表示されます。",
      es: "Administradores: un administrador de club que cambia de club deja de administrar el anterior. Antes conservaba el rol sin que se viera. La página de cada miembro muestra ahora todos sus roles, también los de otros clubes y federaciones.",
    }],
  },
  {
    timestamp: "2026-12-16T20:30:00.000Z",
    changes: [{
      emoji: "👥",
      sv: "Administratörer: förbundets sida visar nu vilka som är förbundsadministratörer, med namn och e-postadress, och WSKO-sidan visar WSKO-administratörerna. Listorna syns bara för den som själv administrerar den nivån. Tekniska administratörer kallas inte längre WSKO-administratörer i klubbens medlemslista.",
      en: "Administrators: a federation's page now shows who its administrators are, with names and email addresses, and the WSKO page shows the WSKO administrators. Only those who administer that level themselves can see the lists. Technical administrators are no longer called WSKO administrators in a branch's member list.",
      tr: "Yöneticiler: federasyon sayfası artık federasyon yöneticilerini adları ve e-posta adresleriyle, WSKO sayfası da WSKO yöneticilerini gösteriyor. Listeleri yalnızca o düzeyi yönetenler görebilir. Teknik yöneticiler kulübün üye listesinde artık WSKO yöneticisi olarak gösterilmiyor.",
      ja: "管理者の方へ：連盟のページに連盟管理者の名前とメールアドレスが、WSKOのページにWSKO管理者が表示されるようになりました。一覧を見られるのは、その範囲を管理する方だけです。また、支部の会員一覧で技術管理者がWSKO管理者と表示されることはなくなりました。",
      es: "Administradores: la página de una federación muestra ahora quiénes la administran, con nombre y correo electrónico, y la página de WSKO muestra a los administradores de WSKO. Solo ve las listas quien administra ese nivel. Los administradores técnicos ya no aparecen como administradores de WSKO en la lista de miembros del club.",
    }],
  },
  {
    timestamp: "2026-12-16T19:15:00.000Z",
    changes: [{
      emoji: "🏯",
      sv: "Administratörer: nya klubbar väljs nu ur klubbregistret, så att samma klubb inte hamnar i appen två gånger. Om någon ansöker med en klubb som saknas i registret väljer du rätt klubb, eller skapar den och anger vilket förbund den tillhör, innan du godkänner.",
      en: "Administrators: new branches are now chosen from the club directory, so the same club does not end up in the app twice. If someone applies with a club that is missing from the directory, choose the right club, or create it and say which federation it belongs to, before approving.",
      tr: "Yöneticiler: aynı kulübün uygulamada iki kez yer almaması için yeni kulüpler artık kulüp listesinden seçiliyor. Biri listede olmayan bir kulüple başvurursa, onaylamadan önce doğru kulübü seçin ya da kulübü oluşturup hangi federasyona bağlı olduğunu belirtin.",
      ja: "管理者の方へ：同じクラブがアプリに重複して登録されないよう、新しい支部はクラブ名簿から選択するようになりました。名簿にないクラブで申請があった場合は、承認する前に正しいクラブを選択するか、新しく作成して所属する連盟を指定してください。",
      es: "Administradores: los clubes nuevos se eligen ahora del directorio de clubes, para que un mismo club no aparezca dos veces en la app. Si alguien presenta una solicitud con un club que no está en el directorio, elige el club correcto, o créalo e indica a qué federación pertenece, antes de aprobarla.",
    }],
  },
  {
    timestamp: "2026-12-09T20:52:22.000Z",
    changes: [{
      emoji: "📖",
      sv: "Kihon under Teori → Fördjupning är tydligare indelat och kräver högst tre utfällningar inom teknikgrupperna. Djupare delar visas direkt under sina rubriker. Uttryck och talesätt har fått en introduktion.",
      en: "Kihon under Theory → Further study has a clearer structure, with no more than three expandable levels within its technique groups. Deeper sections appear directly under their headings. Expressions and sayings now includes an introduction.",
      tr: "Teori → Derinlemesine çalışma altındaki Kihon daha açık bir yapıya kavuştu. Teknik gruplarında en fazla üç açılır düzey bulunuyor; daha derindeki bölümler doğrudan başlıklarının altında gösteriliyor. İfadeler ve özdeyişler bölümüne bir giriş eklendi.",
      ja: "理論 → 詳しく学ぶの「基本」を、よりわかりやすく整理しました。技のグループ内で開く階層は最大3段階となり、それより深い項目は見出しの下にそのまま表示されます。「表現と修行の言葉」には導入文を追加しました。",
      es: "Kihon, en Teoría → Profundización, está mejor organizado y tiene como máximo tres niveles desplegables dentro de los grupos de técnicas. Las partes más profundas se muestran directamente bajo sus títulos. Expresiones y máximas tiene ahora una introducción.",
    }],
  },
  {
    timestamp: "2026-12-09T14:00:00.000Z",
    changes: [{
      emoji: "🔧",
      sv: "Har du installerat appen på hemskärmen och saknat sidor efter en uppdatering? Det är åtgärdat. Appen har hämtat sina filer på nytt i den här uppdateringen, och dina inställningar och studiedata finns kvar. Om en sida ändå inte går att öppna kan du välja Installera om appen under Inställningar → Felsökning.",
      en: "Have you installed the app on your home screen and found pages missing after an update? That is fixed. The app downloaded its files again with this update, and your settings and study data are kept. If a page still will not open, choose Reinstall the app under Settings → Troubleshooting.",
      tr: "Uygulamayı ana ekranınıza yüklediyseniz ve bir güncellemeden sonra bazı sayfaların eksik olduğunu gördüyseniz, bu sorun giderildi. Uygulama bu güncellemeyle dosyalarını yeniden indirdi; ayarlarınız ve çalışma verileriniz korunur. Bir sayfa yine de açılmıyorsa Ayarlar → Sorun giderme bölümünden Uygulamayı yeniden yükle'yi seçin.",
      ja: "ホーム画面に追加したアプリで、更新後に一部のページが表示されない問題を修正しました。今回の更新でアプリのファイルを取得し直しました。設定と学習データはそのまま残ります。それでも開けないページがある場合は、設定 → トラブルシューティングの「アプリを再インストール」を選んでください。",
      es: "¿Tienes la app instalada en la pantalla de inicio y te faltaban páginas después de una actualización? Ya está solucionado. Con esta actualización la app ha vuelto a descargar sus archivos, y tus ajustes y datos de estudio se conservan. Si aun así alguna página no se abre, elige Reinstalar la app en Ajustes → Solución de problemas.",
    }],
  },
  {
    timestamp: "2026-12-06T19:16:42.000Z",
    changes: [{
      emoji: "✉️",
      adminOnly: true,
      sv: "Mejlen och introduktionstexterna har fått ett enhetligt tilltal. Hjälptexterna har kortats och nästa steg vid ansökan är tydligare.",
      en: "Emails and introductory texts now share a consistent tone. Help texts are shorter and the next steps when applying are clearer.",
      tr: "E-postalar ve tanıtım metinleri artık tutarlı bir üslup kullanıyor. Yardım metinleri kısaltıldı ve başvurudaki sonraki adımlar daha açık hale getirildi.",
      ja: "メールと紹介文の表現を統一しました。ヘルプを簡潔にし、利用申請の次の手順をわかりやすくしました。",
      es: "Los correos y los textos de introducción tienen ahora un tono uniforme. Los textos de ayuda son más breves y los siguientes pasos al presentar una solicitud están más claros.",
    }],
  },
  {
    timestamp: "2026-12-06T16:43:06.000Z",
    changes: [{
      emoji: "📖",
      sv: "Nu kan du läsa om appens tekniker, studiestöd och träningsverktyg redan före inloggning. Efter presentationen kan du enkelt gå vidare till att skapa konto.",
      en: "You can now read about the app's techniques, study aids and training tools before signing in. After the introduction, you can easily continue to create an account.",
      tr: "Artık giriş yapmadan önce uygulamadaki teknikler, çalışma yardımcıları ve antrenman araçları hakkında bilgi edinebilirsiniz. Tanıtımı okuduktan sonra kolayca hesap oluşturmaya geçebilirsiniz.",
      ja: "ログイン前に、アプリの技や学習・練習を支える機能について読めるようになりました。紹介を読み終えたら、そのままアカウント作成へ進めます。",
      es: "Ahora puedes leer sobre las técnicas, las ayudas al estudio y las herramientas de entrenamiento de la app antes de iniciar sesión. Después de la presentación puedes pasar fácilmente a crear una cuenta.",
    }],
  },
  {
    timestamp: "2026-12-04T21:16:16.000Z",
    changes: [
      {
        emoji: "🔎",
        sv: "När du ansöker kan du söka efter din klubb med land, ort eller namn. Saknas klubben kan du lägga till den själv.",
        en: "When applying, you can search for your club by country, town or name. If your club is missing, you can add it yourself.",
        tr: "Başvururken kulübünüzü ülke, şehir veya ad ile arayabilirsiniz. Kulübünüz listede yoksa kendiniz ekleyebilirsiniz.",
        ja: "利用を申し込む際に、国・地域・名前で所属クラブを検索できます。見つからない場合は、自分で追加できます。",
        es: "Al presentar tu solicitud puedes buscar tu club por país, localidad o nombre. Si no aparece, puedes añadirlo tú.",
      },
      {
        emoji: "🛠️",
        sv: "Administratörer kan granska nya klubbuppgifter separat från personens ansökan. Den som har godkänts kan använda appen under tiden.",
        en: "Administrators can review new club details separately from a person's application. Approved applicants can use the app while their club details are being reviewed.",
        tr: "Yöneticiler yeni kulüp bilgilerini kişinin başvurusundan ayrı olarak inceleyebilir. Başvurusu onaylanan kişiler bu sırada uygulamayı kullanabilir.",
        ja: "管理者は利用申請とは別に、新しいクラブ情報を確認できます。利用が承認された方は、クラブ情報の確認中もアプリを使えます。",
        es: "Los administradores pueden revisar los datos de un club nuevo por separado de la solicitud de la persona. Quien ya ha sido aprobado puede usar la app mientras tanto.",
      },
      {
        emoji: "✨",
        sv: "Små gränssnittsförbättringar vid inloggning och i formulär.",
        en: "Small interface improvements to sign-in and forms.",
        tr: "Giriş ekranı ve formlarda küçük arayüz iyileştirmeleri.",
        ja: "ログイン画面とフォームの表示を少し改善しました。",
        es: "Pequeñas mejoras de la interfaz en el inicio de sesión y en los formularios.",
      },
    ],
  },
  {
    timestamp: "2026-11-26T19:00:00.000Z",
    changes: [{
      emoji: "✨",
      sv: "När det är dags att gradera nästa gång kommer appen också att vara med och fira dig.",
      en: "When it's time for your next grading, the app will be there to celebrate with you too.",
      tr: "Bir sonraki derece sınavınızın zamanı geldiğinde, uygulama da sizinle birlikte kutlayacak.",
      ja: "次の昇級・昇段審査のときには、アプリも一緒にあなたをお祝いします。",
      es: "Cuando llegue tu próximo examen de grado, la app también estará ahí para celebrarlo contigo.",
    }],
  },
  {
    timestamp: "2026-11-26T13:04:59.000Z",
    changes: [
      {
        emoji: "💬",
        sv: "Två nya teman i både Quiz och Flashkort: träningskommandon och hälsningar samt kroppsdelar och träffytor. Öva 20 utvalda ord per tema med romaji och tydliga förklaringar. Quizen har tre svarsalternativ och samma ord som flashkorten. Efter 20 frågor visas ditt resultat, och du väljer själv om du vill öva igen.",
        en: "Two new topics in both Quiz and Flashcards: training commands and greetings, and body parts and striking surfaces. Practise 20 selected words per topic with romaji and clear explanations. The quizzes have three answer choices and use the same words as the flashcards. After 20 questions, you see your result and choose whether to practise again.",
        tr: "Quiz ve Bilgi kartları için iki yeni konu: antrenman komutları ve selamlaşmalar ile vücut bölümleri ve vuruş yüzeyleri. Her konuda seçilmiş 20 kelimeyi romaji ve anlaşılır açıklamalarla çalışın. Quizlerde üç cevap seçeneği bulunur ve bilgi kartlarıyla aynı kelimeler kullanılır. 20 sorudan sonra sonucunuzu görür ve tekrar çalışıp çalışmayacağınıza kendiniz karar verirsiniz.",
        ja: "クイズとフラッシュカードに「練習の号令と挨拶」「体の部位と当てる部位」を追加しました。各テーマで選んだ20語をローマ字と説明で学べます。クイズは3択で、フラッシュカードと同じ用語を使います。20問で結果を表示し、もう一度練習するかを選べます。",
        es: "Dos temas nuevos tanto en Cuestionario como en Tarjetas de estudio: órdenes de entrenamiento y saludos, y partes del cuerpo y superficies de golpeo. Practica 20 palabras seleccionadas por tema con romaji y explicaciones claras. El cuestionario tiene tres opciones de respuesta y usa las mismas palabras que las tarjetas. Tras 20 preguntas ves tu resultado y decides si quieres practicar otra vez.",
      },
      {
        emoji: "👣",
        sv: "Nytt quiz för fotförflyttningar! Öva samma nio fotförflyttningar som i flashkorten, med tre svarsalternativ och ditt resultat efter nio frågor.",
        en: "New Footwork quiz! Practise the same nine movements as in the flashcards, with three answer choices and your result after nine questions.",
        tr: "Yeni Ayak hareketleri quizi! Bilgi kartlarındaki aynı dokuz hareketi, üç cevap seçeneğiyle çalışın ve dokuz sorudan sonra sonucunuzu görün.",
        ja: "足運びのクイズを追加しました。フラッシュカードと同じ9種類を3択で練習し、9問の後に結果を確認できます。",
        es: "¡Nuevo cuestionario de desplazamientos! Practica los mismos nueve desplazamientos que en las tarjetas, con tres opciones de respuesta y tu resultado tras nueve preguntas.",
      },
    ],
  },
  {
    timestamp: "2026-11-26T12:32:33.000Z",
    changes: [
      {
        emoji: "🃏",
        sv: "Nya flashkort för Kamae! Öva ställningarna i Byakuren och Giwa med namn på framsidan och förklaring och familj på baksidan. Din grad väljer starturvalet: Kyū-urval för kyū och alla 17 för dan. Du kan alltid byta urval.",
        en: "New Kamae flashcards! Practise Byakuren and Giwa stances with names on the front and explanations and families on the back. Your grade sets the initial selection: the kyū selection for kyū grades and all 17 for dan grades. You can change the selection at any time.",
        tr: "Yeni Kamae bilgi kartları! Ön yüzde adları, arka yüzde açıklamaları ve gruplarıyla Byakuren ve Giwa duruşlarını çalışın. Dereceniz başlangıç seçimini belirler: kyū dereceleri için kyū seçimi, dan dereceleri için 17 duruşun tamamı. Seçimi istediğiniz zaman değiştirebilirsiniz.",
        ja: "構えのフラッシュカードを追加しました。表面の名称と裏面の説明・分類で、白蓮八陣と義和九陣の構えを学べます。級位では級向けの構え、段位では全17種類が最初に選ばれます。選択はいつでも変更できます。",
        es: "¡Nuevas tarjetas de Kamae! Practica las posturas de Byakuren y Giwa, con el nombre en el anverso y la explicación y la familia en el reverso. Tu grado determina la selección inicial: la selección de kyū para los kyū y las 17 para los dan. Puedes cambiar la selección cuando quieras.",
      },
    ],
  },
  {
    timestamp: "2026-11-26T11:51:34.000Z",
    changes: [
      {
        emoji: "📖",
        sv: "Ny fördjupning under Teori: utforska positioner och rörelser, teknikgrupper, träningsspråk, grader och titlar, etikett samt filosofi. Kihon visas med sina underrubriker och förklaringar, och sökningen hjälper dig till rätt avsnitt.",
        en: "New Further study section under Theory: explore positions and movements, technique groups, training language, ranks and titles, etiquette, and philosophy. Kihon keeps its headings and explanations, and search helps you find the right section.",
        tr: "Teori altında yeni Derinlemesine çalışma bölümü: duruşları ve hareketleri, teknik gruplarını, antrenman dilini, dereceleri ve unvanları, görgü kurallarını ve felsefeyi keşfedin. Kihon, alt başlıkları ve açıklamalarıyla sunuluyor; arama doğru bölümü bulmanıza yardımcı oluyor.",
        ja: "「理論」に「詳しく学ぶ」を追加しました。構えと動作、拳系、練習用語、階級と称号、礼儀、思想を学べます。基本は元の見出しと説明に沿って表示され、検索から該当する項目を開けます。",
        es: "Nueva sección Profundización en Teoría: explora posiciones y movimientos, grupos de técnicas, lenguaje del entrenamiento, grados y títulos, etiqueta y filosofía. Kihon se muestra con sus subtítulos y explicaciones, y la búsqueda te lleva a la sección adecuada.",
      },
    ],
  },
  {
    timestamp: "2026-11-25T17:58:00.000Z",
    changes: [
      {
        emoji: "📖",
        sv: "Ordlistan har fått över 300 nya ord: grundteknikerna (kihon) – kamae, ställningar, fotförflyttningar, kroppsrörelser, slag, sparkar och försvar – samt kroppsdelar och föremål som används vid attack och försvar. Alla med översättning.",
        en: "The word list has over 300 new words: the fundamentals (kihon) – kamae, stances, footwork, body movements, strikes, kicks and defences – plus the parts of the body and objects used in attack and defence. All of them translated.",
        tr: "Kelime listesine 300'den fazla yeni kelime eklendi: temel teknikler (kihon) – kamae, duruşlar, ayak hareketleri, vücut hareketleri, vuruşlar, tekmeler ve savunmalar – ile saldırı ve savunmada kullanılan vücut bölümleri ve nesneler. Hepsi çevirileriyle birlikte.",
        ja: "用語集に300語以上を追加しました。基本（構え、立ち方、足運び、体さばき、突き、蹴り、防御）と、攻防に用いる体の部位・器物です。すべて翻訳付きです。",
        es: "El glosario tiene más de 300 palabras nuevas: las técnicas básicas (kihon) –kamae, posturas, desplazamientos, movimientos corporales, golpes, patadas y defensas– y las partes del cuerpo y los objetos que se usan en el ataque y la defensa. Todas con traducción.",
      },
      {
        emoji: "🔍",
        sv: "När du slår upp en fras som inte finns i ordlistan, till exempel ”gyaku gote”, visas nu träffar för varje ord i frasen.",
        en: "When you look up a phrase that isn't in the word list, such as \"gyaku gote\", you now get results for every word in it.",
        tr: "Kelime listesinde olmayan bir ifadeyi, örneğin \"gyaku gote\"yi aradığınızda artık ifadedeki her kelime için sonuç görüyorsunuz.",
        ja: "「gyaku gote」のように用語集にない語句を調べると、語句に含まれる各単語の結果が表示されるようになりました。",
        es: "Cuando buscas una expresión que no está en el glosario, por ejemplo «gyaku gote», ahora ves resultados para cada una de sus palabras.",
      },
    ],
  },
  {
    timestamp: "2026-11-24T07:14:24.000Z",
    changes: [
      {
        emoji: "👣",
        sv: "Nya flashkort: fotförflyttningar! Träna nio fotförflyttningar med japanska namn på framsidan och förklaringar på baksidan. Du hittar dem under Teori → Flashkort.",
        en: "New flashcards: footwork! Practise nine footwork movements with Japanese names on the front and explanations on the back. Find them under Theory → Flashcards.",
        tr: "Yeni bilgi kartları: ayak hareketleri! Ön yüzde Japonca adlar, arka yüzde açıklamalar ile dokuz ayak hareketini çalışın. Teori → Bilgi kartları bölümünde bulabilirsiniz.",
        ja: "新しいフラッシュカード：足運び！表面の日本語名と裏面の説明で、9種類の足運びを練習できます。「理論」→「フラッシュカード」から開けます。",
        es: "Nuevas tarjetas de estudio: ¡desplazamientos! Practica nueve desplazamientos con el nombre japonés en el anverso y la explicación en el reverso. Las encontrarás en Teoría → Tarjetas de estudio.",
      },
      {
        emoji: "✨",
        sv: "Små gränssnittsförbättringar på tränings- och studiesidor, i menyer och formulär.",
        en: "Small interface improvements across training and study pages, menus and forms.",
        tr: "Antrenman ve çalışma sayfaları, menüler ve formlarda küçük arayüz iyileştirmeleri.",
        ja: "練習・学習画面、メニュー、フォームの表示を少し改善しました。",
        es: "Pequeñas mejoras de la interfaz en las páginas de entrenamiento y estudio, los menús y los formularios.",
      },
      {
        emoji: "🔎",
        sv: "Quiz och flashkort ryms på mobilskärmen. Långa texter och anteckningar kan rullas inne i kortet. Sveptipsen försvinner när du har kommit igång, och valet visas medan du sveper. Klickbara rubriker har tydligare markering för mus och tangentbord, och flashkort kan vändas med Enter eller mellanslag.",
        en: "Quizzes and flashcards fit the mobile screen. Long texts and notes can be scrolled inside the card. Swipe tips disappear once you get started, with the action shown while you swipe. Clickable headings have clearer mouse and keyboard highlighting, and flashcards can be flipped with Enter or Space.",
        tr: "Quizler ve bilgi kartları mobil ekrana sığıyor. Uzun metinler ve notlar kartın içinde kaydırılabiliyor. Başladıktan sonra kaydırma ipuçları kayboluyor; işlem kaydırırken gösteriliyor. Tıklanabilir başlıklarda fare ve klavye vurguları daha belirgin; bilgi kartları Enter veya Boşluk ile çevrilebiliyor.",
        ja: "クイズとフラッシュカードがスマートフォンの画面に収まるようになりました。長い文章やメモはカード内でスクロールできます。操作に慣れたらスワイプの案内は消え、スワイプ中に操作内容が表示されます。クリックできる見出しのマウス・キーボード操作時の表示も明確にし、フラッシュカードをEnterキーやスペースキーでも裏返せるようにしました。",
        es: "El cuestionario y las tarjetas caben en la pantalla del móvil. Los textos y notas largos se pueden desplazar dentro de la tarjeta. Los consejos para deslizar desaparecen cuando ya has empezado, y la opción se muestra mientras deslizas. Los títulos en los que se puede hacer clic se resaltan mejor con el ratón y el teclado, y las tarjetas se pueden girar con Intro o la barra espaciadora.",
      },
      {
        emoji: "⭐",
        sv: "Välj dina genvägar på en egen sida via Anpassa på startsidan. Sök visar träffar när du skriver och används för att hitta funktioner, tekniker och ord.",
        en: "Choose your shortcuts on a dedicated page through Customize on the start page. Search shows results as you type to help you find features, techniques and words.",
        tr: "Ana sayfadaki Özelleştir bağlantısıyla açılan ayrı sayfada kısayollarınızı seçin. Arama, yazmaya başladığınızda özellikleri, teknikleri ve kelimeleri bulmanıza yardımcı olacak sonuçları gösterir.",
        ja: "ホーム画面の「カスタマイズ」から専用ページを開いてショートカットを選べるようになりました。検索画面では、入力すると機能・技・用語の検索結果が表示されます。",
        es: "Elige tus accesos directos en una página propia desde Personalizar, en la página de inicio. La búsqueda muestra resultados mientras escribes y sirve para encontrar funciones, técnicas y palabras.",
      },
      {
        emoji: "📅",
        sv: "Veckoplanen har fått lugnare kontroller. Tryck på veckan för att välja en annan direkt, eller använd pilarna för att stega. Tränad-markeringen använder samma cirkel som graderingskraven.",
        en: "The weekly plan has simpler controls. Tap the week to choose another directly, or use the arrows to step between weeks. The practised marker uses the same circle as the grading requirements.",
        tr: "Haftalık planın kontrolleri sadeleştirildi. Başka bir haftayı doğrudan seçmek için haftaya dokunun veya oklarla haftalar arasında geçin. Çalışıldı işareti, derece sınavı gereklilikleriyle aynı daireyi kullanır.",
        ja: "週間計画の操作をシンプルにしました。週をタップして直接選ぶか、矢印で前後の週に移動できます。練習済みのマークは審査要件と同じ丸印を使います。",
        es: "El plan semanal tiene controles más sencillos. Toca la semana para elegir otra directamente, o usa las flechas para avanzar o retroceder. La marca de practicada usa el mismo círculo que los requisitos de examen.",
      },
    ],
  },
  {
    timestamp: "2026-11-22T15:56:59.000Z",
    changes: [
      {
        emoji: "🧭",
        sv: "Mer-menyn har blivit tydligare. Min klubb och Organisation samlas nu i Klubbar och förbund, med din egen klubb först och enklare vägar till klubbbyte och administration.",
        en: "The More menu is easier to navigate. My branch and Organization are now combined in Branches and federations, with your own branch first and clearer access to branch transfers and administration.",
        tr: "Daha fazla menüsü daha anlaşılır hale geldi. Kulübüm ve Organizasyon artık Kulüpler ve federasyonlar altında bir arada; kendi kulübünüz en üstte, kulüp değişikliği ve yönetime ulaşmak daha kolay.",
        ja: "「その他」メニューを整理しました。「所属支部」と「組織」を「支部と連盟」にまとめ、自分の支部を最初に表示します。支部の変更申請や管理にも進みやすくなりました。",
        es: "El menú Más es más claro. Mi club y Organización se reúnen ahora en Clubes y federaciones, con tu propio club en primer lugar y un acceso más fácil al cambio de club y a la administración.",
      },
      {
        emoji: "⚙️",
        sv: "Inställningarna är tydligare grupperade, med konto och inloggning under Dina uppgifter och synlig hjälp för att installera om appen.",
        en: "Settings are grouped more clearly, with account and sign-in options under Your data and directly visible help for reinstalling the app.",
        tr: "Ayarlar daha anlaşılır biçimde gruplandı. Hesap ve giriş seçenekleri Verileriniz altında toplandı; uygulamayı yeniden yükleme yardımı doğrudan görünür durumda.",
        ja: "設定の項目を分かりやすく整理しました。アカウントとログインの設定は「自分のデータ」にまとめ、アプリの再インストールの案内は常に表示します。",
        es: "Los ajustes están agrupados con más claridad, con la cuenta y el inicio de sesión en Tus datos y ayuda visible para reinstalar la app.",
      },
    ],
  },
  {
    timestamp: "2026-11-21T18:38:55.000Z",
    changes: [
      {
        emoji: "👋",
        sv: "Kom igång-guiden hjälper både nya och befintliga användare att hitta i appen och tipsar om pushnotiser för appens nyheter. Den finns på startsidan och alltid under Mer → Hjälp.",
        en: "The getting started guide helps both new and existing users find their way around the app and suggests push notifications for app updates. Find it on the start page and always under More → Help.",
        tr: "Başlangıç rehberi hem yeni hem de mevcut kullanıcıların uygulamada yolunu bulmasına yardımcı olur ve uygulama yenilikleri için anlık bildirimleri önerir. Ana sayfadan ve her zaman Daha fazla → Yardım bölümünden açabilirsiniz.",
        ja: "新規・既存のユーザー向けに、アプリの使い方と更新情報を受け取るプッシュ通知を案内するガイドを追加しました。ホーム画面と「その他」→「ヘルプ」から開けます。",
        es: "La guía de primeros pasos ayuda a usuarios nuevos y actuales a orientarse en la app y sugiere activar las notificaciones push para recibir sus novedades. Está en la página de inicio y siempre en Más → Ayuda.",
      },
      {
        emoji: "✨",
        sv: "Små förbättringar av hjälptexter på studie- och träningssidor.",
        en: "Small improvements to help text across study and training screens.",
        tr: "Çalışma ve antrenman sayfalarındaki yardım metinlerinde küçük iyileştirmeler.",
        ja: "学習・練習画面の説明文を少し改善しました。",
        es: "Pequeñas mejoras de los textos de ayuda en las páginas de estudio y entrenamiento.",
      },
    ],
  },
  {
    timestamp: "2026-11-21T16:07:37.000Z",
    changes: [
      {
        emoji: "📋",
        sv: "Gradering samlar nu teori och träning på samma sida. Växla mellan delarna med flikarna under gradvalet, oavsett vilken ingång du använder.",
        en: "Grading now brings theory and training together on one page. Switch between them using the tabs below the grade picker, whichever section you open it from.",
        tr: "Derecelendirme sayfası artık teori ve antrenmanı bir araya getiriyor. Hangi bölümden açarsanız açın, derece seçiminin altındaki sekmelerle ikisi arasında geçiş yapabilirsiniz.",
        ja: "昇級・昇段審査の理論と練習を同じページで確認できるようになりました。どちらの入口から開いても、級・段の選択欄の下にあるタブで切り替えられます。",
        es: "Examen de grado reúne ahora la teoría y la práctica en una misma página. Cambia entre ambas partes con las pestañas situadas bajo el selector de grado, entres por donde entres.",
      },
    ],
  },
  {
    timestamp: "2026-11-04T13:29:54.000Z",
    changes: [
      {
        emoji: "🏯",
        sv: "Alla kan nu se organisationen under Mer → Organisation: varje förbund och klubb, som lista eller träd. Klicka på ett förbund eller på WSKO för att se klubbarna där.",
        en: "Everyone can now see the organization under More → Organization: every federation and branch, as a list or a tree. Click a federation or WSKO to see the branches there.",
        tr: "Artık herkes organizasyonu Daha fazla → Organizasyon altında görebilir: tüm federasyonlar ve kulüpler, liste ya da ağaç olarak. Oradaki kulüpleri görmek için bir federasyona veya WSKO'ya tıklayın.",
        ja: "「その他」→「組織」から、誰でも組織全体を見られるようになりました。すべての連盟と支部を一覧または樹形図で表示します。連盟またはWSKOをクリックすると、その支部が表示されます。",
        es: "Ahora todo el mundo puede ver la organización en Más → Organización: todas las federaciones y todos los clubes, en lista o en árbol. Haz clic en una federación o en WSKO para ver sus clubes.",
      },
    ],
  },
  {
    timestamp: "2026-11-02T18:10:13.000Z",
    changes: [
      {
        emoji: "🧪",
        sv: "Hokei har fått ett luftigare och enhetligt upplägg i listor, veckoplan, gradering och Embu, även i Dojoläget. Tydligare avgränsningar och roller, större kanji med självskattning i standardläget och en tydligare redigeringsknapp för anteckningar. Öppna tekniker markeras och kan fällas ihop genom ett klick i teknikytan.",
        en: "Hokei now has a more spacious, consistent layout in lists, weekly plans, grading and Embu, including Dojo mode. Technique boundaries and roles are clearer, standard mode has larger kanji with self-assessment, and notes have a clearer edit button. Open techniques are highlighted and can be closed by clicking their content.",
        tr: "Hokei; listeler, haftalık plan, sınav ve Embu'da, Dojo modu dahil daha ferah ve tutarlı bir düzene kavuştu. Teknik sınırları ve roller daha belirgin, standart modda kanji ve öz değerlendirme daha okunaklı, notların düzenleme düğmesi daha açık. Açık teknikler vurgulanıyor ve teknik içeriğine tıklayarak kapatılabiliyor.",
        ja: "法形一覧、週間計画、審査、演武で、道場モードを含め、ゆとりのある統一したレイアウトになりました。技の区切りと役割を明確にし、標準モードでは漢字と自己評価を見やすく、メモの編集ボタンも分かりやすくしました。開いた技は強調表示され、技の内容をクリックして閉じられます。",
        es: "Hokei tiene una presentación más espaciada y uniforme en las listas, el plan semanal, el examen de grado y Embu, también en el modo dojo. Las separaciones y los roles están más claros, el modo normal tiene kanji más grandes con autoevaluación y las notas tienen un botón de edición más visible. Las técnicas abiertas se resaltan y se pueden cerrar con un clic en su contenido.",
      },
    ],
  },
  {
    timestamp: "2026-11-01T19:02:46.000Z",
    changes: [
      {
        emoji: "📋",
        sv: "Graderingssidan visar nu alla tekniska delar som utfällbara avsnitt på samma sida, så att du kan överblicka kraven utan att hoppa mellan undersidor.",
        en: "The grading page now shows every technical section as expandable content on one page, so you can review the requirements without moving between separate pages.",
        tr: "Sınav sayfası artık tüm teknik bölümleri aynı sayfada açılıp kapanabilir biçimde gösteriyor; böylece ayrı sayfalar arasında geçiş yapmadan gereklilikleri gözden geçirebilirsiniz.",
        ja: "審査ページでは、すべての技術項目を1つのページで展開して確認できるようになり、別々のページを行き来せずに審査内容を見渡せます。",
        es: "La página del examen de grado muestra ahora todas las partes técnicas como secciones desplegables en una misma página, para que puedas repasar los requisitos sin saltar entre subpáginas.",
      },
      {
        emoji: "✨",
        sv: "Flera tränings- och studiesidor har fått ett lugnare och mer enhetligt gränssnitt med tydligare utfällningar, statusmarkeringar, listor och fotpositionsillustrationer.",
        en: "Several training and study pages now have a calmer, more consistent interface with clearer expandable sections, status markers, lists and foot-position illustrations.",
        tr: "Birçok antrenman ve çalışma sayfası; daha anlaşılır açılır bölümler, durum işaretleri, listeler ve ayak konumu çizimleriyle daha sakin ve tutarlı bir arayüze kavuştu.",
        ja: "複数の練習・学習ページを、より落ち着いた統一感のあるデザインに整え、展開項目、進捗表示、一覧、足位の図を分かりやすくしました。",
        es: "Varias páginas de entrenamiento y estudio tienen una interfaz más tranquila y uniforme, con secciones desplegables, marcas de estado, listas e ilustraciones de la posición de los pies más claras.",
      },
    ],
  },
  {
    timestamp: "2026-11-01T14:21:27.000Z",
    changes: [
      {
        emoji: "🧭",
        sv: "Träningssidan har fått en lugnare start: veckans träning och gradering ligger nu tillsammans med Kihon, Hokei, tan'en och sōtai, Randori och Embu på samma sida.",
        en: "The Training page now has a calmer start: this week's practice and grading now sit alongside Kihon, Hokei, tan'en and sōtai, Randori and Embu on the same page.",
        tr: "Antrenman sayfasının başlangıcı sadeleştirildi: Bu haftanın antrenmanı ve sınav artık Kihon, Hokei, tan'en ve sōtai, Randori ve Embu ile aynı sayfada yer alıyor.",
        ja: "練習ページがよりすっきりしました。今週の練習と昇級・昇段審査が、基本・法形・単演と相対・乱捕り・演武と同じページに並びます。",
        es: "La página de entrenamiento tiene un comienzo más tranquilo: el entrenamiento de la semana y el examen de grado están ahora junto a Kihon, Hokei, tan'en y sōtai, Randori y Embu en la misma página.",
      },
      {
        emoji: "🥋",
        sv: "Hokei använder nu de tydligare rubrikerna Fotposition, Kamae och Utförande. Graderingens fasta par-embu heter nu Graderings-kumi embu.",
        en: "Hokei now uses the clearer headings Foot position, Kamae and Execution. The set pair embu for grading is now called Grading kumi embu.",
        tr: "Hokei artık daha açık olan Ayak pozisyonu, Kamae ve İcra başlıklarını kullanıyor. Sınav için belirlenmiş eşli embu artık Sınav kumi embusu olarak adlandırılıyor.",
        ja: "法形では「足位・構え・動作」という、より分かりやすい見出しを使うようになりました。審査で行う規定の組演武は「昇級・昇段審査の組演武」と表示されます。",
        es: "Hokei usa ahora los títulos más claros Posición de los pies, Kamae y Ejecución. El embu fijo por parejas del examen se llama ahora Kumi embu de examen.",
      },
    ],
  },
  {
    timestamp: "2026-10-31T20:49:49.000Z",
    changes: [
      {
        emoji: "👥",
        sv: "Organisationssidan visar nu hur många medlemmar varje klubb har, direkt bredvid klubbens namn.",
        en: "The organisation page now shows how many members each branch has, right next to the branch's name.",
        tr: "Organizasyon sayfası artık her kulübün kaç üyesi olduğunu, kulübün adının hemen yanında gösteriyor.",
        ja: "組織ページで、各支部の名前の横に会員数が表示されるようになりました。",
        es: "La página de la organización muestra ahora cuántos miembros tiene cada club, justo al lado de su nombre.",
      },
    ],
  },
  {
    timestamp: "2026-10-04T06:48:17.000Z",
    changes: [
      {
        emoji: "🥋",
        sv: "Gradmärket på hokei-korten har fått bältets färg igen: grönt för 6–4 kyū, brunt för 3–1 kyū och svart för dan-grader. Färgerna är dämpade och anpassade till både mörkt och ljust tema.",
        en: "The grade tag on hokei cards wears the belt colour again: green for 6–4 kyū, brown for 3–1 kyū and black for dan grades. The colours are muted and suited to both the dark and the light theme.",
        tr: "Hokei kartlarındaki derece etiketi yeniden kuşak rengini taşıyor: 6–4 kyū için yeşil, 3–1 kyū için kahverengi ve dan dereceleri için siyah. Renkler yumuşatıldı ve hem koyu hem açık temaya uyumlu.",
        ja: "法形カードの級・段の表示が、再び帯の色で表示されるようになりました。6〜4級は緑、3〜1級は茶、段位は黒です。色は控えめに調整され、ダークテーマとライトテーマの両方になじみます。",
        es: "La etiqueta de grado de las tarjetas de hokei vuelve a tener el color del cinturón: verde para 6–4 kyū, marrón para 3–1 kyū y negro para los grados dan. Los colores son suaves y están adaptados tanto al tema oscuro como al claro.",
      },
    ],
  },
  {
    timestamp: "2026-10-04T06:40:49.000Z",
    changes: [
      {
        emoji: "🧭",
        sv: "Gradväljaren visar nu vilken grad du har och vilken du tränar inför, och valet \"Alla till och med …\" säger vilken grad det gäller.",
        en: "The grade picker now shows which grade you hold and which you are training towards, and the \"Everything up to and including …\" choice names the grade it means.",
        tr: "Derece seçici artık hangi dereceye sahip olduğunuzu ve hangi derece için çalıştığınızı gösteriyor; \"… dahil tümü\" seçeneği de hangi dereceyi kastettiğini belirtiyor.",
        ja: "級・段の選択画面に、現在の級・段と次に目指す級・段が表示されるようになりました。「…までのすべて」の選択肢にも、対象の級・段が表示されます。",
        es: "El selector de grado muestra ahora qué grado tienes y para cuál entrenas, y la opción «Todo hasta … inclusive» indica a qué grado se refiere.",
      },
    ],
  },
  {
    timestamp: "2026-10-04T06:24:47.000Z",
    changes: [
      {
        emoji: "📌",
        sv: "Quizen för fotställningar och handpositioner, och hokei-flashkorten, kommer nu ihåg vilken grad du valde senast på den här enheten. När du börjar träna mot en ny grad utgår de från den igen.",
        en: "The foot-stance and hand-position quizzes, and the hokei flashcards, now remember which grade you chose last time on this device. When you start training towards a new grade, they start from that grade again.",
        tr: "Ayak duruşu ve el pozisyonu testleri ile hokei bilgi kartları artık bu cihazda en son hangi dereceyi seçtiğinizi hatırlıyor. Yeni bir dereceye çalışmaya başladığınızda yeniden o dereceden başlarlar.",
        ja: "足の構えと手の位置のクイズ、法形のフラッシュカードは、この端末で前回選んだ級・段を覚えておくようになりました。次の級・段を目指し始めると、その級・段から表示されます。",
        es: "Los cuestionarios de posiciones de pies y de manos, y las tarjetas de hokei, recuerdan ahora qué grado elegiste la última vez en este dispositivo. Cuando empiezas a entrenar para un nuevo grado, vuelven a partir de él.",
      },
    ],
  },
  {
    timestamp: "2026-10-03T13:20:22.000Z",
    changes: [
      {
        emoji: "🔀",
        sv: "Administratörer kan nu flytta en medlem till en annan klubb direkt från medlemmens sida. Förbundsadministratörer kan flytta mellan klubbar i det egna förbundet, och WSKO-administratörer mellan alla klubbar. Medlemmen och administratörerna i båda klubbarna får ett mejl om flytten.",
        en: "Administrators can now move a member to another branch straight from the member's page. Federation administrators can move members between branches in their own federation, and WSKO administrators between any branches. The member and the administrators of both branches are emailed about the move.",
        tr: "Yöneticiler artık bir üyeyi doğrudan üyenin sayfasından başka bir kulübe taşıyabiliyor. Federasyon yöneticileri kendi federasyonlarındaki kulüpler arasında, WSKO yöneticileri ise tüm kulüpler arasında taşıma yapabiliyor. Üyeye ve her iki kulübün yöneticilerine taşınmayla ilgili e-posta gönderiliyor.",
        ja: "管理者は会員のページから、会員を別の支部へ直接移動できるようになりました。連盟の管理者は自分の連盟内の支部間で、WSKOの管理者はすべての支部間で移動できます。移動の際は、本人と両方の支部の管理者にメールでお知らせします。",
        es: "Los administradores ya pueden trasladar a un miembro a otro club directamente desde la página del miembro. Los administradores de federación pueden hacerlo entre los clubes de su propia federación, y los de WSKO entre todos los clubes. El miembro y los administradores de ambos clubes reciben un correo sobre el traslado.",
      },
    ],
  },
  {
    timestamp: "2026-09-30T18:05:00.000Z",
    changes: [
      {
        emoji: "🥋",
        sv: "Inställningen visar nu din faktiska grad, från minarai till 9 dan, och träningsvyerna utgår från graden du tränar mot. Ditt tidigare val har flyttats ett steg ned eftersom det avsåg nästa grad. Kontrollera gärna under Inställningar att Min grad stämmer.",
        en: "Settings now shows your attained grade, from minarai through 9th dan, and training views start from the grade you are training towards. Your previous choice has been moved down one grade because it represented your next grade. Please check under Settings that My grade is correct.",
        tr: "Ayarlar artık minarai'den 9. dan'a kadar gerçek derecenizi gösterir ve antrenman görünümleri çalıştığınız dereceyi temel alır. Önceki seçiminiz bir sonraki derecenizi temsil ettiği için bir derece aşağı taşındı. Lütfen Ayarlar bölümünde Derecem bilgisinin doğru olduğunu kontrol edin.",
        ja: "設定画面で、見習いから九段までの現在の級・段を表示でき、練習画面では次に目指す級・段が初期表示されます。従来の選択は次に目指す級・段を表していたため、1段階下の現在級・段に変換されました。設定の「現在の級・段」が正しいかご確認ください。",
        es: "El ajuste muestra ahora tu grado real, desde minarai hasta 9.º dan, y las vistas de entrenamiento parten del grado para el que entrenas. Tu elección anterior ha bajado un grado, porque se refería al siguiente. Comprueba en Ajustes que Mi grado sea correcto.",
      },
      {
        emoji: "🎯",
        sv: "Tan'en och sōtai följer nu vald grad och visar vid vilken grad varje form introduceras.",
        en: "Tan'en and sōtai now follow the selected grade and show when each form is introduced.",
        tr: "Tan'en ve sōtai artık seçilen dereceyi izler ve her formun hangi derecede tanıtıldığını gösterir.",
        ja: "単演と相対は選択した級・段に合わせて表示され、各形を学び始める級・段も確認できるようになりました。",
        es: "Tan'en y sōtai siguen ahora el grado elegido y muestran en qué grado se introduce cada forma.",
      },
    ],
  },
  {
    timestamp: "2026-09-27T16:42:00.000Z",
    changes: [
      {
        emoji: "🎯",
        sv: "Ny quiz om teknikgrupper tillagd.",
        en: "A new quiz about technique groups has been added.",
        tr: "Teknik grupları hakkında yeni bir quiz eklendi.",
        ja: "技術グループの新しいクイズを追加しました。",
        es: "Se ha añadido un nuevo cuestionario sobre grupos de técnicas.",
      },
      {
        emoji: "🎚️",
        sv: "Gradvalen har fått samma tydliga utseende i hela appens träningsvyer. Det är nu enklare att välja vilken grad eller vilka nivåer du vill se och träna på.",
        en: "Grade selection now has the same clear design throughout the app's training views. It is now easier to choose which grade or levels you want to view and practise.",
        tr: "Derece seçimi artık uygulamanın tüm antrenman görünümlerinde aynı anlaşılır tasarıma sahip. Görmek ve çalışmak istediğiniz dereceyi veya seviyeleri seçmek artık daha kolay.",
        ja: "アプリ内のすべての練習画面で、級・段の選択を同じ分かりやすいデザインに統一しました。表示・練習したい級や段を簡単に選べます。",
        es: "La selección de grado tiene el mismo aspecto claro en todas las vistas de entrenamiento de la app. Ahora es más fácil elegir qué grado o qué niveles quieres ver y practicar.",
      },
      {
        emoji: "🥋",
        sv: "Hokei-flashkorten visar nu dina framsteg per grad och låter dig återställa alla Hokei-kort när du vill börja om.",
        en: "Hokei flashcards now show your progress for each grade and let you reset all Hokei cards whenever you want to start over.",
        tr: "Hokei bilgi kartları artık her derece için ilerlemenizi gösteriyor ve yeniden başlamak istediğinizde tüm Hokei kartlarını sıfırlamanıza izin veriyor.",
        ja: "法形フラッシュカードで級・段ごとの進み具合を確認でき、最初からやり直したいときはすべての法形カードをリセットできるようになりました。",
        es: "Las tarjetas de hokei muestran ahora tu progreso por grado y te permiten restablecer todas las tarjetas de Hokei cuando quieras empezar de nuevo.",
      },
      {
        emoji: "✨",
        sv: "Embu-byggaren är nu en permanent del av appen. Dina utkast sparas automatiskt och synkas mellan dina enheter när du är inloggad.",
        en: "The Embu builder is now a permanent part of the app. Your drafts are saved automatically and synchronized across your devices when you are signed in.",
        tr: "Embu oluşturucu artık uygulamanın kalıcı bir parçası. Taslaklarınız otomatik olarak kaydedilir ve oturum açtığınızda cihazlarınız arasında eşitlenir.",
        ja: "演武作成機能がアプリの正式な機能になりました。下書きは自動で保存され、ログイン中は端末間で同期されます。",
        es: "El creador de embu es ya una parte permanente de la app. Tus borradores se guardan automáticamente y se sincronizan entre tus dispositivos cuando has iniciado sesión.",
      },
      {
        emoji: "👥",
        sv: "Kumi-embu visar teknikkort direkt vid rätt sekvens. Korten fungerar bättre på telefoner och du tappar inte platsen när de öppnas eller stängs.",
        en: "Kumi-embu now shows technique cards directly beside the correct sequence. The cards work better on phones, and opening or closing one no longer makes you lose your place.",
        tr: "Kumi-embu artık teknik kartlarını doğru dizinin yanında gösteriyor. Kartlar telefonlarda daha iyi çalışıyor ve açılıp kapandıklarında bulunduğunuz yeri kaybetmiyorsunuz.",
        ja: "組演武で、技のカードを該当する構成のすぐ近くに表示するようにしました。スマートフォンでも使いやすくなり、カードを開閉しても見ていた位置を見失いません。",
        es: "Kumi embu muestra las fichas de técnica directamente junto a la secuencia correspondiente. Las fichas funcionan mejor en el teléfono y ya no pierdes el sitio al abrirlas o cerrarlas.",
      },
      {
        emoji: "🔠",
        sv: "Textstorlekarna fungerar nu bättre på telefoner. Menyer, kort och ordlista håller sig inom skärmen även med större text.",
        en: "Text sizes now work better on phones. Menus, cards and the word list stay within the screen even with larger text.",
        tr: "Metin boyutları artık telefonlarda daha iyi çalışıyor. Daha büyük metin kullanıldığında bile menüler, kartlar ve sözlük ekranın içinde kalıyor.",
        ja: "スマートフォンで文字サイズがより適切に機能するようになりました。文字を大きくしても、メニュー、カード、用語集が画面内に収まります。",
        es: "Los tamaños de texto funcionan ahora mejor en el teléfono. Los menús, las fichas y el glosario no se salen de la pantalla ni siquiera con texto más grande.",
      },
      {
        emoji: "👣",
        sv: "Grunder och ordlista har kompletterats med fler fotförflyttningar. Kōbōgi-övningen visas nu korrekt som Kihon i stället för Hokei.",
        en: "Fundamentals and the word list now include more footwork. The Kōbōgi exercise is now correctly shown as Kihon instead of Hokei.",
        tr: "Temel bilgiler ve sözlüğe daha fazla ayak hareketi eklendi. Kōbōgi çalışması artık Hokei yerine doğru şekilde Kihon olarak gösteriliyor.",
        ja: "基本項目と用語集に足運びを追加しました。Kōbōgiの練習は、法形ではなく基本として正しく表示されるようになりました。",
        es: "Los fundamentos y el glosario incluyen ahora más desplazamientos. El ejercicio de kōbōgi se muestra ahora correctamente como Kihon en lugar de Hokei.",
      },
    ],
  },
  {
    timestamp: "2026-09-27T13:15:51.000Z",
    changes: [
      {
        emoji: "🥋",
        sv: "Randori har fått en gradväljare. Välj grad för att se randoriträningen fram till och med den graden.",
        en: "Randori now has a grade picker. Choose a grade to see the randori training up to and including that grade.",
        tr: "Randori artık bir derece seçiciye sahip. Seçtiğiniz dereceye kadar olan randori çalışmalarını görmek için bir derece seçin.",
        ja: "乱捕に級・段の選択機能を追加しました。選んだ級・段までの乱捕練習を確認できます。",
        es: "Randori tiene ahora un selector de grado. Elige un grado para ver el entrenamiento de randori hasta ese grado inclusive.",
      },
    ],
  },
  {
    timestamp: "2026-09-27T10:24:45.000Z",
    changes: [
      {
        emoji: "🔠",
        sv: "Textstorlekarna fungerar nu bättre på telefoner. Menyer, kort och ordlista håller sig inom skärmen även med större text.",
        en: "Text sizes now work better on phones. Menus, cards and the word list stay within the screen even with larger text.",
        tr: "Metin boyutları artık telefonlarda daha iyi çalışıyor. Daha büyük metin kullanıldığında bile menüler, kartlar ve sözlük ekranın içinde kalıyor.",
        ja: "スマートフォンで文字サイズがより適切に機能するようになりました。文字を大きくしても、メニュー、カード、用語集が画面内に収まります。",
        es: "Los tamaños de texto funcionan ahora mejor en el teléfono. Los menús, las fichas y el glosario no se salen de la pantalla ni siquiera con texto más grande.",
      },
    ],
  },
  {
    timestamp: "2026-09-26T15:36:06.000Z",
    changes: [
      {
        emoji: "🎯",
        sv: "Ny quiz om teknikgrupper tillagd.",
        en: "A new quiz about technique groups has been added.",
        tr: "Teknik grupları hakkında yeni bir quiz eklendi.",
        ja: "技術グループの新しいクイズを追加しました。",
        es: "Se ha añadido un nuevo cuestionario sobre grupos de técnicas.",
      },
      {
        emoji: "🥋",
        sv: "Kumi-embu visar teknikkort direkt vid rätt sekvens. Korten fungerar bättre på telefoner och du tappar inte platsen när de öppnas eller stängs.",
        en: "Kumi-embu now shows technique cards directly beside the correct sequence. The cards work better on phones, and opening or closing one no longer makes you lose your place.",
        tr: "Kumi-embu artık teknik kartlarını doğru dizinin yanında gösteriyor. Kartlar telefonlarda daha iyi çalışıyor ve açılıp kapandıklarında bulunduğunuz yeri kaybetmiyorsunuz.",
        ja: "組演武で、技のカードを該当する構成のすぐ近くに表示するようにしました。スマートフォンでも使いやすくなり、カードを開閉しても見ていた位置を見失いません。",
        es: "Kumi embu muestra las fichas de técnica directamente junto a la secuencia correspondiente. Las fichas funcionan mejor en el teléfono y ya no pierdes el sitio al abrirlas o cerrarlas.",
      },
      {
        emoji: "✨",
        sv: "Träningssidorna har fått tydligare veckonavigering och smidigare val för grad och Dojo-läge.",
        en: "Training pages now have clearer week navigation and easier choices for grade and Dojo mode.",
        tr: "Antrenman sayfalarında artık haftalar arasında daha anlaşılır gezinme ile kademe ve Dojo modu için daha kolay seçimler var.",
        ja: "練習画面の週移動を分かりやすくし、級・段と道場モードも選びやすくしました。",
        es: "Las páginas de entrenamiento tienen una navegación por semanas más clara y una forma más cómoda de elegir el grado y el modo dojo.",
      },
      {
        emoji: "👣",
        sv: "Grunder och ordlista har kompletterats med namngivna fotförflyttningar, och en övning som låg under Hokei visas nu korrekt som Kihon.",
        en: "Fundamentals and the word list now include named footwork, and an exercise previously listed under Hokei is now correctly shown as Kihon.",
        tr: "Temel bilgiler ve sözlük, adlandırılmış ayak hareketleriyle tamamlandı; daha önce Hokei altında listelenen bir çalışma artık doğru şekilde Kihon olarak gösteriliyor.",
        ja: "基本項目と用語集に名称のある足運びを追加し、これまで法形に分類されていた練習を正しく基本として表示するようにしました。",
        es: "Los fundamentos y el glosario se han completado con desplazamientos con nombre propio, y un ejercicio que estaba en Hokei se muestra ahora correctamente como Kihon.",
      },
    ],
  },
  {
    timestamp: "2026-09-22T19:46:09.000Z",
    changes: [
      {
        emoji: "🧭",
        sv: "Navigationen på telefoner har fått en tydligare bottenrad för Start, Träning, Teori och Mer. Startsidan samlar nu sök, den senaste aktiviteten och personliga genvägar, med Shorinji Kempo kvar högst upp.",
        en: "Phone navigation now has a clearer bottom bar for Home, Training, Theory and More. The start page now brings together search, your latest activity and personal shortcuts, with Shorinji Kempo still at the top.",
        tr: "Telefon navigasyonu artık Ana Sayfa, Antrenman, Teori ve Daha Fazla için daha anlaşılır bir alt çubuğa sahip. Başlangıç sayfası artık aramayı, son etkinliğinizi ve kişisel kısayollarınızı bir araya getirirken Shorinji Kempo adı üstte kalıyor.",
        ja: "スマートフォンのナビゲーションを、ホーム・練習・学科・その他の分かりやすい下部バーに整理しました。スタート画面には検索、直前の活動、個人用ショートカットをまとめ、画面上部には少林寺拳法の表示を残しています。",
        es: "La navegación en el teléfono tiene una barra inferior más clara con Inicio, Práctica, Teoría y Más. La página de inicio reúne ahora la búsqueda, tu última actividad y tus accesos directos, con Shorinji Kempo todavía en la parte superior.",
      },
    ],
  },
  {
    timestamp: "2026-09-13T13:42:00.000Z",
    changes: [
      {
        emoji: "🥋",
        sv: "Flashkorten har fått en ny Hokei-variant. Välj vilka grader du vill öva och vänd kortet för att se uppställning, utförande och egna anteckningar.",
        en: "Flashcards now have a new Hokei variant. Choose which grades to practise and turn the card to see stances, execution and your own notes.",
        tr: "Bilgi kartlarına yeni bir Hokei türü eklendi. Çalışmak istediğiniz dereceleri seçin; duruşları, uygulamayı ve kendi notlarınızı görmek için kartı çevirin.",
        ja: "フラッシュカードに新しい法形タイプが加わりました。練習する級・段を選び、カードを裏返すと構え・動作・自分のメモを確認できます。",
        es: "Las tarjetas de estudio tienen una nueva variante de Hokei. Elige qué grados quieres practicar y gira la tarjeta para ver la posición inicial, la ejecución y tus propias notas.",
      },
      {
        emoji: "✨",
        sv: "Flashkorten har fått en lugnare och tydligare design. Onödiga etiketter och färgade knappar är borta, texten är lättare att läsa och du sveper vänster för att öva igen eller höger när du kan kortet. Svepningen är nu också stabilare, och nästa kort visas alltid med framsidan först.",
        en: "Flashcards now have a calmer, clearer design. Unnecessary labels and coloured buttons are gone, the text is easier to read, and you swipe left to practise again or right when you know the card. Swiping is now more reliable, and the next card always appears front first.",
        tr: "Bilgi kartları artık daha sade ve anlaşılır bir tasarıma sahip. Gereksiz etiketler ve renkli düğmeler kaldırıldı, metin daha kolay okunuyor; tekrar çalışmak için sola, kartı biliyorsanız sağa kaydırabilirsiniz. Kaydırma artık daha güvenilir ve sonraki kart her zaman önce ön yüzüyle gösteriliyor.",
        ja: "フラッシュカードを、より落ち着いて分かりやすいデザインに整えました。不要な表示や色付きボタンを減らして文字を読みやすくし、もう一度練習する場合は左へ、できる場合は右へスワイプできます。スワイプの動作も安定し、次のカードは必ず表面から表示されます。",
        es: "Las tarjetas de estudio tienen un diseño más tranquilo y claro. Han desaparecido las etiquetas innecesarias y los botones de colores, el texto se lee mejor y deslizas a la izquierda para volver a practicar o a la derecha cuando te sabes la tarjeta. El deslizamiento es además más estable, y la siguiente tarjeta aparece siempre por el anverso.",
      },
    ],
  },
  {
    timestamp: "2026-09-11T08:25:36.000Z",
    changes: [
      {
        emoji: "✍️",
        sv: "Text du skriver i feedbackformuläret ligger nu kvar även när appen uppdaterar information i bakgrunden.",
        en: "Text you write in the feedback form now stays in place even when the app updates information in the background.",
        tr: "Geri bildirim formuna yazdığınız metin artık uygulama arka planda bilgileri güncellese bile yerinde kalıyor.",
        ja: "フィードバックフォームへの入力中にアプリがバックグラウンドで情報を更新しても、入力した文章が消えなくなりました。",
        es: "El texto que escribes en el formulario de comentarios se conserva ahora aunque la app actualice información en segundo plano.",
      },
      {
        emoji: "🛡️",
        sv: "Synkningen skyddar nu sparade uppgifter bättre när appen är öppen i flera flikar, när du byter konto eller när du gör en ändring medan synkningen fortfarande pågår.",
        en: "Sync now protects saved data better when the app is open in several tabs, when you switch accounts, or when you make a change while syncing is still in progress.",
        tr: "Senkronizasyon artık uygulama birden fazla sekmede açıkken, hesap değiştirdiğinizde veya senkronizasyon sürerken değişiklik yaptığınızda kayıtlı verileri daha iyi koruyor.",
        ja: "複数のタブでアプリを開いている場合、アカウントを切り替えた場合、同期中に変更した場合でも、保存済みデータがより確実に保護されるようになりました。",
        es: "La sincronización protege mejor los datos guardados cuando la app está abierta en varias pestañas, cuando cambias de cuenta o cuando haces un cambio mientras la sincronización sigue en curso.",
      },
      {
        emoji: "🔍",
        sv: "På telefonen stänger Sök-knappen nu tangentbordet efter en tekniksökning, så att du ser resultaten direkt.",
        en: "On phones, the Search button now closes the keyboard after a technique search so you can see the results straight away.",
        tr: "Telefonlarda teknik aramasından sonra Ara düğmesi artık klavyeyi kapatıyor, böylece sonuçları hemen görebiliyorsunuz.",
        ja: "スマートフォンで技を検索したあと、検索ボタンを押すとキーボードが閉じ、結果をすぐ確認できるようになりました。",
        es: "En el teléfono, el botón Buscar cierra ahora el teclado después de buscar una técnica, para que veas los resultados enseguida.",
      },
      {
        emoji: "⌨️",
        sv: "Textfält behåller nu fokus medan du skriver, så att tangentbordet inte längre stängs efter varje tecken när du till exempel ändrar ditt namn.",
        en: "Text fields now keep focus while you type, so the keyboard no longer closes after every character when, for example, you edit your name.",
        tr: "Metin alanları artık yazarken odağı koruyor; örneğin adınızı düzenlerken klavye her karakterden sonra kapanmıyor.",
        ja: "入力中もテキスト欄のフォーカスが維持されるようになり、名前の編集などで一文字入力するたびにキーボードが閉じることがなくなりました。",
        es: "Los campos de texto mantienen ahora el foco mientras escribes, así que el teclado ya no se cierra después de cada carácter cuando, por ejemplo, cambias tu nombre.",
      },
    ],
  },
  {
    timestamp: "2026-09-07T17:42:59.418Z",
    changes: [
      {
        emoji: "🛠️",
        sv: "Rättat ett fel som kunde få ansökningar att inte gå att godkänna. Appen bad servern om för mycket på en gång, servern sa nej, och sidan svarade bara att beslutet inte kunde sparas — så det enda som hjälpte var att ladda om. Nu står det vad som hände, och appen försöker själv igen när det bara var för snabbt.",
        en: "Fixed a fault that could make applications impossible to approve. The app asked the server for too much at once, the server refused, and the page said only that the decision could not be saved — so the only thing that helped was reloading. It now says what happened, and retries by itself when the answer was merely \"too fast\".",
        tr: "Başvuruların onaylanamamasına yol açabilen bir hata giderildi. Uygulama sunucudan aynı anda çok fazla şey istiyor, sunucu reddediyor ve sayfa yalnızca kararın kaydedilemediğini söylüyordu; tek çare sayfayı yeniden yüklemekti. Artık ne olduğu yazıyor ve sorun yalnızca hızdan kaynaklandıysa uygulama kendisi yeniden deniyor.",
        ja: "申請を承認できなくなることがある不具合を修正しました。アプリが一度にサーバーへ要求を送りすぎ、サーバーがそれを断り、画面には「保存できませんでした」としか表示されないため、再読み込みするほかありませんでした。今後は理由が表示され、単に速すぎただけの場合はアプリが自動でやり直します。",
        es: "Corregido un error que podía impedir que se aprobaran solicitudes. La app pedía demasiado al servidor de una vez, el servidor se negaba y la página solo decía que no se había podido guardar la decisión, así que lo único que ayudaba era volver a cargarla. Ahora indica qué ha pasado, y la app vuelve a intentarlo por sí sola cuando solo había ido demasiado rápido.",
      },
    ],
  },
  {
    timestamp: "2026-09-07T16:59:05.244Z",
    changes: [
      {
        emoji: "👥",
        sv: "Klubbadministratörer kan nu lägga till medlemmar direkt från klubbens medlemslista, så att den som ska med inte behöver registrera sig själv. Medlemmen får ett mejl om att kontot har skapats och loggar in med sin e-postadress — och kan logga in och radera kontot om det skulle vara ett misstag.",
        en: "Branch administrators can now add members straight from the branch's member list, so nobody has to register themselves. The member gets an email saying the account has been created and signs in with their email address — and can sign in and delete the account if it was a mistake.",
        tr: "Kulüp yöneticileri artık üyeleri doğrudan kulübün üye listesinden ekleyebiliyor; böylece kimsenin kendi kaydını yapmasına gerek kalmıyor. Üyeye hesabın oluşturulduğunu bildiren bir e-posta gönderilir ve üye e-posta adresiyle giriş yapar — bir hata olmuşsa giriş yapıp hesabı silebilir.",
        ja: "支部の管理者が、会員一覧から直接メンバーを追加できるようになりました。本人が登録手続きをする必要はありません。追加された方にはアカウント作成のお知らせメールが届き、メールアドレスでログインできます。心当たりがない場合は、ログインしてアカウントを削除することもできます。",
        es: "Los administradores de club ya pueden añadir miembros directamente desde la lista de miembros, para que la persona no tenga que registrarse por su cuenta. El miembro recibe un correo que le informa de que se ha creado la cuenta e inicia sesión con su dirección de correo; si fue un error, puede iniciar sesión y eliminar la cuenta.",
      },
    ],
  },
  {
    timestamp: "2026-09-03T07:30:00.000Z",
    changes: [
      {
        emoji: "⚙️",
        sv: "Inställningarna har fått tydliga avsnitt för utseende, profil, notiser, konto och säkerhetskopior. Textstorlekarna går att förhandsgranska direkt i listan, och du kan välja vilket namn appen använder. Namnet synkas mellan dina enheter och ändras bara i appen.",
        en: "Settings now has clear sections for appearance, profile, notifications, account and backups. Text sizes can be previewed directly in the list, and you can choose the name the app uses. The name syncs across your devices and changes only in the app.",
        tr: "Ayarlar artık görünüm, profil, bildirimler, hesap ve yedeklemeler için açık bölümlere ayrıldı. Metin boyutlarını doğrudan listede önizleyebilir ve uygulamada kullanılacak adı seçebilirsiniz. Ad cihazlarınız arasında eşitlenir ve yalnızca uygulamada değişir.",
        ja: "設定画面を、外観・プロフィール・通知・アカウント・バックアップの分かりやすい項目に整理しました。文字サイズは一覧でそのまま確認でき、アプリ内で使う名前も選べます。名前は端末間で同期され、変更されるのはアプリ内だけです。",
        es: "Los ajustes tienen secciones claras para la apariencia, el perfil, las notificaciones, la cuenta y las copias de seguridad. Los tamaños de texto se pueden previsualizar directamente en la lista, y puedes elegir qué nombre usa la app. El nombre se sincroniza entre tus dispositivos y solo cambia en la app.",
      },
    ],
  },
  {
    timestamp: "2026-09-02T17:06:00.000Z",
    changes: [
      {
        emoji: "✨",
        sv: "Quizvalen har fått kortare och lugnare namn: Ordlista, Fotställningar och Handpositioner.",
        en: "The quiz choices now have shorter, calmer names: Word list, Foot stances, and Hand positions.",
        tr: "Quiz seçenekleri artık daha kısa ve sade adlara sahip: Kelime listesi, Ayak duruşları ve El pozisyonları.",
        ja: "クイズの選択肢が「用語集」「足構え」「手構え」という、より短く落ち着いた名前になりました。",
        es: "Las opciones del cuestionario tienen nombres más cortos y sencillos: Glosario, Posiciones de pies y Posiciones de manos.",
      },
    ],
  },
  {
    timestamp: "2026-09-02T17:32:58.285Z",
    changes: [
      {
        emoji: "🥋",
        sv: "Graderingsmaterialet för yondan, godan och rokudan är nu kompletterat enligt WSKO:s curriculum. Bland annat finns kumi embu för yondan och godan samt un’yōhō för alla tre graderna med.",
        en: "The grading material for yondan, godan and rokudan is now complete according to the WSKO curriculum. This includes paired embu for yondan and godan, and un’yōhō for all three grades.",
        tr: "Yondan, godan ve rokudan derece sınavı içeriği artık WSKO müfredatına göre tamamlandı. Yondan ve godan için kumi embu ile üç derecenin tamamı için un’yōhō eklendi.",
        ja: "四段・五段・六段の昇格考試内容を、WSKOのカリキュラムに沿って補完しました。四段・五段の組演武と、三つの段位すべての運用法が含まれます。",
        es: "El material de examen para yondan, godan y rokudan está ahora completo según el currículo de WSKO. Incluye, entre otras cosas, kumi embu para yondan y godan, y un'yōhō para los tres grados.",
      }
    ]
  },
  {
    timestamp: "2026-08-31T17:40:00.000Z",
    changes: [
      {
        emoji: "🎯",
        sv: "Quizet är tillfälligt dolt när japanska är valt som appspråk. Vi ser över hur quizet ska fungera för japansktalande innan det kommer tillbaka.",
        en: "The quiz is temporarily hidden when Japanese is selected as the app language. We are reviewing how it should work for Japanese speakers before bringing it back.",
        tr: "Uygulama dili Japonca olarak seçildiğinde quiz geçici olarak gizleniyor. Geri getirmeden önce Japonca konuşanlar için nasıl çalışması gerektiğini yeniden değerlendiriyoruz.",
        ja: "アプリの言語に日本語を選んだ場合、クイズは一時的に非表示になります。日本語話者に適した内容を見直したうえで、再公開する予定です。",
        es: "El cuestionario está oculto temporalmente cuando el idioma de la app es el japonés. Estamos revisando cómo debe funcionar para quienes hablan japonés antes de que vuelva.",
      },
      {
        emoji: "🥋",
        sv: "Quiz har nu tre tydliga val. Det vanliga ordlistequizet finns kvar, och du kan välja grad för att öva både fotställningar och angriparens eller försvararens handposition i varje teknik.",
        en: "Quiz now has three clear choices. The familiar word-list quiz remains, and you can choose grades to practise both foot stances and the attacker's or defender's hand position in each technique.",
        tr: "Quiz artık üç açık seçenek sunuyor. Alışılmış kelime listesi quizi yerinde dururken seviye seçerek her teknikte hem ayak duruşlarını hem de saldırganın veya savunmacının el duruşunu çalışabilirsin.",
        ja: "クイズに三つの分かりやすい選択肢ができました。従来の用語集クイズに加え、級・段を選んで各技の足構えと、攻者・守者それぞれの手構えを練習できます。",
        es: "Cuestionario tiene ahora tres opciones claras. El cuestionario habitual del glosario sigue ahí, y puedes elegir un grado para practicar tanto las posiciones de pies como la posición de manos del atacante o del defensor en cada técnica.",
      },
    ],
  },
  {
    timestamp: "2026-08-31T06:53:32.000Z",
    changes: [
      {
        emoji: "🧹",
        sv: "Quizet använder nu bara korta, tydliga betydelser från ordlistan. Längre förklaringar stannar i ordlistan i stället för att dyka upp som svarsalternativ. På japanska visas inte längre frågor där kanji ska läsas som romaji.",
        en: "The quiz now uses only short, clear meanings from the word list. Longer explanations stay in the word list instead of appearing as answer choices. In Japanese, questions that ask for a kanji reading in romaji are no longer shown.",
        tr: "Quiz artık kelime listesindeki yalnızca kısa ve açık anlamları kullanıyor. Uzun açıklamalar cevap seçeneği olarak görünmek yerine kelime listesinde kalıyor. Japoncada kanjinin romaji okunuşunu soran sorular artık gösterilmiyor.",
        ja: "クイズでは、用語集のうち短く明確な意味だけを出題するようになりました。詳しい説明は用語集に残り、選択肢には表示されません。日本語表示では、漢字をローマ字で読む問題も出題されなくなりました。",
        es: "El cuestionario usa ahora solo significados breves y claros del glosario. Las explicaciones más largas se quedan en el glosario en lugar de aparecer como opciones de respuesta. En japonés ya no se muestran preguntas en las que hay que leer los kanji como romaji.",
      },
    ],
  },
  {
    timestamp: "2026-08-26T04:28:56.000Z",
    changes: [
      {
        emoji: "🏛️",
        sv: "Appen känner nu till organisationen: WSKO, nationella förbund och klubbar. Varje medlem hör till en klubb, och under Min klubb ser du vilken.",
        en: "The app now knows the organization: WSKO, national federations and branches. Every member belongs to a branch, and My branch shows you which.",
        tr: "Uygulama artık organizasyonu tanıyor: WSKO, ulusal federasyonlar ve kulüpler. Her üye bir kulübe bağlıdır ve Kulübüm sayfasında hangisi olduğunu görebilirsiniz.",
        ja: "アプリが組織の構造を扱えるようになりました。WSKO、各国連盟、支部の三層です。会員はいずれかの支部に所属し、「所属支部」のページで確認できます。",
        es: "La app conoce ahora la organización: WSKO, las federaciones nacionales y los clubes. Cada miembro pertenece a un club, y en Mi club ves cuál es el tuyo.",
      },
      {
        emoji: "✋",
        sv: "Nya konton godkänns av den klubb man ansöker till. Du anger din e-postadress, väljer klubb och skriver några rader om dig själv — klubbens administratörer svarar via e-post.",
        en: "New accounts are approved by the branch you apply to. You give your email address, pick a branch and write a few lines about yourself — the branch's administrators answer by email.",
        tr: "Yeni hesaplar, başvurduğunuz kulüp tarafından onaylanır. E-posta adresinizi verir, bir kulüp seçer ve kendinizden kısaca bahsedersiniz — kulüp yöneticileri e-posta ile yanıtlar.",
        ja: "新しいアカウントは、申請した支部が承認します。メールアドレスを入力し、支部を選び、自己紹介を少し書いていただくと、支部の管理者からメールで返事が届きます。",
        es: "Las cuentas nuevas las aprueba el club al que diriges tu solicitud. Indicas tu correo electrónico, eliges un club y escribes unas líneas sobre ti; los administradores del club responden por correo.",
      },
      {
        emoji: "📦",
        sv: "Har du flyttat? Under Min klubb kan du ansöka om att byta till en annan klubb. Den klubb du vill träna i avgör, och den du lämnar får besked.",
        en: "Moved to another town? My branch lets you ask to transfer to another branch. The branch you want to train in decides, and the one you leave is told.",
        tr: "Başka bir şehre mi taşındınız? Kulübüm sayfasından başka bir kulübe geçmek için başvurabilirsiniz. Kararı geçmek istediğiniz kulüp verir, ayrıldığınız kulübe de bilgi verilir.",
        ja: "引っ越しをされた方は、「所属支部」から他の支部への移籍を申請できます。受け入れ側の支部が判断し、離れる支部にも通知されます。",
        es: "¿Te has mudado? En Mi club puedes solicitar el cambio a otro club. Decide el club en el que quieres entrenar, y el que dejas recibe un aviso.",
      },
      {
        emoji: "🔒",
        sv: "Integritetspolicyn säger nu rakt ut att ingen administratör — varken klubbens, förbundets eller organisationens — kan läsa dina anteckningar eller dina självvärderingar. De sköter medlemskap, inte studier.",
        en: "The privacy policy now says plainly that no administrator — of your branch, your federation or the organization — can read your notes or your self-assessments. They run memberships, not studies.",
        tr: "Gizlilik politikası artık açıkça belirtiyor: hiçbir yönetici — ne kulübünüzün, ne federasyonunuzun, ne de organizasyonun yöneticisi — notlarınızı ya da öz değerlendirmelerinizi okuyamaz. Onlar üyeliği yürütür, çalışmayı değil.",
        ja: "プライバシーポリシーに、支部・連盟・組織のいずれの管理者もあなたのメモや自己評価を読むことはできない、と明記しました。管理者が扱うのは会員管理であって、修練の中身ではありません。",
        es: "La política de privacidad dice ahora claramente que ningún administrador, ni del club, ni de la federación, ni de la organización, puede leer tus notas ni tus autoevaluaciones. Se ocupan de la afiliación, no del estudio.",
      },
      {
        emoji: "⏳",
        sv: "Sidor som hämtar något från servern säger nu till när det dröjer. Servern får sova när ingen använder appen, så den första sidan någon öppnar kan ta några sekunder — nu står det på skärmen i stället för att sidan bara ser tom ut.",
        en: "Pages that fetch something from the server now say so when it takes a while. The server is allowed to sleep when nobody is using the app, so the first page anyone opens can take a few seconds — now it says so on screen instead of the page just looking empty.",
        tr: "Sunucudan bir şey getiren sayfalar artık beklerken bunu söylüyor. Uygulamayı kimse kullanmadığında sunucu uykuya geçebildiği için, açılan ilk sayfa birkaç saniye sürebilir — artık sayfa boş görünmek yerine bunu ekranda belirtiyor.",
        ja: "サーバーからデータを取得しているページが、時間がかかるときにその旨を表示するようになりました。誰も使っていないあいだサーバーは休止するため、最初に開いたページだけ数秒かかることがあります。これまでは何も出ないままでしたが、画面でお知らせします。",
        es: "Las páginas que obtienen algo del servidor avisan ahora cuando tarda. El servidor descansa cuando nadie usa la app, así que la primera página que alguien abre puede tardar unos segundos; ahora lo dice la pantalla, en lugar de que la página parezca vacía.",
      },
    ],
  },
  {
    timestamp: "2026-08-16T15:18:52.722Z",
    changes: [
      {
        emoji: "🙏",
        sv: "Hälsningen på startsidan avslutas nu med 🙏, så som kenshi hälsar varandra.",
        en: "The greeting on the start page now ends with 🙏, the way kenshi greet each other.",
        tr: "Başlangıç sayfasındaki selamlama artık 🙏 ile bitiyor; kenshiler birbirini böyle selamlar.",
        ja: "スタートページの挨拶の最後に🙏を添えました。拳士同士が挨拶を交わすときの合掌です。",
        es: "El saludo de la página de inicio termina ahora con 🙏, tal como se saludan los kenshi.",
      },
    ],
  },
  {
    timestamp: "2026-08-16T14:25:49.000Z",
    changes: [
      {
        emoji: "📝",
        sv: "Anteckningar och självskattningar hör nu till en enskild teknik. Elva tekniker delar namn med en eller två andra – till exempel tsuki nuki soto, uchi och ryōte – och de delade tidigare på samma anteckning och samma stjärnbetyg. Nu har varje variation sin egen.",
        en: "Notes and self-assessments now belong to one technique. Eleven techniques share a name with one or two others – tsuki nuki soto, uchi and ryōte, for instance – and used to share a single note and a single star rating between them. Each variation now has its own.",
        tr: "Notlar ve öz değerlendirmeler artık tek bir tekniğe ait. On bir teknik adını bir ya da iki teknikle paylaşıyor – örneğin tsuki nuki soto, uchi ve ryōte – ve daha önce aynı notu ve aynı yıldız puanını paylaşıyorlardı. Artık her varyasyonun kendine ait olanı var.",
        ja: "メモと自己評価が、それぞれの技に対して個別に保存されるようになりました。11の技は他の1つか2つと名前が重なっており（例えば突抜の外・内・両手）、これまでは同じメモと同じ星評価を共有していました。今後は変化ごとに別々に保存されます。",
        es: "Las notas y autoevaluaciones pertenecen ahora a una técnica concreta. Once técnicas comparten nombre con una o dos más, por ejemplo tsuki nuki soto, uchi y ryōte, y antes compartían la misma nota y la misma puntuación con estrellas. Ahora cada variación tiene las suyas.",
      },
      {
        emoji: "🌓",
        sv: "Temat följer nu enheten i stället för kontot. Du kan ha mörkt tema i dojon på telefonen och ljust på datorn utan att de skriver över varandra – och appen frågar inte längre vilket av dem som gäller.",
        en: "The theme now follows the device rather than the account. You can have dark in the dojo on your phone and light on your computer without one overwriting the other – and the app no longer asks which of them applies.",
        tr: "Tema artık hesabı değil cihazı takip ediyor. Telefonunuzda dojoda koyu, bilgisayarınızda açık tema kullanabilirsiniz; biri diğerinin üzerine yazmıyor ve uygulama artık hangisinin geçerli olduğunu sormuyor.",
        ja: "テーマがアカウントではなく端末ごとの設定になりました。道場ではスマートフォンをダークに、自宅のパソコンはライトに、と別々に設定でき、互いに上書きされることはありません。どちらを使うか尋ねられることもなくなりました。",
        es: "El tema depende ahora del dispositivo y no de la cuenta. Puedes tener el tema oscuro en el teléfono en el dojo y el claro en el ordenador sin que uno sustituya al otro, y la app ya no pregunta cuál de los dos es el válido.",
      },
      {
        emoji: "🔀",
        sv: "Om du redigerat samma anteckning på två enheter behåller appen den senaste ändringen i stället för att fråga dig vilken som gäller. Anteckningar skrivna innan den här ändringen saknar tidpunkt, och för dem frågar appen fortfarande.",
        en: "If you have edited the same note on two devices, the app now keeps the most recent version instead of asking you which one applies. Notes written before this change carry no timestamp, and for those it still asks.",
        tr: "Aynı notu iki cihazda düzenlediyseniz, uygulama artık hangisinin geçerli olduğunu sormak yerine en son sürümü saklıyor. Bu değişiklikten önce yazılan notlarda zaman damgası yok; onlar için hâlâ soruyor.",
        ja: "同じメモを2台の端末で編集した場合、どちらを残すか尋ねる代わりに、最後に書かれた内容を保持するようになりました。この変更より前に書かれたメモには時刻が記録されていないため、その場合は引き続き確認を求めます。",
        es: "Si has editado la misma nota en dos dispositivos, la app conserva el cambio más reciente en lugar de preguntarte cuál vale. Las notas escritas antes de este cambio no tienen hora, y para ellas la app sigue preguntando.",
      },
      {
        emoji: "✂️",
        sv: "En anteckning kan nu vara högst 2000 tecken. Räknaren visas när du närmar dig gränsen. Det är gott om plats för en teknik, och det håller dina anteckningar innanför den storlek som går att synka.",
        en: "A note can now be at most 2000 characters. The counter appears as you approach the limit. That is ample for a single technique, and it keeps your notes within the size that can be synced.",
        tr: "Bir not artık en fazla 2000 karakter olabilir. Sayaç, sınıra yaklaştığınızda görünür. Tek bir teknik için fazlasıyla yeterli ve notlarınızı senkronize edilebilir boyutun içinde tutuyor.",
        ja: "1つのメモは最大2000文字までになりました。上限に近づくと文字数が表示されます。1つの技について書くには十分な長さで、同期できる容量の範囲にメモを収めるためのものです。",
        es: "Una nota puede tener ahora 2000 caracteres como máximo. El contador aparece cuando te acercas al límite. Es espacio de sobra para una técnica, y mantiene tus notas dentro del tamaño que se puede sincronizar.",
      },
    ],
  },
  {
    timestamp: "2026-08-16T12:36:39.356Z",
    changes: [
      {
        emoji: "🥋",
        sv: "Träningsläget heter nu Dojo-läge. När det är påslaget skalas grader och annan kringinformation bort samtidigt som det du faktiskt tränar blir större, så innehållet går lättare att läsa med mobilen på golvet.",
        en: "Training mode is now called Dojo mode. When enabled, grades and other supporting information are removed while the content you are practising becomes larger, making it easier to read with the phone on the floor.",
        tr: "Antrenman modunun adı artık Dojo modu. Açıldığında dereceler ve diğer ikincil bilgiler gizlenirken çalıştığınız içerik büyütülüyor; böylece telefon yerdeyken okumak kolaylaşıyor.",
        ja: "トレーニングモードの名称を「道場モード」に変更しました。有効にすると、級位などの補足情報を省き、実際に練習する内容を大きく表示するため、床に置いたスマートフォンからも読みやすくなります。",
        es: "El modo de entrenamiento se llama ahora modo dojo. Cuando está activado, desaparecen los grados y otra información secundaria y lo que realmente practicas se ve más grande, para que sea más fácil leerlo con el móvil en el suelo.",
      },
      {
        emoji: "🧩",
        sv: "Embu-byggaren är nu en kompakt planeringstavla med sex fasta sekvenser. Tryck på ett tekniknamn när du vill se attacken eller skriva kommentarer, och dra tekniker med sexpunktsreglaget för att flytta dem inom eller mellan sekvenser.",
        en: "The Embu builder is now a compact planning board with six fixed sequences. Tap a technique name when you want to see the attack or write comments, and drag techniques by the six-dot handle to move them within or between sequences.",
        tr: "Embu oluşturucu artık altı sabit diziden oluşan kompakt bir planlama panosu. Saldırıyı görmek veya yorum yazmak istediğinizde teknik adına dokunabilir, teknikleri altı noktalı tutamaktan sürükleyerek aynı dizi içinde ya da diziler arasında taşıyabilirsiniz.",
        ja: "演武作成が、6つの固定された構成を並べたコンパクトな計画画面になりました。攻撃の確認やコメントの記入は技名を押して開き、6点のハンドルで技をドラッグして構成内や構成間を移動できます。",
        es: "El creador de embu es ahora un tablero de planificación compacto con seis secuencias fijas. Toca el nombre de una técnica cuando quieras ver el ataque o escribir comentarios, y arrastra las técnicas por el control de seis puntos para moverlas dentro de una secuencia o entre ellas.",
      },
    ],
  },
  {
    timestamp: "2026-08-16T11:18:51.771Z",
    changes: [
      {
        emoji: "🥋",
        sv: "Gyaku tenshin geri visar nu rätt utgångsställning: hiraki gamae.",
        en: "Gyaku tenshin geri now shows the correct starting stance: hiraki gamae.",
        tr: "Gyaku tenshin geri artık doğru başlangıç duruşunu gösteriyor: hiraki gamae.",
        ja: "Gyaku tenshin geri の開始構えを、正しい hiraki gamae に修正しました。",
        es: "Gyaku tenshin geri muestra ahora la posición inicial correcta: hiraki gamae.",
      },
    ],
  },
  {
    timestamp: "2026-08-16T11:10:15.322Z",
    changes: [
      {
        emoji: "↕️",
        sv: "Teknikkort öppnas nu direkt på sin plats i listan i stället för att ta över skärmen. Innehållet anpassas efter kortets egen bredd, så små förändringar av fönstret ger ett stabilare upplägg.",
        en: "Technique cards now open directly in place in the list instead of taking over the screen. Their content adapts to the card's own width, making the layout more stable when the window changes slightly.",
        tr: "Teknik kartları artık ekranı kaplamak yerine listedeki yerinde açılıyor. İçerik kartın kendi genişliğine göre uyarlanıyor; böylece pencere boyutundaki küçük değişikliklerde düzen daha kararlı kalıyor.",
        ja: "技法カードが画面全体を覆わず、一覧のその場で開くようになりました。内容はカード自体の幅に合わせて調整されるため、画面幅が少し変わってもレイアウトが安定します。",
        es: "Las fichas de técnica se abren ahora directamente en su lugar de la lista en vez de ocupar toda la pantalla. El contenido se adapta al ancho de la propia ficha, así que los pequeños cambios de la ventana dan una presentación más estable.",
      },
    ],
  },
  {
    timestamp: "2026-08-16T10:48:45.998Z",
    changes: [
      {
        emoji: "✏️",
        sv: "Anteckningar på hokei-kort visas nu kompakt bredvid videolänken och öppnas för redigering först när du trycker på pennan. Radbrytningar bevaras, och de flytande inställningarna döljs när ett kort är öppet så att inget hamnar i vägen.",
        en: "Notes on hokei cards are now shown compactly beside the video link and open for editing only when you tap the pencil. Line breaks are preserved, and the floating settings are hidden while a card is open so nothing gets in the way.",
        tr: "Hokei kartlarındaki notlar artık video bağlantısının yanında kompakt biçimde gösteriliyor ve yalnızca kaleme dokunduğunuzda düzenlemeye açılıyor. Satır sonları korunuyor ve bir kart açıkken hiçbir şeyin önünü kapatmaması için yüzen ayarlar gizleniyor.",
        ja: "法形カードのメモを動画リンクの横にコンパクトに表示し、鉛筆を押したときだけ編集欄が開くようにしました。改行はそのまま保たれ、カードを開いている間は内容を隠さないようフローティング設定を非表示にします。",
        es: "Las notas de las fichas de hokei se muestran ahora de forma compacta junto al enlace de vídeo y solo se abren para editarlas cuando tocas el lápiz. Los saltos de línea se conservan, y los ajustes flotantes se ocultan cuando hay una ficha abierta para que nada estorbe.",
      },
    ],
  },
  {
    timestamp: "2026-08-16T10:12:00.000Z",
    changes: [
      {
        emoji: "✍️",
        sv: "En felstavning i graderingsmaterialet är rättad: `sashikae sokuō geri` heter `sashikae sokutō geri`. Det var samma spark hela tiden, så under Kihon står den nu på en enda rad, från 4 kyū.",
        en: "A misspelling in the grading material has been corrected: `sashikae sokuō geri` is called `sashikae sokutō geri`. It was the same kick all along, so under Kihon it now appears on a single line, from 4 kyū.",
        tr: "Derece sınavı materyalindeki bir yazım hatası düzeltildi: `sashikae sokuō geri` aslında `sashikae sokutō geri`. Baştan beri aynı tekmeydi; bu yüzden Kihon bölümünde artık tek bir satırda, 4 kyū'dan itibaren görünüyor.",
        ja: "昇級試験科目の表記の誤りを修正しました。`sashikae sokuō geri` は `sashikae sokutō geri` です。もともと同じ蹴りだったため、基本のページでは4級からの一項目としてまとめて表示されます。",
        es: "Se ha corregido una errata en el material de examen: `sashikae sokuō geri` se llama `sashikae sokutō geri`. Siempre fue la misma patada, así que en Kihon aparece ahora en una sola línea, desde 4 kyū.",
      },
    ],
  },
  {
    timestamp: "2026-08-16T08:57:35.671Z",
    changes: [
      {
        emoji: "🥋",
        sv: "Embu och kumi-embu har fått varsitt tydligt val under Fri träning. Embu-byggaren leder dig genom sex sekvenser, låter varje sekvens innehålla flera hokei och ger varje teknik en egen kompakt kommentar. Kumi-embu visas nu med samma lugna upplägg under både träning och gradering.",
        en: "Embu and kumi-embu now have separate, clear entrances under Free practice. The embu builder guides you through six sequences, allows several hokei in each sequence, and gives every technique its own compact comment. Kumi-embu now uses the same calm layout in both practice and grading.",
        tr: "Embu ve kumi-embu artık Serbest çalışma altında ayrı ve anlaşılır seçeneklere sahip. Embu oluşturucu sizi altı dizi boyunca yönlendiriyor, her dizide birden fazla hokei kullanılmasına izin veriyor ve her tekniğe kendi kompakt yorumunu ekleme olanağı sunuyor. Kumi-embu artık hem çalışma hem de sınav bölümünde aynı sade düzenle gösteriliyor.",
        ja: "自由練習で、演武と組演武をそれぞれ分かりやすく選べるようになりました。演武作成では6つの構成を順に組み立て、各構成に複数の法形を入れ、技ごとにコンパクトなコメントを残せます。組演武は練習と昇格考試の両方で、同じ落ち着いた表示になりました。",
        es: "Embu y kumi embu tienen ahora cada uno su propia opción en Entrenamiento libre. El creador de embu te guía por seis secuencias, permite que cada secuencia contenga varios hokei y da a cada técnica su propio comentario breve. Kumi embu se muestra ahora con la misma presentación tranquila tanto en el entrenamiento como en el examen de grado.",
      },
    ],
  },
  {
    timestamp: "2026-08-16T07:39:46.494Z",
    changes: [
      {
        emoji: "🧭",
        sv: "Nya sidor öppnas nu högst upp. När du går tillbaka eller framåt kommer du tillbaka till samma plats på sidan som tidigare.",
        en: "New pages now open at the top. When you go back or forward, you return to the same place on the page as before.",
        tr: "Yeni sayfalar artık en üstten açılıyor. Geri veya ileri gittiğinizde sayfada daha önce bulunduğunuz yere dönüyorsunuz.",
        ja: "新しいページは一番上から表示されるようになりました。戻る・進む操作では、そのページで以前見ていた位置に戻ります。",
        es: "Las páginas nuevas se abren ahora por arriba. Cuando retrocedes o avanzas, vuelves al mismo punto de la página en el que estabas.",
      },
    ],
  },
  {
    timestamp: "2026-08-16T07:22:55.237Z",
    changes: [
      {
        emoji: "👋",
        sv: "Startsidan hälsar dig nu välkommen med ditt namn efter Gasshō, när det finns ett namn på kontot.",
        en: "The start page now welcomes you by name after Gasshō when your account has a name.",
        tr: "Hesabınızda bir ad varsa başlangıç sayfası artık Gasshō'nun ardından adınızla sizi karşılıyor.",
        ja: "アカウントに名前が登録されている場合、スタートページで「合掌」に続けて名前を表示するようになりました。",
        es: "La página de inicio te da ahora la bienvenida con tu nombre después de Gasshō, si la cuenta tiene un nombre.",
      },
    ],
  },
  {
    timestamp: "2026-08-16T06:40:41.382Z",
    changes: [
      {
        emoji: "🪶",
        sv: "Appens rubriker har fått en gemensam och lugnare hierarki. I veckoplanen har den överflödiga rubriken ”Veckans innehåll” lämnat plats åt små färgade rubriker för varje del, så planen blir lättare att överblicka.",
        en: "Headings now share a calmer, more consistent hierarchy. In the weekly plan, the redundant “This week's content” heading has made room for small colored headings for each part, making the plan easier to scan.",
        tr: "Uygulamadaki başlıklar artık daha sakin ve tutarlı bir düzene sahip. Haftalık planda gereksiz “Bu haftanın içeriği” başlığı kaldırılarak her bölüm için küçük renkli başlıklara yer açıldı; böylece planı gözden geçirmek kolaylaştı.",
        ja: "アプリ全体の見出しを、より落ち着いた一貫性のある階層に整えました。週間計画では、重複していた「今週の内容」という見出しを表示せず、各項目を小さな色付き見出しで示すことで、内容を確認しやすくしました。",
        es: "Los títulos de la app comparten ahora una jerarquía común y más tranquila. En el plan semanal, el título superfluo «Contenido de la semana» ha dejado sitio a pequeños títulos de color para cada parte, y el plan se abarca mejor de un vistazo.",
      },
    ],
  },
  {
    timestamp: "2026-08-16T06:21:49.000Z",
    changes: [
      {
        emoji: "🎬",
        sv: "Videolänkarna är lugnare. Ramen runt länken är borta överallt i appen, och under Tan'en och sōtai upprepas inte längre formens namn inuti länken – det står redan på raden ovanför.",
        en: "Video links are calmer. The frame around the link is gone everywhere in the app, and under Tan'en and sōtai the form's name is no longer repeated inside the link – it is already on the line above.",
        tr: "Video bağlantıları daha sade. Bağlantının çevresindeki çerçeve uygulamanın her yerinde kaldırıldı ve Tan'en ve sōtai bölümünde formun adı artık bağlantının içinde tekrarlanmıyor – zaten hemen üstteki satırda yazıyor.",
        ja: "動画リンクの見た目を整えました。リンクを囲む枠をアプリ全体でなくし、単演・相対では法形の名前をリンク内で繰り返さないようにしました。名前はすぐ上の行に表示されています。",
        es: "Los enlaces de vídeo son más discretos. El marco que los rodeaba ha desaparecido en toda la app, y en Tan'en y sōtai ya no se repite el nombre de la forma dentro del enlace: ya figura en la línea de arriba.",
      },
    ],
  },
  {
    timestamp: "2026-08-14T19:29:01.000Z",
    changes: [
      {
        emoji: "🔥",
        sv: "Din pågående svit i quizet ligger kvar. Laddar du om appen, eller lämnar quizet för en annan sida och kommer tillbaka, fortsätter räkningen där du lämnade den. Sviten sparas bara på den här enheten, och börjar om från noll om du byter grad.",
        en: "Your quiz streak now stays put. Reload the app, or leave the quiz for another page and come back, and the count carries on where you left it. The streak is kept on this device only, and starts over from zero if you change grade.",
        tr: "Quizde devam eden seriniz artık korunuyor. Uygulamayı yeniden yüklediğinizde ya da quizden başka bir sayfaya gidip geri döndüğünüzde sayım kaldığı yerden devam ediyor. Seri yalnızca bu cihazda saklanıyor ve derecenizi değiştirirseniz sıfırdan başlıyor.",
        ja: "クイズの連続正解数がそのまま残るようになりました。アプリを再読み込みしても、クイズを離れて別のページから戻っても、続きから数え続けます。連続正解数はこの端末にのみ保存され、段級を変更すると0からやり直しになります。",
        es: "Tu racha actual en el cuestionario se conserva. Si vuelves a cargar la app, o dejas el cuestionario para ir a otra página y regresas, la cuenta sigue donde la dejaste. La racha solo se guarda en este dispositivo y empieza de cero si cambias de grado.",
      },
    ],
  },
  {
    timestamp: "2026-08-14T16:52:00.000Z",
    changes: [
      {
        emoji: "🔢",
        sv: "Ett fel har åtgärdats där kenshinumret såg ut att sparas men var borta nästa gång appen öppnades. Numret kan nu skrivas precis som det står på kortet, med bindestreck eller mellanrum, och visas grupperat som 123-456789 eller 1234-567890. Både de äldre numren med tre inledande siffror och hombus nya med fyra fungerar, och skrivs något som inte är ett kenshinummer in säger appen ifrån.",
        en: "Fixed a bug where the kenshi number looked saved but was gone the next time the app was opened. The number can now be written exactly as it appears on your card, with a hyphen or spaces, and is shown grouped as 123-456789 or 1234-567890. Both the older numbers with three leading digits and hombu's new ones with four are accepted, and the app says so if what is entered is not a kenshi number.",
        tr: "Kenshi numarasının kaydedilmiş gibi görünüp uygulama bir sonraki açılışta kaybolmasına yol açan bir hata düzeltildi. Numara artık kartınızda yazdığı gibi, tire veya boşluklarla girilebiliyor ve 123-456789 ya da 1234-567890 biçiminde gruplanmış olarak gösteriliyor. Hem baştaki üç rakamlı eski numaralar hem de hombunun dört rakamlı yeni numaraları kabul ediliyor; girilen bir kenshi numarası değilse uygulama bunu bildiriyor.",
        ja: "拳士番号が保存されたように見えても、次にアプリを開くと消えていた不具合を修正しました。番号はカードに書かれているとおり、ハイフンや空白を入れて入力でき、123-456789 または 1234-567890 の形に区切って表示されます。先頭が3桁の従来の番号も、本部が新たに発行する4桁の番号も使用でき、拳士番号でないものが入力された場合はその旨をお知らせします。",
        es: "Se ha corregido un error por el que el número de kenshi parecía guardarse, pero había desaparecido la siguiente vez que se abría la app. Ahora puedes escribirlo tal como figura en el carné, con guion o espacios, y se muestra agrupado como 123-456789 o 1234-567890. Funcionan tanto los números antiguos, con tres cifras iniciales, como los nuevos del hombu, con cuatro, y si escribes algo que no es un número de kenshi, la app te avisa.",
      },
    ],
  },
  {
    timestamp: "2026-08-14T13:19:49.825Z",
    changes: [
      {
        emoji: "🟢",
        sv: "Självskattningen på teknikkorten visas nu med tre kompakta prickar, så att dina framsteg syns utan att ta onödig plats.",
        en: "Self-assessment on technique cards now uses three compact dots, showing your progress without taking up unnecessary space.",
        tr: "Teknik kartlarındaki öz değerlendirme artık üç kompakt noktayla gösteriliyor; böylece ilerlemeniz gereksiz yer kaplamadan görülebiliyor.",
        ja: "技法カードの自己評価を3つのコンパクトな点で表示し、場所を取らずに進捗を確認できるようになりました。",
        es: "La autoevaluación de las fichas de técnica se muestra ahora con tres puntos compactos, para que veas tu progreso sin que ocupe espacio innecesario.",
      },
    ],
  },
  {
    timestamp: "2026-08-14T13:06:42.171Z",
    changes: [
      {
        emoji: "✅",
        sv: "Du kan nu klarmarkera de stora områdena under Grunder och Teoretiska ämnen. Räknaren visar dina framsteg för den valda graden, och markeringarna följer med mellan dina enheter.",
        en: "You can now mark the large areas under Fundamentals and Theory subjects as complete. The counter shows your progress for the selected grade, and completion marks follow you across devices.",
        tr: "Artık Temeller ve Teorik konular altındaki büyük alanları tamamlandı olarak işaretleyebilirsiniz. Sayaç seçilen derece için ilerlemenizi gösterir ve tamamlanma işaretleri cihazlarınız arasında aktarılır.",
        ja: "「基礎」と「学科科目」の大きな項目を完了として記録できるようになりました。選択した級・段ごとの進捗が表示され、完了状況は端末間で引き継がれます。",
        es: "Ahora puedes marcar como completadas las grandes áreas de Fundamentos y Materias teóricas. El contador muestra tu progreso en el grado elegido, y las marcas te acompañan entre dispositivos.",
      },
    ],
  },
  {
    timestamp: "2026-08-14T12:52:51.343Z",
    changes: [
      {
        emoji: "🧹",
        sv: "Grunder på graderingssidan är nu uppdelade i tydliga grupper och lugna, utfällbara rader. Kroppsställningar, kroppsföring och fotförflyttning har fått egna rubriker så innehållet blir lättare att överblicka.",
        en: "Fundamentals on the grading page are now divided into clear groups and calm, expandable rows. Stances, body movement, and footwork have their own headings, making the content easier to scan.",
        tr: "Derecelendirme sayfasındaki temeller artık açık gruplara ve sade, genişletilebilir satırlara ayrıldı. Duruşlar, vücut hareketi ve ayak çalışması kendi başlıklarına sahip, böylece içerik daha kolay gözden geçirilebilir.",
        ja: "昇格考試ページの基礎科目を、分かりやすいグループと落ち着いた展開式の行に整理しました。体構え・体捌き・運歩法にそれぞれ見出しが付き、内容を確認しやすくなりました。",
        es: "Los fundamentos de la página del examen de grado están ahora divididos en grupos claros y líneas desplegables tranquilas. Las posturas, los movimientos corporales y los desplazamientos tienen títulos propios, para que el contenido se abarque mejor.",
      },
    ],
  },
  {
    timestamp: "2026-08-14T11:22:27.004Z",
    changes: [
      {
        emoji: "🥋",
        sv: "Graderingssidan är nu lugnare och tydligare, med områden som anpassas efter vald grad. Grunder, utvalda tekniker, embu och tillämpning är lättare att hitta, och bakåtknappen går ett steg i taget.",
        en: "The grading page is now calmer and clearer, with areas adapted to the selected grade. Fundamentals, selected techniques, embu, and application are easier to find, and the Back button moves one step at a time.",
        tr: "Derecelendirme sayfası artık seçilen seviyeye uyarlanan bölümlerle daha sade ve anlaşılır. Temelleri, seçili teknikleri, embu ve uygulamayı bulmak daha kolay; Geri düğmesi de her seferinde tek adım geri gider.",
        ja: "昇格考試ページが、選択した級・段に合わせた、より見やすく落ち着いた構成になりました。基礎・指定技・演武・運用法を探しやすくし、戻るボタンは一段階ずつ戻るようになりました。",
        es: "La página del examen de grado es ahora más tranquila y clara, con áreas que se adaptan al grado elegido. Los fundamentos, las técnicas seleccionadas, el embu y la aplicación son más fáciles de encontrar, y el botón Atrás retrocede un paso cada vez.",
      },
      {
        emoji: "🈶",
        sv: "Kanji visas nu automatiskt i vanliga träningsvyer. Den överflödiga inställningen ”Visa kanji” är borttagen; Dojoläge behåller sin tidigare betydelse och visar den avskalade träningsvyn.",
        en: "Kanji is now shown automatically in regular training views. The redundant “Show kanji” setting has been removed; Dojo mode keeps its previous meaning and presents the streamlined practice view.",
        tr: "Kanji artık normal antrenman görünümlerinde otomatik olarak gösteriliyor. Gereksiz “Kanji göster” ayarı kaldırıldı; Dojo modu önceki anlamını koruyarak sadeleştirilmiş antrenman görünümünü sunuyor.",
        ja: "通常の練習画面では漢字が自動的に表示されるようになりました。不要になった「漢字を表示」設定を削除し、道場モードはこれまでどおり練習に集中した簡潔な表示になります。",
        es: "Los kanji se muestran ahora automáticamente en las vistas de entrenamiento normales. El ajuste superfluo «Mostrar kanji» se ha eliminado; el modo dojo conserva su significado anterior y muestra la vista de entrenamiento simplificada.",
      },
      {
        emoji: "🎨",
        sv: "Valda menyalternativ och kombinationsrutor följer nu appens temafärger med tydligare kontrast. Ditt sparade ljusa eller mörka tema används dessutom direkt när appen öppnas.",
        en: "Selected menu items and combo boxes now follow the app's theme colors with clearer contrast. Your saved light or dark theme is also applied as soon as the app opens.",
        tr: "Seçili menü öğeleri ve açılır kutular artık daha belirgin kontrastla uygulamanın tema renklerini kullanıyor. Kaydedilmiş açık veya koyu temanız da uygulama açılır açılmaz uygulanıyor.",
        ja: "選択中のメニュー項目とコンボボックスが、より見やすいコントラストでアプリのテーマカラーに沿うようになりました。保存したライト／ダークテーマも、アプリを開いた直後から反映されます。",
        es: "Las opciones de menú seleccionadas y los cuadros combinados siguen ahora los colores del tema de la app con un contraste más claro. Además, el tema claro u oscuro que has guardado se aplica en cuanto se abre la app.",
      },
      {
        emoji: "✒️",
        sv: "Appens nya standardtypsnitt är Open Sans för brödtext, Lora för rubriker och Shippori Mincho för japansk text.",
        en: "The app's new default typefaces are Open Sans for body text, Lora for headings, and Shippori Mincho for Japanese text.",
        tr: "Uygulamanın yeni varsayılan yazı tipleri gövde metni için Open Sans, başlıklar için Lora ve Japonca metin için Shippori Mincho'dur.",
        ja: "アプリの標準フォントが、本文は Open Sans、見出しは Lora、日本語は Shippori Mincho になりました。",
        es: "Las nuevas fuentes predeterminadas de la app son Open Sans para el texto, Lora para los títulos y Shippori Mincho para el texto japonés.",
      },
    ],
  },
  {
    timestamp: "2026-08-13T07:55:16.602Z",
    changes: [
      {
        emoji: "🧭",
        sv: "Teknikgrupper finns nu under Teori. Graderingsinformationen är uppdelad så att teoriämnen finns under Teori och teknikämnen under Träning.",
        en: "Technique groups are now under Theory. Grading information is split so that theory subjects are under Theory and technical subjects are under Training.",
        tr: "Teknik grupları artık Teori bölümünde. Derecelendirme bilgileri, teorik konular Teori altında ve teknik konular Antrenman altında olacak şekilde ayrıldı.",
        ja: "技術グループは「学習」に移動しました。昇格考試情報は、学科科目を「学習」、技術科目を「練習」で確認できるように分けました。",
        es: "Los grupos de técnicas están ahora en Teoría. La información sobre el examen de grado se ha dividido: las materias teóricas están en Teoría y las técnicas en Práctica.",
      },
      {
        emoji: "🎚️",
        sv: "Gradväljaren och Träningsläge har samlats i en diskret flytande knapp som bara visas där den behövs. Träningsläget förenklar träningsvyn och håller skärmen vaken när enheten stöder det.",
        en: "The grade selector and Training mode are now gathered in a discreet floating button that only appears where needed. Training mode simplifies the training view and keeps the screen awake when supported by the device.",
        tr: "Seviye seçici ve Antrenman modu, yalnızca gerektiği yerlerde görünen sade bir yüzen düğmede birleştirildi. Antrenman modu antrenman görünümünü sadeleştirir ve cihaz destekliyorsa ekranı açık tutar.",
        ja: "表示する級・段の選択と練習モードを、必要なページだけに現れる控えめなフローティングボタンにまとめました。練習モードでは練習画面を簡潔にし、対応端末では画面が消えないようにします。",
        es: "El selector de grado y el modo de entrenamiento se han reunido en un discreto botón flotante que solo aparece donde hace falta. El modo de entrenamiento simplifica la vista y mantiene la pantalla encendida si el dispositivo lo permite.",
      },
    ],
  },
  {
    timestamp: "2026-08-13T04:31:20.000Z",
    changes: [
      {
        emoji: "💬",
        sv: "\"Skicka feedback\" i menyn öppnar nu ett formulär i appen istället för din e-postapp. Meddelandet skickas direkt till utvecklaren.",
        en: "\"Send feedback\" in the menu now opens an in-app form instead of your email app. The message goes straight to the developer.",
        tr: "Menüdeki \"Geri bildirim gönder\" artık e-posta uygulamanız yerine uygulama içi bir form açıyor. Mesaj doğrudan geliştiriciye gidiyor.",
        ja: "メニューの「フィードバックを送る」は、メールアプリの代わりにアプリ内フォームを開くようになりました。メッセージは開発者に直接届きます。",
        es: "«Enviar comentarios», en el menú, abre ahora un formulario en la app en lugar de tu aplicación de correo. El mensaje se envía directamente al desarrollador.",
      },
    ],
  },
  {
    timestamp: "2026-08-12T19:56:04.413Z",
    changes: [
      {
        emoji: "🔐",
        sv: "Appen kräver nu ett konto. Det räcker med din e-postadress för att logga in, och dina anteckningar, självskattningar och inställningar följer med till alla dina enheter automatiskt.",
        en: "The app now requires an account. Your email address is enough to sign in, and your notes, self-assessments, and settings follow you to all your devices automatically.",
        tr: "Uygulama artık bir hesap gerektiriyor. Giriş yapmak için e-posta adresiniz yeterli; notlarınız, öz değerlendirmeleriniz ve ayarlarınız tüm cihazlarınıza otomatik olarak taşınır.",
        ja: "アプリの利用にアカウントが必要になりました。ログインはメールアドレスだけででき、メモ・自己評価・設定はすべての端末に自動で引き継がれます。",
        es: "La app requiere ahora una cuenta. Basta con tu correo electrónico para iniciar sesión, y tus notas, autoevaluaciones y ajustes te acompañan automáticamente en todos tus dispositivos.",
      },
      {
        emoji: "☁️",
        sv: "Synk mot OneDrive och Google Drive har tagits bort. Den behövdes när appen saknade egen server, men nu sköts allt automatiskt när du är inloggad — inget att koppla in eller förnya.",
        en: "Syncing to OneDrive and Google Drive has been removed. It was needed back when the app had no server of its own; now everything is handled automatically while you're signed in — nothing to connect or renew.",
        tr: "OneDrive ve Google Drive senkronizasyonu kaldırıldı. Uygulamanın kendi sunucusu yokken gerekliydi; artık giriş yaptığınızda her şey otomatik olarak hallediliyor — bağlanacak veya yenileyecek bir şey yok.",
        ja: "OneDrive と Google ドライブへの同期を廃止しました。アプリに専用サーバーがなかった頃は必要でしたが、今はログインしていればすべて自動で同期され、接続や再認証の手間はありません。",
        es: "Se ha eliminado la sincronización con OneDrive y Google Drive. Hacía falta cuando la app no tenía servidor propio, pero ahora todo se gestiona automáticamente cuando has iniciado sesión: no hay nada que conectar ni renovar.",
      },
      {
        emoji: "💾",
        sv: "Du kan fortfarande ladda ner en säkerhetskopia av dina data, eller importera en tidigare nedladdning, under Inställningar.",
        en: "You can still download a backup of your data, or import an earlier download, under Settings.",
        tr: "Ayarlar bölümünden verilerinizin bir yedeğini indirmeye veya daha önce indirdiğiniz bir yedeği içe aktarmaya devam edebilirsiniz.",
        ja: "設定からデータのバックアップをダウンロードしたり、以前のバックアップを読み込んだりすることは引き続き可能です。",
        es: "Sigues pudiendo descargar una copia de seguridad de tus datos, o importar una descarga anterior, en Ajustes.",
      },
    ],
  },
  {
    timestamp: "2026-08-12T18:30:00.000Z",
    changes: [
      {
        emoji: "🧭",
        sv: "Appen har fått tydligare ingångar för träning och teori. Under Träning väljer du nu mellan veckans träning och fri träning, medan ordlista, quiz och flashkort finns samlade under Teori.",
        en: "The app now has clearer entrances for training and theory. Under Training you can choose between the weekly plan and free practice, while the word list, quiz, and flashcards are gathered under Theory.",
        tr: "Uygulamada antrenman ve teori için daha anlaşılır girişler var. Antrenman altında haftalık plan ile serbest çalışma arasında seçim yapabilir; sözlük, quiz ve bilgi kartlarını Teori altında bulabilirsiniz.",
        ja: "練習と学習への入口がより分かりやすくなりました。「練習」では週間メニューと自由練習を選べ、用語集・クイズ・フラッシュカードは「学習」にまとめられています。",
        es: "La app tiene accesos más claros para el entrenamiento y la teoría. En Práctica eliges ahora entre el entrenamiento de la semana y el entrenamiento libre, mientras que el glosario, el cuestionario y las tarjetas de estudio están reunidos en Teoría.",
      },
      {
        emoji: "🥋",
        sv: "Fri träning samlar Kihon, Hokei, Tan’en och Sōtai, Randori samt Embu och Kumi-embu. Du kan växla mellan områden utan att tappa det du höll på med.",
        en: "Free practice brings together Kihon, Hokei, Tan'en and Sōtai, Randori, and Embu and Kumi-embu. You can move between areas without losing what you were doing.",
        tr: "Serbest çalışma; Kihon, Hokei, Tan'en ve Sōtai, Randori ile Embu ve Kumi-embu bölümlerini bir araya getiriyor. Yaptığınız çalışmayı kaybetmeden bölümler arasında geçiş yapabilirsiniz.",
        ja: "自由練習に、基本・法形・単演と相対・乱捕り・演武と組演武がまとまりました。途中の状態を保ったまま各分野を行き来できます。",
        es: "Entrenamiento libre reúne Kihon, Hokei, Tan'en y sōtai, Randori, y Embu y kumi embu. Puedes cambiar de área sin perder lo que estabas haciendo.",
      },
      {
        emoji: "📅",
        sv: "Veckans träning visar veckans fokus tydligare och låter dig markera en vecka som tränad. Markeringen sparas tillsammans med datumet så att det blir lättare att hålla reda på var du är.",
        en: "Weekly training presents the week's focus more clearly and lets you mark a week as completed. The completion date is saved, making it easier to keep track of where you are.",
        tr: "Haftalık antrenman, haftanın odağını daha açık gösteriyor ve bir haftayı tamamlandı olarak işaretlemenizi sağlıyor. Nerede kaldığınızı takip edebilmeniz için tamamlanma tarihi de kaydediliyor.",
        ja: "週間練習では、その週の重点がより分かりやすく表示され、練習済みとして記録できるようになりました。完了日も保存されるため、進み具合を確認しやすくなります。",
        es: "Entrenamiento de la semana muestra con más claridad el enfoque de la semana y te permite marcarla como practicada. La marca se guarda junto con la fecha, para que sea más fácil saber por dónde vas.",
      },
      {
        emoji: "🎴",
        sv: "Teknikkorten har fått ett lugnare fokusläge och tydligare självskattning. När ett kort är öppet stänger bakåtknappen eller bakåtgesten kortet först, i stället för att lämna sidan.",
        en: "Technique cards now have a calmer focus view and clearer self-assessment. When a card is open, the Back button or gesture closes the card first instead of leaving the page.",
        tr: "Teknik kartları artık daha sakin bir odak görünümüne ve daha anlaşılır öz değerlendirmeye sahip. Bir kart açıkken geri düğmesi veya geri hareketi sayfadan çıkmak yerine önce kartı kapatır.",
        ja: "技のカードに、より落ち着いた集中表示と分かりやすい自己評価が加わりました。カードを開いているときは、戻るボタンや戻るジェスチャーでページを離れず、まずカードが閉じます。",
        es: "Las fichas de técnica tienen un modo de enfoque más tranquilo y una autoevaluación más clara. Cuando hay una ficha abierta, el botón o el gesto de retroceso cierra primero la ficha en lugar de salir de la página.",
      },
      {
        emoji: "🔎",
        sv: "Ord och begrepp kan slås upp direkt utan att lämna sidan: markera text på dator eller håll fingret på ett ord på mobilen för att öppna en liten ordlisteruta.",
        en: "Words and terms can now be looked up without leaving the page: select text on a computer or press and hold a word on mobile to open a small dictionary panel.",
        tr: "Artık sayfadan ayrılmadan kelime ve terim arayabilirsiniz: bilgisayarda metni seçin veya mobilde bir kelimeye basılı tutarak küçük sözlük penceresini açın.",
        ja: "ページを離れずに言葉や用語を調べられるようになりました。パソコンでは文字を選択し、スマートフォンでは言葉を長押しすると、小さな用語集が開きます。",
        es: "Puedes consultar palabras y conceptos directamente sin salir de la página: selecciona texto en el ordenador o mantén el dedo sobre una palabra en el móvil para abrir un pequeño recuadro del glosario.",
      },
      {
        emoji: "⚠️",
        sv: "Under Embu finns en första experimentell prototyp för att bygga en egen Embu av befintliga tekniker. Utkastet sparas bara på den här enheten och kommer att försvinna när prototypen ersätts av den färdiga lösningen.",
        en: "Embu now includes an early experimental prototype for building your own Embu from existing techniques. The draft is saved only on this device and will be lost when the prototype is replaced by the finished solution.",
        tr: "Embu bölümünde mevcut tekniklerden kendi Embu'nuzu oluşturmanız için erken aşamada deneysel bir prototip bulunuyor. Taslak yalnızca bu cihazda saklanır ve prototip tamamlanmış çözümle değiştirildiğinde kaybolur.",
        ja: "演武には、既存の技から自分の演武を組み立てる初期段階の実験的な試作機能が追加されました。下書きはこの端末にのみ保存され、正式版に置き換わる際に失われます。",
        es: "En Embu hay un primer prototipo experimental para crear tu propio embu a partir de técnicas existentes. El borrador solo se guarda en este dispositivo y desaparecerá cuando la solución definitiva sustituya al prototipo.",
      },
    ],
  },
  {
    timestamp: "2026-08-12T12:00:00.000Z",
    changes: [
      {
        emoji: "🌐",
        sv: "Inloggningssidan har fått språklänkar längst ner – välj Svenska, English, Türkçe eller 日本語 direkt, oavsett vad appen annars skulle ha valt åt dig.",
        en: "The login screen now has language links at the bottom — pick Svenska, English, Türkçe, or 日本語 directly, regardless of what the app would otherwise have chosen for you.",
        tr: "Giriş ekranının altına dil bağlantıları eklendi — uygulamanın sizin için seçtiği dilden bağımsız olarak doğrudan Svenska, English, Türkçe veya 日本語'yi seçebilirsiniz.",
        ja: "ログイン画面の下部に言語リンクが追加されました。アプリが自動的に選んだ言語に関わらず、Svenska、English、Türkçe、日本語を直接選択できます。",
        es: "La página de inicio de sesión tiene ahora enlaces de idioma en la parte inferior: elige Svenska, English, Türkçe o 日本語 directamente, sea cual sea el idioma que la app habría elegido por ti.",
      },
    ],
  },
  {
    timestamp: "2026-08-09T21:15:00.000Z",
    changes: [
      {
        emoji: "✉️",
        sv: "Svar på inloggningsmejlet går inte längre till en obevakad brevlåda.",
        en: "Replying to the sign-in code email no longer goes to an unmonitored inbox.",
        tr: "Giriş kodu e-postasına verilen yanıtlar artık izlenmeyen bir gelen kutusuna gitmiyor.",
        ja: "ログインコードのメールに返信しても、監視されていない受信箱には届かなくなりました。",
        es: "Las respuestas al correo de inicio de sesión ya no van a un buzón desatendido.",
      },
    ],
  },
  {
    timestamp: "2026-08-09T18:30:00.000Z",
    changes: [
      {
        emoji: "🔑",
        sv: "Åtgärdat ett problem som kunde logga ut dig i onödan om du inte öppnat appen på ett tag under dagen.",
        en: "Fixed an issue that could log you out unnecessarily if you hadn't opened the app for a while during the day.",
        tr: "Gün içinde bir süre uygulamayı açmadıysanız sizi gereksiz yere çıkışa zorlayabilen bir sorun giderildi.",
        ja: "日中しばらくアプリを開いていないと、不要にログアウトされてしまうことがある問題を修正しました。",
        es: "Corregido un problema que podía cerrar tu sesión sin necesidad si no habías abierto la app durante un rato a lo largo del día.",
      },
    ],
  },
  {
    timestamp: "2026-08-09T16:57:41.128Z",
    changes: [
      {
        emoji: "🎨",
        sv: "Mejlet med inloggningskoden har fått appens utseende, och avsändaren visas nu på ditt språk.",
        en: "The sign-in code email now looks like the app, and the sender is shown in your language.",
        tr: "Giriş kodu e-postası artık uygulamanın görünümünü taşıyor ve gönderen adı kendi dilinizde görünüyor.",
        ja: "ログインコードのメールがアプリのデザインになり、送信者名がご使用の言語で表示されるようになりました。",
        es: "El correo con el código de inicio de sesión tiene ahora el aspecto de la app, y el remitente se muestra en tu idioma.",
      },
    ],
  },
  {
    timestamp: "2026-08-09T16:17:10.937Z",
    changes: [
      {
        emoji: "✉️",
        sv: "Inloggningskoder skickas nu från app@shorinjikempo.net. Titta gärna i skräpposten om koden inte dyker upp, och markera den som säker avsändare.",
        en: "Sign-in codes are now sent from app@shorinjikempo.net. If the code doesn't turn up, look in your spam folder and mark the address as safe.",
        tr: "Giriş kodları artık app@shorinjikempo.net adresinden gönderiliyor. Kod gelmezse spam klasörünüze bakın ve adresi güvenli olarak işaretleyin.",
        ja: "ログインコードの送信元が app@shorinjikempo.net になりました。コードが届かない場合は迷惑メールフォルダーをご確認のうえ、このアドレスを安全な送信元として登録してください。",
        es: "Los códigos de inicio de sesión se envían ahora desde app@shorinjikempo.net. Mira en el correo no deseado si el código no aparece, y marca la dirección como remitente seguro.",
      },
    ],
  },
  {
    timestamp: "2026-08-08T18:14:40.148Z",
    changes: [
      {
        emoji: "🏠",
        sv: "Appen har flyttat till en ny adress: app.shorinjikempo.net. Spara gärna om ditt bokmärke. Har du appen installerad på hemskärmen bör du installera om den från den nya adressen. Allt ditt sparade material följer med när du loggar in.",
        en: "The app has moved to a new address: app.shorinjikempo.net. Please update your bookmark. If you have the app installed on your home screen, reinstall it from the new address. Everything you have saved comes along when you sign in.",
        tr: "Uygulama yeni bir adrese taşındı: app.shorinjikempo.net. Lütfen yer imininizi güncelleyin. Uygulamayı ana ekranınıza yüklediyseniz, yeni adresten yeniden yükleyin. Kaydettiğiniz her şey giriş yaptığınızda sizinle birlikte gelir.",
        ja: "アプリは新しいアドレス app.shorinjikempo.net に移転しました。ブックマークの更新をお願いします。ホーム画面にアプリをインストールしている場合は、新しいアドレスから入れ直してください。保存した内容はログインすればそのまま引き継がれます。",
        es: "La app se ha mudado a una nueva dirección: app.shorinjikempo.net. Actualiza tu marcador. Si tienes la app instalada en la pantalla de inicio, conviene que la reinstales desde la nueva dirección. Todo el material que has guardado te acompaña cuando inicias sesión.",
      },
    ],
  },
  {
    timestamp: "2026-07-02T00:00:00.000Z",
    changes: [
      {
        emoji: "🌙",
        sv: "Inloggningstjänsten vilar nu utanför kvällstid för att spara resurser. Loggar du in på andra tider kan första försöket ta någon extra sekund medan tjänsten vaknar – sedan går allt som vanligt.",
        en: "The login service now rests outside the evening hours to save resources. If you sign in at other times, the first attempt may take a few extra seconds while it wakes up – after that everything works as usual.",
        tr: "Giriş hizmeti, kaynak tasarrufu için artık akşam saatleri dışında dinlenmede kalıyor. Başka saatlerde giriş yaparsanız, hizmet uyanırken ilk deneme birkaç saniye daha uzun sürebilir – sonrasında her şey her zamanki gibi çalışır.",
        ja: "ログインサービスは、リソースを節約するため夜間の時間帯以外は休止するようになりました。それ以外の時間帯にログインすると、サービスが起動するまで最初の試行に数秒ほど余分にかかることがありますが、その後は通常どおり動作します。",
        es: "El servicio de inicio de sesión descansa ahora fuera del horario de tarde y noche para ahorrar recursos. Si inicias sesión a otras horas, el primer intento puede tardar algún segundo más mientras el servicio se despierta; después todo va como siempre.",
      },
    ],
  },
  {
    timestamp: "2026-06-16T12:33:44.139Z",
    changes: [
      {
        emoji: "🔑",
        sv: "Rättade ett fel som kunde logga ut dig i onödan när du återvände till en flik efter en stund, särskilt med appen öppen i flera flikar. Inloggningen förnyas nu tyst som det är tänkt.",
        en: "Fixed a bug that could log you out unnecessarily when returning to a tab after a while, especially with the app open in several tabs. Your session now renews silently as intended.",
        tr: "Bir süre sonra bir sekmeye döndüğünüzde, özellikle uygulama birden fazla sekmede açıkken sizi gereksiz yere oturumdan çıkarabilen bir hata düzeltildi. Oturumunuz artık amaçlandığı gibi sessizce yenileniyor.",
        ja: "しばらくしてからタブに戻ったとき、特にアプリを複数のタブで開いている場合に、不必要にログアウトされることがある不具合を修正しました。セッションは意図したとおり静かに更新されるようになりました。",
        es: "Corregido un error que podía cerrar tu sesión sin necesidad cuando volvías a una pestaña al cabo de un rato, sobre todo con la app abierta en varias pestañas. La sesión se renueva ahora discretamente, como estaba previsto.",
      },
    ],
  },
  {
    timestamp: "2026-06-16T07:19:50.625Z",
    changes: [
      {
        emoji: "🔒",
        sv: "Du kan nu logga ut från alla dina andra enheter direkt i inställningarna – din nuvarande enhet förblir inloggad. Administratörer kan dessutom logga ut en användare från sidan ”Användare”.",
        en: "You can now sign out of all your other devices straight from settings – your current device stays signed in. Administrators can also sign a user out from the “Users” page.",
        tr: "Artık ayarlardan diğer tüm cihazlarınızdaki oturumu doğrudan kapatabilirsiniz; mevcut cihazınız açık kalır. Yöneticiler ayrıca bir kullanıcının oturumunu “Kullanıcılar” sayfasından kapatabilir.",
        ja: "設定から、他のすべてのデバイスのログアウトを直接行えるようになりました（現在のデバイスはログインしたままです）。また、管理者は「ユーザー」ページからユーザーをログアウトさせることができます。",
        es: "Ahora puedes cerrar la sesión en todos tus demás dispositivos directamente desde los ajustes; en el dispositivo actual la sesión sigue abierta. Los administradores también pueden cerrar la sesión de un usuario desde la página «Usuarios».",
      },
    ],
  },
  {
    timestamp: "2026-06-15T08:01:42.356Z",
    changes: [
      {
        emoji: "👥",
        sv: "Administratörer har fått en ny sida ”Användare” där de kan se alla som registrerat sig, söka på namn och e-post, justera visningsnamn och utse andra administratörer.",
        en: "Administrators get a new “Users” page where they can see everyone who has signed up, search by name and email, adjust display names, and appoint other administrators.",
        tr: "Yöneticiler için, kaydolan herkesi görebilecekleri, ada ve e-postaya göre arama yapabilecekleri, görünen adları düzenleyebilecekleri ve başka yöneticiler atayabilecekleri yeni bir “Kullanıcılar” sayfası eklendi.",
        ja: "管理者向けに新しい「ユーザー」ページが追加されました。登録したすべてのユーザーを確認でき、名前やメールで検索したり、表示名を変更したり、他のユーザーを管理者に任命したりできます。",
        es: "Los administradores tienen una nueva página «Usuarios» donde pueden ver a todas las personas registradas, buscar por nombre y correo electrónico, ajustar los nombres visibles y nombrar a otros administradores.",
      },
    ],
  },
  {
    timestamp: "2026-06-15T07:40:02.568Z",
    changes: [
      {
        emoji: "🔄",
        sv: "På inloggningssidan hämtar appen nu den senaste versionen automatiskt, så du alltid loggar in i det nyaste. När du redan är inne får du som vanligt välja själv när du vill uppdatera, så att inget avbryter dig mitt i något.",
        en: "On the login screen the app now picks up the latest version automatically, so you always sign in to the newest one. While you're signed in you still choose when to update yourself, so nothing interrupts you mid-task.",
        tr: "Giriş ekranında uygulama artık en son sürümü otomatik olarak alıyor, böylece her zaman en yenisine giriş yaparsınız. Giriş yaptıktan sonra ise güncellemeyi ne zaman yapacağınıza yine siz karar verirsiniz, böylece bir iş sırasında hiçbir şey sizi bölmez.",
        ja: "ログイン画面では、アプリが最新バージョンを自動で取得するようになり、いつでも最新の状態でログインできます。ログイン後は、これまでどおり更新のタイミングをご自身で選べるので、操作の途中で中断されることはありません。",
        es: "En la página de inicio de sesión, la app obtiene ahora automáticamente la última versión, para que siempre entres en la más reciente. Cuando ya has entrado, sigues eligiendo tú cuándo actualizar, para que nada te interrumpa a mitad de algo.",
      },
    ],
  },
  {
    timestamp: "2026-06-13T16:08:57.055Z",
    changes: [
      {
        emoji: "📧",
        sv: "Du kan nu logga in med vilken e-postadress som helst. Har du en adress utan inloggningstjänst (som Google eller Microsoft) skickar vi en kod till din e-post — fyll i koden och ditt namn så är du inne.",
        en: "You can now sign in with any email address. If your address isn't tied to a login provider (like Google or Microsoft), we'll email you a code — enter the code and your name and you're in.",
        tr: "Artık herhangi bir e-posta adresiyle giriş yapabilirsiniz. Adresiniz bir giriş sağlayıcısına (Google veya Microsoft gibi) bağlı değilse, size e-postayla bir kod göndeririz — kodu ve adınızı girin, içeridesiniz.",
        ja: "どのメールアドレスでもログインできるようになりました。Google や Microsoft などのログインサービスに紐づいていないアドレスの場合は、メールでコードをお送りします。コードとお名前を入力すればログイン完了です。",
        es: "Ahora puedes iniciar sesión con cualquier dirección de correo. Si tu dirección no tiene un servicio de inicio de sesión (como Google o Microsoft), te enviamos un código por correo: introduce el código y tu nombre, y ya estás dentro.",
      },
    ],
  },
  {
    timestamp: "2026-06-11T14:23:11.434Z",
    changes: [
      {
        emoji: "🈯",
        sv: "Graderingstesten visar nu titlar på ditt valda språk med romaji under, och kanji visas bara om du vill. Inställningen som styr kanji heter nu bara ”Visa kanji” och gäller i hela appen, inte bara hokeikorten.",
        en: "The grading tests now show titles in your chosen language with romaji underneath, and kanji only if you want it. The setting that controls kanji is now simply “Show kanji” and applies throughout the app, not just the hokei cards.",
        tr: "Derecelendirme sınavları artık başlıkları seçtiğiniz dilde, altında romaji ile gösteriyor ve kanji yalnızca isterseniz görünüyor. Kanji’yi denetleyen ayar artık sadece “Kanji’yi göster” adını taşıyor ve yalnızca hokei kartlarında değil, uygulamanın tamamında geçerli.",
        ja: "級・段位の審査科目で、タイトルが選んだ言語で表示され、その下にローマ字が並ぶようになりました。漢字は希望する場合のみ表示されます。漢字の表示を切り替える設定は「漢字を表示」という名前になり、法形カードだけでなくアプリ全体に適用されます。",
        es: "Las pruebas de grado muestran ahora los títulos en el idioma que has elegido, con el romaji debajo, y los kanji solo se muestran si quieres. El ajuste que controla los kanji se llama ahora simplemente «Mostrar kanji» y se aplica a toda la app, no solo a las fichas de hokei.",
      },
    ],
  },
  {
    timestamp: "2026-06-11T13:33:12.846Z",
    changes: [
      {
        emoji: "🎨",
        sv: "Korten har fått en lugnare, mjukare design — de tydliga kanterna är borta och ersatta av en svag skugga, så att sidorna känns mindre rutiga och blir behagligare för ögat.",
        en: "Cards have a calmer, softer look — the hard outlines are gone, replaced by a gentle shadow, so pages feel less boxy and are easier on the eyes.",
        tr: "Kartlar daha sakin ve yumuşak bir görünüme kavuştu — keskin çerçeveler kaldırıldı ve yerine hafif bir gölge geldi, böylece sayfalar daha az kutulu görünüyor ve göze daha rahat geliyor.",
        ja: "カードの見た目がより落ち着いた柔らかなデザインになりました。はっきりした枠線をなくし、淡い影に置き換えたことで、画面の四角さが和らぎ、目にやさしくなりました。",
        es: "Las fichas tienen un diseño más tranquilo y suave: los bordes marcados han desaparecido y los sustituye una sombra tenue, para que las páginas resulten menos cuadriculadas y más agradables a la vista.",
      },
    ],
  },
  {
    timestamp: "2026-06-10T00:00:00.000Z",
    changes: [
      {
        emoji: "🔔",
        sv: "Notiser fungerar nu även när appen är stängd. Aktivera dem under Inställningar för att få ett meddelande när det finns nyheter, till exempel när en ny version är tillgänglig. På iPhone och iPad behöver appen först läggas till på hemskärmen.",
        en: "Notifications now work even when the app is closed. Turn them on under Settings to get a message when there's news, such as when a new version is available. On iPhone and iPad, add the app to your Home Screen first.",
        tr: "Bildirimler artık uygulama kapalıyken de çalışıyor. Yeni bir sürüm gibi haberler olduğunda mesaj almak için Ayarlar'dan açın. iPhone ve iPad'de önce uygulamayı Ana Ekrana ekleyin.",
        ja: "アプリを閉じているときも通知が届くようになりました。設定からオンにすると、新しいバージョンが利用可能になったときなどにお知らせします。iPhoneとiPadでは、まずアプリをホーム画面に追加してください。",
        es: "Las notificaciones funcionan ahora también con la app cerrada. Actívalas en Ajustes para recibir un aviso cuando haya novedades, por ejemplo cuando haya una nueva versión disponible. En iPhone y iPad hay que añadir primero la app a la pantalla de inicio.",
      },
    ],
  },
  {
    timestamp: "2026-06-09T00:00:00.000Z",
    changes: [
      {
        emoji: "⚙️",
        sv: "Nytt inställningsalternativ: välj om kanji ska visas på hokeikort eller inte.",
        en: "New setting: choose whether kanji is shown on hokei cards.",
        tr: "Yeni ayar: hokei kartlarında kanji gösterilip gösterilmeyeceğini seçin.",
        ja: "新しい設定：法形カードに漢字を表示するかどうかを選択できるようになりました。",
        es: "Nueva opción en los ajustes: elige si los kanji se muestran o no en las fichas de hokei.",
      },
    ],
  },
  {
    timestamp: "2026-05-30T19:47:30.202Z",
    changes: [
      {
        emoji: "🎬",
        sv: "Inbäddade videoklipp spelas upp igen. En säkerhetsinställning hade av misstag hindrat YouTube-klippen från att visas i appen.",
        en: "Inline videos play again. A security setting had accidentally stopped the YouTube clips from showing inside the app.",
        tr: "Gömülü videolar yeniden oynatılıyor. Bir güvenlik ayarı, YouTube kliplerinin uygulama içinde gösterilmesini yanlışlıkla engellemişti.",
        ja: "埋め込み動画が再び再生されるようになりました。セキュリティ設定の影響で、YouTubeの動画がアプリ内で表示されなくなっていました。",
        es: "Los vídeos incrustados vuelven a reproducirse. Un ajuste de seguridad había impedido por error que los vídeos de YouTube se mostraran en la app.",
      },
    ],
  },
  {
    timestamp: "2026-05-30T19:13:51.338Z",
    changes: [
      {
        emoji: "🔍",
        sv: "När du söker bland hokei visas nu de vars namn matchar din sökning högst upp, före de som bara matchar på innehållet. Tidigare kunde en hokei med sökordet i namnet hamna långt ner i listan.",
        en: "When you search among hokei, those whose name matches your search now appear at the top, before ones that only match on their content. Previously a hokei with your search term in its name could end up far down the list.",
        tr: "Hokei arasında arama yaptığınızda, adı aramanızla eşleşenler artık yalnızca içeriğiyle eşleşenlerden önce en üstte görünüyor. Daha önce, arama teriminiz adında geçen bir hokei listenin çok aşağısında kalabiliyordu.",
        ja: "法形を検索すると、名前が検索語に一致する法形が、内容だけが一致する法形より上に表示されるようになりました。以前は、検索語が名前に含まれる法形でもリストのずっと下に表示されることがありました。",
        es: "Cuando buscas entre los hokei, ahora aparecen primero aquellos cuyo nombre coincide con tu búsqueda, antes de los que solo coinciden en el contenido. Antes, un hokei con la palabra buscada en el nombre podía quedar muy abajo en la lista.",
      },
    ],
  },
  {
    timestamp: "2026-05-30T18:38:06.382Z",
    changes: [
      {
        emoji: "💡",
        sv: "Ny knapp för att hålla skärmen tänd, så att den inte slocknar mitt under träningen. Den slås av automatiskt när du lämnar appen eller byter sida.",
        en: "New control to keep the screen on, so it won't dim in the middle of training. It turns off automatically when you leave the app or switch pages.",
        tr: "Ekranı açık tutmak için yeni bir düğme; böylece antrenmanın ortasında ekran kapanmaz. Uygulamadan çıktığınızda veya sayfa değiştirdiğinizde otomatik olarak kapanır.",
        ja: "画面をオンのままにする新しいボタンを追加しました。練習の途中で画面が暗くなりません。アプリを離れたりページを切り替えたりすると自動的にオフになります。",
        es: "Nuevo botón para mantener la pantalla encendida, para que no se apague en mitad del entrenamiento. Se desactiva automáticamente cuando sales de la app o cambias de página.",
      },
    ],
  },
  {
    timestamp: "2026-05-26T17:23:32.311Z",
    changes: [
      {
        emoji: "🔓",
        sv: "Inloggningsknappen visas nu i Inställningar även om du redan använder OneDrive eller Google Drive — tidigare gick det inte att byta till kontoinloggning utan att börja om.",
        en: "The sign-in button now appears in Settings even if you're already using OneDrive or Google Drive — previously there was no way to switch to account sign-in without starting over.",
        tr: "Giriş düğmesi artık OneDrive veya Google Drive kullanıyor olsanız bile Ayarlar'da görünüyor — daha önce sıfırdan başlamadan hesap girişine geçmek mümkün değildi.",
        ja: "OneDriveやGoogle Driveを使用中でも、設定画面にサインインボタンが表示されるようになりました。以前は、最初からやり直さずにアカウントサインインに切り替えることができませんでした。",
        es: "El botón de inicio de sesión se muestra ahora en Ajustes aunque ya uses OneDrive o Google Drive; antes no se podía pasar a iniciar sesión con una cuenta sin empezar de nuevo.",
      },
      {
        emoji: "✨",
        sv: "Pilen för att fälla ut ett hokeikort har flyttats till övre högra hörnet och håller sig i höjd med första raden av hokei-namnet.",
        en: "The expand chevron on hokei cards has moved to the upper-right corner and now stays aligned with the first line of the hokei name.",
        tr: "Hokei kartlarındaki genişletme oku sağ üst köşeye taşındı ve hokei adının ilk satırıyla hizalı kalıyor.",
        ja: "法形カードの展開シェブロンを右上に移動し、法形名の1行目と揃うようになりました。",
        es: "La flecha para desplegar una ficha de hokei se ha movido a la esquina superior derecha y queda a la altura de la primera línea del nombre del hokei.",
      },
    ],
  },
  {
    timestamp: "2026-05-26T16:54:29.055Z",
    changes: [
      {
        emoji: "🪳",
        sv: "Hokei på graderingstestsidan visar nu rätt variant för den valda graden — tidigare kunde varianten från en annan grad smyga in när samma hokei förekommer i flera grader.",
        en: "Hokei on the grading test page now show the correct variation for the selected grade — previously a variation from a different grade could leak in when the same hokei appears at multiple grades.",
        tr: "Derecelendirme testi sayfasındaki hokei artık seçilen derece için doğru varyasyonu gösteriyor — daha önce aynı hokei birden fazla derecede göründüğünde farklı bir derecedeki varyasyon araya girebiliyordu.",
        ja: "段位審査ページの法形が、選択した段位に対応する正しいバリエーションを表示するようになりました。以前は、同じ法形が複数の段位に登場する場合、別の段位のバリエーションが混入することがありました。",
        es: "Los hokei de la página de la prueba de grado muestran ahora la variante correcta para el grado elegido; antes podía colarse la variante de otro grado cuando el mismo hokei aparece en varios.",
      },
    ],
  },
  {
    timestamp: "2026-05-25T16:00:00.000Z",
    changes: [
      {
        emoji: "🔔",
        sv: "Appen kan nu skicka en systemnotis när en ny version är tillgänglig — även när appen är i bakgrunden. Aktivera det i Inställningar.",
        en: "The app can now send a system notification when a new version is available — even while it's in the background. Enable it in Settings.",
        tr: "Uygulama artık yeni bir sürüm mevcut olduğunda sistem bildirimi gönderebilir — arka planda bile. Ayarlar'dan etkinleştirin.",
        ja: "新しいバージョンが利用可能になったときに、アプリがバックグラウンドでもシステム通知を送信できるようになりました。設定から有効にしてください。",
        es: "La app puede enviar ahora una notificación del sistema cuando hay una nueva versión disponible, incluso cuando está en segundo plano. Actívalo en Ajustes.",
      },
    ],
  },
  {
    timestamp: "2026-05-25T14:00:00.000Z",
    changes: [
      {
        emoji: "🌐",
        sv: "Ordboken visas nu korrekt på engelska och turkiska — ett antal ord saknade översättningar och visades på svenska istället.",
        en: "The word list now displays correctly in English and Turkish — several entries were missing translations and fell back to Swedish.",
        tr: "Kelime listesi artık İngilizce ve Türkçe olarak doğru şekilde görüntüleniyor — bazı girişlerde çeviri eksikti ve İsveççe olarak görünüyordu.",
        ja: "単語帳が英語とトルコ語で正しく表示されるようになりました。一部の項目に翻訳が不足しており、スウェーデン語にフォールバックしていました。",
        es: "El glosario se muestra ahora correctamente en inglés y turco: a varias palabras les faltaba la traducción y aparecían en sueco.",
      },
    ],
  },
  {
    timestamp: "2026-05-24T17:30:00.000Z",
    changes: [
      {
        emoji: "🔒",
        sv: "Integritetspolicyn är nu tillgänglig direkt på inloggningssidan.",
        en: "The privacy policy is now accessible directly from the login screen.",
        tr: "Gizlilik politikasına artık doğrudan giriş ekranından erişilebilir.",
        ja: "プライバシーポリシーがログイン画面から直接確認できるようになりました。",
        es: "La política de privacidad está ahora disponible directamente en la página de inicio de sesión.",
      },
    ],
  },
  {
    timestamp: "2026-05-24T14:56:38.154Z",
    changes: [
      {
        emoji: "🔐",
        sv: "Du kan nu logga in med ditt Google- eller Microsoft-konto och spara dina framsteg i molnet. Dina data synkas automatiskt mellan enheter.",
        en: "You can now sign in with your Google or Microsoft account and save your progress to the cloud. Your data syncs automatically across devices.",
        tr: "Artık Google veya Microsoft hesabınızla giriş yapabilir ve ilerlemenizi buluta kaydedebilirsiniz. Verileriniz cihazlar arasında otomatik olarak senkronize edilir.",
        ja: "GoogleまたはMicrosoftアカウントでサインインし、進捗をクラウドに保存できるようになりました。データはデバイス間で自動的に同期されます。",
        es: "Ahora puedes iniciar sesión con tu cuenta de Google o Microsoft y guardar tu progreso en la nube. Tus datos se sincronizan automáticamente entre dispositivos.",
      },
    ],
  },
  {
    timestamp: "2026-05-24T14:06:29.510Z",
    changes: [
      {
        emoji: "🔑",
        sv: "Fixade inloggningen – e-postadresser kunde inte verifieras eftersom backend saknade en route. Nu fungerar inloggning igen.",
        en: "Fixed sign-in – email addresses couldn't be verified because the backend was missing a route. Sign-in works again.",
        tr: "Oturum açma düzeltildi – arka uçta bir rota eksik olduğu için e-posta adresleri doğrulanamıyordu. Oturum açma yeniden çalışıyor.",
        ja: "サインインを修正しました。バックエンドにルートが不足していたためメールアドレスを確認できませんでした。再びサインインできます。",
        es: "Corregido el inicio de sesión: no se podían verificar las direcciones de correo porque al servidor le faltaba una ruta. Ya se puede volver a iniciar sesión.",
      },
    ],
  },
  {
    timestamp: "2026-05-22T15:15:00.000Z",
    changes: [
      {
        emoji: "📱",
        sv: "Videoknapparna är nu klickbara i sin helhet – tryck var som helst på knappen för att spela upp videon direkt i appen. YouTube-länken öppnar fortfarande YouTube i en ny flik.",
        en: "Video buttons are now fully clickable – tap anywhere on the button to play the video inside the app. The YouTube link still opens YouTube in a new tab.",
        tr: "Video düğmeleri artık tamamen tıklanabilir – videoyu uygulama içinde oynatmak için düğmenin herhangi bir yerine dokunun. YouTube bağlantısı hâlâ YouTube'u yeni bir sekmede açıyor.",
        ja: "動画ボタン全体がクリック可能になりました。ボタンのどこをタップしてもアプリ内で動画が再生されます。YouTubeリンクは引き続き新しいタブでYouTubeを開きます。",
        es: "Ahora se puede pulsar en cualquier parte de los botones de vídeo para reproducir el vídeo directamente en la app. El enlace de YouTube sigue abriendo YouTube en una pestaña nueva.",
      },
    ],
  },
  {
    timestamp: "2026-05-22T14:30:00.000Z",
    changes: [
      {
        emoji: "🎬",
        sv: "Videolänkar har lagts till för hokei, kumi embu och tan'en kihon hōkei. Videoknappar visas nu på hokeikort, på graderingssidan och i veckoschemat – med titeln på formen som etikett.",
        en: "Video links added for hokei, kumi embu, and tan'en kihon hōkei. Video buttons now appear on hokei cards, the grading test page, and the weekly schedule – labelled with the name of the form.",
        tr: "Hokei, kumi embu ve tan'en kihon hōkei için video bağlantıları eklendi. Video düğmeleri artık hokei kartlarında, derece sınavı sayfasında ve haftalık programda – formun adıyla etiketlenmiş olarak görünüyor.",
        ja: "法形、組演武、単演基本法形に動画リンクが追加されました。法形カード、段位審査ページ、週間スケジュールに動画ボタンが表示されるようになりました。ボタンには法形の名称が表示されます。",
        es: "Se han añadido enlaces de vídeo para hokei, kumi embu y tan'en kihon hōkei. Los botones de vídeo aparecen ahora en las fichas de hokei, en la página del examen de grado y en el programa semanal, con el título de la forma como etiqueta.",
      },
    ],
  },
  {
    timestamp: "2026-05-21T12:00:00.000Z",
    changes: [
      {
        emoji: "🥋",
        sv: "Graderingstestsidan har fått en ny detaljvy – tryck på ett ämne för att se det i helskärm. Kumi embu och hōkei kamoku visar nu kompakta hokeikort direkt i listan.",
        en: "The grading test page has a new detail view – tap a subject to see it full screen. Kumi embu and hōkei kamoku now show compact hokei cards inline.",
        tr: "Derecelendirme testi sayfasında yeni bir detay görünümü var – tam ekranda görmek için bir konuya dokunun. Kumi embu ve hōkei kamoku artık satır içinde kompakt hokei kartları gösteriyor.",
        ja: "段位審査ページに新しい詳細ビューが追加されました。科目をタップすると全画面で表示されます。組演武と法形科目では、コンパクトな法形カードがリスト内に表示されるようになりました。",
        es: "La página de la prueba de grado tiene una nueva vista detallada: toca una materia para verla a pantalla completa. Kumi embu y hōkei kamoku muestran ahora fichas de hokei compactas directamente en la lista.",
      },
    ],
  },
  {
    timestamp: "2026-05-20T10:00:00.000Z",
    changes: [
      {
        emoji: "🪳",
        sv: "Ett fel har åtgärdats där molnsynkroniseringen i onödan laddade upp data – även när ingenting hade ändrats – på grund av att fältordningen i dokumentet skilde sig åt efter en sammanslagning.",
        en: "Fixed a bug where cloud sync would unnecessarily upload data — even when nothing had changed — because field ordering in the document differed after a merge.",
        tr: "Birleştirme sonrasında belgede alan sıralaması farklılığı nedeniyle hiçbir şey değişmemiş olsa bile bulut senkronizasyonunun gereksiz yere veri yükleyeceği bir hata düzeltildi.",
        ja: "マージ後にドキュメントのフィールド順序が異なるため、何も変更されていないにもかかわらずクラウド同期が不必要にデータをアップロードしてしまうバグを修正しました。",
        es: "Se ha corregido un error por el que la sincronización con la nube subía datos sin necesidad, incluso cuando nada había cambiado, porque el orden de los campos del documento variaba tras una fusión.",
      },
    ],
  },
  {
    timestamp: "2026-05-20T08:12:00.000Z",
    changes: [
      {
        emoji: "↔️",
        sv: "Svepgesterna för flashkort är omarbetade: svep åt sidan för att gå till nästa kort, svep upp/ner för att markera kortet som inlärt. En ikon visas mitt i kortet och visar vad som händer när du släpper.",
        en: "Flashcard swipe gestures redesigned: swipe sideways to go to the next card, swipe up/down to mark the card as learned. An icon appears in the middle of the card showing what will happen when you release.",
        tr: "Bilgi kartı kaydırma hareketleri yeniden tasarlandı: sonraki karta geçmek için yana, öğrenildi olarak işaretlemek için yukarı/aşağı kaydırın. Bıraktığınızda ne olacağını gösteren bir simge kartın ortasında belirir.",
        ja: "フラッシュカードのスワイプ操作を刷新しました。横にスワイプで次のカードへ、上下にスワイプで習得済みマーク。離したときの動作を示すアイコンがカード中央に表示されます。",
        es: "Los gestos de las tarjetas de estudio se han rediseñado: desliza hacia un lado para pasar a la siguiente tarjeta y hacia arriba o abajo para marcarla como aprendida. Un icono en el centro de la tarjeta muestra qué ocurrirá al soltarla.",
      },
    ],
  },
  {
    timestamp: "2026-05-19T19:45:28.000Z",
    changes: [
      {
        emoji: "🏠",
        sv: "När appen är installerad på telefonen och öppnas igen efter mer än 10 minuters paus, börjar den från startsidan istället för där du var. I vanlig webbläsare påverkas ingenting.",
        en: "When the app is installed on your phone and reopened after more than 10 minutes idle, it starts at the home page instead of where you left off. No change when used in a regular browser.",
        tr: "Uygulama telefonunuza yüklendiğinde ve 10 dakikadan fazla bir aradan sonra yeniden açıldığında, kaldığınız yer yerine ana sayfadan başlar. Normal tarayıcıda kullanımda hiçbir şey değişmez.",
        ja: "アプリを端末にインストールしている場合、10分以上経ってから再度開くと、前回の場所ではなくホーム画面から始まります。通常のブラウザでは動作に変化はありません。",
        es: "Cuando la app está instalada en el teléfono y se vuelve a abrir tras más de 10 minutos de pausa, empieza en la página de inicio en lugar de donde estabas. En un navegador normal no cambia nada.",
      },
    ],
  },
  {
    timestamp: "2026-05-19T19:33:43.000Z",
    changes: [
      {
        emoji: "🎴",
        sv: "Svep ett flashkort åt valfritt håll (eller tryck på \"Kan det\") för att markera det som inlärt. Inlärda kort visas inte längre i högen, men du kan när som helst öppna listan med inlärda kort för att rensa eller plocka bort enskilda kort. Listan synkroniseras mellan dina enheter.",
        en: "Swipe a flashcard in any direction (or press \"I know it\") to mark it as learned. Learned cards no longer appear in the deck, but you can open the list of learned cards at any time to clear them or remove individual entries. The list syncs across your devices.",
        tr: "Bir bilgi kartını öğrenildi olarak işaretlemek için herhangi bir yöne sürükleyin (veya \"Biliyorum\"a basın). Öğrenilen kartlar artık destede görünmez; ancak öğrenilen kartlar listesini istediğiniz zaman açarak tümünü temizleyebilir veya tek tek kaldırabilirsiniz. Liste cihazlarınız arasında senkronize edilir.",
        ja: "フラッシュカードを任意の方向にスワイプ（または「分かった」をタップ）すると習得済みとして記録されます。習得済みのカードはデッキに表示されなくなりますが、習得済みカード一覧をいつでも開いて、全件削除や個別削除ができます。一覧は端末間で同期されます。",
        es: "Desliza una tarjeta en cualquier dirección (o toca «Me la sé») para marcarla como aprendida. Las tarjetas aprendidas ya no aparecen en el montón, pero puedes abrir su lista cuando quieras para vaciarla o quitar tarjetas concretas. La lista se sincroniza entre tus dispositivos.",
      },
    ],
  },
  {
    timestamp: "2026-05-16T16:30:00.000Z",
    changes: [
      {
        emoji: "📋",
        sv: "Graderingstestsidan har fått ett nytt utseende: alla ämnen visas direkt på en sida, och detaljer expanderar på plats istället för att navigera bort.",
        en: "The grading test page has a new look: all subjects are shown on one page, and details expand in place instead of navigating away.",
        tr: "Sınav sayfası yenilendi: tüm konular tek sayfada görünüyor, detaylar sayfa değiştirmeden yerinde açılıyor.",
        ja: "審査ページが新しくなりました。すべての科目が1ページに表示され、詳細はページ遷移なしにその場で展開されます。",
        es: "La página de la prueba de grado tiene un nuevo aspecto: todas las materias se muestran directamente en una página, y los detalles se despliegan en su sitio en lugar de llevarte a otra página.",
      },
    ],
  },
  {
    timestamp: "2026-05-16T15:00:00.000Z",
    changes: [
      {
        emoji: "☁️",
        sv: "Synkronisering med Google Drive är nu tillgänglig (beta).",
        en: "Sync with Google Drive is now available (beta).",
        tr: "Google Drive ile senkronizasyon artık kullanılabilir (beta).",
        ja: "Google Drive との同期機能が利用可能になりました（ベータ版）。",
        es: "La sincronización con Google Drive ya está disponible (beta).",
      },
    ],
  },
  {
    timestamp: "2026-05-16T14:00:00.000Z",
    changes: [
      {
        emoji: "🐛",
        sv: "Hōkei-listan visade inte tekniker för yondan och högre. Det är nu åtgärdat.",
        en: "The hōkei list was not showing techniques for yondan and above. This has been fixed.",
        tr: "Hōkei listesi yondan ve üzeri için teknikleri göstermiyordu. Bu sorun düzeltildi.",
        ja: "法形リストで四段以上の技が表示されていない不具合を修正しました。",
        es: "La lista de hōkei no mostraba las técnicas de yondan en adelante. Ya está corregido.",
      },
    ],
  },
  {
    timestamp: "2026-05-16T13:00:00.000Z",
    changes: [
      {
        emoji: "📖",
        sv: "Ordlistan utökad med 52 ord hämtade från hōkei-namnen: teknikbyggstenar (okuri, otoshi, kiri, jime, nami, yubi m.fl.), positioner (uwa, shita, tate, se, han, ryō), natur och djur (tora, tsubame, konoha, hangetsu, mikazuki, ryū, yahazu) och specialtermer (tekubi, kinteki, suigetsu, hagai, kumade, kusshin, idori, chōji, sankaku m.fl.).",
        en: "Word list expanded with 52 entries drawn from hōkei names: technique building blocks (okuri, otoshi, kiri, jime, nami, yubi, etc.), positions (uwa, shita, tate, se, han, ryō), nature and animals (tora, tsubame, konoha, hangetsu, mikazuki, ryū, yahazu), and specialist terms (tekubi, kinteki, suigetsu, hagai, kumade, kusshin, idori, chōji, sankaku, etc.).",
        tr: "Kelime listesi, hōkei adlarından alınan 52 girişle genişletildi: teknik yapı taşları (okuri, otoshi, kiri, jime, nami, yubi vb.), konumlar (uwa, shita, tate, se, han, ryō), doğa ve hayvanlar (tora, tsubame, konoha, hangetsu, mikazuki, ryū, yahazu) ve uzman terimler (tekubi, kinteki, suigetsu, hagai, kumade, kusshin, idori, chōji, sankaku vb.).",
        ja: "法形の名称から52語を抽出して単語リストを拡充しました：技の構成要素（送り・落とし・切り・絞め・波・指など）、位置（上・下・立て・背・半・両）、自然・動物（虎・燕・木の葉・半月・三日月・龍・矢筈）、専門用語（手首・金的・水月・羽交い・熊手・屈身・居捕り・丁字・三角など）。",
        es: "El glosario se ha ampliado con 52 palabras tomadas de los nombres de los hōkei: componentes de técnicas (okuri, otoshi, kiri, jime, nami, yubi, etc.), posiciones (uwa, shita, tate, se, han, ryō), naturaleza y animales (tora, tsubame, konoha, hangetsu, mikazuki, ryū, yahazu) y términos especiales (tekubi, kinteki, suigetsu, hagai, kumade, kusshin, idori, chōji, sankaku, etc.).",
      },
    ],
  },
  {
    timestamp: "2026-05-16T12:00:00.000Z",
    changes: [
      {
        emoji: "🔧",
        sv: "Rättade kamokuhyō: angripare och försvarare var ibland förväxlade, och sammansatta aktionssträngar delades upp för tydlighetens skull.",
        en: "Corrected kamokuhyō: attacker and defender were sometimes swapped, and compound action strings were split for clarity.",
        tr: "Kamokuhyō düzeltildi: saldırgan ve savunucu zaman zaman karıştırılmıştı; birleşik eylem dizeleri netlik için ayrıldı.",
        ja: "科目表を修正しました：攻者と守者の記述が入れ替わっている箇所を修正し、複合アクション文字列を明確化のために分割しました。",
        es: "Corregido el kamokuhyō: a veces el atacante y el defensor estaban intercambiados, y las acciones compuestas se han dividido para mayor claridad.",
      },
    ],
  },
  {
    timestamp: "2026-05-12T21:30:00.000Z",
    changes: [
      {
        emoji: "📖",
        sv: "Ordlistan kompletterad med 8 sista ord: kroppsdelar (kata, kubi, mune), fotrörelsemönster (sagari, chidori), slagverktyg (tettsui, haito) och dōjō-termen mokusō.",
        en: "Word list completed with 8 final entries: body parts (kata, kubi, mune), footwork patterns (sagari, chidori), striking surfaces (tettsui, haito), and the dōjō term mokusō.",
        tr: "Kelime listesi 8 son girişle tamamlandı: vücut bölümleri (kata, kubi, mune), adım kalıpları (sagari, chidori), vuruş yüzeyleri (tettsui, haito) ve dōjō terimi mokusō.",
        ja: "単語リストを8語で完成しました：身体部位（肩・首・胸）、足運び（下がり・千鳥）、打撃部位（鉄槌・背刀）、道場用語（黙想）。",
        es: "El glosario se ha completado con las últimas 8 palabras: partes del cuerpo (kata, kubi, mune), patrones de desplazamiento (sagari, chidori), armas de golpeo (tettsui, haito) y el término de dōjō mokusō.",
      },
    ],
  },
  {
    timestamp: "2026-05-12T21:10:00.000Z",
    changes: [
      {
        emoji: "📖",
        sv: "Ordlistan utökad med 18 fler ord: kroppsdelar (te, hiji/empi, shōtei), teknikmodifierare (oshi, hiki, choku, jūji, ryūsui, tenkan, kagi, komi), låsbegrepp (tembin, kannuki, gote) och träningstermer (kihon kōgi, kihon bōgi, gōhō/jūhō un'yōhō).",
        en: "Word list expanded with 18 more entries: body parts (te, hiji/empi, shōtei), technique modifiers (oshi, hiki, choku, jūji, ryūsui, tenkan, kagi, komi), lock terms (tembin, kannuki, gote), and training terms (kihon kōgi, kihon bōgi, gōhō/jūhō un'yōhō).",
        tr: "Kelime listesi 18 yeni girişle genişletildi: vücut bölümleri (te, hiji/empi, shōtei), teknik değiştiriciler (oshi, hiki, choku, jūji, ryūsui, tenkan, kagi, komi), kilit terimleri (tembin, kannuki, gote) ve antrenman terimleri (kihon kōgi, kihon bōgi, gōhō/jūhō un'yōhō).",
        ja: "単語リストにさらに18語を追加しました：身体部位（手・肘/猿臂・掌底）、技の修飾語（押し・引き・直・十字・流水・転換・鍵・込み）、固め用語（天秤・閂・後手）、稽古用語（基本剛技・基本防技・剛法/柔法運用法）。",
        es: "El glosario se ha ampliado con 18 palabras más: partes del cuerpo (te, hiji/empi, shōtei), modificadores de técnica (oshi, hiki, choku, jūji, ryūsui, tenkan, kagi, komi), conceptos de luxación (tembin, kannuki, gote) y términos de entrenamiento (kihon kōgi, kihon bōgi, gōhō/jūhō un'yōhō).",
      },
    ],
  },
  {
    timestamp: "2026-05-12T20:45:00.000Z",
    changes: [
      {
        emoji: "📖",
        sv: "Ordlistan utökad med 20 fler ord: kroppsdelar (ashi, ude, kote, koshi, hiza, eri, sode), teknikmodifierare (kihon, ren, dai, kei, age, kaeshi, nuki, maki, yoko) och begrepp (bujutsu, reishō, seiken, uraken).",
        en: "Word list expanded with 20 more entries: body parts (ashi, ude, kote, koshi, hiza, eri, sode), technique modifiers (kihon, ren, dai, kei, age, kaeshi, nuki, maki, yoko), and concepts (bujutsu, reishō, seiken, uraken).",
        tr: "Kelime listesi 20 yeni girişle genişletildi: vücut bölümleri (ashi, ude, kote, koshi, hiza, eri, sode), teknik değiştiriciler (kihon, ren, dai, kei, age, kaeshi, nuki, maki, yoko) ve kavramlar (bujutsu, reishō, seiken, uraken).",
        ja: "単語リストにさらに20語を追加しました：身体部位（足・腕・小手・腰・膝・襟・袖）、技の修飾語（基本・連・第・系・上げ・返し・抜き・巻き・横）、概念語（武術・霊性・正拳・裏拳）。",
        es: "El glosario se ha ampliado con 20 palabras más: partes del cuerpo (ashi, ude, kote, koshi, hiza, eri, sode), modificadores de técnica (kihon, ren, dai, kei, age, kaeshi, nuki, maki, yoko) y conceptos (bujutsu, reishō, seiken, uraken).",
      },
    ],
  },
  {
    timestamp: "2026-05-12T20:15:00.000Z",
    changes: [
      {
        emoji: "📖",
        sv: "Ordlistan har utökats med 44 nya ord: stridsställningar (gamae), teknikkomponenter (uke, nage, waza, m.fl.), alla kenkei-namn (niō ken, ryūō ken m.fl.) samt nyckelbegrepp från graderingsprovet.",
        en: "The word list has been expanded with 44 new entries: fighting stances (gamae), technique components (uke, nage, waza, etc.), all kenkei names (niō ken, ryūō ken, etc.), and key grading exam concepts.",
        tr: "Kelime listesi 44 yeni girişle genişletildi: dövüş duruşları (gamae), teknik bileşenler (uke, nage, waza vb.), tüm kenkei adları (niō ken, ryūō ken vb.) ve önemli sınav kavramları.",
        ja: "単語リストに44語を追加しました：構え（各種）、技の要素（受け・投げ・技など）、全拳系名（仁王拳・龍王拳など）、考試の重要語句。",
        es: "El glosario se ha ampliado con 44 palabras nuevas: posturas de combate (gamae), componentes de técnicas (uke, nage, waza, etc.), todos los nombres de kenkei (niō ken, ryūō ken, etc.) y conceptos clave del examen de grado.",
      },
    ],
  },
  {
    timestamp: "2026-05-12T18:09:30.000Z",
    changes: [
      {
        emoji: "📋",
        sv: "Graderingsinformation för rokudan (6 dan) är nu tillgänglig i appen.",
        en: "Grading exam information for rokudan (6 dan) is now available in the app.",
        tr: "Rokudan (6 dan) için sınav bilgileri artık uygulamada mevcut.",
        ja: "六段の昇格考試実施要目をアプリに追加しました。",
        es: "La información sobre el examen de rokudan (6.º dan) ya está disponible en la app.",
      },
    ],
  },
  {
    timestamp: "2026-05-12T17:56:00.000Z",
    changes: [
      {
        emoji: "📋",
        sv: "Graderingsinformation för godan (5 dan) är nu tillgänglig i appen.",
        en: "Grading exam information for godan (5 dan) is now available in the app.",
        tr: "Godan (5 dan) için sınav bilgileri artık uygulamada mevcut.",
        ja: "五段の昇格考試実施要目をアプリに追加しました。",
        es: "La información sobre el examen de godan (5.º dan) ya está disponible en la app.",
      },
    ],
  },
  {
    timestamp: "2026-05-12T15:38:03.000Z",
    changes: [
      {
        emoji: "📋",
        sv: "Graderingsinformation för yondan (4 dan) är nu tillgänglig i appen.",
        en: "Grading exam information for yondan (4 dan) is now available in the app.",
        tr: "Yondan (4 dan) için sınav bilgileri artık uygulamada mevcut.",
        ja: "四段の昇格考試実施要目をアプリに追加しました。",
        es: "La información sobre el examen de yondan (4.º dan) ya está disponible en la app.",
      },
    ],
  },
  {
    timestamp: "2026-05-12T12:36:05.000Z",
    changes: [
      {
        emoji: "📋",
        sv: "Graderings­information för sandan (3 dan) är nu tillgänglig i appen.",
        en: "Grading exam information for sandan (3 dan) is now available in the app.",
        tr: "Sandan (3 dan) için sınav bilgileri artık uygulamada mevcut.",
        ja: "三段の昇格考試実施要目をアプリに追加しました。",
        es: "La información sobre el examen de sandan (3.er dan) ya está disponible en la app.",
      },
    ],
  },
  {
    timestamp: "2026-05-12T14:40:00.000Z",
    changes: [
      {
        emoji: "📚",
        sv: "Rokudans (6 dan) träningsplan är nu tillgänglig: 35 veckor med kyūsho-moment (羅漢圧法 · rakan appō).",
        en: "The rokudan (6 dan) training plan is now available: 35 weeks of kyūsho moments (羅漢圧法 · rakan appō).",
        tr: "Rokudan (6 dan) antrenman planı artık mevcut: 35 hafta kyūsho anı (羅漢圧法 · rakan appō).",
        ja: "六段（6 dan）の訓練計画を追加しました。全35週の急所攻め（羅漢圧法）の項目です。",
        es: "Ya está disponible el plan de entrenamiento de rokudan (6.º dan): 35 semanas con contenidos de kyūsho (羅漢圧法 · rakan appō).",
      },
    ],
  },
  {
    timestamp: "2026-05-12T14:35:00.000Z",
    changes: [
      {
        emoji: "📚",
        sv: "Godans (5 dan) träningsplan är nu tillgänglig i appen: 42 veckor, inklusive de avslutande kyūsho-momenten (attack mot vitala punkter).",
        en: "The godan (5 dan) training plan is now available in the app: 42 weeks, including the closing kyūsho moments (attacks on vital points).",
        tr: "Godan (5 dan) antrenman planı artık uygulamada mevcut: 42 hafta, son kyūsho anları (hayati noktalara saldırı) dahil.",
        ja: "五段（5 dan）の訓練計画をアプリに追加しました。全42週で、最後の急所攻め（きゅうしょぜめ）の項目を含みます。",
        es: "El plan de entrenamiento de godan (5.º dan) ya está disponible en la app: 42 semanas, incluidos los contenidos finales de kyūsho (ataque a puntos vitales).",
      },
    ],
  },
  {
    timestamp: "2026-05-12T14:30:00.000Z",
    changes: [
      {
        emoji: "📚",
        sv: "Yondans (4 dan) träningsplan är nu tillgänglig i appen, med 59 veckors schema för studera/undervisa-tekniker och hokeimomenter.",
        en: "The yondan (4 dan) training plan is now available in the app, with a 59-week schedule of study/teach techniques and hokei moments.",
        tr: "Yondan (4 dan) antrenman planı artık uygulamada mevcut; 59 haftalık çalışma/öğretme teknikleri ve hokei momentleri içeriyor.",
        ja: "四段（4 dan）の訓練計画をアプリに追加しました。習い・教えの技術とほうけいの瞬間を含む59週間のスケジュールです。",
        es: "El plan de entrenamiento de yondan (4.º dan) ya está disponible en la app, con un programa de 59 semanas de técnicas para estudiar y enseñar y contenidos de hokei.",
      },
    ],
  },
  {
    timestamp: "2026-05-12T06:45:48.000Z",
    changes: [
      {
        emoji: "✏️",
        sv: "Sandans (3 dan) träningsplan har gåtts igenom och rättats mot originalets kamokuhyō.",
        en: "The sandan (3 dan) training plan has been reviewed and corrected against the original kamokuhyō.",
        tr: "Sandan (3 dan) antrenman planı orijinal kamokuhyō ile karşılaştırılarak gözden geçirildi ve düzeltildi.",
        ja: "三段（3 dan）の訓練計画を原本の科目表と照合し、見直して修正しました。",
        es: "El plan de entrenamiento de sandan (3.er dan) se ha revisado y corregido según el kamokuhyō original.",
      },
    ],
  },
  {
    timestamp: "2026-05-11T19:47:17.000Z",
    changes: [
      {
        emoji: "✏️",
        sv: "Inställningsetiketten 'Nivå' heter nu 'Min nästa grad'.",
        en: "The settings label 'Level' is now 'My next grade'.",
        tr: "'Seviye' ayar etiketi artık 'Bir sonraki seviyem' olarak gösterilmektedir.",
        ja: "設定の「級」ラベルを「次の級」に変更しました。",
        es: "El ajuste «Nivel» se llama ahora «Mi próximo grado».",
      },
    ],
  },
  {
    timestamp: "2026-05-11T19:35:00.000Z",
    changes: [
      {
        emoji: "📋",
        sv: "Graderingsinformation för nidan (2 dan) tillagd.",
        en: "Grading information for nidan (2 dan) added.",
        tr: "Nidan (2 dan) için derecelendirme bilgisi eklendi.",
        ja: "二段（2 dan）の昇格考試科目を追加しました。",
        es: "Se ha añadido la información sobre el examen de nidan (2.º dan).",
      },
    ],
  },
  {
    timestamp: "2026-05-11T18:58:00.000Z",
    changes: [
      {
        emoji: "✏️",
        sv: "Flera fel i tekniklistan för nidan har rättats (teknikgrupper, stanser, tekniknamn m.m.) efter granskning mot det ursprungliga kamokuhyo.",
        en: "Several errors in the nidan technique list have been corrected (technique groups, stances, technique names, etc.) after a review against the original kamokuhyo.",
        tr: "Orijinal kamokuhyo ile karşılaştırıldıktan sonra nidan teknik listesindeki birkaç hata düzeltildi (teknik grupları, duruşlar, teknik adları vb.).",
        ja: "原本の科目表と照合し、二段の技術一覧にあったいくつかの誤りを修正しました（技術グループ、構え、技名など）。",
        es: "Se han corregido varios errores en la lista de técnicas de nidan (grupos de técnicas, posturas, nombres de técnicas, etc.) tras compararla con el kamokuhyō original.",
      },
    ],
  },
  {
    timestamp: "2026-05-07T22:30:00.000Z",
    changes: [
      {
        emoji: "📖",
        sv: "Ordlistan visas inte längre för japanska användare – den är avsedd som hjälp för icke-japaner att lära sig japanska termer.",
        en: "The word list is no longer shown to Japanese-language users — it is intended to help non-Japanese speakers learn Japanese terms.",
        tr: "Kelime listesi artık Japonca kullanıcılara gösterilmiyor — Japonca olmayan kullanıcıların Japonca terimleri öğrenmesine yardımcı olmak için tasarlanmıştır.",
        ja: "単語リストは日本語ユーザーには表示されなくなりました。このリストは日本語以外のユーザーが日本語の用語を学ぶためのものです。",
        es: "El glosario ya no se muestra a los usuarios japoneses: está pensado para ayudar a quienes no son japoneses a aprender términos japoneses.",
      },
      {
        emoji: "✏️",
        sv: "Engelska och turkiska översättningar i ordlistan har korrigerats och kompletterats – många var tidigare ofullständiga eller inte översatta alls.",
        en: "English and Turkish translations in the word list have been corrected and completed — many were previously incomplete or not translated at all.",
        tr: "Kelime listesindeki İngilizce ve Türkçe çeviriler düzeltildi ve tamamlandı — önceden birçoğu eksik ya da hiç çevrilmemişti.",
        ja: "単語リストの英語・トルコ語訳を修正・補完しました。以前は不完全または未翻訳のものが多くありました。",
        es: "Se han corregido y completado las traducciones al inglés y al turco del glosario; muchas estaban incompletas o sin traducir.",
      },
      {
        emoji: "✏️",
        sv: "Romaji har lagts till för ett antal ord i ordlistan som tidigare saknade det.",
        en: "Romaji has been added for several words in the word list that previously lacked it.",
        tr: "Daha önce romaji'si olmayan kelime listesindeki birkaç kelimeye romaji eklendi.",
        ja: "単語リストでローマ字が欠けていたいくつかの単語にローマ字を追加しました。",
        es: "Se ha añadido el romaji a varias palabras del glosario que no lo tenían.",
      },
    ],
  },
  {
    timestamp: "2026-05-07T21:22:00.000Z",
    changes: [
      {
        emoji: "🪳",
        sv: "Sukui kubi nage korrigerad - den hokei tillhör rakan ken.",
        en: "Sukui kubi nage corrected — that hokei belongs to rakan ken.",
        tr: "Sukui kubi nage düzeltildi — bu hokei rakan ken'e aittir.",
        ja: "掬首投を修正しました。この法形は羅漢拳に属します。",
        es: "Corregido sukui kubi nage: ese hokei pertenece a rakan ken.",
      },
    ],
  },
  {
    timestamp: "2026-05-07T21:11:00.000Z",
    changes: [
      {
        emoji: "📋",
        sv: "Graderingsinformation för alla kyugrader och shodan tillagt.",
        en: "Grading information for all kyū grades and shodan added.",
        tr: "Tüm kyū dereceleri ve shodan için derecelendirme bilgisi eklendi.",
        ja: "全級位と初段の昇格考試情報を追加しました。",
        es: "Se ha añadido la información sobre el examen de todos los grados kyū y de shodan.",
      },
    ],
  },
  {
    timestamp: "2026-05-06T19:00:00.000Z",
    changes: [
      {
        emoji: "📋",
        sv: "Ny sida: Graderingsinformation för din nästa grad.",
        en: "New page: Grading information for your next grade.",
        tr: "Yeni sayfa: Bir sonraki derece için sınav bilgisi.",
        ja: "新機能：次の昇級に向けた考試情報ページを追加しました。",
        es: "Nueva página: información sobre el examen de tu próximo grado.",
      },
    ],
  },
  {
    timestamp: "2026-05-06T17:00:00.000Z",
    changes: [
      {
        emoji: "🔥",
        sv: "Quiz visar nu din nuvarande streak och ditt rekord. Rekorder synkas mellan dina enheter.",
        en: "Quiz now shows your current streak and all-time best. High scores sync across your devices.",
        tr: "Quiz artık mevcut serinizi ve tüm zamanların en yüksek skorunu gösteriyor. En yüksek skorlar cihazlarınız arasında senkronize edilir.",
        ja: "クイズに連続正解数と最高記録が表示されるようになりました。最高記録はデバイス間で同期されます。",
        es: "El cuestionario muestra ahora tu racha actual y tu récord. Los récords se sincronizan entre tus dispositivos.",
      },
    ],
  },
  {
    timestamp: "2026-05-06T16:00:00.000Z",
    changes: [
      {
        emoji: "💾",
        sv: "Listan på hokei-övningar kommer nu ihåg vilken sortering du valde (Alla, Endast egna, etc.) och synkar den med dina övriga enheter.",
        en: "The hokei exercise list now remembers which filter you selected (All, Only own, etc.) and syncs it to your other devices.",
        tr: "Hokei alıştırması listesi artık seçtiğiniz filtreyi (Tümü, Yalnız benimkiler, vb.) hatırlıyor ve diğer cihazlarınızla senkronize ediyor.",
        ja: "ホーケイ運動リストで選択したフィルター（すべて、自分のみなど）を記憶し、他のデバイスと同期するようになりました。",
        es: "La lista de ejercicios de hokei recuerda ahora qué filtro elegiste (Todas, Solo las mías, etc.) y lo sincroniza con tus demás dispositivos.",
      },
    ],
  },
  {
    timestamp: "2026-05-06T14:00:00.000Z",
    changes: [
      {
        emoji: "⚙️",
        sv: "Inställningssidan visar nu en beskrivning av vad export/import-funktionen kan användas till.",
        en: "The Settings page now shows a description of what the export/import feature can be used for.",
        tr: "Ayarlar sayfası artık dışa/içe aktarma özelliğinin ne için kullanılabileceğini gösteren bir açıklama gösteriyor.",
        ja: "設定ページにエクスポート/インポート機能の用途説明が表示されるようになりました。",
        es: "La página de ajustes describe ahora para qué sirve la función de exportar e importar.",
      },
    ],
  },
  {
    timestamp: "2026-05-06T13:00:00.000Z",
    changes: [
      {
        emoji: "🛡️",
        sv: "Appen visar nu ett felmeddelande med en omladdningsknapp om något oväntat går fel, istället för att visa en tom sida.",
        en: "The app now shows an error message with a reload button if something unexpected goes wrong, instead of showing a blank page.",
        tr: "Uygulama artık beklenmedik bir şey ters gittiğinde boş bir sayfa göstermek yerine yeniden yükleme düğmesiyle bir hata mesajı gösteriyor.",
        ja: "予期しないエラーが発生した際に、空白のページを表示するのではなく、再読み込みボタン付きのエラーメッセージを表示するようになりました。",
        es: "La app muestra ahora un mensaje de error con un botón para volver a cargarla si algo inesperado falla, en lugar de una página vacía.",
      },
    ],
  },
  {
    timestamp: "2026-05-06T12:00:00.000Z",
    changes: [
      {
        emoji: "🔄",
        sv: "Om inställningar ändras på flera enheter samtidigt frågar appen nu vilken enhet som har rätt inställningar, istället för att tyst skriva över med den senaste versionen.",
        en: "If settings are changed on multiple devices at the same time, the app now asks which device has the correct settings, instead of silently overwriting with the latest version.",
        tr: "Ayarlar aynı anda birden fazla cihazda değiştirilirse, uygulama artık en son sürümle sessizce üzerine yazmak yerine hangi cihazın doğru ayarlara sahip olduğunu soruyor.",
        ja: "複数のデバイスで同時に設定が変更された場合、最新バージョンで黙って上書きするのではなく、どのデバイスの設定が正しいかを確認するようになりました。",
        es: "Si los ajustes cambian en varios dispositivos a la vez, la app pregunta ahora qué dispositivo tiene los correctos, en lugar de sobrescribirlos sin avisar con la versión más reciente.",
      },
    ],
  },
  {
    timestamp: "2026-05-06T11:00:00.000Z",
    changes: [
      {
        emoji: "🔄",
        sv: "Appen synkroniserar nu automatiskt med molnet när du växlar tillbaka till fliken – så att du alltid ser den senaste datan från dina andra enheter.",
        en: "The app now syncs automatically with the cloud when you switch back to the tab – so you always see the latest data from your other devices.",
        tr: "Uygulama artık sekmeye geri döndüğünüzde bulutla otomatik olarak senkronize oluyor – böylece diğer cihazlarınızdaki en güncel verileri her zaman görürsünüz.",
        ja: "タブに戻ったときに自動的にクラウドと同期するようになりました。他のデバイスの最新データが常に表示されます。",
        es: "La app se sincroniza ahora automáticamente con la nube cuando vuelves a la pestaña, para que siempre veas los datos más recientes de tus otros dispositivos.",
      },
    ],
  },
  {
    timestamp: "2026-05-06T10:00:00.000Z",
    changes: [
      {
        emoji: "🪳",
        sv: "Ett fel har åtgärdats där synkronisering mot molnet kunde radera sparad data – till exempel kenshinumret – om appen öppnades på en ny enhet för första gången.",
        en: "Fixed a bug where syncing to the cloud could delete saved data – such as the kenshi number – when the app was opened on a new device for the first time.",
        tr: "Uygulama yeni bir cihazda ilk kez açıldığında bulut senkronizasyonunun kaydedilmiş verileri (örneğin kenshi numarası) silebileceği bir hata düzeltildi.",
        ja: "新しいデバイスで初めてアプリを開いた際に、クラウドへの同期によって保存済みのデータ（拳士番号など）が削除されることがあるバグを修正しました。",
        es: "Se ha corregido un error por el que la sincronización con la nube podía borrar datos guardados, por ejemplo el número de kenshi, si la app se abría por primera vez en un dispositivo nuevo.",
      },
    ],
  },
  {
    timestamp: "2026-05-06T00:00:00.000Z",
    changes: [
      {
        emoji: "✨",
        sv: "Ändringsloggen har fått emojis som bullets för att göra det lättare att se vad varje uppdatering handlar om.",
        en: "The changelog now uses emoji bullets to make it easier to see what each update is about.",
        tr: "Değişiklik günlüğü artık her güncellemenin ne hakkında olduğunu anlamayı kolaylaştırmak için emoji madde işaretleri kullanıyor.",
        ja: "変更履歴に絵文字の箇条書きを追加し、各アップデートの内容がひと目でわかるようになりました。",
        es: "El registro de cambios usa ahora emojis como viñetas para que se vea más fácilmente de qué trata cada actualización.",
      },
    ],
  },
  {
    timestamp: "2026-05-05T03:00:00.000Z",
    changes: [
      {
        emoji: "📖",
        sv: "Kyohan-sidorna visas nu i teknikkortet tillsammans med ställningar och rörelser, istället för i anteckningssektionen.",
        en: "Kyohan page references are now shown in the technique card alongside stances and actions, instead of inside the notes section.",
        tr: "Kyohan sayfa referansları artık notlar bölümünde değil, teknik kartında duruşlar ve hareketlerle birlikte gösteriliyor.",
        ja: "教範のページ参照が、メモ欄ではなく技のカード内の構えや動作と並んで表示されるようになりました。",
        es: "Las páginas del kyohan se muestran ahora en la ficha de técnica junto con las posturas y los movimientos, en lugar de en la sección de notas.",
      },
    ],
  },
  {
    timestamp: "2026-05-05T02:00:00.000Z",
    changes: [
      {
        emoji: "📥",
        sv: "Du kan nu importera en tidigare exporterad datafil under Inställningar – Exportera/importera data.",
        en: "You can now import a previously exported data file under Settings – Export/import data.",
        tr: "Artık Ayarlar – Veriyi dışa/içe aktar bölümünden daha önce dışa aktarılmış bir veri dosyasını içe aktarabilirsiniz.",
        ja: "設定の「データのエクスポート/インポート」から、以前エクスポートしたデータファイルをインポートできるようになりました。",
        es: "Ahora puedes importar un archivo de datos exportado anteriormente en Ajustes – Exportar/importar datos.",
      },
    ],
  },
  {
    timestamp: "2026-05-05T01:00:00.000Z",
    changes: [
      {
        emoji: "☁️",
        sv: "OneDrive-anslutningen visar nu ett tydligt meddelande när sessionen har gått ut, istället för att tyst visa anslutningsknappen igen. En påminnelse om att OneDrive-anslutningar behöver förnyas var 24:e timme visas också.",
        en: "The OneDrive connection now shows a clear message when the session has expired, instead of silently showing the connect button again. A reminder that OneDrive connections need to be re-established every 24 hours is also shown.",
        tr: "OneDrive bağlantısı artık oturum sona erdiğinde, sessizce bağlan düğmesini tekrar göstermek yerine net bir mesaj gösteriyor. OneDrive bağlantılarının her 24 saatte bir yeniden kurulması gerektiğine dair bir hatırlatma da gösteriliyor.",
        ja: "OneDriveの接続が切れた際、接続ボタンを無言で再表示するのではなく、わかりやすいメッセージを表示するようになりました。また、OneDriveの接続は24時間ごとに再確立が必要である旨の案内も表示されます。",
        es: "La conexión con OneDrive muestra ahora un mensaje claro cuando la sesión ha caducado, en lugar de volver a mostrar el botón de conexión sin más. También se recuerda que las conexiones con OneDrive deben renovarse cada 24 horas.",
      },
      {
        emoji: "✏️",
        sv: "Den japanska stavningen av \"kihon shohō\" i Kamoku-vyn har korrigerats.",
        en: "The Japanese spelling of \"kihon shohō\" in the Kamoku view has been corrected.",
        tr: "Kamoku görünümündeki \"kihon shohō\" ifadesinin Japonca yazımı düzeltildi.",
        ja: "Kamokuビューの「基本諸法」の日本語表記を修正しました。",
        es: "Se ha corregido la escritura japonesa de «kihon shohō» en la vista de Kamoku.",
      },
    ],
  },
  {
    timestamp: "2026-05-05T00:00:00.000Z",
    changes: [
      {
        emoji: "🪳",
        sv: "Anteckningar och stjärnbetyg uppdateras nu korrekt när du har flera tekniker öppna samtidigt – ett fel som i sällsynta fall kunde göra att ändringar inte visades i alla kort har åtgärdats.",
        en: "Notes and star ratings now update correctly when multiple techniques are open at the same time – a bug that could occasionally prevent changes from showing across all cards has been fixed.",
        tr: "Birden fazla teknik aynı anda açıkken notlar ve yıldız derecelendirmeleri artık doğru şekilde güncelleniyor – değişikliklerin zaman zaman tüm kartlarda görüntülenmesini engelleyen bir hata düzeltildi.",
        ja: "複数の技を同時に開いているときに、メモと星評価が正しく更新されるようになりました。まれに変更がすべてのカードに反映されないバグが修正されました。",
        es: "Las notas y las puntuaciones con estrellas se actualizan ahora correctamente cuando tienes varias técnicas abiertas a la vez; se ha corregido un error que, en casos raros, podía hacer que los cambios no aparecieran en todas las fichas.",
      },
      {
        emoji: "🛠️",
        sv: "Automatiserade tester och en ny driftsättningspipeline har lagts till – förbättringar som säkerställer stabilitet och gör framtida uppdateringar snabbare och säkrare.",
        en: "Automated tests and a new deployment pipeline have been added — improvements that ensure stability and make future updates faster and safer.",
        tr: "Otomatik testler ve yeni bir dağıtım hattı eklendi — kararlılığı sağlayan ve gelecekteki güncellemeleri daha hızlı ve güvenli hale getiren iyileştirmeler.",
        ja: "自動テストと新しいデプロイパイプラインを追加しました。安定性を確保し、今後のアップデートをより速く安全に行えるようにする改善です。",
        es: "Se han añadido pruebas automatizadas y un nuevo proceso de despliegue: mejoras que garantizan la estabilidad y hacen que las próximas actualizaciones sean más rápidas y seguras.",
      },
      {
        emoji: "🪳",
        sv: "Ett fel som hindrade de automatiserade testerna från att köras korrekt har åtgärdats.",
        en: "A bug that prevented the automated tests from running correctly has been fixed.",
        tr: "Otomatik testlerin doğru çalışmasını engelleyen bir hata düzeltildi.",
        ja: "自動テストが正しく動作しないバグを修正しました。",
        es: "Se ha corregido un error que impedía que las pruebas automatizadas se ejecutaran correctamente.",
      },
    ],
  },
  {
    timestamp: "2026-05-04T00:00:00.000Z",
    changes: [
      {
        emoji: "📚",
        sv: "Träningsmaterialet för 6 kyū till och med 1 dan har granskats mot originalkamokuhyo – kanji, romaji och teknikbeskrivningar har korrigerats och kompletterats.",
        en: "Training material for 6th kyū through 1st dan has been reviewed against the original kamokuhyo — kanji, romaji and technique descriptions have been corrected and filled in.",
        tr: "6. kyū'dan 1. dan'a kadar olan eğitim materyali orijinal kamokuhyo ile karşılaştırılarak gözden geçirildi — kanji, romaji ve teknik açıklamaları düzeltildi ve eksiklikler tamamlandı.",
        ja: "6級から初段までの修練科目を原本と照合し、漢字・ローマ字・技の説明を修正・補完しました。",
        es: "El material de entrenamiento de 6 kyū a 1 dan se ha comparado con el kamokuhyō original: se han corregido y completado los kanji, el romaji y las descripciones de las técnicas.",
      },
    ],
  },
  {
    timestamp: "2026-05-03T00:00:00.000Z",
    changes: [
      {
        emoji: "🪪",
        sv: "Du kan nu spara ditt kenshinummer under Inställningar.",
        en: "You can now save your kenshi number in Settings.",
        tr: "Kenshi numaranızı Ayarlar'da kaydedebilirsiniz.",
        ja: "設定で拳士番号を保存できるようになりました。",
        es: "Ahora puedes guardar tu número de kenshi en Ajustes.",
      },
      {
        emoji: "🔄",
        sv: "Synkronisering mot molntjänster är mer pålitlig – appen försöker automatiskt om det uppstår fel.",
        en: "Cloud sync is more reliable – the app automatically retries on errors.",
        tr: "Bulut senkronizasyonu daha güvenilir – hata oluşursa uygulama otomatik olarak yeniden dener.",
        ja: "クラウド同期がより安定しました。エラーが発生した場合、自動的に再試行します。",
        es: "La sincronización con los servicios en la nube es más fiable: la app vuelve a intentarlo automáticamente si se produce un error.",
      },
      {
        emoji: "✨",
        sv: "Innehållet har nu en maxbredd för bättre läsbarhet på stora skärmar.",
        en: "Content now has a maximum width for better readability on large screens.",
        tr: "İçerik artık büyük ekranlarda daha iyi okunabilirlik için maksimum genişliğe sahiptir.",
        ja: "大きな画面での読みやすさのため、コンテンツの最大幅が設定されました。",
        es: "El contenido tiene ahora un ancho máximo para que se lea mejor en pantallas grandes.",
      },
    ],
  },
];

export const CURRENT_VERSION = CHANGELOG.reduce(
  (max, entry) => (entry.timestamp > max ? entry.timestamp : max),
  CHANGELOG[0].timestamp
);
