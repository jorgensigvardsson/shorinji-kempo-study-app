package email

import (
	"bytes"
	"fmt"
	"html/template"
	"strings"
)

// JoinRequestNotice is somebody asking to be let into a branch, as it reaches
// the admins who will decide.
type JoinRequestNotice struct {
	ApplicantName  string
	ApplicantEmail string
	BranchName     string
	Note           string // the applicant's own words; may be empty
	// PreviouslyDeniedAt is set when this address has been turned down before, so
	// whoever looks at it now is not judging blind.
	PreviouslyDeniedAt string
	// UnknownClub is set when the applicant typed in a club the directory does
	// not have, which approving alone cannot settle.
	UnknownClub bool
}

// joinCopy is one language's worth of the join messages. Three of them go to an
// applicant, who has just told us which language they are using; the fourth goes
// to the admins who will decide, in whichever language each of them last used
// the app in. That last part was not always knowable — the notice was written in
// English for everyone until members started carrying a language of their own.
type joinCopy struct {
	receivedSubject string
	receivedHeading string
	receivedBody    string

	noticeSubject  string // %s = applicant name, %s = branch name
	noticeHeading  string
	noticeBody     string // %s = applicant name, %s = email, %s = branch name
	noticeNote     string // heading above the applicant's own words
	noticeDeclined string // %s = date this address was declined before
	noticeAction   string // what to do next
	noticeUnknown  string // what to do instead when the club is not in the directory

	approvedSubject string
	approvedHeading string
	approvedBody    string
	approvedAction  string
	approvedClosing string
	welcomeLinkInfo string // %d = credential lifetime in hours

	deniedSubject string
	deniedHeading string
	deniedBody    string
}

