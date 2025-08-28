import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Avatar } from 'react-native-paper';
import { theme } from '../theme';

interface QuickActionButtonProps {
  title: string;
  icon: string;
  onPress: () => void;
  color?: string;
  backgroundColor?: string;
  disabled?: boolean;
  badge?: number;
}

const QuickActionButton: React.FC<QuickActionButtonProps> = ({
  title,
  icon,
  onPress,
  color = theme.colors.primary.blue,
  backgroundColor = theme.colors.primary.white,
  disabled = false,
  badge,
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.container,
        { backgroundColor },
        disabled && styles.disabled,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Avatar.Icon
        size={48}
        icon={icon}
        style={[
          styles.icon,
          { backgroundColor: `${color}20` },
          disabled && styles.iconDisabled,
        ]}
        color={disabled ? theme.colors.text.light : color}
      />
      
      {badge && badge > 0 && (
        <Avatar.Text
          size={20}
          label={badge > 99 ? '99+' : badge.toString()}
          style={styles.badge}
          labelStyle={styles.badgeText}
        />
      )}
      
      <Text 
        variant="bodyMedium" 
        style={[
          styles.title,
          { color: disabled ? theme.colors.text.light : theme.colors.text.primary }
        ]}
        numberOfLines={2}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
    margin: theme.spacing.xs,
    elevation: 2,
    boxShadow: `0px 2px 4px ${theme.colors.shadow.medium}1A`,
    minHeight: 100,
    position: 'relative',
  },
  disabled: {
    opacity: 0.6,
    elevation: 1,
  },
  icon: {
    elevation: 0,
    marginBottom: theme.spacing.sm,
  },
  iconDisabled: {
    backgroundColor: `${theme.colors.text.light}20`,
  },
  badge: {
    position: 'absolute',
    top: theme.spacing.sm,
    right: theme.spacing.sm,
    backgroundColor: theme.colors.error,
    elevation: 3,
  },
  badgeText: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.white,
  },
  title: {
    textAlign: 'center',
    fontWeight: theme.typography.fontWeights.medium,
    lineHeight: theme.typography.lineHeights.tight * theme.typography.fontSizes.md,
  },
});

export default QuickActionButton;