import { Fragment } from 'react'

type FlowProps = {
  /** Labels from top to bottom. */
  steps: string[]
  /** Optional label above the diagram, in the same style as code titles. */
  title?: string
  /**
   * `sequence` joins steps with a line: one thing passes to the next.
   * `sum` joins them with a plus: layers that add up to a whole.
   */
  variant?: 'sequence' | 'sum'
}

/** A thin downward arrow with an open head, drawn to match the box borders. */
function Arrow() {
  return (
    <svg
      width="10"
      height="22"
      viewBox="0 0 10 22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      className="my-0.5 text-white/35"
    >
      <path d="M5 0 V21 M1 17 L5 21 L9 17" />
    </svg>
  )
}

/**
 * A small vertical diagram for MDX, for chains like
 * "VS Code → Cline → Ollama → model" that would otherwise be drawn with
 * arrows inside a code block.
 */
export function Flow({ steps, title, variant = 'sequence' }: FlowProps) {
  const List = variant === 'sequence' ? 'ol' : 'ul'

  return (
    <figure className="my-12 flex flex-col items-center">
      {title && (
        <figcaption className="font-pp-neue-montreal mb-4 text-xs tracking-wide text-gray-500 lowercase">
          {title}
        </figcaption>
      )}
      <List aria-label={title} className="flex flex-col items-center">
        {steps.map((step, i) => (
          <Fragment key={step}>
            {i > 0 && (
              <li aria-hidden="true" className="flex justify-center">
                {variant === 'sequence' ? (
                  <Arrow />
                ) : (
                  <span className="font-pp-neue-montreal py-0.5 text-xs text-gray-500">
                    +
                  </span>
                )}
              </li>
            )}
            <li className="font-pp-neue-montreal border border-white/15 bg-[#08090a] px-4 py-2.5 text-sm">
              {step}
            </li>
          </Fragment>
        ))}
      </List>
    </figure>
  )
}