var joinTemplates = map[string]joinCopy{
	"sv": {
		noticeSubject:  "Ny ansökan: %s (%s)",
		noticeHeading:  "Ny ansökan",
		noticeBody:     "%s <%s> vill börja använda appen och har valt %s som klubb.",
		noticeNote:     "Med egna ord:",
		noticeDeclined: "Obs: den här adressen nekades tidigare, den %s.",
		noticeAction:   "Öppna appen för att godkänna eller neka ansökan.",
		noticeUnknown:  "Klubben finns inte i klubbregistret. Öppna appen och koppla ansökan till rätt klubb, eller skapa klubben där.",

		receivedSubject: "Tack för din ansökan!",
		receivedHeading: "Tack för din ansökan!",
		receivedBody:    "Gasshō!\n\nTack för din ansökan till Shorinji Kempo Studieapp. Vi uppskattar ditt intresse och hoppas att appen ska bli ett värdefullt stöd i din träning.\n\nUtforska tekniker genom materialet från Kamokuhyō, lägg till dina egna kommentarer, testa dina kunskaper och mycket mera.\n\nDu får ett mejl när din ansökan har blivit godkänd.\n\nMed vänliga hälsningar,\nShorinji Kempo Studieapp",

		approvedSubject: "Varmt välkommen!",
		welcomeLinkInfo: "Följ länken nedan och välj Fortsätt till appen för att logga in utan en ny kod. Länken kan användas en gång och gäller i %d timmar. Har den gått ut kan du logga in med din e-postadress som vanligt.",
		approvedHeading: "Varmt välkommen!",
		approvedBody:    "Gasshō!\n\nVarmt välkommen till Shorinji Kempo Studieapp – ditt digitala träningsstöd.\n\nDitt konto är nu klart och du kan logga in med den här e-postadressen.\n\nUtforska tekniker genom materialet från Kamokuhyō, lägg till dina egna kommentarer, testa dina kunskaper och mycket mera.",
		approvedAction:  "Öppna appen",
		approvedClosing: "Tack för ditt intresse. Vi hoppas att appen blir till nytta och glädje i din fortsatta träning.\n\nMed vänliga hälsningar,\nShorinji Kempo Studieapp",

		deniedSubject: "Din ansökan till Shorinji Kempo Studieapp",
		deniedHeading: "Din ansökan till Shorinji Kempo Studieapp",
		deniedBody:    "Gasshō!\n\nTack för din ansökan till Shorinji Kempo Studieapp. Vi uppskattar ditt intresse.\n\nVi kan tyvärr inte ge dig tillgång till appen.\n\nOm du tror att något har blivit fel, prata gärna med någon i din klubb. Om det behövs kan någon som redan använder appen kontakta oss via feedbackfunktionen, så kan vi titta på det tillsammans.\n\nMed vänliga hälsningar,\nShorinji Kempo Studieapp",
	},
	"en": {
		noticeSubject:  "New application: %s (%s)",
		noticeHeading:  "New application",
		noticeBody:     "%s <%s> would like to use the app and has chosen %s as their club.",
		noticeNote:     "In their own words:",
		noticeDeclined: "Note: this address was previously declined on %s.",
		noticeAction:   "Open the app to approve or decline the request.",
		noticeUnknown:  "The club is not in the club directory. Open the app and link the application to the right club, or create the club there.",

		receivedSubject: "Thanks for applying!",
		receivedHeading: "Thanks for applying!",
		receivedBody:    "Gasshō!\n\nThank you for applying to Shorinji Kempo Study App. We appreciate your interest and hope the app will be a valuable aid to your training.\n\nExplore techniques using the material from the Kamokuhyō, add your own comments, test your knowledge and much more.\n\nYou will receive an email once your application has been approved.\n\nKind regards,\nShorinji Kempo Study App",

		approvedSubject: "A warm welcome!",
		welcomeLinkInfo: "Follow the link below and choose Continue to the app to sign in without another code. The link can be used once and is valid for %d hours. If it has expired, sign in with your email address as usual.",
		approvedHeading: "A warm welcome!",
		approvedBody:    "Gasshō!\n\nA warm welcome to Shorinji Kempo Study App – your digital training aid.\n\nYour account is now ready and you can sign in with this email address.\n\nExplore techniques using the material from the Kamokuhyō, add your own comments, test your knowledge and much more.",
		approvedAction:  "Open the app",
		approvedClosing: "Thank you for your interest. We hope the app will bring you both help and enjoyment in your continued training.\n\nKind regards,\nShorinji Kempo Study App",

		deniedSubject: "Your application to Shorinji Kempo Study App",
		deniedHeading: "Your application to Shorinji Kempo Study App",
		deniedBody:    "Gasshō!\n\nThank you for applying to Shorinji Kempo Study App. We appreciate your interest.\n\nUnfortunately, we are unable to give you access to the app.\n\nIf you think something has gone wrong, please speak with someone at your club. If needed, someone who already uses the app can contact us through the feedback feature so we can look into it together.\n\nKind regards,\nShorinji Kempo Study App",
	},
	"ja": {
		noticeSubject:  "新しい申請：%s（%s）",
		noticeHeading:  "新しい申請",
		noticeBody:     "%s <%s> がアプリの利用を希望し、所属クラブとして %s を選択しました。",
		noticeNote:     "本人からのメッセージ:",
		noticeDeclined: "注意: このアドレスは %s に一度不承認となっています。",
		noticeAction:   "アプリを開いて申請を承認または却下してください。",
		noticeUnknown:  "このクラブはクラブ名簿に登録されていません。アプリを開いて申請を正しいクラブに紐付けるか、新しいクラブを作成してください。",

		receivedSubject: "お申し込みありがとうございます！",
		receivedHeading: "お申し込みありがとうございます！",
		receivedBody:    "合掌\n\n少林寺拳法学習アプリにお申し込みいただき、ありがとうございます。ご関心をお寄せいただき、心より感謝申し上げます。日々の修練にお役立ていただければ幸いです。\n\n科目表の教材で技を学び、自分のコメントを残し、知識を確かめるなど、さまざまな使い方ができます。\n\n申請が承認されましたら、メールでお知らせします。\n\nどうぞよろしくお願いいたします。\n少林寺拳法学習アプリ",

		approvedSubject: "ようこそ！",
		welcomeLinkInfo: "下のリンクを開き、「アプリへ進む」を選ぶと、新しいコードなしでログインできます。リンクは1回のみ使用でき、%d時間有効です。期限切れの場合は、通常どおりメールアドレスでログインしてください。",
		approvedHeading: "ようこそ！",
		approvedBody:    "合掌\n\n少林寺拳法学習アプリへようこそ。日々の修練を支えるデジタルツールとして、心より歓迎いたします。\n\nアカウントの準備が整いました。このメールアドレスでログインしてご利用いただけます。\n\n科目表の教材で技を学び、自分のコメントを残し、知識を確かめるなど、さまざまな使い方ができます。",
		approvedAction:  "アプリを開く",
		approvedClosing: "ご関心をお寄せいただき、ありがとうございます。これからの修練にお役立ていただき、学ぶ楽しみにつながれば幸いです。\n\nどうぞよろしくお願いいたします。\n少林寺拳法学習アプリ",

		deniedSubject: "少林寺拳法学習アプリの利用申請について",
		deniedHeading: "少林寺拳法学習アプリの利用申請について",
		deniedBody:    "合掌\n\n少林寺拳法学習アプリにお申し込みいただき、ありがとうございます。ご関心をお寄せいただき、心より感謝申し上げます。\n\n申し訳ございませんが、アプリのご利用を承認することができませんでした。\n\n何かの間違いと思われる場合は、所属クラブの方にご相談ください。必要に応じて、すでにアプリを利用されている方からフィードバック機能を通じてご連絡いただければ、一緒に確認いたします。\n\nどうぞよろしくお願いいたします。\n少林寺拳法学習アプリ",
	},
	"tr": {
		noticeSubject:  "Yeni başvuru: %s (%s)",
		noticeHeading:  "Yeni başvuru",
		noticeBody:     "%s <%s> uygulamayı kullanmak istiyor ve kulüp olarak %s seçti.",
		noticeNote:     "Kendi sözleriyle:",
		noticeDeclined: "Not: bu adres daha önce %s tarihinde reddedildi.",
		noticeAction:   "Başvuruyu onaylamak veya reddetmek için uygulamayı açın.",
		noticeUnknown:  "Kulüp, kulüp listesinde yok. Uygulamayı açıp başvuruyu doğru kulübe bağlayın veya kulübü orada oluşturun.",

		receivedSubject: "Başvurunuz için teşekkürler!",
		receivedHeading: "Başvurunuz için teşekkürler!",
		receivedBody:    "Gasshō!\n\nShorinji Kempo Çalışma Uygulaması’na başvurduğunuz için teşekkür ederiz. İlginiz bizim için değerli; uygulamanın antrenmanınıza faydalı bir destek olmasını umuyoruz.\n\nKamokuhyō’daki materyaller üzerinden teknikleri keşfedin, kendi yorumlarınızı ekleyin, bilginizi sınayın ve çok daha fazlasını yapın.\n\nBaşvurunuz onaylandığında size bir e-posta gelecek.\n\nSaygılarımızla,\nShorinji Kempo Çalışma Uygulaması",

		approvedSubject: "İçtenlikle hoş geldiniz!",
		welcomeLinkInfo: "Aşağıdaki bağlantıyı açıp Uygulamaya devam et seçeneğini seçerek yeni bir kod almadan giriş yapabilirsiniz. Bağlantı bir kez kullanılabilir ve %d saat geçerlidir. Süresi dolduysa her zamanki gibi e-posta adresinizle giriş yapabilirsiniz.",
		approvedHeading: "İçtenlikle hoş geldiniz!",
		approvedBody:    "Gasshō!\n\nDijital antrenman yardımcınız Shorinji Kempo Çalışma Uygulaması’na içtenlikle hoş geldiniz.\n\nHesabınız artık hazır ve bu e-posta adresiyle giriş yapabilirsiniz.\n\nKamokuhyō’daki materyaller üzerinden teknikleri keşfedin, kendi yorumlarınızı ekleyin, bilginizi sınayın ve çok daha fazlasını yapın.",
		approvedAction:  "Uygulamayı aç",
		approvedClosing: "İlginiz için teşekkür ederiz. Uygulamanın bundan sonraki antrenmanlarınıza fayda ve keyif katmasını umuyoruz.\n\nSaygılarımızla,\nShorinji Kempo Çalışma Uygulaması",

		deniedSubject: "Shorinji Kempo Çalışma Uygulaması başvurunuz",
		deniedHeading: "Shorinji Kempo Çalışma Uygulaması başvurunuz",
		deniedBody:    "Gasshō!\n\nShorinji Kempo Çalışma Uygulaması’na başvurduğunuz için teşekkür ederiz. İlginiz bizim için değerli.\n\nNe yazık ki uygulamaya erişim sağlayamıyoruz.\n\nBir yanlışlık olduğunu düşünüyorsanız lütfen kulübünüzden biriyle konuşun. Gerekirse uygulamayı zaten kullanan biri geri bildirim özelliği üzerinden bizimle iletişime geçebilir; böylece konuyu birlikte inceleyebiliriz.\n\nSaygılarımızla,\nShorinji Kempo Çalışma Uygulaması",
	},
	"es": {
		noticeSubject:  "Nueva solicitud: %s (%s)",
		noticeHeading:  "Nueva solicitud",
		noticeBody:     "%s <%s> quiere empezar a usar la app y ha elegido %s como club.",
		noticeNote:     "En sus propias palabras:",
		noticeDeclined: "Nota: esta dirección ya fue rechazada el %s.",
		noticeAction:   "Abre la app para aprobar o rechazar la solicitud.",
		noticeUnknown:  "El club no está en el directorio de clubes. Abre la app y vincula la solicitud al club correcto, o crea el club allí.",

		receivedSubject: "¡Gracias por tu solicitud!",
		receivedHeading: "¡Gracias por tu solicitud!",
		receivedBody:    "Gasshō!\n\nGracias por tu solicitud para usar la App de Estudio de Shorinji Kempo. Agradecemos tu interés y esperamos que la app sea un valioso apoyo en tu entrenamiento.\n\nExplora las técnicas con el material del Kamokuhyō, añade tus propios comentarios, pon a prueba tus conocimientos y mucho más.\n\nRecibirás un correo cuando se haya aprobado tu solicitud.\n\nSaludos cordiales,\nApp de Estudio de Shorinji Kempo",

		approvedSubject: "¡Te damos la bienvenida!",
		welcomeLinkInfo: "Abre el enlace de abajo y elige Continuar a la app para iniciar sesión sin otro código. El enlace se puede usar una sola vez y es válido durante %d horas. Si ha caducado, puedes iniciar sesión con tu correo electrónico como siempre.",
		approvedHeading: "¡Te damos la bienvenida!",
		approvedBody:    "Gasshō!\n\nTe damos una calurosa bienvenida a la App de Estudio de Shorinji Kempo, tu apoyo digital para entrenar.\n\nTu cuenta ya está lista y puedes iniciar sesión con esta dirección de correo.\n\nExplora las técnicas con el material del Kamokuhyō, añade tus propios comentarios, pon a prueba tus conocimientos y mucho más.",
		approvedAction:  "Abrir la app",
		approvedClosing: "Gracias por tu interés. Esperamos que la app te resulte útil y te haga disfrutar en tu entrenamiento.\n\nSaludos cordiales,\nApp de Estudio de Shorinji Kempo",

		deniedSubject: "Tu solicitud para la App de Estudio de Shorinji Kempo",
		deniedHeading: "Tu solicitud para la App de Estudio de Shorinji Kempo",
		deniedBody:    "Gasshō!\n\nGracias por tu solicitud para usar la App de Estudio de Shorinji Kempo. Agradecemos tu interés.\n\nLamentablemente, no podemos darte acceso a la app.\n\nSi crees que se trata de un error, habla con alguien de tu club. Si hace falta, alguien que ya use la app puede escribirnos mediante la función de comentarios, y así lo veremos juntos.\n\nSaludos cordiales,\nApp de Estudio de Shorinji Kempo",
	},
	"fr": {
		noticeSubject:  "Nouvelle demande\u00a0: %s (%s)",
		noticeHeading:  "Nouvelle demande",
		noticeBody:     "%s <%s> souhaite utiliser l'app et a choisi %s comme club.",
		noticeNote:     "Son message\u00a0:",
		noticeDeclined: "Remarque\u00a0: cette adresse a déjà été refusée le %s.",
		noticeAction:   "Ouvre l'app pour approuver ou refuser la demande.",
		noticeUnknown:  "Le club n'est pas dans l'annuaire des clubs. Ouvre l'app et associe la demande au bon club, ou crée le club sur place.",

		receivedSubject: "Merci pour ta demande\u00a0!",
		receivedHeading: "Merci pour ta demande\u00a0!",
		receivedBody:    "Gasshō\u00a0!\n\nMerci pour ta demande d'accès à l'App d'étude de Shorinji Kempo. Nous apprécions ton intérêt et espérons que l'app sera un soutien précieux pour ton entraînement.\n\nExplore les techniques grâce au contenu du Kamokuhyō, ajoute tes propres commentaires, teste tes connaissances et bien plus encore.\n\nTu recevras un e-mail quand ta demande aura été approuvée.\n\nCordialement,\nApp d'étude de Shorinji Kempo",

		approvedSubject: "Bienvenue\u00a0!",
		welcomeLinkInfo: "Ouvre le lien ci-dessous et choisis Continuer vers l'app pour te connecter sans autre code. Le lien s'utilise une seule fois et est valable %d heures. S'il a expiré, tu peux te connecter avec ton adresse e-mail comme d'habitude.",
		approvedHeading: "Bienvenue\u00a0!",
		approvedBody:    "Gasshō\u00a0!\n\nBienvenue dans l'App d'étude de Shorinji Kempo, ton soutien numérique à l'entraînement.\n\nTon compte est prêt et tu peux te connecter avec cette adresse e-mail.\n\nExplore les techniques grâce au contenu du Kamokuhyō, ajoute tes propres commentaires, teste tes connaissances et bien plus encore.",
		approvedAction:  "Ouvrir l'app",
		approvedClosing: "Merci pour ton intérêt. Nous espérons que l'app te sera utile et te fera plaisir dans la suite de ton entraînement.\n\nCordialement,\nApp d'étude de Shorinji Kempo",

		deniedSubject: "Ta demande d'accès à l'App d'étude de Shorinji Kempo",
		deniedHeading: "Ta demande d'accès à l'App d'étude de Shorinji Kempo",
		deniedBody:    "Gasshō\u00a0!\n\nMerci pour ta demande d'accès à l'App d'étude de Shorinji Kempo. Nous apprécions ton intérêt.\n\nMalheureusement, nous ne pouvons pas te donner accès à l'app.\n\nSi tu penses qu'il y a une erreur, parles-en avec quelqu'un de ton club. Si besoin, une personne qui utilise déjà l'app peut nous écrire avec la fonction de commentaires, et nous regarderons cela ensemble.\n\nCordialement,\nApp d'étude de Shorinji Kempo",
	},
	"fi": {
		noticeSubject:  "Uusi hakemus: %s (%s)",
		noticeHeading:  "Uusi hakemus",
		noticeBody:     "%s <%s> haluaa alkaa käyttää sovellusta ja on valinnut seuraksi %s.",
		noticeNote:     "Hakijan viesti:",
		noticeDeclined: "Huom. Tämä osoite on hylätty aiemmin (%s).",
		noticeAction:   "Avaa sovellus ja hyväksy tai hylkää hakemus.",
		noticeUnknown:  "Seura ei ole seurarekisterissä. Avaa sovellus ja yhdistä hakemus oikeaan seuraan tai luo seura siellä.",

		receivedSubject: "Kiitos hakemuksestasi!",
		receivedHeading: "Kiitos hakemuksestasi!",
		receivedBody:    "Gasshō!\n\nKiitos, että haet Shorinji Kempo -opiskelusovelluksen käyttäjäksi. Arvostamme kiinnostustasi ja toivomme, että sovelluksesta tulee arvokas tuki harjoitteluusi.\n\nTutustu tekniikoihin Kamokuhyōn aineiston avulla, lisää omia kommenttejasi, testaa tietosi ja paljon muuta.\n\nSaat sähköpostin, kun hakemuksesi on hyväksytty.\n\nYstävällisin terveisin\nShorinji Kempo -opiskelusovellus",

		approvedSubject: "Tervetuloa!",
		welcomeLinkInfo: "Avaa alla oleva linkki ja valitse Jatka sovellukseen, niin kirjaudut sisään ilman uutta koodia. Linkki toimii kerran ja on voimassa %d tuntia. Jos se on vanhentunut, voit kirjautua sähköpostiosoitteellasi tavalliseen tapaan.",
		approvedHeading: "Tervetuloa!",
		approvedBody:    "Gasshō!\n\nLämpimästi tervetuloa! Shorinji Kempo -opiskelusovellus on digitaalinen tukesi harjoitteluun.\n\nTilisi on nyt valmis, ja voit kirjautua tällä sähköpostiosoitteella.\n\nTutustu tekniikoihin Kamokuhyōn aineiston avulla, lisää omia kommenttejasi, testaa tietosi ja paljon muuta.",
		approvedAction:  "Avaa sovellus",
		approvedClosing: "Kiitos kiinnostuksestasi. Toivomme, että sovelluksesta on sinulle hyötyä ja iloa harjoittelussasi.\n\nYstävällisin terveisin\nShorinji Kempo -opiskelusovellus",

		deniedSubject: "Hakemuksesi Shorinji Kempo -opiskelusovelluksen käyttäjäksi",
		deniedHeading: "Hakemuksesi Shorinji Kempo -opiskelusovelluksen käyttäjäksi",
		deniedBody:    "Gasshō!\n\nKiitos, että hait Shorinji Kempo -opiskelusovelluksen käyttäjäksi. Arvostamme kiinnostustasi.\n\nValitettavasti emme voi antaa sinulle pääsyä sovellukseen.\n\nJos epäilet virhettä, keskustele asiasta jonkun seurasi jäsenen kanssa. Tarvittaessa joku, joka jo käyttää sovellusta, voi kirjoittaa meille palautetoiminnolla, niin selvitämme asian yhdessä.\n\nYstävällisin terveisin\nShorinji Kempo -opiskelusovellus",
	},
}

