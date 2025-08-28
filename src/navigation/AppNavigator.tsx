import React, { useState, useEffect } from 'react';
import { View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Provider as PaperProvider, Text } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import AuthNavigator from './AuthNavigator';
import { DashboardScreen } from '../screens/dashboard';
import { NetworksScreen } from '../screens/networks';
import { DevicesScreen } from '../screens/devices';
import { FirewallScreen } from '../screens/firewall';
import { SettingsScreen } from '../screens/settings';
import { Colors, theme } from '../theme';
import { useAuth } from '../contexts/AuthContext';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const MainTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof MaterialCommunityIcons.glyphMap;

          switch (route.name) {
            case 'Dashboard':
              iconName = focused ? 'view-dashboard' : 'view-dashboard-outline';
              break;
            case 'Networks':
              iconName = focused ? 'network' : 'network-outline';
              break;
            case 'Devices':
              iconName = focused ? 'devices' : 'devices';
              break;
            case 'Firewall':
              iconName = focused ? 'shield' : 'shield-outline';
              break;
            case 'Settings':
              iconName = focused ? 'cog' : 'cog-outline';
              break;
            default:
              iconName = 'help-circle';
          }

          return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: Colors.primary.blue,
        tabBarInactiveTintColor: Colors.text.secondary,
        tabBarStyle: {
          backgroundColor: Colors.primary.white,
          borderTopColor: Colors.border.light,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        headerShown: false,
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Dashboard',
        }}
      />
      <Tab.Screen
        name="Networks"
        component={NetworksScreen}
        options={{
          tabBarLabel: 'Redes',
        }}
      />
      <Tab.Screen
        name="Devices"
        component={DevicesScreen}
        options={{
          tabBarLabel: 'Dispositivos',
        }}
      />
      <Tab.Screen
        name="Firewall"
        component={FirewallScreen}
        options={{
          tabBarLabel: 'Firewall',
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Configurações',
        }}
      />
    </Tab.Navigator>
  );
};

const AppNavigator: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <PaperProvider theme={theme.paper}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background.primary }}>
          <Text style={{ fontSize: 24, fontWeight: 'bold', color: Colors.primary.blue, marginBottom: 20 }}>CyberLens</Text>
          <Text style={{ fontSize: 16, color: Colors.text.secondary, marginBottom: 30 }}>Carregando...</Text>
        </View>
      </PaperProvider>
    );
  }

  return (
    <PaperProvider theme={theme.paper}>
      <NavigationContainer>
        <StatusBar style="auto" />
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {isAuthenticated ? (
            <Stack.Screen
              name="Main"
              component={MainTabNavigator}
              options={{
                animationTypeForReplace: 'push',
              }}
            />
          ) : (
            <Stack.Screen
              name="Auth"
              component={AuthNavigator}
              options={{
                animationTypeForReplace: 'pop',
              }}
            />
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
};

export default AppNavigator;