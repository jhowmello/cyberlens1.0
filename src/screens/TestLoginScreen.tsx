import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, ScrollView } from 'react-native';

const TestLoginScreen = () => {
  const [email, setEmail] = useState('admin@cyberlens.com');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');

  const testDirectLogin = async () => {
    setLoading(true);
    setResult('Testando login direto...');
    
    try {
      console.log('🧪 Teste direto - Iniciando login com:', { email });
      
      const response = await fetch('http://localhost:3001/api/v1/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });
      
      console.log('🧪 Teste direto - Status:', response.status);
      console.log('🧪 Teste direto - Headers:', Object.fromEntries(response.headers.entries()));
      
      const data = await response.json();
      console.log('🧪 Teste direto - Dados:', data);
      
      if (response.ok) {
        setResult(`✅ SUCESSO!\nStatus: ${response.status}\nToken: ${data.accessToken?.substring(0, 20)}...\nUser: ${data.user?.email}`);
        Alert.alert('Sucesso!', 'Login funcionou perfeitamente!');
      } else {
        setResult(`❌ ERRO!\nStatus: ${response.status}\nMensagem: ${data.message || 'Erro desconhecido'}`);
        Alert.alert('Erro!', `Status: ${response.status}\n${data.message || 'Erro desconhecido'}`);
      }
    } catch (error) {
      console.error('🧪 Teste direto - Erro:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      setResult(`💥 ERRO DE REDE!\n${errorMessage}`);
      Alert.alert('Erro de Rede!', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const testCORS = async () => {
    setLoading(true);
    setResult('Testando CORS...');
    
    try {
      const response = await fetch('http://localhost:3001/api/v1/auth/login', {
        method: 'OPTIONS'
      });
      
      console.log('🌐 CORS Status:', response.status);
      console.log('🌐 CORS Headers:', Object.fromEntries(response.headers.entries()));
      
      setResult(`🌐 CORS Test\nStatus: ${response.status}\nHeaders: ${JSON.stringify(Object.fromEntries(response.headers.entries()), null, 2)}`);
    } catch (error) {
      console.error('🌐 CORS Erro:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      setResult(`💥 CORS ERRO!\n${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>🧪 Teste de Login</Text>
      
      <View style={styles.form}>
        <Text style={styles.label}>Email:</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        
        <Text style={styles.label}>Senha:</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        
        <TouchableOpacity 
          style={[styles.button, styles.primaryButton]} 
          onPress={testDirectLogin}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Testando...' : '🔐 Testar Login Direto'}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.button, styles.secondaryButton]} 
          onPress={testCORS}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Testando...' : '🌐 Testar CORS'}
          </Text>
        </TouchableOpacity>
      </View>
      
      {result ? (
        <View style={styles.resultContainer}>
          <Text style={styles.resultTitle}>Resultado:</Text>
          <Text style={styles.resultText}>{result}</Text>
        </View>
      ) : null}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  form: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 15,
    backgroundColor: '#fff',
  },
  button: {
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#2563EB',
  },
  secondaryButton: {
    backgroundColor: '#6B7280',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  resultContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  resultText: {
    fontSize: 14,
    fontFamily: 'monospace',
    color: '#666',
    lineHeight: 20,
  },
});

export default TestLoginScreen;