func lookupJoin(lang string) joinCopy {
	if c, ok := joinTemplates[lang]; ok {
		return c
	}
	return joinTemplates[DefaultLanguage]
}

// renderJoinRequestNotice builds the message the deciding admins receive, in the
// language given — one send per language, since a single message cannot be in
// two. Its Reply-To is the applicant: the likeliest useful response to "somebody
// wants to join" is to ask them something, and that should not require copying an
// address out of the body.
func renderJoinRequestNotice(n JoinRequestNotice, lang string) (message, error) {
	c := lookupJoin(lang)
	subject := fmt.Sprintf(c.noticeSubject, n.ApplicantName, n.BranchName)
	body := fmt.Sprintf(c.noticeBody, n.ApplicantName, n.ApplicantEmail, n.BranchName)
	declined := ""
	if n.PreviouslyDeniedAt != "" {
		declined = fmt.Sprintf(c.noticeDeclined, n.PreviouslyDeniedAt)
	}

	action := c.noticeAction
	if n.UnknownClub {
		action = c.noticeUnknown
	}

	rendered, err := renderAdminNotice(lang, subject, c.noticeHeading, body,
		c.noticeNote, n.Note, declined, action)
	if err != nil {
		return message{}, err
	}
	rendered.replyTo = n.ApplicantEmail
	return rendered, nil
}

