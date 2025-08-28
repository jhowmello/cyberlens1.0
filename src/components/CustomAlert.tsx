import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { Portal, Modal, Card, Title, Paragraph, Button, Text } from 'react-native-paper';
import { theme } from '../theme';

interface AlertButton {
  text: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
}

interface CustomAlertProps {
  visible: boolean;
  title: string;
  message: string;
  buttons?: AlertButton[];
  onDismiss?: () => void;
}

const CustomAlert: React.FC<CustomAlertProps> = ({
  visible,
  title,
  message,
  buttons = [{ text: 'OK' }],
  onDismiss,
}) => {
  const handleButtonPress = (button: AlertButton) => {
    if (button.onPress) {
      button.onPress();
    }
    if (onDismiss) {
      onDismiss();
    }
  };

  const getButtonColor = (style?: string) => {
    switch (style) {
      case 'destructive':
        return theme.colors.error;
      case 'cancel':
        return theme.colors.text.secondary;
      default:
        return theme.colors.primary.blue;
    }
  };

  const getButtonMode = (style?: string) => {
    return style === 'cancel' ? 'outlined' : 'contained';
  };

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={styles.modalContainer}
      >
        <Card style={styles.alertCard}>
          <Card.Content style={styles.cardContent}>
            <Title style={styles.alertTitle}>{title}</Title>
            <Paragraph style={styles.alertMessage}>{message}</Paragraph>
          </Card.Content>
          <Card.Actions style={styles.cardActions}>
            {buttons.map((button, index) => (
              <Button
                key={index}
                mode={getButtonMode(button.style)}
                onPress={() => handleButtonPress(button)}
                style={[
                  styles.alertButton,
                  { backgroundColor: button.style === 'cancel' ? 'transparent' : getButtonColor(button.style) }
                ]}
                textColor={button.style === 'cancel' ? getButtonColor(button.style) : 'white'}
              >
                {button.text}
              </Button>
            ))}
          </Card.Actions>
        </Card>
      </Modal>
    </Portal>
  );
};

// Hook para usar o CustomAlert
export const useCustomAlert = () => {
  const [alertState, setAlertState] = useState<{
    visible: boolean;
    title: string;
    message: string;
    buttons?: AlertButton[];
  }>({ visible: false, title: '', message: '' });

  const showAlert = (
    title: string,
    message: string,
    buttons?: AlertButton[]
  ) => {
    setAlertState({ visible: true, title, message, buttons });
  };

  const hideAlert = () => {
    setAlertState(prev => ({ ...prev, visible: false }));
  };

  const AlertComponent = () => (
    <CustomAlert
      visible={alertState.visible}
      title={alertState.title}
      message={alertState.message}
      buttons={alertState.buttons}
      onDismiss={hideAlert}
    />
  );

  return { showAlert, AlertComponent };
};

// Função utilitária para substituir Alert.alert
export const showAlert = (
  title: string,
  message: string,
  buttons?: AlertButton[]
) => {
  if (Platform.OS === 'web') {
    // Para web, usar window.alert como fallback simples
    const buttonText = buttons && buttons.length > 0 ? buttons[0].text : 'OK';
    const result = window.confirm(`${title}\n\n${message}`);
    if (result && buttons && buttons[0].onPress) {
      buttons[0].onPress();
    }
  } else {
    // Para mobile, usar Alert nativo
    const { Alert } = require('react-native');
    Alert.alert(title, message, buttons);
  }
};

const styles = StyleSheet.create({
  modalContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    margin: theme.spacing.lg,
  },
  alertCard: {
    minWidth: 280,
    maxWidth: 400,
    borderRadius: theme.borderRadius.lg,
    elevation: 8,
  },
  cardContent: {
    paddingTop: theme.spacing.xl,
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  alertTitle: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.primary,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  alertMessage: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  cardActions: {
    justifyContent: 'flex-end',
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  alertButton: {
    minWidth: 80,
    borderRadius: theme.borderRadius.md,
  },
});

export default CustomAlert;