import { useId, type ComponentProps, type ReactNode } from 'react'
import { CodeBlock } from './CodeBlock'

type ExampleSectionProps = {
  title: string
  children: ReactNode
  screenshot?: ReactNode
  snippet?: ComponentProps<typeof CodeBlock>
  headingLevel?: 1 | 2
  headingId?: string
}

export function ExampleSection({
  title,
  children,
  screenshot,
  snippet,
  headingLevel = 2,
  headingId,
}: ExampleSectionProps) {
  const generatedId = useId()
  const id = headingId ?? generatedId
  const Heading = headingLevel === 1 ? 'h1' : 'h2'

  return <section className="example-section" aria-labelledby={id}>
    <Heading id={id}>{title}</Heading>
    {children}
    {screenshot}
    {snippet && <CodeBlock {...snippet} />}
  </section>
}
