import React, { useEffect, useState } from 'react';
import { LayoutChangeEvent, Pressable, ScrollView, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg';

import { COLORS } from '@/constants/theme';
import { formatCompactIDR, formatIDR } from '@/lib/format';
import {
  REVENUE_PERIOD_OPTIONS,
  RevenuePeriod,
  RevenuePoint,
} from '@/types/dashboard';

interface RevenueChartCardProps {
  period: RevenuePeriod;
  onChangePeriod: (period: RevenuePeriod) => void;
  series: RevenuePoint[];
  hideTitle?: boolean;
}

interface PlotPoint {
  x: number;
  y: number;
  data: RevenuePoint;
}

function buildSmoothPath(points: PlotPoint[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i];
    const next = points[i + 1];
    const midX = (curr.x + next.x) / 2;
    d += ` C ${midX} ${curr.y}, ${midX} ${next.y}, ${next.x} ${next.y}`;
  }
  return d;
}

export function RevenueChartCard({
  period,
  onChangePeriod,
  series,
  hideTitle = false,
}: RevenueChartCardProps) {
  const [chartWidth, setChartWidth] = useState(290);
  const [selectedIndex, setSelectedIndex] = useState(Math.max(0, series.length - 1));

  useEffect(() => {
    setSelectedIndex(Math.max(0, series.length - 1));
  }, [series]);

  const safeIndex = Math.min(selectedIndex, Math.max(0, series.length - 1));
  const activePoint = series[safeIndex];

  const chartHeight = 144;
  const padLeft = 10;
  const padRight = 12;
  const padTop = 16;
  const padBottom = 16;
  const innerWidth = Math.max(120, chartWidth - padLeft - padRight);
  const innerHeight = chartHeight - padTop - padBottom;

  const maxAmount = Math.max(...series.map((p) => p.amount), 100_000);
  const niceMax = Math.ceil(maxAmount / 500_000) * 500_000;

  const plotPoints: PlotPoint[] = series.map((item, idx) => {
    const ratioX = series.length <= 1 ? 0.5 : idx / (series.length - 1);
    const ratioY = Math.max(0, Math.min(1, item.amount / niceMax));
    return {
      x: padLeft + ratioX * innerWidth,
      y: padTop + (1 - ratioY) * innerHeight,
      data: item,
    };
  });

  const linePath = buildSmoothPath(plotPoints);
  const baselineY = padTop + innerHeight;
  const areaPath =
    plotPoints.length > 0
      ? `${linePath} L ${plotPoints[plotPoints.length - 1].x} ${baselineY} L ${plotPoints[0].x} ${baselineY} Z`
      : '';

  const handleLayout = (e: LayoutChangeEvent) => {
    const width = Math.round(e.nativeEvent.layout.width);
    if (width > 0 && width !== chartWidth) {
      setChartWidth(width);
    }
  };

  return (
    <View className="rounded-[24px] border border-borderSubtle bg-surface p-5">
      {/* Header & Active Node Readout */}
      <View className="flex-row items-start justify-between gap-2">
        <View>
          {!hideTitle ? (
            <Text className="font-semibold text-[16px] text-textPrimary">
              Grafik Pendapatan
            </Text>
          ) : null}
          <Text
            className={`${hideTitle ? '' : 'mt-0.5 '}font-sans text-[12px] text-textSecondary`}
          >
            {activePoint ? activePoint.fullDateLabel : 'Tidak ada data'}
          </Text>
        </View>

        <View className="items-end">
          <Text
            style={{ fontVariant: ['tabular-nums'] }}
            className="font-bold text-[16px] text-brand"
          >
            {activePoint ? formatIDR(activePoint.amount) : formatIDR(0)}
          </Text>
          <Text className="mt-0.5 font-sans text-[10px] text-textMuted">
            Ketuk titik grafik
          </Text>
        </View>
      </View>

      {/* Period Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="mt-4"
        contentContainerStyle={{ gap: 8 }}
      >
        {REVENUE_PERIOD_OPTIONS.map((option) => {
          const isActive = option.id === period;
          return (
            <Pressable
              key={option.id}
              onPress={() => onChangePeriod(option.id)}
              accessibilityRole="button"
              className={`rounded-full border px-3.5 py-1.5 ${
                isActive
                  ? 'border-brand bg-brand'
                  : 'border-borderSubtle bg-surfaceElevated'
              }`}
            >
              <Text
                className={`font-semibold text-[12px] ${
                  isActive ? 'text-white' : 'text-textSecondary'
                }`}
              >
                {option.shortLabel}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Responsive SVG Area Chart */}
      <View className="mt-4 flex-row items-center">
        <View
          className="mr-2 justify-between py-3"
          style={{ height: chartHeight }}
        >
          <Text
            style={{ fontVariant: ['tabular-nums'] }}
            className="font-sans text-[10px] text-textMuted"
          >
            {formatCompactIDR(niceMax)}
          </Text>
          <Text
            style={{ fontVariant: ['tabular-nums'] }}
            className="font-sans text-[10px] text-textMuted"
          >
            {formatCompactIDR(niceMax / 2)}
          </Text>
          <Text
            style={{ fontVariant: ['tabular-nums'] }}
            className="font-sans text-[10px] text-textMuted"
          >
            Rp0
          </Text>
        </View>

        <View className="flex-1" onLayout={handleLayout}>
          <View style={{ width: '100%', height: chartHeight }}>
            <Svg width={chartWidth} height={chartHeight}>
              <Defs>
                <LinearGradient id="revAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0%" stopColor={COLORS.brand} stopOpacity={0.34} />
                  <Stop offset="100%" stopColor={COLORS.brand} stopOpacity={0.0} />
                </LinearGradient>
              </Defs>

              {[0, 0.5, 1].map((step) => {
                const y = padTop + step * innerHeight;
                return (
                  <Line
                    key={step}
                    x1={padLeft}
                    y1={y}
                    x2={chartWidth - padRight}
                    y2={y}
                    stroke="#25252E"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                );
              })}

              {areaPath ? <Path d={areaPath} fill="url(#revAreaFill)" /> : null}
              {linePath ? (
                <Path
                  d={linePath}
                  fill="none"
                  stroke={COLORS.brand}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null}

              {plotPoints.map((pt, idx) => {
                const isSelected = idx === safeIndex;
                return (
                  <React.Fragment key={`${pt.data.label}-${idx}`}>
                    {isSelected ? (
                      <>
                        <Line
                          x1={pt.x}
                          y1={padTop}
                          x2={pt.x}
                          y2={baselineY}
                          stroke={COLORS.brand}
                          strokeOpacity={0.35}
                          strokeWidth="1"
                          strokeDasharray="3 3"
                        />
                        <Circle
                          cx={pt.x}
                          cy={pt.y}
                          r="9"
                          fill={COLORS.brand}
                          fillOpacity={0.25}
                        />
                      </>
                    ) : null}
                    <Circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? '5' : '3.5'}
                      fill={isSelected ? '#FFFFFF' : COLORS.brand}
                      stroke={COLORS.brand}
                      strokeWidth={isSelected ? '2.5' : '1.5'}
                    />
                  </React.Fragment>
                );
              })}
            </Svg>

            {plotPoints.map((pt, idx) => (
              <Pressable
                key={`hit-${pt.data.label}-${idx}`}
                onPress={() => setSelectedIndex(idx)}
                accessibilityRole="button"
                accessibilityLabel={`${pt.data.fullDateLabel}: ${formatIDR(pt.data.amount)}`}
                style={{
                  position: 'absolute',
                  left: pt.x - 16,
                  top: pt.y - 16,
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                }}
              />
            ))}
          </View>

          <View className="mt-1 flex-row justify-between px-1">
            {series.map((item, idx) => (
              <Pressable
                key={`xlabel-${item.label}-${idx}`}
                onPress={() => setSelectedIndex(idx)}
              >
                <Text
                  className={`font-medium text-[11px] ${
                    idx === safeIndex ? 'text-brand' : 'text-textMuted'
                  }`}
                >
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>

      <Text className="mt-3 font-sans text-[11px] text-textMuted">
        Berdasarkan pembayaran diterima (basis kas)
      </Text>
    </View>
  );
}