// renderJoinReceived confirms to the applicant that the request went somewhere,
// so that waiting does not look like nothing having happened.
func renderJoinReceived(_ string, lang string) (message, error) {
	c := lookupJoin(lang)
	return renderApplicantMessage(lang, c.receivedSubject, c.receivedHeading, c.receivedBody)
}

// renderJoinDecision tells the applicant what was decided. Approval welcomes the
// reader and links to this environment's frontend; denial keeps its explanation.
func renderJoinDecision(_ string, lang string, approved bool, frontendURL string, login ...WelcomeLogin) (message, error) {
	c := lookupJoin(lang)
	if approved {
		body, actionURL := c.approvedBody, frontendURL
		if len(login) > 0 && login[0].URL != "" {
			actionURL = login[0].URL
			body += "\n\n" + fmt.Sprintf(c.welcomeLinkInfo, int(login[0].ValidFor.Hours()))
		}
		return renderApplicantLetter(lang, c.approvedSubject, c.approvedHeading, applicantLetter{
			Body: body, ActionLabel: c.approvedAction,
			ActionURL: actionURL, Closing: c.approvedClosing,
		})
	}
	return renderApplicantMessage(lang, c.deniedSubject, c.deniedHeading, c.deniedBody)
}

func renderApplicantMessage(lang, subject, heading, body string) (message, error) {
	return renderApplicantMessageWith(lang, subject, heading, body, "")
}

