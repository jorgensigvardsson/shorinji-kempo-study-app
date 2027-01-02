package email

import "fmt"

// UnlistedClubNotice is a branch somebody created for a club the directory does
// not have, as it reaches the technical administrators who maintain it.
type UnlistedClubNotice struct {
	CreatedBy    string // the creating admin's address
	ClubName     string
	Location     string // town and country code
	Organization string // the federation's own name, or WSKO
	// DirectoryEntry is the JSON to add, with the id the branch already carries.
	DirectoryEntry string
}

type unlistedCopy struct {
	subject string // %s = club name
	heading string
	body    string // %s = creator, %s = club name, %s = location, %s = organization
	entry   string // heading above the entry itself
	action  string
}

var unlistedTemplates = map[string]unlistedCopy{
	"sv": {
		subject: "Klubbregistret behöver uppdateras: %s",
		heading: "Klubbregistret behöver uppdateras",
		body:    "%s har skapat klubben %s (%s) under %s. Klubben finns inte i klubbregistret.",
		entry:   "Lägg till den här posten i frontend/src/assets/club-directory.json:",
		action:  "Behåll id:t som det är, eftersom det kopplar posten till klubben i appen. Kör sedan go generate ./internal/clubdirectory i backend/auth och driftsätt både frontend och backend.",
	},
	"en": {
		subject: "The club directory needs updating: %s",
		heading: "The club directory needs updating",
		body:    "%s has created the club %s (%s) under %s. The club is not in the club directory.",
		entry:   "Add this entry to frontend/src/assets/club-directory.json:",
		action:  "Keep the id as it is, since it links the entry to the club in the app. Then run go generate ./internal/clubdirectory in backend/auth and deploy both the frontend and the backend.",
	},
	"ja": {
		subject: "クラブ名簿の更新が必要です：%s",
		heading: "クラブ名簿の更新が必要です",
		body:    "%s がクラブ「%s」（%s）を %s の下に作成しました。このクラブはクラブ名簿に登録されていません。",
		entry:   "次の項目を frontend/src/assets/club-directory.json に追加してください:",
		action:  "id は項目とアプリ内のクラブを結び付けるものなので、変更しないでください。その後、backend/auth で go generate ./internal/clubdirectory を実行し、フロントエンドとバックエンドの両方をデプロイしてください。",
	},
	"tr": {
		subject: "Kulüp listesinin güncellenmesi gerekiyor: %s",
		heading: "Kulüp listesinin güncellenmesi gerekiyor",
		body:    "%s, %s kulübünü (%s) şu kuruluşa bağlı olarak oluşturdu: %s. Kulüp, kulüp listesinde yok.",
		entry:   "Bu kaydı frontend/src/assets/club-directory.json dosyasına ekleyin:",
		action:  "Kaydı uygulamadaki kulübe bağladığı için id değerini değiştirmeyin. Ardından backend/auth içinde go generate ./internal/clubdirectory komutunu çalıştırın ve hem frontend'i hem backend'i dağıtın.",
	},
	"es": {
		subject: "Hay que actualizar el directorio de clubes: %s",
		heading: "Hay que actualizar el directorio de clubes",
		body:    "%s ha creado el club %s (%s) en %s. El club no está en el directorio de clubes.",
		entry:   "Añade esta entrada a frontend/src/assets/club-directory.json:",
		action:  "No cambies el id, ya que vincula la entrada con el club en la app. Después ejecuta go generate ./internal/clubdirectory en backend/auth y despliega tanto el frontend como el backend.",
	},
	"fr": {
		subject: "L'annuaire des clubs doit être mis à jour\u00a0: %s",
		heading: "L'annuaire des clubs doit être mis à jour",
		body:    "%s a créé le club %s (%s) sous %s. Le club n'est pas dans l'annuaire des clubs.",
		entry:   "Ajoute cette entrée à frontend/src/assets/club-directory.json\u00a0:",
		action:  "Ne change pas l'id, car il relie l'entrée au club dans l'app. Exécute ensuite go generate ./internal/clubdirectory dans backend/auth et déploie le frontend et le backend.",
	},
	"fi": {
		subject: "Seurarekisteri on päivitettävä: %s",
		heading: "Seurarekisteri on päivitettävä",
		body:    "%s on luonut seuran %s (%s), jonka yläorganisaatio on %s. Seura ei ole seurarekisterissä.",
		entry:   "Lisää tämä tietue tiedostoon frontend/src/assets/club-directory.json:",
		action:  "Älä muuta id-arvoa, sillä se yhdistää tietueen sovelluksen seuraan. Suorita sitten go generate ./internal/clubdirectory hakemistossa backend/auth ja julkaise frontend ja backend.",
	},
}

func renderUnlistedClubNotice(n UnlistedClubNotice, lang string) (message, error) {
	c, ok := unlistedTemplates[lang]
	if !ok {
		c = unlistedTemplates[DefaultLanguage]
	}
	return renderAdminNotice(lang, fmt.Sprintf(c.subject, n.ClubName), c.heading,
		fmt.Sprintf(c.body, n.CreatedBy, n.ClubName, n.Location, n.Organization),
		c.entry, n.DirectoryEntry, "", c.action)
}
