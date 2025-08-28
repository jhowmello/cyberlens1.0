// Teste de conectividade de rede
const testNetworkConnectivity = async () => {
  const API_URL = 'http://192.168.1.9:3001/api/v1';
  
  console.log('🔍 Testando conectividade com o backend...');
  console.log('📍 URL do backend:', API_URL);
  
  try {
    // Teste 1: Verificar se o backend responde
    console.log('\n1️⃣ Testando endpoint básico...');
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'test@test.com',
        password: '123456'
      })
    });
    
    console.log('✅ Status da resposta:', response.status);
    console.log('✅ Headers da resposta:', Object.fromEntries(response.headers.entries()));
    
    const data = await response.text();
    console.log('✅ Dados da resposta:', data);
    
  } catch (error) {
    console.error('❌ Erro na requisição:', error);
    console.error('❌ Tipo do erro:', error.constructor.name);
    console.error('❌ Mensagem:', error.message);
    
    if (error.cause) {
      console.error('❌ Causa:', error.cause);
    }
  }
};

// Executar o teste
testNetworkConnectivity();