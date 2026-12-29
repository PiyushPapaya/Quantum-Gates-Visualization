import katex from 'katex';
import 'katex/dist/katex.min.css';

// Loaded on demand, because KaTeX is large
export default function Formula({ lines }) {
  return lines.map((line) => (
    <div
      key={line}
      className="overflow-x-auto overflow-y-hidden py-1"
      dangerouslySetInnerHTML={{ __html: katex.renderToString(line, { displayMode: true }) }}
    />
  ));
}
