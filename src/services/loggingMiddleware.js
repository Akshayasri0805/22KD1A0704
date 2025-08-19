import axios from 'axios';

class MyLogger {
  constructor() {
    this.serviceUrl = 'http://20.244.56.144/evaluation-service';
    this.authToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJha3NoYXlhc3JpMDgwNUBnbWFpbC5jb20iLCJleHAiOjE3NTU1ODM1MjcsImlhdCI6MTc1NTU4MjYyNywiaXNzIjoiQWZmb3JkIE1lZGljYWwgVGVjaG5vbG9naWVzIFByaXZhdGUgTGltaXRlZCIsImp0aSI6IjQ3OGQyMTIyLTc5NDMtNGZhNy04M2Q5LWRmMmUwOGZlMTA4OSIsImxvY2FsZSI6ImVuLUlOIiwibmFtZSI6ImFrc2hheWEgc3JpIiwic3ViIjoiODA5ZGFkMDgtY2E2Ni00NmI1LWE2MDMtNGRmYmY3OGY2ZWVmIn0sImVtYWlsIjoiYWtzaGF5YXNyaTA4MDVAZ21haWwuY29tIiwibmFtZSI6ImFrc2hheWEgc3JpIiwicm9sbE5vIjoiMjJrZDFhMDcwNCIsImFjY2Vzc0NvZGUiOiJGWEN3dFkiLCJjbGllbnRJRCI6IjgwOWRhZDA4LWNhNjYtNDZiNS1hNjAzLTRkZmJmNzhmNmVlZiIsImNsaWVudFNlY3JldCI6IkpKWVR0ZlRkZHVRblpCd04ifQ.89QHsrjUycAHGlxSrAB44RUIuP31UojSNleMgofaoco';
    this.sessionId = 'd79a4cdc-14b3-4d07-95ad-a599e2b92e19';
    this.appClientId = '809dad08-ca66-46b5-a603-4dfbf78f6eef';
    this.appSecret = 'JJYTtfTdduQnZBwN';
  }

  async log(level, message, additionalData = {}) {
    try {
      const logData = {
        level,
        message,
        timestamp: new Date().toISOString(),
        clientID: this.appClientId,
        additionalData
      };


      const response = await axios.post(
        `${this.serviceUrl}/logs`,
        logData,
        {
          headers: {
            'Authorization': `Bearer ${this.authToken}`,
            'Content-Type': 'application/json'
          },
          timeout: 5000
        }
      );

      return response.data;
    } catch (error) {
      const fallbackLog = {
        level,
        message,
        timestamp: new Date().toISOString(),
        clientID: this.appClientId,
        additionalData,
        error: error.message,
        fallback: true
      };

      try {
        const existingLogs = JSON.parse(localStorage.getItem('fallbackLogs') || '[]');
        existingLogs.push(fallbackLog);

        if (existingLogs.length > 100) {
          existingLogs.splice(0, existingLogs.length - 100);
        }
        localStorage.setItem('fallbackLogs', JSON.stringify(existingLogs));
      } catch (storageError) {
      }
      console.warn(`Logging service unavailable (${error.message}). Log stored locally:`, fallbackLog);
      return {
        logID: `fallback-${Date.now()}`,
        message: 'log stored locally (service unavailable)',
        fallback: true
      };
    }
  }

  async info(message, additionalData = {}) {
    return this.log('INFO', message, additionalData);
  }

  async warn(message, additionalData = {}) {
    return this.log('WARN', message, additionalData);
  }

  async error(message, additionalData = {}) {
    return this.log('ERROR', message, additionalData);
  }

  async debug(message, additionalData = {}) {
    return this.log('DEBUG', message, additionalData);
  }


  getFallbackLogs() {
    try {
      return JSON.parse(localStorage.getItem('fallbackLogs') || '[]');
    } catch {
      return [];
    }
  }


  clearFallbackLogs() {
    try {
      localStorage.removeItem('fallbackLogs');
      return true;
    } catch {
      return false;
    }
  }


  async getServiceStatus() {
    try {
      const response = await axios.get(`${this.serviceUrl}/health`, {
        headers: {
          'Authorization': `Bearer ${this.authToken}`
        },
        timeout: 3000
      });
      return { status: 'online', data: response.data };
    } catch (error) {
      return { status: 'offline', error: error.message };
    }
  }
}

const myLogger = new MyLogger();
export default myLogger;
