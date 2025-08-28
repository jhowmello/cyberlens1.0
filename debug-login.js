// Script de debug para testar login no console do navegador

// Teste 1: Verificar se a URL está correta
console.log('🔗 URL de login:', 'http://localhost:3001/api/v1/auth/login');

// Teste 2: Fazer requisição simples
async function testLogin() {
  console.log('🧪 Iniciando teste de login...');
  
  try {
    const response = await fetch('http://localhost:3001/api/v1/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@cyberlens.com',
        password: 'admin123'
      })
    });
    
    console.log('📡 Status da resposta:', response.status);
    console.log('📡 Headers da resposta:', Object.fromEntries(response.headers.entries()));
    
    const data = await response.json();
    console.log('📄 Dados da resposta:', data);
    
    if (response.ok) {
      console.log('✅ Login funcionou!');
      return data;
    } else {
      console.error('❌ Login falhou:', data);
      return null;
    }
  } catch (error) {
    console.error('💥 Erro na requisição:', error);
    return null;
  }
}

// Teste 3: Verificar CORS
async function testCORS() {
  console.log('🌐 Testando CORS...');
  
  try {
    const response = await fetch('http://localhost:3001/api/v1/auth/login', {
      method: 'OPTIONS'
    });
    
    console.log('🌐 CORS Status:', response.status);
    console.log('🌐 CORS Headers:', Object.fromEntries(response.headers.entries()));
  } catch (error) {
    console.error('💥 Erro CORS:', error);
  }
}

// Executar testes
console.log('🚀 Execute testLogin() ou testCORS() no console para testar');