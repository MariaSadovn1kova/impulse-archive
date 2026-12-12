import { useEffect, useRef, useState } from "react";
import type { PointerEvent, CSSProperties } from "react";
import { characters, documents, lore, notes, timeline } from "./data/archive";
import type { DocumentFile, Section } from "./data/archive";
import { media, mediaUrl } from "./data/media";
import {
  Dossier,
  DocumentContent,
  Icon,
  Paperclip,
  Photo,
  Portrait,
  Stamp,
} from "./components/ArchiveElements";
import { useDeskAudio } from "./hooks/useDeskAudio";

type OpenFile =
  | { kind: "document"; id: string }
  | { kind: "character"; id: string }
  | { kind: "credits" };
const navigation: { id: Section; label: string }[] = [
  { id: "desk", label: "Стол" },
  { id: "lore", label: "Лор" },
  { id: "characters", label: "Персонажи" },
  { id: "timeline", label: "События" },
  { id: "notes", label: "Заметки" },
];
function readPosition() {
  try {
    const p = JSON.parse(
      localStorage.getItem("archive-note-position") || "null",
    );
    if (p && Number.isFinite(p.x) && Number.isFinite(p.y))
      return {
        x: Math.max(-110, Math.min(110, p.x)),
        y: Math.max(-45, Math.min(45, p.y)),
      };
  } catch {}
  return { x: 0, y: 0 };
}
function DeskNote({ onOpen }: { onOpen: () => void }) {
  const [position, setPosition] = useState(readPosition);
  const drag = useRef<{
    startX: number;
    startY: number;
    x: number;
    y: number;
  } | null>(null);
  function start(e: PointerEvent<HTMLButtonElement>) {
    if (e.button !== 0) return;
    drag.current = { startX: e.clientX, startY: e.clientY, ...position };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    if (!drag.current) return;
    setPosition({
      x: Math.max(
        -110,
        Math.min(110, drag.current.x + e.clientX - drag.current.startX),
      ),
      y: Math.max(
        -45,
        Math.min(45, drag.current.y + e.clientY - drag.current.startY),
      ),
    });
  }
  function finish() {
    if (!drag.current) return;
    drag.current = null;
    try {
      localStorage.setItem("archive-note-position", JSON.stringify(position));
    } catch {}
  }
  return (
    <div
      className="desk-note"
      style={
        {
          "--note-x": `${position.x}px`,
          "--note-y": `${position.y}px`,
        } as CSSProperties
      }
    >
      <button
        className="note-handle"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={finish}
        title="Перетащить заметку"
        aria-label="Перетащить заметку (мышью или касанием)"
      >
        ···
      </button>
      <button className="note-content" onClick={onOpen}>
        <span>на потом...</span>
        <strong>
          Что мы знаем
          <br />о пробуждении?
        </strong>
        <small>Проверить материалы →</small>
      </button>
    </div>
  );
}
function FileCard({
  file,
  onOpen,
  index,
}: {
  file: DocumentFile;
  onOpen: () => void;
  index: number;
}) {
  return (
    <button
      className="file-card paper"
      style={
        {
          "--i": index,
          "--tilt": `${index % 2 === 0 ? -1.5 : 1.5}deg`,
        } as CSSProperties
      }
      onClick={onOpen}
    >
      <Paperclip />
      <span className="eyebrow">
        {file.code} / {file.date}
      </span>
      <h2>{file.title}</h2>
      <p>{file.summary}</p>
      <div className="fake-lines" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <span className="file-bottom">
        {file.type}
        <Icon name="arrow" size={17} />
      </span>
    </button>
  );
}
export default function App() {
  const [section, setSection] = useState<Section>("desk");
  const [selected, setSelected] = useState(characters[0].id);
  const [open, setOpen] = useState<OpenFile | null>(null);
  const [audioPanel, setAudioPanel] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const audio = useDeskAudio();
  const character =
    characters.find((item) => item.id === selected) || characters[0];
  const activeDoc =
    open?.kind === "document"
      ? documents.find((item) => item.id === open.id)
      : undefined;
  const activeCharacter =
    open?.kind === "character"
      ? characters.find((item) => item.id === open.id)
      : undefined;
  useEffect(() => {
    const el = dialog.current;
    if (open && !el?.open) el?.showModal();
    else if (!open && el?.open) el.close();
  }, [open]);
  function navigate(next: Section) {
    if (next !== section) {
      audio.rustle();
      setSection(next);
    }
  }
  function openDoc(id: string) {
    audio.rustle();
    setOpen({ kind: "document", id });
  }
  function openCharacter(id: string) {
    audio.rustle();
    setSelected(id);
    setOpen({ kind: "character", id });
  }
  function closeFile() {
    audio.rustle();
    setOpen(null);
  }
  function selectCharacter(id: string) {
    if (id !== selected) {
      audio.rustle();
      setSelected(id);
    }
  }
  return (
    <div className="archive">
      <div className="ambient-light" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />
      <img
        className="lamp-decoration"
        src={`${import.meta.env.BASE_URL}media/desk-lamp.webp`}
        alt=""
        aria-hidden="true"
        draggable={false}
      />
      <div className="desk-shell">
        <header className="topbar paper">
          <button
            className="brand"
            onClick={() => navigate("desk")}
            aria-label="Архив 2010 — на главный стол"
          >
            <span className="brand-seal">
              A<span>✦</span>
            </span>
            <span>
              <b>АРХИВ / 2010</b>
              <small>PRIVATE COLLECTION</small>
            </span>
          </button>
          <nav aria-label="Разделы архива">
            {navigation.map((item) => (
              <button
                key={item.id}
                className={section === item.id ? "nav-active" : ""}
                aria-current={section === item.id ? "page" : undefined}
                onClick={() => navigate(item.id)}
              >
                <Icon name={item.id} size={19} />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
          <div className="desk-tools">
            <button
              className={`icon-button ${audio.effects ? "tool-active" : ""}`}
              onClick={() => setAudioPanel(!audioPanel)}
              aria-expanded={audioPanel}
              aria-label="Настройки звука"
              title="Настройки звука"
            >
              <Icon name={audio.effects ? "sound" : "mute"} />
            </button>
          </div>
        </header>
        {audioPanel && (
          <aside className="audio-panel paper" aria-label="Настройки звука">
            <h2>Звуки стола</h2>
            <button onClick={audio.toggleEffects} aria-pressed={audio.effects}>
              <Icon name={audio.effects ? "sound" : "mute"} /> Бумага:{" "}
              {audio.effects ? "вкл." : "выкл."}
            </button>
            {audio.audioError && <p role="status">{audio.audioError}</p>}
          </aside>
        )}
        {audio.audioError && !audioPanel && (
          <p className="audio-error" role="status">
            {audio.audioError}
          </p>
        )}
        <main key={section} className={`workspace section-${section}`}>
          {section === "desk" ? (
            <div className="desk-layout">
              <section
                className="lore-stack folder enter"
                style={{ "--i": 0 } as CSSProperties}
              >
                <article className="lore-sheet paper">
                  <Paperclip />
                  <div className="lore-label">
                    <span>МАТЕРИАЛЫ / L–001</span>
                    <span>2010</span>
                  </div>
                  <Photo kind="city" className="hero-photo" />
                  <div className="lore-text">
                    <span className="eyebrow">Обзор ситуации</span>
                    <h1>
                      Мир после
                      <br />
                      импульса<span>.</span>
                    </h1>
                    <p>{lore[0].summary}</p>
                    <p>
                      В 2006 году всё изменилось. Сегодня необычные способности
                      остаются предметом слухов, а город продолжает жить своей
                      жизнью.
                    </p>
                    <button
                      className="text-button"
                      onClick={() => openDoc("world")}
                    >
                      Читать документ <Icon name="arrow" size={18} />
                    </button>
                  </div>
                  <div className="evidence-row">
                    <button
                      className="evidence"
                      onClick={() => openDoc("pulse")}
                    >
                      <span className="evidence-image">
                        <Icon name="notes" size={23} />
                      </span>
                      <span>
                        <small>L–003 / 2006</small>
                        <b>Инцидент</b>
                      </span>
                      <Icon name="arrow" size={17} />
                    </button>
                    <button
                      className="evidence"
                      onClick={() => openDoc("gene")}
                    >
                      <span className="evidence-image">
                        <svg
                          viewBox="0 0 24 24"
                          width="26"
                          height="26"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.3"
                        >
                          <path d="M6 2c0 10 12 10 12 20M18 2C18 12 6 12 6 22M8 5h8M8 19h8M10 9h4M10 15h4" />
                        </svg>
                      </span>
                      <span>
                        <small>L–002 / СПРАВКА</small>
                        <b>Особый ген</b>
                      </span>
                      <Icon name="arrow" size={17} />
                    </button>
                  </div>
                  <div className="coffee-ring" aria-hidden="true" />
                </article>
              </section>
              <section
                className="character-stack folder enter"
                style={{ "--i": 1 } as CSSProperties}
              >
                <div className="folder-tab">PERSONAL FILES</div>
                <div key={character.id} className="case-swap">
                  <Dossier
                    character={character}
                    onOpen={() => openCharacter(character.id)}
                    onAttachment={openDoc}
                  />
                </div>
              </section>
              <aside
                className="character-index enter"
                style={{ "--i": 2 } as CSSProperties}
              >
                <span className="index-heading">ЛИЧНОСТИ</span>
                {characters.map((item) => (
                  <button
                    key={item.id}
                    className={`character-thumb ${item.id === selected ? "selected" : ""}`}
                    onClick={() => selectCharacter(item.id)}
                    aria-pressed={item.id === selected}
                    title={item.name}
                  >
                    <Portrait character={item} small />
                    <span>{item.name}</span>
                  </button>
                ))}
                <button
                  className="all-cases"
                  onClick={() => navigate("characters")}
                >
                  Все дела <Icon name="arrow" size={14} />
                </button>
              </aside>
              <div
                className="desk-bottom enter"
                style={{ "--i": 3 } as CSSProperties}
              >
                <DeskNote onOpen={() => openDoc("n001")} />
                <button
                  className="loose-file"
                  onClick={() => openDoc("rumors")}
                >
                  <span>ВЫРЕЗКА / L–004</span>
                  <b>Городские легенды</b>
                  <small>Слухи. Форумы. Линчеватели.</small>
                  <Stamp>НА ПРОВЕРКЕ</Stamp>
                </button>
                <button
                  className="loose-photo"
                  onClick={() => openDoc("pulse")}
                  aria-label="Открыть материалы инцидента"
                >
                  <span className="loose-photo-inner">
                    <img
                      src={mediaUrl("collider")}
                      alt="Тоннель CERN, 2008"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                    <span>CERN / 2008</span>
                  </span>
                  <span>МАТЕРИАЛЫ ИНЦИДЕНТА →</span>
                </button>
              </div>
            </div>
          ) : (
            <section className="section-page">
              <div className="section-title paper">
                <span className="eyebrow">
                  PRIVATE COLLECTION / {section.toUpperCase()}
                </span>
                <h1>{navigation.find((x) => x.id === section)?.label}</h1>
                <p>
                  {section === "lore"
                    ? "Сведения о мире, его истории и необычных явлениях."
                    : section === "characters"
                      ? "Личные дела участников истории."
                      : section === "timeline"
                        ? "Хронология известных событий."
                        : "Рабочие материалы и записи."}
                </p>
                <button
                  className="text-button"
                  onClick={() => navigate("desk")}
                >
                  ← На стол
                </button>
              </div>
              {section === "lore" || section === "notes" ? (
                <div className="file-grid">
                  {(section === "lore" ? lore : notes).map((file, index) => (
                    <FileCard
                      key={file.id}
                      file={file}
                      index={index}
                      onOpen={() => openDoc(file.id)}
                    />
                  ))}
                </div>
              ) : section === "characters" ? (
                <div className="dossiers-grid">
                  {characters.map((item, index) => (
                    <div
                      className="folder enter"
                      key={item.id}
                      style={{ "--i": index } as CSSProperties}
                    >
                      <Dossier
                        character={item}
                        onOpen={() => openCharacter(item.id)}
                        onAttachment={openDoc}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <article className="timeline paper enter">
                  <Paperclip />
                  {timeline.map((item, index) => (
                    <div className="timeline-entry" key={index}>
                      <time>{item.date}</time>
                      <div>
                        <h2>{item.title}</h2>
                        <p>{item.text}</p>
                        {item.document && (
                          <button
                            className="text-button"
                            onClick={() => openDoc(item.document!)}
                          >
                            Открыть материал <Icon name="arrow" size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </article>
              )}
            </section>
          )}
        </main>
        <footer className="desk-footer">
          <span>FICTIONAL ARCHIVE · DND CAMPAIGN</span>
          <span>Данные пополняются по ходу истории.</span>
          <button onClick={() => setOpen({ kind: "credits" })}>
            Источники медиа ↗
          </button>
        </footer>
      </div>
      <img
        className="cup"
        src={`${import.meta.env.BASE_URL}media/desk-coffee.webp`}
        alt=""
        aria-hidden="true"
        draggable={false}
      />
      <img
        className="desk-pencil"
        src={`${import.meta.env.BASE_URL}media/desk-pencils.webp`}
        alt=""
        aria-hidden="true"
        draggable={false}
      />
      <dialog
        ref={dialog}
        className="file-dialog"
        onCancel={(e) => {
          e.preventDefault();
          closeFile();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeFile();
        }}
        aria-label="Открытый архивный документ"
      >
        <div
          className="dialog-paper paper"
          key={open?.kind === "credits" ? "credits" : open?.id}
        >
          <div className="dialog-toolbar">
            <span>PRIVATE ARCHIVE / 2010</span>
            <button
              className="icon-button"
              onClick={closeFile}
              aria-label="Закрыть документ"
              autoFocus
            >
              <Icon name="close" size={22} />
            </button>
          </div>
          {activeDoc && <DocumentContent file={activeDoc} />}
          {activeCharacter && (
            <Dossier
              character={activeCharacter}
              expanded
              onAttachment={openDoc}
            />
          )}
          {open?.kind === "credits" && (
            <article className="document-full">
              <h2>Источники материалов</h2>
              <p>
                Документальные фотографии и звуки используются в вымышленном
                мире кампании. Фотографии стилизованы при отображении средствами
                CSS.
              </p>
              {Object.values(media).map((item) => (
                <div className="credit" key={item.file}>
                  <a href={item.source} target="_blank" rel="noreferrer">
                    {item.credit}
                  </a>
                  <a href={item.licenseUrl} target="_blank" rel="noreferrer">
                    {item.license}
                  </a>
                </div>
              ))}
            </article>
          )}
        </div>
      </dialog>
    </div>
  );
}
