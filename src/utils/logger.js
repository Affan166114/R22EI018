class Logger {
  constructor() {
    this.logs = [];
    this.maxLogs = 1000; // Keep last 1000 logs in memory
  }

  log(level, message, data = null) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      message,
      data,
      url: window.location.href,
      userAgent: navigator.userAgent
    };

    this.logs.push(logEntry);
    
    // Keep only the last maxLogs entries
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // In a real application, you might want to send logs to a server
    // For now, we'll store them in localStorage for persistence
    this.persistLogs();
  }

  info(message, data = null) {
    this.log('INFO', message, data);
  }

  warn(message, data = null) {
    this.log('WARN', message, data);
  }

  error(message, data = null) {
    this.log('ERROR', message, data);
  }

  debug(message, data = null) {
    this.log('DEBUG', message, data);
  }

  persistLogs() {
    try {
      localStorage.setItem('urlShortenerLogs', JSON.stringify(this.logs));
    } catch (error) {
      // If localStorage is full, clear old logs and try again
      this.logs = this.logs.slice(-500);
      try {
        localStorage.setItem('urlShortenerLogs', JSON.stringify(this.logs));
      } catch (e) {
        // If still fails, just keep logs in memory
      }
    }
  }

  loadLogs() {
    try {
      const storedLogs = localStorage.getItem('urlShortenerLogs');
      if (storedLogs) {
        this.logs = JSON.parse(storedLogs);
      }
    } catch (error) {
      this.error('Failed to load logs from localStorage', error);
    }
  }

  getLogs() {
    return [...this.logs];
  }

  clearLogs() {
    this.logs = [];
    localStorage.removeItem('urlShortenerLogs');
  }

  // Get logs for a specific time period
  getLogsByTimeRange(startTime, endTime) {
    return this.logs.filter(log => {
      const logTime = new Date(log.timestamp);
      return logTime >= startTime && logTime <= endTime;
    });
  }

  // Get logs by level
  getLogsByLevel(level) {
    return this.logs.filter(log => log.level === level);
  }
}

// Create a singleton instance
const logger = new Logger();

// Load existing logs on initialization
logger.loadLogs();

export default logger;
