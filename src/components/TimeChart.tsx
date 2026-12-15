import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { Chart as ChartInstance } from 'chart.js'

type Row = {
  /** Prompt number, e.g. "01". */
  id: string
  task: string
  /** The model's own estimate in seconds, if it gave one. */
  estimate?: number
  /** Recorded duration in seconds. */
  recorded: number
}

type TimeChartProps = {
  rows: Row[]
  /** Optional label above the chart, in the same style as code titles. */
  title?: string
}

const INK = '#e5e7eb' // recorded: the measured value, near white
const MUTED = '#6b7280' // estimate: the model's claim, gray
const AXIS = '#9ca3af'
const GRID = 'rgb(255 255 255 / 0.08)'
const MONO = "'PP-Neue-Montreal', monospace"

/** 465 → "7 m 45 s", 40 → "40 s". */
function duration(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = Math.round(seconds % 60)
  if (m === 0) return `${s} s`
  return `${m} m ${String(s).padStart(2, '0')} s`
}

/**
 * A dumbbell chart for MDX: for each row, the model's estimate and the
 * recorded time on one shared time axis, joined by a thin line. Chart.js is
 * loaded on the client only, so the prerendered HTML carries the headline
 * figures and an empty canvas.
 */
export function TimeChart({ rows, title }: TimeChartProps) {
  const { t } = useTranslation()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const compared = rows.filter((row) => row.estimate !== undefined)
  const estimatedTotal = compared.reduce((sum, row) => sum + row.estimate!, 0)
  const recordedTotal = compared.reduce((sum, row) => sum + row.recorded, 0)
  const ratio = Math.round(recordedTotal / estimatedTotal)

  useEffect(() => {
    let chart: ChartInstance | undefined
    let cancelled = false

    async function draw() {
      const {
        Chart,
        BarController,
        BarElement,
        ScatterController,
        PointElement,
        LinearScale,
        CategoryScale,
        Tooltip,
        Legend,
      } = await import('chart.js')
      Chart.register(
        BarController,
        BarElement,
        ScatterController,
        PointElement,
        LinearScale,
        CategoryScale,
        Tooltip,
        Legend
      )
      // Canvas text can't fall back once drawn, so wait for the mono face.
      await document.fonts.ready
      if (cancelled || !canvasRef.current) return

      const labels = rows.map((row) => `${row.id}  ${row.task}`)
      const point = { pointRadius: 5, pointHoverRadius: 7, borderWidth: 0 }

      chart = new Chart(canvasRef.current, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              // The connecting line: a 2px floating bar from estimate to
              // recorded. Kept out of the legend and the tooltip.
              label: 'gap',
              data: rows.map((row) =>
                row.estimate === undefined ? null : [row.estimate, row.recorded]
              ) as unknown as number[],
              backgroundColor: 'rgb(255 255 255 / 0.25)',
              barThickness: 2,
            },
            {
              type: 'scatter',
              label: t('journal.chart.estimate'),
              data: rows.flatMap((row, i) =>
                row.estimate === undefined
                  ? []
                  : [{ x: row.estimate, y: labels[i] }]
              ) as never,
              backgroundColor: MUTED,
              ...point,
            },
            {
              type: 'scatter',
              label: t('journal.chart.recordedLabel'),
              data: rows.map((row, i) => ({
                x: row.recorded,
                y: labels[i],
              })) as never,
              backgroundColor: INK,
              ...point,
            },
          ],
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          animation: false,
          interaction: { mode: 'y', intersect: false },
          scales: {
            x: {
              min: 0,
              max: 15 * 60,
              grid: { color: GRID },
              border: { display: false },
              ticks: {
                stepSize: 180,
                color: AXIS,
                font: { family: MONO, size: 11 },
                callback: (value) => `${Number(value) / 60} min`,
              },
            },
            y: {
              type: 'category',
              labels,
              grid: { display: false },
              border: { color: GRID },
              ticks: { color: AXIS, font: { family: MONO, size: 11 } },
            },
          },
          plugins: {
            legend: {
              position: 'top',
              align: 'start',
              labels: {
                color: AXIS,
                font: { family: MONO, size: 11 },
                usePointStyle: true,
                pointStyle: 'circle',
                boxWidth: 6,
                boxHeight: 6,
                filter: (item) => item.text !== 'gap',
              },
            },
            tooltip: {
              backgroundColor: '#111',
              borderColor: 'rgb(255 255 255 / 0.15)',
              borderWidth: 1,
              titleColor: INK,
              bodyColor: AXIS,
              titleFont: { family: MONO, size: 11 },
              bodyFont: { family: MONO, size: 11 },
              padding: 10,
              filter: (item) => item.dataset.label !== 'gap',
              callbacks: {
                label: (item) =>
                  `${item.dataset.label}: ${duration((item.raw as { x: number }).x)}`,
              },
            },
          },
        },
      })
    }

    draw()
    return () => {
      cancelled = true
      chart?.destroy()
    }
  }, [rows, t])

  return (
    <figure className="my-8">
      {title && (
        <figcaption className="font-pp-neue-montreal mb-3 text-xs tracking-wide text-gray-500 uppercase">
          {title}
        </figcaption>
      )}
      <p className="mb-4 flex flex-wrap items-baseline gap-x-6 gap-y-1">
        <span>
          <span className="font-syne-variable text-3xl font-semibold text-gray-500">
            {duration(estimatedTotal)}
          </span>{' '}
          <span className="font-pp-neue-montreal text-xs text-gray-500">
            {t('journal.chart.estimated')}
          </span>
        </span>
        <span>
          <span className="font-syne-variable text-3xl font-semibold text-gray-200">
            {duration(recordedTotal)}
          </span>{' '}
          <span className="font-pp-neue-montreal text-xs text-gray-500">
            {compared.length === rows.length
              ? t('journal.chart.recorded')
              : t('journal.chart.recordedSame', { count: compared.length })}
            , {t('journal.chart.longer', { ratio })}
          </span>
        </span>
      </p>
      <div className="relative h-[340px]">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={t('journal.chart.aria', {
            count: rows.length,
            estimated: duration(estimatedTotal),
            recorded: duration(recordedTotal),
          })}
        />
      </div>
      {/* The exact values, for screen readers and touch screens, where the
          hover tooltip isn't available. */}
      <details className="chart-numbers mt-4">
        <summary className="font-pp-neue-montreal cursor-pointer text-xs tracking-wide text-gray-500 uppercase transition-colors duration-300 hover:text-white">
          {t('journal.chart.showNumbers')}
        </summary>
        <table className="mt-3 w-full border-collapse text-sm">
          <thead>
            <tr className="font-pp-neue-montreal text-left text-xs tracking-wide text-gray-500 uppercase">
              <th className="border-b border-white/20 px-4 py-2 font-normal">
                #
              </th>
              <th className="border-b border-white/20 px-4 py-2 font-normal">
                {t('journal.chart.task')}
              </th>
              <th className="border-b border-white/20 px-4 py-2 text-right font-normal">
                {t('journal.chart.estimateCol')}
              </th>
              <th className="border-b border-white/20 px-4 py-2 text-right font-normal">
                {t('journal.chart.recordedLabel')}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="border-b border-white/10 px-4 py-2">{row.id}</td>
                <td className="border-b border-white/10 px-4 py-2">
                  {row.task}
                </td>
                <td className="border-b border-white/10 px-4 py-2 text-right text-gray-500">
                  {row.estimate === undefined ? '—' : duration(row.estimate)}
                </td>
                <td className="border-b border-white/10 px-4 py-2 text-right">
                  {duration(row.recorded)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}
