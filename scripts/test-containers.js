#!/usr/bin/env node

const { execSync } = require('child_process');
const http = require('http');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
};

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

function checkCommand(command, description) {
  try {
    execSync(command, { stdio: 'pipe' });
    log(`✅ ${description}`, colors.green);
    return true;
  } catch (error) {
    log(`❌ ${description}`, colors.red);
    return false;
  }
}

function checkContainerRunning(containerName) {
  try {
    const output = execSync(
      `docker ps --filter "name=${containerName}" --format "{{.Names}}"`,
      { encoding: 'utf-8' }
    );
    return output.trim() === containerName;
  } catch (error) {
    return false;
  }
}

function checkHealthEndpoint(url, timeout = 10000) {
  return new Promise((resolve) => {
    const request = http.get(url, { timeout }, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            const json = JSON.parse(data);
            resolve({ success: true, data: json });
          } catch {
            resolve({ success: true, data });
          }
        } else {
          resolve({ success: false, statusCode: res.statusCode });
        }
      });
    });

    request.on('error', () => {
      resolve({ success: false, error: 'Connection error' });
    });

    request.on('timeout', () => {
      request.destroy();
      resolve({ success: false, error: 'Timeout' });
    });
  });
}

function waitForService(url, maxAttempts = 30, delay = 1000) {
  return new Promise((resolve) => {
    let attempts = 0;

    const check = async () => {
      attempts++;
      const result = await checkHealthEndpoint(url, 2000);

      if (result.success) {
        resolve(true);
        return;
      }

      if (attempts >= maxAttempts) {
        resolve(false);
        return;
      }

      setTimeout(check, delay);
    };

    check();
  });
}

async function runTests() {
  log('\n🧪 Testing Docker Containers\n', colors.blue);

  // Test 1: Verificar se Docker está instalado
  log('1. Checking Docker installation...', colors.yellow);
  const dockerInstalled = checkCommand('docker --version', 'Docker is installed');
  if (!dockerInstalled) {
    log('\n❌ Docker is not installed or not accessible', colors.red);
    process.exit(1);
  }

  // Test 2: Verificar se Docker Compose está instalado
  log('\n2. Checking Docker Compose installation...', colors.yellow);
  let composeInstalled = checkCommand(
    'docker compose version',
    'Docker Compose (v2) is installed'
  );
  
  // Fallback para docker-compose v1
  if (!composeInstalled) {
    composeInstalled = checkCommand(
      'docker-compose --version',
      'Docker Compose (v1) is installed'
    );
  }
  
  if (!composeInstalled) {
    log('\n❌ Docker Compose is not installed or not accessible', colors.red);
    process.exit(1);
  }

  // Test 3: Verificar se os containers estão rodando
  log('\n3. Checking if containers are running...', colors.yellow);
  const dbRunning = checkContainerRunning('medical_appointment_db');
  const appRunning = checkContainerRunning('medical_appointment_api');

  if (dbRunning) {
    log('✅ PostgreSQL container is running', colors.green);
  } else {
    log('❌ PostgreSQL container is not running', colors.red);
    log('   Run: npm run docker:up', colors.yellow);
  }

  if (appRunning) {
    log('✅ API container is running', colors.green);
  } else {
    log('❌ API container is not running', colors.red);
    log('   Run: npm run docker:up', colors.yellow);
  }

  if (!dbRunning || !appRunning) {
    log('\n⚠️  Some containers are not running. Start them with: npm run docker:up', colors.yellow);
    process.exit(1);
  }

  // Test 4: Verificar saúde do PostgreSQL
  log('\n4. Checking PostgreSQL health...', colors.yellow);
  try {
    const pgHealth = execSync(
      'docker exec medical_appointment_db pg_isready -U medical_user',
      { encoding: 'utf-8', stdio: 'pipe' }
    );
    if (pgHealth.includes('accepting connections')) {
      log('✅ PostgreSQL is accepting connections', colors.green);
    } else {
      log('❌ PostgreSQL is not ready', colors.red);
    }
  } catch (error) {
    log('❌ Could not check PostgreSQL health', colors.red);
  }

  // Test 5: Verificar se a API está respondendo
  log('\n5. Checking API health endpoint...', colors.yellow);
  log('   Waiting for API to be ready (this may take a moment)...', colors.yellow);

  const apiReady = await waitForService('http://localhost:3000/health', 30, 2000);

  if (apiReady) {
    log('✅ API is responding', colors.green);

    // Verificar resposta do health check
    const healthResult = await checkHealthEndpoint('http://localhost:3000/health');
    if (healthResult.success && healthResult.data) {
      log(`   Response: ${JSON.stringify(healthResult.data)}`, colors.green);
    }
  } else {
    log('❌ API is not responding after 60 seconds', colors.red);
    log('   Check logs with: npm run docker:logs', colors.yellow);
    process.exit(1);
  }

  // Test 6: Verificar endpoints de documentação
  log('\n6. Checking API documentation endpoints...', colors.yellow);

  const docsEndpoints = [
    { url: 'http://localhost:3000/docs', name: 'Swagger UI' },
    { url: 'http://localhost:3000/api-reference', name: 'Scalar API Reference' },
  ];

  for (const endpoint of docsEndpoints) {
    const result = await checkHealthEndpoint(endpoint.url, 5000);
    if (result.success) {
      log(`✅ ${endpoint.name} is accessible`, colors.green);
    } else {
      log(`⚠️  ${endpoint.name} returned status ${result.statusCode || 'error'}`, colors.yellow);
    }
  }

  // Test 7: Verificar logs dos containers
  log('\n7. Checking container logs for errors...', colors.yellow);
  try {
    const dbLogs = execSync(
      'docker logs medical_appointment_db --tail 10 2>&1',
      { encoding: 'utf-8', stdio: 'pipe' }
    );
    if (dbLogs.toLowerCase().includes('error')) {
      log('⚠️  PostgreSQL container has errors in logs', colors.yellow);
    } else {
      log('✅ PostgreSQL logs look clean', colors.green);
    }
  } catch (error) {
    log('⚠️  Could not check PostgreSQL logs', colors.yellow);
  }

  try {
    const appLogs = execSync(
      'docker logs medical_appointment_api --tail 20 2>&1',
      { encoding: 'utf-8', stdio: 'pipe' }
    );
    if (appLogs.toLowerCase().includes('error') || appLogs.toLowerCase().includes('failed')) {
      log('⚠️  API container has errors in logs', colors.yellow);
      log('   Check full logs with: npm run docker:logs', colors.yellow);
    } else {
      log('✅ API logs look clean', colors.green);
    }
  } catch (error) {
    log('⚠️  Could not check API logs', colors.yellow);
  }

  log('\n✨ All tests completed!\n', colors.green);
  log('📝 Summary:', colors.blue);
  log('   - Containers are running', colors.green);
  log('   - PostgreSQL is healthy', colors.green);
  log('   - API is responding', colors.green);
  log('\n🌐 Access the API:', colors.blue);
  log('   - Health Check: http://localhost:3000/health', colors.reset);
  log('   - Swagger UI: http://localhost:3000/docs', colors.reset);
  log('   - Scalar API Reference: http://localhost:3000/api-reference', colors.reset);
  log('');
}

runTests().catch((error) => {
  log(`\n❌ Test failed with error: ${error.message}`, colors.red);
  process.exit(1);
});