// renderApplicantMessageWith is the same message with a second, quieter
// paragraph under the first — somewhere to put what the reader should do if the
// message was not meant for them. An empty extra renders nothing at all, which
// is why every message that has nothing to add goes through the four-argument
// form above rather than passing "" itself.
func renderApplicantMessageWith(lang, subject, heading, body, extra string) (message, error) {
	return renderApplicantLetter(lang, subject, heading, applicantLetter{Body: body, Extra: extra})
}

type applicantLetter struct {
	Body, Extra, ExtraHeading, ActionLabel, ActionURL, Closing string
}

// Render the same letter as plain text and HTML, with paragraph breaks and an
// optional action between the introduction and closing. All text stays escaped.
func renderApplicantLetter(lang, subject, heading string, letter applicantLetter) (message, error) {
	paragraphs := func(text string) [][]string {
		if text == "" {
			return nil
		}
		var result [][]string
		for _, paragraph := range strings.Split(text, "\n\n") {
			result = append(result, strings.Split(paragraph, "\n"))
		}
		return result
	}
	showAction := letter.ActionLabel != "" && letter.ActionURL != ""
	var html bytes.Buffer
	err := applicantHTMLTemplate.Execute(&html, struct {
		Lang, Subject, Heading, Extra, ExtraHeading, ActionLabel, ActionURL string
		Paragraphs, Closing                                                 [][]string
		ShowAction                                                          bool
	}{
		Lang:         langAttr(lang),
		Subject:      subject,
		Heading:      heading,
		Paragraphs:   paragraphs(letter.Body),
		Extra:        letter.Extra,
		ExtraHeading: letter.ExtraHeading,
		ActionLabel:  letter.ActionLabel, ActionURL: letter.ActionURL,
		ShowAction: showAction, Closing: paragraphs(letter.Closing),
	})
	if err != nil {
		return message{}, fmt.Errorf("render applicant message: %w", err)
	}
	plain := heading + "\n\n" + letter.Body + "\n"
	if showAction {
		plain += "\n" + letter.ActionLabel + ": " + letter.ActionURL + "\n"
	}
	if letter.Closing != "" {
		plain += "\n" + letter.Closing + "\n"
	}
	if letter.Extra != "" {
		if letter.ExtraHeading != "" {
			plain += "\n" + letter.ExtraHeading + "\n"
		}
		plain += "\n" + letter.Extra + "\n"
	}
	return message{
		senderName: lookup(lang).appName,
		subject:    subject,
		plain:      plain,
		html:       html.String(),
	}, nil
}

