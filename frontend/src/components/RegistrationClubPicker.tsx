import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Button, Form, Modal } from "react-bootstrap";
import { PlusLg } from "react-bootstrap-icons";
import type { Translator } from "../i18n";
import { countryName, countryOptions } from "../countries";
import { countryInClubSearch, proposalFor, searchClubs, type ClubChoice } from "../club-search";
import type { BranchProposal } from "../sync/backend";
import "./RegistrationClubPicker.css";

export type ClubSelection = { branchId: string; name: string; proposedBranch?: BranchProposal };

export default function RegistrationClubPicker({ choices, translator, language, disabled, value, onChange }: {
  choices: ClubChoice[];
  translator: Translator;
  language: string;
  disabled: boolean;
  value: ClubSelection | null;
  onChange: (selection: ClubSelection | null) => void;
}) {
  const dialogId = useId();
  const formId = useId();
  const listId = useId();
  const pickerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const editRef = useRef<HTMLButtonElement>(null);
  const focusSearch = useRef(false);
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [manual, setManual] = useState(false);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const countries = useMemo(() => countryOptions(language), [language]);
  const searchText = value?.name ?? query;
  const matches = useMemo(() => searchClubs(choices, searchText, language), [choices, searchText, language]);
  const expanded = !value && open && !!searchText.trim() && !manual && !disabled;
  const activeId = expanded && activeIndex >= 0 && activeIndex < matches.length
    ? `${listId}-option-${activeIndex}` : undefined;

  const closeList = () => { setOpen(false); setActiveIndex(-1); };

  useEffect(() => {
    if (value) editRef.current?.focus({ preventScroll: true });
    else if (focusSearch.current) {
      focusSearch.current = false;
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [value]);

  useEffect(() => {
    if (!expanded) return;
    const outside = (event: PointerEvent) => {
      if (!pickerRef.current?.contains(event.target as Node)) {
        setOpen(false); setActiveIndex(-1);
      }
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [expanded]);

  useEffect(() => {
    if (!expanded || activeIndex < 0) return;
    const list = listRef.current;
    const option = list?.children.item(activeIndex) as HTMLElement | null;
    if (!list || !option) return;
    // Scroll the list without moving the page or taking focus from the input.
    if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop;
    else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight;
    }
  }, [expanded, activeIndex]);

  const choose = (club: ClubChoice) => {
    inputRef.current?.focus({ preventScroll: true });
    onChange({ branchId: club.branchId ?? "", name: club.name,
      ...(club.branchId ? {} : { proposedBranch: proposalFor(club) }),
    });
    setQuery(club.name);
    closeList();
  };
  const selected = choices.find(c => value?.branchId ? c.branchId === value.branchId :
    value?.proposedBranch?.directoryId && c.directoryId === value.proposedBranch.directoryId);

  const ownClub = !!value?.proposedBranch && !value.proposedBranch.directoryId;
  const showClubAction = !value && !!searchText.trim() && matches.length === 0;
  const selectedCountry = selected?.countryCode || value?.proposedBranch?.countryCode;
  const selectedLocation = selected?.city || selected?.region || value?.proposedBranch?.city;
  const validDraft = !!name.trim() && !!city.trim() && !!country;

  const openDialog = () => {
    if (!country) {
      const codes = new Set(matches.map(c => c.countryCode).filter(Boolean));
      setCountry(selectedCountry || (codes.size === 1 ? [...codes][0] : countryInClubSearch(searchText, language)));
    }
    // Keep a stable focus target when the popup's action button disappears.
    inputRef.current?.focus({ preventScroll: true });
    closeList();
    setManual(true);
  };

  const changeClub = () => {
    focusSearch.current = true;
    setQuery("");
    onChange(null);
    closeList();
    setManual(false);
  };

  const addClubButton = (inPopup = false) => (
    <Button variant="outline-secondary" className="w-100 d-flex align-items-center justify-content-center gap-2"
      disabled={disabled} onClick={openDialog} aria-haspopup="dialog" tabIndex={inPopup ? -1 : undefined}>
      <PlusLg aria-hidden="true" />
      {translator.translate("Lägg till din klubb")}
    </Button>
  );

  return (
    <div className="mb-3">
      {value ? (
        <div>
          <div className="form-label">{translator.translate("Klubb")}</div>
          <div className="club-picker-selection d-flex align-items-start gap-3">
            <div className="flex-grow-1">
              <div className="fw-semibold club-picker-name">{value.name}</div>
              <div className="small text-body-secondary">{[selectedLocation,
                selectedCountry ? countryName(selectedCountry, language) : selected?.federationName,
              ].filter(Boolean).join(" · ")}</div>
            </div>
            <Button ref={editRef} type="button" variant="outline-secondary" size="sm" disabled={disabled}
              aria-label={translator.translate("Ändra klubbuppgifter")} aria-haspopup={ownClub ? "dialog" : undefined}
              onClick={ownClub ? openDialog : changeClub}>
              {translator.translate("Ändra")}
            </Button>
          </div>
        </div>
      ) : <div ref={pickerRef} className={`club-picker-field${expanded ? " is-open" : ""}`}
        onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) closeList(); }}>
        <Form.Group controlId="registerClubSearch">
          <Form.Label>{translator.translate("Sök klubb")}</Form.Label>
          <div className="club-picker-anchor">
            <Form.Control ref={inputRef} type="search" role="combobox" value={searchText} disabled={disabled} autoComplete="off"
              placeholder={translator.translate("Land, ort eller klubbnamn")}
              aria-autocomplete="list" aria-haspopup="listbox" aria-expanded={expanded}
              aria-controls={expanded ? listId : undefined} aria-activedescendant={activeId}
              aria-describedby={expanded ? `${listId}-count` : undefined}
              onFocus={() => { if (!value) setOpen(true); }} onClick={() => setOpen(true)}
              onChange={e => {
                setQuery(e.target.value); setActiveIndex(-1); setOpen(true);
                if (value) onChange(null);
              }}
              onKeyDown={e => {
                if (e.nativeEvent.isComposing) return;
                if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                  e.preventDefault();
                  setOpen(true);
                  if (matches.length) setActiveIndex(current => {
                    const index = expanded ? current : -1;
                    return e.key === "ArrowDown" ? Math.min(index + 1, matches.length - 1)
                      : index < 0 ? matches.length - 1 : Math.max(index - 1, 0);
                  });
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  if (activeId) choose(matches[activeIndex]);
                } else if (e.key === "Escape" && expanded) {
                  e.preventDefault(); e.stopPropagation(); closeList();
                } else if (e.key === "Tab") closeList();
              }} />
            {expanded && (
              <div className="club-picker-popup">
                <div id={`${listId}-count`} className="club-picker-count small text-body-secondary" role="status" aria-live="polite">
                  {matches.length
                    ? translator.translate("{0} klubbar hittades", { params: [String(matches.length)] })
                    : translator.translate("Ingen klubb hittades. Prova en annan sökning eller lägg till din klubb.")}
                </div>
                <div ref={listRef} id={listId} className="club-picker-results" role="listbox"
                  aria-label={translator.translate("Sökresultat för klubbar")}>
                  {matches.map((club, index) => (
                    <button key={club.key} id={`${listId}-option-${index}`} type="button" role="option"
                      aria-selected={index === activeIndex} tabIndex={-1} className="club-picker-option"
                      onMouseDown={e => e.preventDefault()} onMouseMove={() => setActiveIndex(index)}
                      onClick={() => choose(club)}>
                      <span className="fw-semibold club-picker-name">{club.name}</span>
                      <span className="small text-body-secondary">{[club.city || club.region,
                        club.countryCode ? countryName(club.countryCode, language) : club.federationName,
                      ].filter(Boolean).join(" · ")}</span>
                      {club.branchId && <span className="small text-body-secondary">{translator.translate("Finns redan i appen")}</span>}
                    </button>
                  ))}
                </div>
                {showClubAction && <div className="club-picker-footer">{addClubButton(true)}</div>}
              </div>
            )}
          </div>
        </Form.Group>
      </div>}
      {!expanded && showClubAction && <div className="mt-3">{addClubButton()}</div>}

      <Modal show={manual} onHide={() => setManual(false)} centered scrollable aria-labelledby={dialogId}
        restoreFocus={false} onExited={() => (value ? editRef.current : inputRef.current)?.focus({ preventScroll: true })}>
        <Modal.Header closeButton closeLabel={translator.translate("Stäng")}>
          <Modal.Title as="h2" id={dialogId}>
            {ownClub ? translator.translate("Ändra klubbuppgifter") : translator.translate("Lägg till din klubb")}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="text-body-secondary small">
            {translator.translate("Klubben skickas med din ansökan och granskas av en administratör.")}
          </p>
          <Form id={formId} onSubmit={e => {
            e.preventDefault();
            // React events also bubble through portals to the registration form.
            e.stopPropagation();
            if (disabled || !validDraft) return;
            onChange({ branchId: "", name: name.trim(),
              proposedBranch: { name: name.trim(), city: city.trim(), countryCode: country },
            });
            setQuery(name.trim());
            closeList();
            setManual(false);
          }}>
            <fieldset disabled={disabled}>
              <Form.Group controlId="newClubCountry" className="mb-3">
                <Form.Label>{translator.translate("Land")}</Form.Label>
                <Form.Select value={country} onChange={e => setCountry(e.target.value)} required>
                  <option value="">{translator.translate("Välj land")}…</option>
                  {countries.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
                </Form.Select>
              </Form.Group>
              <Form.Group controlId="newClubName" className="mb-3">
                <Form.Label>{translator.translate("Klubbens namn")}</Form.Label>
                <Form.Control value={name} onChange={e => setName(e.target.value)} maxLength={160} required autoFocus />
              </Form.Group>
              <Form.Group controlId="newClubCity">
                <Form.Label>{translator.translate("Ort")}</Form.Label>
                <Form.Control value={city} onChange={e => setCity(e.target.value)} maxLength={160} required />
              </Form.Group>
            </fieldset>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          {ownClub && <Button variant="outline-secondary" className="me-auto" onClick={changeClub} disabled={disabled}>
            {translator.translate("Byt klubb")}
          </Button>}
          <Button variant="outline-secondary" onClick={() => setManual(false)}>{translator.translate("Avbryt")}</Button>
          <Button type="submit" form={formId} variant="primary" disabled={disabled || !validDraft}>
            {translator.translate("Använd klubben")}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
