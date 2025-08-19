import myLogger from '../services/loggingMiddleware';


export const debugUtils = {
  
  async checkLoggingService() {
    console.log('Checking logging service status...');
    try {
      const status = await myLogger.getServiceStatus();
      console.log('Logging service status:', status);
      return status;
    } catch (error) {
      console.error('Error checking logging service:', error);
      return { status: 'error', error: error.message };
    }
  },

  
  viewFallbackLogs() {
    const logs = myLogger.getFallbackLogs();
    console.log(`Found ${logs.length} fallback logs:`, logs);
    return logs;
  },

 
  clearFallbackLogs() {
    const result = myLogger.clearFallbackLogs();
    console.log('Fallback logs cleared:', result);
    return result;
  },


  async testLogging() {
    console.log('Testing logging functionality...');
    try {
      const result = await myLogger.info('Debug test message', { 
        test: true, 
        timestamp: new Date().toISOString() 
      });
      console.log('Logging test result:', result);
      return result;
    } catch (error) {
      console.error('Logging test failed:', error);
      return { error: error.message };
    }
  },


  async getDebugInfo() {
    const info = {
      loggingServiceStatus: await this.checkLoggingService(),
      fallbackLogsCount: myLogger.getFallbackLogs().length,
      testResult: await this.testLogging(),
      timestamp: new Date().toISOString()
    };
    
    console.log('Debug Info:', info);
    return info;
  }
};


if (process.env.NODE_ENV === 'development') {
  window.debugUtils = debugUtils;
  console.log('Debug utils available as window.debugUtils');
  console.log('Available methods:');
  console.log('- window.debugUtils.checkLoggingService()');
  console.log('- window.debugUtils.viewFallbackLogs()');
  console.log('- window.debugUtils.clearFallbackLogs()');
  console.log('- window.debugUtils.testLogging()');
  console.log('- window.debugUtils.getDebugInfo()');
}

export default debugUtils;
