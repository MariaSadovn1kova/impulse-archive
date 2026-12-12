import { useState } from "react";
import type { ReactNode } from "react";
import { media, mediaUrl } from "../data/media";
import { documents } from "../data/archive";
import type { Character, DocumentFile } from "../data/archive";
export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    desk: (
      <>
        <path d="M3 11 12 3l9 8v10H3z" />
        <path d="M9 21v-7h6v7" />
      </>
    ),
    lore: (
      <>
        <path d="M3 5h6c2 0 3 2 3 2s1-2 3-2h6v14h-6c-2 0-3 2-3 2s-1-2-3-2H3z" />
        <path d="M12 7v14" />
      </>
    ),
    characters: (
      <>
        <circle cx="9" cy="7" r="3" />
        <path d="M2 21v-4a7 7 0 0 1 14 0v4zM17 4a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 5v3" />
      </>
    ),
    timeline: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M7 3v4M17 3v4M3 10h18M7 14h2M12 14h2M7 17h2M12 17h2" />
      </>
    ),
    notes: (
      <>
        <path d="M5 3h14v13l-5 5H5zM14 21v-5h5M8 8h8M8 12h8" />
      </>
    ),
    sound: (
      <>
        <path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" />
      </>
    ),
    mute: (
      <>
        <path d="M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6-5 6" />
      </>
    ),
    lamp: (
      <>
        <path d="M7 3h10l4 11H3zM12 14v7M7 21h10" />
      </>
    ),
    arrow: (
      <>
        <path d="M4 12h16m-6-6 6 6-6 6" />
      </>
    ),
    close: <path d="m5 5 14 14M19 5 5 19" />,
    clip: (
      <path d="m8 16 7-8a3 3 0 0 1 4 4l-9 9a5 5 0 0 1-7-7L14 3a3 3 0 0 1 4 4L8 17" />
    ),
  };
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name] || paths.notes}
    </svg>
  );
}
export function Paperclip() {
  return <span className="paperclip" aria-hidden="true" />;
}
export function Stamp({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <span className={`stamp ${className}`}>{children}</span>;
}
export function Photo({
  kind,
  className = "",
}: {
  kind: "city" | "collider";
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <figure className={`photo ${className}`}>
      <div className="photo-image">
        {failed ? (
          <div className="photo-fallback">
            <Icon name="notes" size={32} />
            <span>Фотоматериал недоступен</span>
          </div>
        ) : (
          <img
            src={mediaUrl(kind)}
            alt={
              kind === "city"
                ? "Улица Нью-Йорка, 2008 год"
                : "Тоннель Большого адронного коллайдера, 2008 год"
            }
            onError={() => setFailed(true)}
          />
        )}
      </div>
      <figcaption>
        {kind === "city" ? "Нью-Йорк / 23.10.2008" : "CERN / 2008"}{" "}
        <a
          href={media[kind].source}
          target="_blank"
          rel="noreferrer"
          aria-label="Источник фотографии"
        >
          ↗
        </a>
      </figcaption>
    </figure>
  );
}
export function Portrait({
  character,
  small = false,
}: {
  character: Character;
  small?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const missing = !character.portrait || failed;

  return (
    <figure
      className={`portrait${small ? " portrait-small" : ""}${missing ? " portrait-missing" : ""}`}
    >
      <div className="portrait-inner">
        {missing ? (
          <svg
            viewBox="0 0 120 120"
            role="img"
            aria-label="Нет фотографии"
            className="portrait-placeholder"
          >
            <circle cx="60" cy="42" r="25" fill="currentColor" />
            <path
              d="M11 120V99C11 84 31 75 60 75S109 84 109 99V120Z"
              fill="currentColor"
            />
          </svg>
        ) : (
          <img
            src={character.portrait}
            alt={character.name}
            onError={() => setFailed(true)}
          />
        )}
      </div>
      <figcaption>
        {missing ? `SUBJECT ${character.id}` : `SUBJECT / ${character.id}`}
      </figcaption>
    </figure>
  );
}
export function Dossier({
  character,
  onOpen,
  onAttachment,
  expanded = false,
}: {
  character: Character;
  onOpen?: () => void;
  onAttachment: (id: string) => void;
  expanded?: boolean;
}) {
  return (
    <article className={`dossier paper ${expanded ? "dossier-expanded" : ""}`}>
      <Paperclip />
      <div className="dossier-heading">
        <div>
          <span className="eyebrow">PRIVATE RECORD / NY</span>
          <h2>ЛИЧНОЕ ДЕЛО</h2>
        </div>
        <span className="case-id">№ {character.id}</span>
      </div>
      <div className="dossier-body">
        <div className="identity">
          <Portrait key={character.id} character={character} />
          <dl>
            <div>
              <dt>Имя / обозначение</dt>
              <dd>{character.name}</dd>
            </div>
            <div>
              <dt>Возраст</dt>
              <dd>{character.age}</dd>
            </div>
            <div>
              <dt>Место проживания</dt>
              <dd>{character.residence}</dd>
            </div>
            <div>
              <dt>Статус</dt>
              <dd>{character.role}</dd>
            </div>
          </dl>
        </div>
        <div className="record-section">
          <h3>Способность / ability</h3>
          <p className="ability">{character.ability}</p>
        </div>
        <div className="record-section">
          <h3>Биография / background</h3>
          <p>{character.biography}</p>
        </div>
        {expanded && (
          <div className="record-section">
            <h3>Особые отметки</h3>
            <p>{character.notes}</p>
          </div>
        )}
        <div className="record-section attachments">
          <h3>Приложения</h3>
          {character.attachments.length ? (
            character.attachments.map((id) => (
              <button
                key={id}
                className="attachment-link"
                onClick={() => onAttachment(id)}
              >
                <Icon name="clip" size={15} />{" "}
                {documents.find((file) => file.id === id)?.title || id}{" "}
                <Icon name="arrow" size={14} />
              </button>
            ))
          ) : (
            <p className="muted">Материалов пока нет.</p>
          )}
        </div>
      </div>
      <div className="dossier-footer">
        <span>FILE STATUS: INCOMPLETE</span>
        <Stamp>НАБЛЮДЕНИЕ</Stamp>
      </div>
      {onOpen && (
        <button className="text-button open-case" onClick={onOpen}>
          Открыть дело <Icon name="arrow" size={17} />
        </button>
      )}
    </article>
  );
}
export function DocumentContent({ file }: { file: DocumentFile }) {
  return (
    <article className="document-full">
      <div className="document-meta">
        <span>
          {file.code} / {file.type}
        </span>
        <span>{file.date}</span>
      </div>
      <h2>{file.title}</h2>
      <p className="document-lead">{file.summary}</p>
      {file.image && <Photo kind={file.image} className="document-photo" />}
      {file.paragraphs.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
      <div className="document-end">
        <Stamp>АРХИВ</Stamp>
        <span>END OF FILE / {file.code}</span>
      </div>
    </article>
  );
}
