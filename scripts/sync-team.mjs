import { readFile, writeFile } from 'node:fs/promises'

const agentPackage = new URL('../../core/packages/agent/', import.meta.url)
const snapshot = new URL('../content/team.json', import.meta.url)
const read = path => readFile(new URL(path, agentPackage), 'utf8')

let roster
try {
  roster = JSON.parse(await read('team.json'))
} catch (error) {
  if (error.code !== 'ENOENT') throw error
  await readFile(snapshot)
  console.log('Using the checked-in Core team snapshot.')
  process.exit(0)
}

const ids = new Set()
const team = await Promise.all(roster.map(async agent => {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(agent.id) || ids.has(agent.id)) {
    throw new Error(`Invalid or duplicate Core agent ID: ${agent.id}`)
  }
  ids.add(agent.id)
  if (!/^(?:[\w-]+\/)+SKILL\.md$/.test(agent.skill)) {
    throw new Error(`Invalid Core skill path for ${agent.id}: ${agent.skill}`)
  }
  return { ...agent, skillCode: await read(agent.skill) }
}))

await writeFile(snapshot, JSON.stringify(team, null, 2) + '\n')
console.log(`Synced ${team.length} Core agents and their skills.`)