// The card the admin notices are drawn in — a join request, a transfer asking to
// come in, a member leaving. All four fields are optional except the body, so one
// template serves every message that says "somebody has done something and you
// may want to act on it".
//
// A card in the app's gold, with a dark variant for clients that honour the
// reader's system theme — the same shape as the verification-code mail, and no
// images, since Gmail blocks data: URIs in <img>.
var applicantHTMLTemplate = template.Must(template.New("applicant").Parse(`<!DOCTYPE html>
<html lang="{{.Lang}}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{{.Subject}}</title>
<style>
@media (prefers-color-scheme: dark) {
  .card { background: #1b1b1b !important; border-color: #3a3a3a !important; }
  .card, .card p, .card h1, .card h2 { color: #f0f0f0 !important; }
  body { background: #111 !important; }
}
</style></head>
<body style="margin:0;padding:24px;background:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center">
<table role="presentation" class="card" width="100%" style="max-width:520px;background:#ffffff;border:1px solid #e3e3e3;border-radius:12px;" cellpadding="0" cellspacing="0" border="0">
<tr><td style="height:4px;background:#c8a44b;border-radius:12px 12px 0 0;"></td></tr>
<tr><td style="padding:28px 32px 32px 32px;">
<h1 style="margin:0 0 16px 0;font-size:20px;font-weight:600;color:#222;">{{.Heading}}</h1>
{{range $index, $lines := .Paragraphs}}<p style="margin:{{if $index}}16px{{else}}0{{end}} 0 0;font-size:15px;line-height:1.6;color:#444;">{{range $lineIndex, $line := $lines}}{{if $lineIndex}}<br>{{end}}{{$line}}{{end}}</p>{{end}}
{{if .ShowAction}}<p style="margin:24px 0;"><a href="{{.ActionURL}}" style="display:inline-block;padding:12px 20px;background:#c8a44b;color:#222;text-decoration:none;border-radius:6px;font-weight:600;">{{.ActionLabel}}</a></p>{{end}}
{{range .Closing}}<p style="margin:16px 0 0;font-size:15px;line-height:1.6;color:#444;">{{range $lineIndex, $line := .}}{{if $lineIndex}}<br>{{end}}{{$line}}{{end}}</p>{{end}}
{{if .Extra}}{{if .ExtraHeading}}<div style="margin-top:24px;padding-top:16px;border-top:1px solid #e3e3e3;"><h2 style="margin:0 0 8px;font-size:16px;color:#444;">{{.ExtraHeading}}</h2><p class="muted" style="margin:0;font-size:14px;line-height:1.6;color:#666;">{{.Extra}}</p></div>{{else}}<p class="muted" style="margin:16px 0 0 0;font-size:14px;line-height:1.6;color:#666;">{{.Extra}}</p>{{end}}{{end}}
</td></tr></table>
</td></tr></table>
</body></html>`))

