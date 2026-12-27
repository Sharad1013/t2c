// Shows the bot's answer with bold text, numbered steps and bullet points.
// Everything is rendered as React text, so an answer can never inject HTML.

function renderBold(text) {
  // odd parts are the ones that were between ** and **
  return text
    .split(/\*\*(.+?)\*\*/g)
    .map((part, index) =>
      index % 2 === 1 ? (
        <strong key={index} className="font-semibold text-white">
          {part}
        </strong>
      ) : (
        part.replaceAll('**', '')
      )
    )
}

function splitLines(text) {
  // the AI sometimes writes "... 1. Do this 2. Do that" on a single line
  const stepsOnOneLine = !/\n\s*\d+\.\s/.test(text) && /(^|\s)1\.\s.+\s2\.\s/.test(text)
  const spaced = stepsOnOneLine ? text.replace(/\s+(?=\d+\.\s+[*A-Z])/g, '\n') : text
  return spaced.split('\n').filter((line) => line.trim())
}

export default function FormattedText({ text }) {
  return (
    <div className="space-y-3 leading-relaxed">
      {splitLines(text).map((line, index) => {
        const step = line.match(/^\s*(\d+)\.\s+(.*)$/)
        if (step) {
          return (
            <div key={index} className="flex gap-2.5">
              <span className="shrink-0 font-semibold tabular-nums text-t2c-400">{step[1]}.</span>
              <p className="min-w-0">{renderBold(step[2])}</p>
            </div>
          )
        }

        const bullet = line.match(/^(\s*)[-*•]\s+(.*)$/)
        if (bullet) {
          return (
            <div key={index} className={`-mt-1.5 flex gap-2.5 ${bullet[1] ? 'ml-6' : ''}`}>
              <span className="shrink-0 text-t2c-400">•</span>
              <p className="min-w-0">{renderBold(bullet[2])}</p>
            </div>
          )
        }

        return <p key={index}>{renderBold(line)}</p>
      })}
    </div>
  )
}
