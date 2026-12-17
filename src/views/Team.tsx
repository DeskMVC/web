import { ArrowRight, ExternalLink, Plus } from 'lucide-react'
import team from '../../content/team.json'
import forrestPortrait from '../assets/forrest-lyman.webp?url'
import { CodeBlock } from '../components/CodeBlock'
import './Team.css'

export { team }

type Agent = (typeof team)[number]

export const people = [
  {
    id: 'forrest-lyman',
    name: 'Forrest Lyman',
    role: 'Founder / Agent Wrangler',
    portrait: forrestPortrait,
    blurb: 'Senior AI Engineer at NVIDIA, longtime open-source developer, and creator of DeskMVC. Exploring how AI is changing the way we design, build, and maintain software.',
    bio: 'Forrest Lyman is the creator of DeskMVC and a Senior AI Engineer at NVIDIA. With nearly 30 years of software development experience, his interests include open source, software architecture, and the evolution of AI-assisted engineering. He is particularly interested in making established engineering principles more accessible through modern development tools.',
  },
]

type Person = (typeof people)[number]

const avatars = import.meta.glob<string>('../assets/team/*.webp', {
  eager: true, import: 'default', query: '?url',
})

function AgentAvatar({ agent }: { agent: Agent }) {
  const portrait = avatars[`../assets/team/${agent.id}.webp`]
  return portrait
    ? <img className="agent-avatar" src={portrait} alt="" />
    : <span className="agent-avatar" aria-hidden="true">{agent.name.charAt(0)}</span>
}

export function Team() {
  return <div className="home">
    <section className="site-container examples-page team-page" aria-labelledby="team-title">
      <h1 id="team-title">Team</h1>
      <section className="team-section" aria-labelledby="team-agents">
        <h2 id="team-agents">Agents</h2>
        <p>Our specialist agents develop and maintain DeskMVC. They work on the core framework and plugins, test changes, review security, and keep the documentation and examples current. They also help users troubleshoot and turn community feedback into contribution drafts. Each agent has a skill file that defines its responsibilities and how it approaches its work.</p>
        <ul className="team-grid" role="list">
          {team.map(agent => <li key={agent.id}>
            <a className="team-card" href={`/team/${agent.id}`}>
              <div className="agent-heading">
                <AgentAvatar agent={agent} />
                <div>
                  <h3>{agent.name}</h3>
                  <p className="agent-role">{agent.role}</p>
                </div>
              </div>
              <p>{agent.description}</p>
            </a>
          </li>)}
        </ul>
      </section>
      <section className="team-section" aria-labelledby="team-people">
        <h2 id="team-people">People</h2>
        <p>Our human contributors shape the direction of DeskMVC. They bring ideas, experience, and judgment to the project, helping identify what to build, how it should work, and where it can improve. You don't need to write code to contribute. Testing applications, suggesting features, reviewing documentation, and sharing your experience are all valuable contributions.</p>
        <ul className="team-grid" role="list">
          {people.map(person => <li key={person.id}>
            <a className="team-card" href={`/team/${person.id}`}>
              <div className="agent-heading">
                <img className="agent-avatar" src={person.portrait} alt="" />
                <div>
                  <h3>{person.name}</h3>
                  <p className="agent-role">{person.role}</p>
                </div>
              </div>
              <p>{person.blurb}</p>
            </a>
          </li>)}
          <li className="team-card">
            <div className="agent-heading">
              <span className="agent-avatar" aria-hidden="true"><Plus size={22} /></span>
              <h3>Add yourself</h3>
            </div>
            <p>Help shape DeskMVC. Pitch a plugin, improve a guide, or help track down a bug.</p>
            <button className="contributor-primary team-join" type="button" data-open-sign-in>
              Join the team <ArrowRight size={15} aria-hidden="true" />
            </button>
          </li>
        </ul>
      </section>
    </section>
  </div>
}

export function PersonDetail({ person }: { person: Person }) {
  return <div className="home">
    <article className="site-container examples-page team-page person-detail" aria-labelledby="person-title">
      <a className="docs-back" href="/team#team-people">All team members</a>
      <header className="agent-heading">
        <img className="agent-avatar" src={person.portrait} alt="" />
        <div>
          <h1 id="person-title">{person.name}</h1>
          <p className="agent-role">{person.role}</p>
        </div>
      </header>
      <p className="person-bio">{person.bio}</p>
    </article>
  </div>
}

export function AgentDetail({ agent }: { agent: Agent }) {
  const source = `https://github.com/DeskMVC/core/blob/main/packages/agent/${agent.skill}`

  return <div className="home">
    <article className="site-container examples-page team-page agent-detail" aria-labelledby="agent-title">
      <header>
        <a className="docs-back" href="/team">All team members</a>
        <div className="agent-heading">
          <AgentAvatar agent={agent} />
          <div>
            <h1 id="agent-title">{agent.name}</h1>
            <p className="agent-role">{agent.role}</p>
          </div>
        </div>
        <p className="agent-description">{agent.description}</p>
      </header>
      <div className="agent-facts">
        <section aria-labelledby="agent-responsibilities">
          <h2 id="agent-responsibilities">Responsibilities</h2>
          <ul>
            {agent.responsibilities.map(item => <li key={item}>{item}</li>)}
          </ul>
        </section>
        <section aria-labelledby="agent-inspiration">
          <h2 id="agent-inspiration">Inspiration</h2>
          <p><strong>{agent.inspiration.name}</strong> ({agent.inspiration.years})</p>
          <p>{agent.inspiration.description}</p>
        </section>
      </div>
      <section aria-labelledby="agent-skill">
        <div className="agent-skill-heading">
          <h2 id="agent-skill"><code>SKILL.md</code></h2>
          <a className="project-action primary-project-action" href={source}>
            View on GitHub <ExternalLink size={15} aria-hidden="true" />
          </a>
        </div>
        <CodeBlock code={agent.skillCode} language="markdown" />
      </section>
    </article>
  </div>
}