// The card an admin notice is drawn in: a join request, a transfer asking to
// come in, a member leaving. Every field but the body is optional, so one
// template serves any message that says "somebody has done something, and you
// may want to act on it".
var adminNoticeHTMLTemplate = template.Must(template.New("adminnotice").Parse(`<!DOCTYPE html>
<html lang="{{.Lang}}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{{.Subject}}</title>
<style>
@media (prefers-color-scheme: dark) {
  .card { background: #1b1b1b !important; border-color: #3a3a3a !important; }
  .card, .card p, .card h1, .card td { color: #f0f0f0 !important; }
  body { background: #111 !important; }
}
</style></head>
<body style="margin:0;padding:24px;background:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center">
<table role="presentation" class="card" width="100%" style="max-width:560px;background:#ffffff;border:1px solid #e3e3e3;border-radius:12px;" cellpadding="0" cellspacing="0" border="0">
<tr><td style="height:4px;background:#c8a44b;border-radius:12px 12px 0 0;"></td></tr>
<tr><td style="padding:28px 32px 32px 32px;">
<h1 style="margin:0 0 16px 0;font-size:20px;font-weight:600;color:#222;">{{.Heading}}</h1>
<p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#444;">{{.Body}}</p>
{{if .Note}}<p style="margin:0 0 8px 0;font-size:14px;color:#666;">{{.NoteLabel}}</p>
<p style="margin:0 0 16px 0;padding:12px 16px;background:#faf6ec;border-left:3px solid #c8a44b;font-size:15px;line-height:1.6;color:#444;white-space:pre-wrap;">{{.Note}}</p>{{end}}
{{if .Declined}}<p style="margin:0 0 16px 0;font-size:14px;line-height:1.6;color:#8a6d1f;">{{.Declined}}</p>{{end}}
<p style="margin:0;font-size:15px;line-height:1.6;color:#444;">{{.Action}}</p>
</td></tr></table>
</td></tr></table>
</body></html>`))
