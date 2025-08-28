import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { Card, Text, IconButton } from 'react-native-paper';
import Svg, { Line, Circle, Path, G, Text as SvgText } from 'react-native-svg';
import { theme } from '../theme';

const screenWidth = Dimensions.get('window').width;

interface ChartCardProps {
  title: string;
  subtitle?: string;
  chartType: 'line' | 'pie';
  data: any;
  height?: number;
  onMorePress?: () => void;
  showMoreButton?: boolean;
}

const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  chartType,
  data,
  height = 200,
  onMorePress,
  showMoreButton = true,
}) => {
  const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

  const createLineChart = (data: any) => {
    if (!data?.datasets?.[0]?.data || !data?.labels) return null;
    
    const values = data.datasets[0].data;
    const maxValue = Math.max(...values);
    const minValue = Math.min(...values);
    const range = maxValue - minValue || 1;
    
    const chartWidth = screenWidth - 100;
    const chartHeight = height - 60;
    const padding = 40;
    
    const points = values.map((value: number, index: number) => {
      const x = padding + (index * (chartWidth - 2 * padding)) / (values.length - 1);
      const y = chartHeight - padding - ((value - minValue) / range) * (chartHeight - 2 * padding);
      return { x, y, value };
    });
    
    const pathData = points.map((point: any, index: number) => 
      `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
    ).join(' ');
    
    return (
      <Svg width={chartWidth} height={chartHeight}>
        <Path
          d={pathData}
          stroke={theme.colors.primary.blue}
          strokeWidth="2"
          fill="none"
        />
        {points.map((point: any, index: number) => (
          <Circle
            key={index}
            cx={point.x}
            cy={point.y}
            r="4"
            fill={theme.colors.primary.blue}
          />
        ))}
      </Svg>
    );
  };

  const createPieChart = (data: any) => {
    if (!Array.isArray(data)) return null;
    
    const total = data.reduce((sum, item) => sum + (item.value || item.population || 0), 0);
    if (total === 0) return null;
    
    const centerX = (screenWidth - 100) / 2;
    const centerY = height / 2;
    const radius = Math.min(centerX, centerY) - 20;
    
    let currentAngle = 0;
    
    return (
      <Svg width={screenWidth - 100} height={height}>
        {data.map((item, index) => {
          const value = item.value || item.population || 0;
          const angle = (value / total) * 2 * Math.PI;
          const startAngle = currentAngle;
          const endAngle = currentAngle + angle;
          
          const x1 = centerX + radius * Math.cos(startAngle);
          const y1 = centerY + radius * Math.sin(startAngle);
          const x2 = centerX + radius * Math.cos(endAngle);
          const y2 = centerY + radius * Math.sin(endAngle);
          
          const largeArcFlag = angle > Math.PI ? 1 : 0;
          
          const pathData = [
            `M ${centerX} ${centerY}`,
            `L ${x1} ${y1}`,
            `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
            'Z'
          ].join(' ');
          
          currentAngle += angle;
          
          return (
            <Path
              key={index}
              d={pathData}
              fill={COLORS[index % COLORS.length]}
              stroke={theme.colors.primary.white}
              strokeWidth="2"
            />
          );
        })}
      </Svg>
    );
  };

  const renderChart = () => {
    try {
      if (chartType === 'line') {
        const chart = createLineChart(data);
        return chart || (
          <View style={{ height: height - 60, justifyContent: 'center', alignItems: 'center' }}>
            <Text variant="bodyMedium" style={{ color: theme.colors.text.secondary }}>
              Dados insuficientes para gráfico
            </Text>
          </View>
        );
      } else if (chartType === 'pie') {
        const chart = createPieChart(data);
        return chart || (
          <View style={{ height: height - 60, justifyContent: 'center', alignItems: 'center' }}>
            <Text variant="bodyMedium" style={{ color: theme.colors.text.secondary }}>
              Dados insuficientes para gráfico
            </Text>
          </View>
        );
      }
      return (
        <View style={{ height: height - 60, justifyContent: 'center', alignItems: 'center' }}>
          <Text variant="bodyMedium" style={{ color: theme.colors.text.secondary }}>
            Tipo de gráfico não suportado
          </Text>
        </View>
      );
    } catch (error) {
      console.warn('Erro ao renderizar gráfico:', error);
      return (
        <View style={{ height: height - 60, justifyContent: 'center', alignItems: 'center' }}>
          <Text variant="bodyMedium" style={{ color: theme.colors.text.secondary }}>
            Erro ao carregar gráfico
          </Text>
        </View>
      );
    }
  };

  return (
    <Card style={styles.card} mode="elevated">
      <Card.Content style={styles.content}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text variant="titleMedium" style={styles.title}>
              {title}
            </Text>
            {subtitle && (
              <Text variant="bodySmall" style={styles.subtitle}>
                {subtitle}
              </Text>
            )}
          </View>
          {showMoreButton && (
            <IconButton
              icon="dots-horizontal"
              size={20}
              onPress={onMorePress}
              style={styles.moreButton}
            />
          )}
        </View>
        
        <View style={styles.chartContainer}>
          {renderChart()}
        </View>
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    margin: theme.spacing.md,
    elevation: 2,
    boxShadow: `0px 2px 4px ${theme.colors.shadow.medium}1A`,
    backgroundColor: theme.colors.primary.white,
  },
  content: {
    padding: 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.primary,
  },
  subtitle: {
    color: theme.colors.text.secondary,
    marginTop: theme.spacing.xs / 2,
  },
  moreButton: {
    margin: 0,
  },
  chartContainer: {
    alignItems: 'center',
    paddingBottom: theme.spacing.md,
  },
  chart: {
    borderRadius: theme.borderRadius.md,
  },
});

export default ChartCard;