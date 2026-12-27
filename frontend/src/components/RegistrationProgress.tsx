import type { Translator } from "../i18n";
import "./RegistrationProgress.css";

export default function RegistrationProgress({ step, translator }: {
  step: 1 | 2 | 3;
  translator: Translator;
}) {
  const steps = [
    translator.translate("Bekräfta mejladress"),
    translator.translate("Skicka ansökan"),
    translator.translate("Invänta godkännande"),
  ];

  return (
    <ol className="registration-progress" aria-label={translator.translate("Steg för att skapa konto")}>
      {steps.map((label, index) => (
        <li key={index} aria-current={index + 1 === step ? "step" : undefined}>
          {label}
        </li>
      ))}
    </ol>
  );
}
