import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, Avatar } from 'react-native-paper';
import { theme } from '../theme';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: string;
  iconColor?: string;
  backgroundColor?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  onPress?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  iconColor = theme.colors.primary.blue,
  backgroundColor = theme.colors.primary.white,
  trend,
  onPress,
}) => {
  const getTrendColor = () => {
    if (!trend) return theme.colors.text.secondary;
    return trend.isPositive ? theme.colors.success : theme.colors.error;
  };

  const getTrendIcon = () => {
    if (!trend) return '';
    return trend.isPositive ? '↗' : '↘';
  };

  return (
    <Card 
      style={[styles.card, { backgroundColor }]} 
      onPress={onPress}
      mode="elevated"
    >
      <Card.Content style={styles.content}>
        <View style={styles.header}>
          <Avatar.Icon
            size={40}
            icon={icon}
            style={[styles.icon, { backgroundColor: `${iconColor}20` }]}
            color={iconColor}
          />
          {trend && (
            <View style={styles.trendContainer}>
              <Text style={[styles.trendText, { color: getTrendColor() }]}>
                {getTrendIcon()} {Math.abs(trend.value)}%
              </Text>
            </View>
          )}
        </View>
        
        <View style={styles.body}>
          <Text variant="headlineMedium" style={styles.value}>
            {value}
          </Text>
          <Text variant="bodyMedium" style={styles.title}>
            {title}
          </Text>
        </View>
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: theme.spacing.xs,
    elevation: 2,
    boxShadow: `0px 2px 4px ${theme.colors.shadow.medium}1A`,
  },
  content: {
    padding: theme.spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  icon: {
    elevation: 0,
  },
  trendContainer: {
    alignItems: 'flex-end',
  },
  trendText: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium,
  },
  body: {
    alignItems: 'flex-start',
  },
  value: {
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xs / 2,
  },
  title: {
    color: theme.colors.text.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

export default StatCard;