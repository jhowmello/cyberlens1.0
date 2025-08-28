import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  LoginScreen,
  RegisterScreen,
  RegisterPhoneScreen,
  LoginPhoneScreen,
  ForgotPasswordScreen,
  AuthStackParamList,
} from '../screens/auth';

const Stack = createNativeStackNavigator<AuthStackParamList>();

const AuthNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        gestureEnabled: true,
        gestureDirection: 'horizontal',
      }}
      initialRouteName="Login"
    >
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{
          title: 'Entrar',
        }}
      />
      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{
          title: 'Criar Conta',
          animation: 'slide_from_bottom',
        }}
      />
      <Stack.Screen
        name="RegisterPhone"
        component={RegisterPhoneScreen}
        options={{
          title: 'Criar Conta por Telefone',
          animation: 'slide_from_bottom',
        }}
      />
      <Stack.Screen
        name="LoginPhone"
        component={LoginPhoneScreen}
        options={{
          title: 'Entrar por Telefone',
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="ForgotPassword"
        component={ForgotPasswordScreen}
        options={{
          title: 'Recuperar Senha',
          animation: 'fade',
        }}
      />
    </Stack.Navigator>
  );
};

export default AuthNavigator;