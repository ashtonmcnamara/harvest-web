import { Alert, Platform } from 'react-native';

export interface ConfirmActionOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
  onConfirm: () => void | Promise<void>;
}

export interface ActionChoice {
  text: string;
  style?: 'default' | 'cancel' | 'destructive';
  webPrompt?: string;
  onPress: () => void | Promise<void>;
}

export function showAlert(
  title: string,
  message?: string,
  onOk?: () => void | Promise<void>,
  okText = 'OK'
): void {
  if (Platform.OS === 'web') {
    const text = message ? `${title}\n\n${message}` : title;
    if (typeof window !== 'undefined' && typeof window.alert === 'function') {
      window.alert(text);
    }
    void onOk?.();
    return;
  }

  if (onOk) {
    Alert.alert(title, message, [{ text: okText, onPress: () => void onOk() }]);
  } else {
    Alert.alert(title, message);
  }
}

export function confirmAction({
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  destructive = false,
  onConfirm,
}: ConfirmActionOptions): void {
  if (Platform.OS === 'web') {
    const text = message ? `${title}\n\n${message}` : title;
    const confirmed =
      typeof window !== 'undefined' && typeof window.confirm === 'function'
        ? window.confirm(text)
        : false;
    if (confirmed) {
      void onConfirm();
    }
    return;
  }

  Alert.alert(title, message, [
    { text: cancelText, style: 'cancel' },
    {
      text: confirmText,
      style: destructive ? 'destructive' : 'default',
      onPress: () => {
        void onConfirm();
      },
    },
  ]);
}

export function chooseAction(
  title: string,
  message: string,
  actions: ActionChoice[],
  cancelText = 'Cancel'
): void {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined' || typeof window.confirm !== 'function') {
      return;
    }

    for (let i = 0; i < actions.length; i++) {
      const action = actions[i];
      const nextAction = actions[i + 1];
      const promptBody =
        action.webPrompt ??
        `${action.text}?${nextAction ? `\n\n(Click Cancel to see "${nextAction.text}")` : ''}`;
      const confirmed = window.confirm(`${title}\n\n${promptBody}`);
      if (confirmed) {
        void action.onPress();
        return;
      }
    }
    return;
  }

  Alert.alert(title, message, [
    ...actions.map((action) => ({
      text: action.text,
      style: action.style,
      onPress: () => {
        void action.onPress();
      },
    })),
    { text: cancelText, style: 'cancel' },
  ]);
}
