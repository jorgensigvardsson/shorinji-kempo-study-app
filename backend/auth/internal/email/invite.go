package email

import "fmt"

// inviteCopy is one language's worth of the message somebody gets when an
// administrator has made them an account rather than their having asked for one.
//
// It is the only mail we send to an address that has proved nothing to us: every
// other message in this package answers something the recipient did. That is why
// the way out is spelled out in the message itself rather than left to be found —
// somebody who never wanted an account should not have to work out how to be rid
// of it.
type inviteCopy struct {
	subject        string
	heading        string
	body           string // %s = branch name
	action         string
	closing        string
	mistakeHeading string
	mistake        string // how to undo it, for somebody who never asked
}

var inviteTemplates = map[string]inviteCopy{
	"sv": {
		subject:        "Du har blivit inbjuden till Shorinji Kempo Studieapp",
		heading:        "Du har blivit inbjuden till Shorinji Kempo Studieapp",
		body:           "Gasshō!\n\nEn administratör för %s har skapat ett konto åt dig. Om du vill kan du nu använda Shorinji Kempo Studieapp som ditt digitala träningsstöd.\n\nUtforska tekniker genom materialet från Kamokuhyō, lägg till dina egna kommentarer, testa dina kunskaper och mycket mera.\n\nLogga in med den här e-postadressen för att komma igång – kontot är redan skapat.",
		action:         "Öppna appen",
		closing:        "Varmt välkommen! Vi hoppas att appen blir till nytta och glädje i din fortsatta träning.\n\nMed vänliga hälsningar,\nShorinji Kempo Studieapp",
		mistakeHeading: "Blev det fel?",
		mistake:        "Har du fått mejlet av misstag, eller vill du inte ha något konto? Du kan när som helst logga in med den här e-postadressen och radera kontot under Inställningar.",
	},
	"en": {
		subject:        "You have been invited to Shorinji Kempo Study App",
		heading:        "You have been invited to Shorinji Kempo Study App",
		body:           "Gasshō!\n\nAn administrator for %s has created an account for you. If you wish, you can now use Shorinji Kempo Study App as your digital training aid.\n\nExplore techniques using the material from the Kamokuhyō, add your own comments, test your knowledge and much more.\n\nSign in with this email address to get started – your account is already set up.",
		action:         "Open the app",
		closing:        "A warm welcome! We hope the app will bring you both help and enjoyment in your continued training.\n\nKind regards,\nShorinji Kempo Study App",
		mistakeHeading: "Was there a mistake?",
		mistake:        "Did you receive this email by mistake, or would you prefer not to have an account? You can sign in with this email address and delete the account under Settings at any time.",
	},
	"ja": {
		subject:        "少林寺拳法学習アプリに招待されました",
		heading:        "少林寺拳法学習アプリに招待されました",
		body:           "合掌\n\n%s の管理者が、あなたのためにアカウントを作成しました。ご希望であれば、日々の修練を支えるデジタルツールとして少林寺拳法学習アプリをご利用いただけます。\n\n科目表の教材で技を学び、自分のコメントを残し、知識を確かめるなど、さまざまな使い方ができます。\n\nこのメールアドレスでログインしてご利用ください。アカウントはすでに作成されています。",
		action:         "アプリを開く",
		closing:        "心より歓迎いたします。これからの修練にお役立ていただき、学ぶ楽しみにつながれば幸いです。\n\nどうぞよろしくお願いいたします。\n少林寺拳法学習アプリ",
		mistakeHeading: "お心当たりがありませんか？",
		mistake:        "このメールにお心当たりがない場合やアカウントをご希望でない場合は、このメールアドレスでログインし、「設定」からいつでもアカウントを削除できます。",
	},
	"tr": {
		subject:        "Shorinji Kempo Çalışma Uygulaması’na davet edildiniz",
		heading:        "Shorinji Kempo Çalışma Uygulaması’na davet edildiniz",
		body:           "Gasshō!\n\n%s yöneticisi sizin için bir hesap oluşturdu. Dilerseniz Shorinji Kempo Çalışma Uygulaması’nı dijital antrenman yardımcınız olarak kullanabilirsiniz.\n\nKamokuhyō’daki materyaller üzerinden teknikleri keşfedin, kendi yorumlarınızı ekleyin, bilginizi sınayın ve çok daha fazlasını yapın.\n\nBaşlamak için bu e-posta adresiyle giriş yapın – hesabınız zaten hazır.",
		action:         "Uygulamayı aç",
		closing:        "İçtenlikle hoş geldiniz! Uygulamanın bundan sonraki antrenmanlarınıza fayda ve keyif katmasını umuyoruz.\n\nSaygılarımızla,\nShorinji Kempo Çalışma Uygulaması",
		mistakeHeading: "Bir yanlışlık mı oldu?",
		mistake:        "Bu e-postayı yanlışlıkla mı aldınız, yoksa bir hesap istemiyor musunuz? Bu e-posta adresiyle giriş yapıp Ayarlar bölümünden hesabı istediğiniz zaman silebilirsiniz.",
	},
	"es": {
		subject:        "Te han invitado a la App de Estudio de Shorinji Kempo",
		heading:        "Te han invitado a la App de Estudio de Shorinji Kempo",
		body:           "Gasshō!\n\nLa administración de %s ha creado una cuenta para ti. Si quieres, ya puedes usar la App de Estudio de Shorinji Kempo como tu apoyo digital para entrenar.\n\nExplora las técnicas con el material del Kamokuhyō, añade tus propios comentarios, pon a prueba tus conocimientos y mucho más.\n\nInicia sesión con esta dirección de correo para empezar: tu cuenta ya está creada.",
		action:         "Abrir la app",
		closing:        "¡Te damos una calurosa bienvenida! Esperamos que la app te resulte útil y te haga disfrutar en tu entrenamiento.\n\nSaludos cordiales,\nApp de Estudio de Shorinji Kempo",
		mistakeHeading: "¿Ha sido un error?",
		mistake:        "¿Has recibido este correo por error o no quieres tener una cuenta? Puedes iniciar sesión con esta dirección de correo y eliminar la cuenta en Ajustes cuando quieras.",
	},
	"fr": {
		subject:        "Tu as reçu une invitation à l'App d'étude de Shorinji Kempo",
		heading:        "Tu as reçu une invitation à l'App d'étude de Shorinji Kempo",
		body:           "Gasshō\u00a0!\n\nUn administrateur de %s a créé un compte pour toi. Si tu le souhaites, tu peux dès maintenant utiliser l'App d'étude de Shorinji Kempo comme soutien numérique à ton entraînement.\n\nExplore les techniques grâce au contenu du Kamokuhyō, ajoute tes propres commentaires, teste tes connaissances et bien plus encore.\n\nConnecte-toi avec cette adresse e-mail pour commencer\u00a0; ton compte est déjà créé.",
		action:         "Ouvrir l'app",
		closing:        "Bienvenue\u00a0! Nous espérons que l'app te sera utile et te fera plaisir dans la suite de ton entraînement.\n\nCordialement,\nApp d'étude de Shorinji Kempo",
		mistakeHeading: "Une erreur\u00a0?",
		mistake:        "Tu as reçu cet e-mail par erreur ou tu ne veux pas de compte\u00a0? Tu peux te connecter avec cette adresse e-mail et supprimer le compte dans Paramètres quand tu veux.",
	},
	"fi": {
		subject:        "Sinut on kutsuttu Shorinji Kempo -opiskelusovelluksen käyttäjäksi",
		heading:        "Sinut on kutsuttu Shorinji Kempo -opiskelusovelluksen käyttäjäksi",
		body:           "Gasshō!\n\nSeuran %s ylläpitäjä on luonut sinulle tilin. Jos haluat, voit nyt käyttää Shorinji Kempo -opiskelusovellusta digitaalisena tukena harjoittelussasi.\n\nTutustu tekniikoihin Kamokuhyōn aineiston avulla, lisää omia kommenttejasi, testaa tietosi ja paljon muuta.\n\nAloita kirjautumalla tällä sähköpostiosoitteella – tilisi on jo luotu.",
		action:         "Avaa sovellus",
		closing:        "Tervetuloa! Toivomme, että sovelluksesta on sinulle hyötyä ja iloa harjoittelussasi.\n\nYstävällisin terveisin\nShorinji Kempo -opiskelusovellus",
		mistakeHeading: "Menikö jokin väärin?",
		mistake:        "Saitko tämän viestin vahingossa, tai etkö halua tiliä? Voit kirjautua tällä sähköpostiosoitteella ja poistaa tilin asetuksista milloin haluat.",
	},
}

func lookupInvite(lang string) inviteCopy {
	if c, ok := inviteTemplates[lang]; ok {
		return c
	}
	return inviteTemplates[DefaultLanguage]
}

// renderAccountCreated builds the message. The branch is named and the
// administrator is not: the club is public information, whereas the name of the
// person who typed the address would be personal data sent to an address nobody
// has yet proved belongs to the reader.
func renderAccountCreated(branchName, lang, frontendURL string) (message, error) {
	c := lookupInvite(lang)
	return renderApplicantLetter(lang, c.subject, c.heading, applicantLetter{
		Body: fmt.Sprintf(c.body, branchName), ActionLabel: c.action, ActionURL: frontendURL,
		Closing: c.closing, ExtraHeading: c.mistakeHeading, Extra: c.mistake,
	})
}
