import registry from '../../content/ui-registry.json'

type ReactProperty = {
  name: string
  type: string
  required: boolean
  default: string | null
  allowedValues?: (string | boolean | number)[]
}

type ReactComponentReference = {
  name: string
  category: string
  description: string
  composition: string
  example: string
  properties: ReactProperty[]
  packageName: string
}

const chartTypes = [
  ['LineChart', 'line', 'Show how a measurement changes over time.', ['January', 'February', 'March'], [18, 24, 30]],
  ['BarChart', 'bar', 'Compare values across discrete categories.', ['Design', 'Support', 'Engineering'], [12, 19, 25]],
  ['PieChart', 'pie', 'Show how a small set of categories contributes to a total.', ['Email', 'Chat', 'Phone'], [24, 16, 8]],
  ['DoughnutChart', 'doughnut', 'Show proportions in a compact dashboard card.', ['Open', 'Resolved'], [12, 36]],
] as const

const charts: ReactComponentReference[] = chartTypes.map(([name, type, description, labels, values]) => ({
  name,
  category: 'Charts',
  packageName: '@deskmvc/ui-charts',
  description,
  composition: 'Render the chart in a themed React view. Provide a short accessible label and a summary of the values. Aggregate data before passing it as props to the chart.',
  example: `import { ${name} } from "@deskmvc/ui-charts";

export function DashboardChart() {
  return (
    <${name}
      label="Ticket counts"
      description={${JSON.stringify(labels.map((label, index) => `${label}: ${values[index]}`).join(', '))}}
      height={240}
      data={{
        labels: ${JSON.stringify(labels)},
        datasets: [{ label: "Tickets", data: ${JSON.stringify(values)} }],
      }}
    />
  );
}`,
  properties: [
    { name: 'data', type: `ChartData<"${type}">`, required: true, default: null },
    { name: 'options', type: `ChartOptions<"${type}">`, required: false, default: null },
    { name: 'label', type: 'string', required: true, default: null },
    { name: 'description', type: 'ReactNode', required: false, default: null },
    { name: 'height', type: 'number | string', required: false, default: '280' },
    { name: 'className', type: 'string', required: false, default: null },
  ],
}))

const components: ReactComponentReference[] = [
  ...registry.components.map(component => ({ ...component, packageName: registry.package })),
  ...charts,
]

export const uiComponents = components.map(component => ({
  ...component,
  slug: component.name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase(),
}))
