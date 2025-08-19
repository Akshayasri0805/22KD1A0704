import myLogger from './loggingMiddleware';

class UrlShorteningService {
  constructor() {
    this.urlDatabase = JSON.parse(localStorage.getItem('myUrlData') || '[]');
    this.hostUrl = 'http://localhost:3000';
  }

  createRandomCode() {
    const characters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let index = 0; index < 6; index++) {
      code += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return code;
  }

  isValidUrl(url) {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  validateCustomCode(code) {
    return /^[a-zA-Z0-9]{1,20}$/.test(code);
  }

  checkCodeAvailability(code) {
    return !this.urlDatabase.some(item => item.shortCode === code);
  }

  async createShortUrl(originalUrl, customShortCode = null, validityMinutes = 30) {
    try {
      await myLogger.info('Starting URL shortening process', {
        originalUrl,
        customShortCode,
        validityMinutes
      });
      if (!this.isValidUrl(originalUrl)) {
        await myLogger.error('Invalid URL provided', { originalUrl });
        throw new Error('Invalid URL format');
      }
      let shortCode;
      if (customShortCode) {
        if (!this.validateCustomCode(customShortCode)) {
          await myLogger.error('Invalid custom shortcode', { customShortCode });
          throw new Error('Invalid shortcode format');
        }
        if (!this.checkCodeAvailability(customShortCode)) {
          await myLogger.error('Shortcode already exists', { customShortCode });
          throw new Error('Shortcode already exists');
        }
        shortCode = customShortCode;
      } else {
        do {
          shortCode = this.createRandomCode();
        } while (!this.checkCodeAvailability(shortCode));
      }
      const newUrlRecord = {
        id: Date.now().toString(),
        originalUrl,
        shortCode,
        shortUrl: `${this.hostUrl}/${shortCode}`,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + validityMinutes * 60 * 1000).toISOString(),
        validityMinutes,
        clicks: [],
        clickCount: 0
      };

      this.urlDatabase.push(newUrlRecord);
      this.persistData();

      await myLogger.info('URL shortened successfully', {
        shortCode,
        originalUrl,
        expiresAt: newUrlRecord.expiresAt
      });

      return newUrlRecord;
    } catch (error) {
      await myLogger.error('Error shortening URL', { error: error.message });
      throw error;
    }
  }

  async getUrlByShortCode(shortCode) {
    try {
      const urlEntry = this.urlDatabase.find(url => url.shortCode === shortCode);
      
      if (!urlEntry) {
        await myLogger.warn('Short URL not found', { shortCode });
        return null;
      }
      if (new Date() > new Date(urlEntry.expiresAt)) {
        await myLogger.warn('Short URL expired', { shortCode, expiresAt: urlEntry.expiresAt });
        return null;
      }

      return urlEntry;
    } catch (error) {
      await myLogger.error('Error retrieving URL', { shortCode, error: error.message });
      throw error;
    }
  }

  async recordClick(shortCode, clickData = {}) {
    try {
      const urlEntry = this.urlDatabase.find(url => url.shortCode === shortCode);
      
      if (!urlEntry) {
        await myLogger.warn('Attempted to record click for non-existent URL', { shortCode });
        return false;
      }

      const click = {
        timestamp: new Date().toISOString(),
        source: clickData.source || 'direct',
        location: clickData.location || 'Unknown',
        userAgent: clickData.userAgent || 'Unknown'
      };

      urlEntry.clicks.push(click);
      urlEntry.clickCount++;
      this.persistData();

      await myLogger.info('Click recorded', {
        shortCode,
        clickData: click,
        totalClicks: urlEntry.clickCount
      });

      return true;
    } catch (error) {
      await myLogger.error('Error recording click', { shortCode, error: error.message });
      throw error;
    }
  }

  getAllUrls() {
    return this.urlDatabase;
  }

  persistData() {
    localStorage.setItem('myUrlData', JSON.stringify(this.urlDatabase));
  }

  clearExpiredUrls() {
    const now = new Date();
    const activeUrls = this.urlDatabase.filter(url => new Date(url.expiresAt) > now);
    this.urlDatabase = activeUrls;
    this.persistData();
  }
}

const myUrlService = new UrlShorteningService();
export default myUrlService;
