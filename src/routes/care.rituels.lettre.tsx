import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ExperienceLayout, ExperienceButton, TextLink } from "@/components/legato/ds";
import { useLegato } from "@/lib/legato-state";
import { legatoHead } from "@/lib/legato-head";

export const Route = createFileRoute("/care/rituels/lettre")({
  head: () => legatoHead("Une lettre, puis la laisser partir", "Écrire ce qui n'a pas été dit, puis laisser partir la lettre. Personne ne la lira."),
  component: Lettre,
});

/** B097 · La lettre, plein écran. Le texte n'est jamais enregistré.
 *  Elle s'écrit directement sur le dégradé, sur des lignes fines qui s'effacent vers le bas. */
function Lettre() {
  const navigate = useNavigate();
  const { lovedOneName } = useLegato();
  const to = lovedOneName?.trim();
  const [text, setText] = useState("");
  const [leaving, setLeaving] = useState(false);
  const [today, setToday] = useState("");
  const area = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const d = new Date();
    setToday(`Le ${d.getDate() === 1 ? "1er" : d.getDate()} ${d.toLocaleDateString("fr-FR", { month: "long" })}`);
  }, []);
  // la feuille s'allonge avec le texte : les lignes restent sous les mots
  useLayoutEffect(() => {
    const t = area.current; if (!t) return;
    t.style.height = "auto"; t.style.height = `${Math.max(160, t.scrollHeight)}px`;
  }, [text]);
  const release = () => { setLeaving(true); window.setTimeout(() => navigate({ to: "/care/rituels/fait", search: { geste: "lettre" } }), 1400); };
  return (
    <ExperienceLayout variant="memory" back="/care/rituels" backLabel="Rituels" close="/care/rituels" top={<>
      <h1 className="lg-title text-[36px]">Une lettre,<br /><em>puis la laisser partir.</em></h1>
      <p className="mt-3 text-[14px]">Écrivez ce qui n'a pas été dit. Personne ne la lira.</p>
    </>} action={<div className="flex w-full flex-col items-center gap-4 pt-7">
      <ExperienceButton onClick={release} disabled={!text.trim() || leaving}>Laisser partir la lettre</ExperienceButton>
      <p className="text-center text-[12.5px]">Vous pouvez aussi l'<TextLink space="memory" onClick={() => window.print()}>imprimer</TextLink> et la brûler dehors, <br />en sécurité.</p>
    </div>}>
      <div className="lg-letter" style={{ opacity: leaving ? 0 : 1, transform: leaving ? "translateY(-40px)" : "none" }}>
        <p className="lg-letter-date">{today}</p>
        {to && <p className="lg-letter-to">{to},</p>}
        <div className="lg-letter-sheet">
          <textarea ref={area} aria-label="Votre lettre" value={text} onChange={(e) => setText(e.target.value)} placeholder="Je voulais te dire…" rows={4} />
        </div>
      </div>
    </ExperienceLayout>
  );
}
