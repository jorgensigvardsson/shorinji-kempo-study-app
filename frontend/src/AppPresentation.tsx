import { useRef, useState } from "react";
import { Button } from "react-bootstrap";
import type { Translator } from "./i18n";
import DisclosureChevron from "./components/DisclosureChevron";
import { showDisclosureFeedback } from "./components/disclosure-feedback";
import "./StudyTopic.css";

export default function AppPresentation({ translator, onCreateAccount }: {
  translator: Translator;
  onCreateAccount: () => void;
}) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(false);

  const handleCreateAccount = () => {
    if (detailsRef.current) detailsRef.current.open = false;
    onCreateAccount();
  };

  return (
    <details ref={detailsRef} className="app-presentation-details study-disclosure study-introduction"
             onToggle={event => setOpen(event.currentTarget.open)}>
      <summary onClick={event => {
        if (!event.defaultPrevented) showDisclosureFeedback(event.currentTarget);
      }}>
        <span>{translator.translate("Läs om vad som finns i appen")}</span>
        <DisclosureChevron expanded={open} />
      </summary>
      <article className="app-presentation" aria-labelledby="presentation-title">
        <section className="app-presentation-techniques">
          <h2 id="presentation-title">{translator.translate("Tekniker från Kamokuhyō")}</h2>
          <p>{translator.translate("Öva tekniker för din grad.")}</p>
          <p>{translator.translate("Välj din grad och få fram relevanta tekniker. Till teknikerna finns video, och du kan skriva egna kommentarer för att komma ihåg detaljer från träningen.")}</p>
        </section>

        <div className="app-presentation-features">
          <section>
            <h2>{translator.translate("Få kunskapen att fastna")}</h2>
            <p>{translator.translate("Quiz och flashkort hjälper dig att minnas teknikernas namn, vilken kamae som hör till vilken teknik och mycket mer. Välj mellan olika teman och öva i din egen takt.")}</p>
          </section>
          <section>
            <h2>{translator.translate("Slå upp och fördjupa dig")}</h2>
            <p>{translator.translate("Hitta japanska begrepp och översättningar i ordlistan. I fördjupningsdelen kan du läsa mer om bland annat positioner, rörelser och Shorinji Kempos filosofi.")}</p>
          </section>
          <section>
            <h2>{translator.translate("Skapa egna embu")}</h2>
            <p>{translator.translate("Sätt ihop tekniker till egna embu och spara dina upplägg. Du kan också träna graderings-kumi embu.")}</p>
          </section>
          <section>
            <h2>{translator.translate("Förbered dig inför gradering")}</h2>
            <p>{translator.translate("Se kraven för de teoretiska delarna och få stöd i att öva de praktiska momenten. Markera det du har gått igenom och håll koll på dina förberedelser.")}</p>
          </section>
        </div>

        <section className="app-presentation-outro">
          <h2>{translator.translate("Lärandet fortsätter mellan passen")}</h2>
          <p>{translator.translate("Appen hjälper dig att repetera och förbereda dig. Teknikerna lär vi oss tillsammans med våra instruktörer och träningskamrater – här kan du fortsätta fundera och hålla kunskapen levande mellan passen.")}</p>
          <p className="mt-3">{translator.translate("Det finns ännu fler funktioner att upptäcka, och appen utvecklas hela tiden.")}</p>
        </section>
        <Button type="button" variant="primary" className="mt-4" onClick={handleCreateAccount}>
          {translator.translate("Skapa konto")}
        </Button>
      </article>
    </details>
  );
}
