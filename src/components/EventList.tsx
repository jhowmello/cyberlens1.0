import React from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { Card, Text, Avatar, Chip, Divider } from 'react-native-paper';
import { theme } from '../theme';

export interface SecurityEvent {
  id: string;
  type: string;
  description: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  resolved: boolean;
  source?: string;
}

interface EventListProps {
  title: string;
  events: SecurityEvent[];
  maxItems?: number;
  showViewAll?: boolean;
  onViewAll?: () => void;
  onEventPress?: (event: SecurityEvent) => void;
}

const EventList: React.FC<EventListProps> = ({
  title,
  events,
  maxItems = 5,
  showViewAll = true,
  onViewAll,
  onEventPress,
}) => {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return theme.colors.error;
      case 'high':
        return '#FF6B35';
      case 'medium':
        return theme.colors.warning;
      case 'low':
        return theme.colors.success;
      default:
        return theme.colors.text.secondary;
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'alert-octagon';
      case 'high':
        return 'alert';
      case 'medium':
        return 'alert-circle';
      case 'low':
        return 'information';
      default:
        return 'help-circle';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Agora';
    if (diffInMinutes < 60) return `${diffInMinutes}m atrás`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h atrás`;
    return `${Math.floor(diffInMinutes / 1440)}d atrás`;
  };

  const displayEvents = maxItems ? events.slice(0, maxItems) : events;

  const renderEventItem = ({ item, index }: { item: SecurityEvent; index: number }) => (
    <View>
      <View 
        style={styles.eventItem}
        onTouchEnd={() => onEventPress?.(item)}
      >
        <Avatar.Icon
          size={36}
          icon={getSeverityIcon(item.severity)}
          style={[
            styles.eventIcon,
            { backgroundColor: `${getSeverityColor(item.severity)}20` }
          ]}
          color={getSeverityColor(item.severity)}
        />
        
        <View style={styles.eventContent}>
          <View style={styles.eventHeader}>
            <Text variant="bodyMedium" style={styles.eventType}>
              {item.type}
            </Text>
            <View style={styles.eventMeta}>
              {item.resolved && (
                <Chip 
                  mode="outlined" 
                  compact 
                  style={styles.resolvedChip}
                  textStyle={styles.resolvedChipText}
                >
                  Resolvido
                </Chip>
              )}
              <Text variant="bodySmall" style={styles.timestamp}>
                {formatTimestamp(item.timestamp)}
              </Text>
            </View>
          </View>
          
          <Text variant="bodySmall" style={styles.eventDescription}>
            {item.description}
          </Text>
          
          {item.source && (
            <Text variant="bodySmall" style={styles.eventSource}>
              Origem: {item.source}
            </Text>
          )}
        </View>
      </View>
      
      {index < displayEvents.length - 1 && (
        <Divider style={styles.divider} />
      )}
    </View>
  );

  return (
    <Card style={styles.card} mode="elevated">
      <Card.Content style={styles.content}>
        <View style={styles.header}>
          <Text variant="titleMedium" style={styles.title}>
            {title}
          </Text>
          {showViewAll && events.length > maxItems && (
            <Text 
              variant="bodyMedium" 
              style={styles.viewAllButton}
              onPress={onViewAll}
            >
              Ver Todos
            </Text>
          )}
        </View>
        
        {displayEvents.length > 0 ? (
          <FlatList
            data={displayEvents}
            renderItem={renderEventItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View style={styles.emptyState}>
            <Avatar.Icon
              size={48}
              icon="shield-check"
              style={styles.emptyIcon}
              color={theme.colors.success}
            />
            <Text variant="bodyMedium" style={styles.emptyText}>
              Nenhum evento de segurança recente
            </Text>
          </View>
        )}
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
    padding: theme.spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  title: {
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.primary,
  },
  viewAllButton: {
    color: theme.colors.primary.blue,
    fontWeight: theme.typography.fontWeights.medium,
  },
  eventItem: {
    flexDirection: 'row',
    paddingVertical: theme.spacing.sm,
  },
  eventIcon: {
    marginRight: theme.spacing.sm,
    elevation: 0,
  },
  eventContent: {
    flex: 1,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.xs / 2,
  },
  eventType: {
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text.primary,
    flex: 1,
  },
  eventMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  resolvedChip: {
    height: 24,
    backgroundColor: `${theme.colors.success}10`,
    borderColor: theme.colors.success,
  },
  resolvedChipText: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.success,
  },
  timestamp: {
    color: theme.colors.text.light,
  },
  eventDescription: {
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.xs / 2,
    lineHeight: theme.typography.lineHeights.normal * theme.typography.fontSizes.sm,
  },
  eventSource: {
    color: theme.colors.text.light,
    fontStyle: 'italic',
  },
  divider: {
    marginVertical: theme.spacing.xs,
    backgroundColor: theme.colors.border.light,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
  },
  emptyIcon: {
    backgroundColor: `${theme.colors.success}20`,
    marginBottom: theme.spacing.md,
  },
  emptyText: {
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
});

export default EventList;