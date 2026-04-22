'use client';

import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Measurement } from '@/types';

type MetricOption = {
  key:
    | 'ph'
    | 'turbidity'
    | 'permanganateOxid'
    | 'mineralization'
    | 'salinity'
    | 'hardness'
    | 'calcium'
    | 'magnesium'
    | 'chlorides'
    | 'sulfates'
    | 'hydrocarbonates'
    | 'potassiumSodium'
    | 'overgrowthPercent';
  label: string;
};

const metricOptions: MetricOption[] = [
  { key: 'ph', label: 'pH' },
  { key: 'turbidity', label: 'turbidity' },
  { key: 'permanganateOxid', label: 'Permanganate oxidation' },
  { key: 'mineralization', label: 'Mineralization' },
  { key: 'salinity', label: 'Salinity' },
  { key: 'hardness', label: 'Hardness' },
  { key: 'calcium', label: 'Calcium' },
  { key: 'magnesium', label: 'Magnesium' },
  { key: 'chlorides', label: 'Chlorides' },
  { key: 'sulfates', label: 'Sulfates' },
  { key: 'hydrocarbonates', label: 'Hydrocarbonates' },
  { key: 'potassiumSodium', label: 'Potassium + Sodium' },
  { key: 'overgrowthPercent', label: 'Overgrowth percent' },
];

type Props = {
  measurements: Measurement[];
};

function getColorByPercent(percent: number) {
  if (percent >= 80) return '#cc2f4c';
  if (percent >= 50) return '#ddcba8';
  return '#1b3f78';
}

export function WaterQualityChart({ measurements }: Props) {
  const [selectedMetric, setSelectedMetric] =
    useState<MetricOption['key']>('ph');

  const currentMetric = useMemo(
    () => metricOptions.find((m) => m.key === selectedMetric) ?? metricOptions[0],
    [selectedMetric],
  );

  const data = useMemo(() => {
    const prepared = [...measurements]
      .filter((item) => item.recordDate)
      .sort(
        (a, b) =>
          new Date(a.recordDate ?? '').getTime() -
          new Date(b.recordDate ?? '').getTime(),
      )
      .map((item) => ({
        date: item.recordDate
          ? new Date(item.recordDate).toLocaleDateString('ru-RU')
          : '—',
        value: item[selectedMetric] ?? null,
      }))
      .filter(
        (item): item is { date: string; value: number } =>
          item.value !== null && typeof item.value === 'number',
      );

    if (!prepared.length) return [];

    const maxValue = Math.max(...prepared.map((item) => item.value), 1);

    return prepared.map((item) => ({
      ...item,
      percent: (item.value / maxValue) * 100,
    }));
  }, [measurements, selectedMetric]);

  if (!measurements.length) {
    return <div className="muted">Нет данных для графика.</div>;
  }

  return (
    <div className="stack">
      <div className="chart-controls">
        <strong>Chart parameter:</strong>

        <select
          value={selectedMetric}
          onChange={(e) =>
            setSelectedMetric(e.target.value as MetricOption['key'])
          }
          className="chart-select"
        >
          {metricOptions.map((option) => (
            <option key={option.key} value={option.key}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {!data.length ? (
        <div className="muted">
          Нет числовых данных для параметра: {currentMetric.label}
        </div>
      ) : (
        <>
          <div className="chart-legend">
            <div className="chart-legend-item">
              <span className="chart-legend-color low" />
              <span>Below 50%</span>
            </div>

            <div className="chart-legend-item">
              <span className="chart-legend-color mid" />
              <span>50–79.99%</span>
            </div>

            <div className="chart-legend-item">
              <span className="chart-legend-color high" />
              <span>80–100%</span>
            </div>
          </div>

          <div className="chart-container">
            <ResponsiveContainer>
              <BarChart data={data}>
                <CartesianGrid stroke="#c9b38c" strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fill: '#102750', fontSize: 12 }} />
                <YAxis tick={{ fill: '#102750', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #c9b38c',
                    backgroundColor: '#f7f1e6',
                  }}
                  formatter={(value: number, _name, props) => {
                    const payload = props?.payload as
                      | { percent?: number }
                      | undefined;

                    return [
                      `${value} (${payload?.percent?.toFixed(1) ?? '0'}%)`,
                      currentMetric.label,
                    ];
                  }}
                />
                <Legend wrapperStyle={{ color: '#102750' }} />
                <Bar dataKey="value" name={currentMetric.label}>
                  {data.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={getColorByPercent(entry.percent)}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}