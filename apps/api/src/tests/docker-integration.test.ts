/**
 * Teste de integração Docker
 * Verifica se os containers podem ser iniciados e se comunicam corretamente
 */

import { execSync } from 'child_process';

// Timeout longo para permitir build e startup dos containers
jest.setTimeout(120000);

describe('Docker Integration Tests', () => {
  const API_URL = 'http://localhost:3001';
  const WEB_URL = 'http://localhost:3000';
  
  beforeAll(async () => {
    console.log('🐳 Iniciando testes de integração Docker...');
    
    // Só executa se docker está disponível
    try {
      execSync('docker --version', { stdio: 'ignore' });
      execSync('docker-compose --version', { stdio: 'ignore' });
    } catch (error) {
      console.log('⏭️  Saltando testes Docker - Docker não disponível');
      return;
    }
  });

  afterAll(async () => {
    // Cleanup: Para containers de teste se estiverem rodando
    try {
      execSync('docker-compose -f docker-compose.yml down', { stdio: 'ignore' });
    } catch (error) {
      // Ignora erros de cleanup
    }
  });

  it('should start containers and verify connectivity', async () => {
    let dockerAvailable = true;
    
    // Verifica se Docker está disponível
    try {
      execSync('docker --version', { stdio: 'ignore' });
      execSync('docker-compose --version', { stdio: 'ignore' });
    } catch (error) {
      console.log('⏭️  Saltando teste - Docker não disponível');
      dockerAvailable = false;
    }

    if (!dockerAvailable) {
      console.log('Teste saltado: Docker não está disponível no ambiente CI/CD');
      return;
    }

    try {
      // Inicia containers
      console.log('🚀 Iniciando containers...');
      execSync('docker-compose up -d --build', { 
        stdio: 'pipe',
        timeout: 90000 
      });

      // Aguarda containers ficarem prontos
      console.log('⏳ Aguardando containers ficarem prontos...');
      await new Promise(resolve => setTimeout(resolve, 30000));

      // Verifica se API está respondendo
      console.log('🔍 Verificando conectividade da API...');
      const apiResponse = await fetch(`${API_URL}/api/health`);
      
      expect(apiResponse.status).toBe(200);
      const apiData = await apiResponse.json();
      expect(apiData).toHaveProperty('success');

      // Verifica se Web está respondendo
      console.log('🔍 Verificando conectividade do Web...');
      const webResponse = await fetch(WEB_URL);
      
      expect(webResponse.status).toBe(200);

      console.log('✅ Containers funcionando corretamente!');

    } catch (error) {
      console.error('❌ Erro nos testes Docker:', error);
      throw error;
    } finally {
      // Cleanup
      try {
        console.log('🧹 Limpando containers de teste...');
        execSync('docker-compose down', { stdio: 'ignore' });
      } catch (cleanupError) {
        console.log('Aviso: Falha na limpeza dos containers');
      }
    }
  });

  it('should verify health checks are working', async () => {
    let dockerAvailable = true;
    
    // Verifica se Docker está disponível
    try {
      execSync('docker --version', { stdio: 'ignore' });
    } catch (error) {
      console.log('⏭️  Saltando teste - Docker não disponível');
      dockerAvailable = false;
    }

    if (!dockerAvailable) {
      console.log('Teste saltado: Docker não está disponível no ambiente CI/CD');
      return;
    }

    // Este teste verifica que os health checks foram configurados nos Dockerfiles
    // Não executa containers completos, apenas verifica a presença dos health checks
    
    const apiDockerfile = require('fs').readFileSync('./Dockerfile', 'utf8');
    const webDockerfile = require('fs').readFileSync('../web/Dockerfile', 'utf8');

    expect(apiDockerfile).toContain('HEALTHCHECK');
    expect(webDockerfile).toContain('HEALTHCHECK');
    
    console.log('✅ Health checks configurados nos Dockerfiles');
  });
});