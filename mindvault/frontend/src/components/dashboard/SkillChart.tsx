import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

type Props = {
  dataMap: Record<string, number>
  maxBars?: number
}

export default function SkillChart({ dataMap, maxBars = 10 }: Props) {
  const entries = Object.entries(dataMap || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxBars)

  const data = {
    labels: entries.map(([k]) => k),
    datasets: [
      {
        label: 'Skills',
        data: entries.map(([, v]) => v),
        backgroundColor: 'rgba(59,130,246,0.6)', // blue-500
      },
    ],
  }

  const options: any = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: { display: false },
    },
    scales: {
      x: { ticks: { color: '#374151' } },
      y: { beginAtZero: true, ticks: { color: '#374151', precision: 0 } },
    },
  }

  return <Bar data={data} options={options} />
}
