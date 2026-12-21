import { Fragment, type ReactNode } from "react";

/**
 * Texto con marcas simples editables desde el panel:
 *   [[palabra]]  resalta con el color de acento
 *   **palabra**  negrita
 *   salto de línea -> <br />
 * Se construye con elementos React, sin HTML crudo, así que no hay riesgo de inyección.
 */
export default function RichText({ text, accentClassName = "" }: { text: string; accentClassName?: string }) {
  if (!text) return null;
  const lines = text.split("\n");

  const renderInline = (line: string, lineIndex: number): ReactNode[] => {
    const nodes: ReactNode[] = [];
    const pattern = /\[\[(.+?)\]\]|\*\*(.+?)\*\*/g;
    let last = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(line))) {
      if (match.index > last) nodes.push(line.slice(last, match.index));
      if (match[1] !== undefined) {
        nodes.push(
          <span key={`${lineIndex}-${match.index}`} className={`cms-accent italic font-serif text-accent ${accentClassName}`}>
            {match[1]}
          </span>,
        );
      } else {
        nodes.push(<strong key={`${lineIndex}-${match.index}`}>{match[2]}</strong>);
      }
      last = match.index + match[0].length;
    }
    if (last < line.length) nodes.push(line.slice(last));
    return nodes;
  };

  return (
    <>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {renderInline(line, i)}
        </Fragment>
      ))}
    </>
  );
}
