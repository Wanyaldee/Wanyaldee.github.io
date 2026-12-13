import type { Connection } from '../content/types.ts'
import { ArrowLink } from './ArrowLink.tsx'

type Props = {
  connection: Connection
  /** 見出しの前につける語（'Next'、'Now' など） */
  prefix: string
}

export function ConnectionSection({ connection, prefix }: Props) {
  return (
    <section aria-labelledby={`${connection.id}-title`}>
      <h4
        id={`${connection.id}-title`}
        className="font-display text-lg text-orange-text italic"
      >
        {prefix} — {connection.title}
      </h4>
      <p className="mt-2 text-sm leading-loose text-ink-sub">
        {connection.body}
      </p>
      <ul className="mt-6 space-y-1">
        {connection.links.map((link) => (
          <li key={link.href}>
            <ArrowLink link={link} />
          </li>
        ))}
      </ul>
    </section>
  )
}
