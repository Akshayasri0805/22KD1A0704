// Simple test script to verify URL shortener functionality
const urlService = require('./src/services/urlService.js');

async function testURLShortener() {
  console.log('Testing URL Shortener Service...');
  
  try {
    // Test URL shortening
    const testUrl = 'https://www.example.com/very-long-url-that-needs-shortening';
    console.log(`\n1. Testing URL shortening for: ${testUrl}`);
    
    const result = await urlService.default.shortenUrl(testUrl, null, 30);
    console.log('✓ URL shortened successfully:', result.shortUrl);
    console.log('✓ Short code:', result.shortCode);
    console.log('✓ Expires at:', result.expiresAt);
    
    // Test custom shortcode
    console.log('\n2. Testing custom shortcode...');
    const customResult = await urlService.default.shortenUrl(
      'https://www.google.com', 
      'google', 
      60
    );
    console.log('✓ Custom shortcode URL created:', customResult.shortUrl);
    
    // Test URL retrieval
    console.log('\n3. Testing URL retrieval...');
    const retrieved = await urlService.default.getUrlByShortCode(result.shortCode);
    console.log('✓ URL retrieved successfully:', retrieved.originalUrl);
    
    // Test click recording
    console.log('\n4. Testing click recording...');
    await urlService.default.recordClick(result.shortCode, {
      source: 'test',
      location: 'Test Location'
    });
    console.log('✓ Click recorded successfully');
    
    // Get all URLs
    console.log('\n5. Testing URL listing...');
    const allUrls = urlService.default.getAllUrls();
    console.log(`✓ Total URLs: ${allUrls.length}`);
    
    console.log('\n✓ All tests passed! The URL shortener is working correctly.');
    
  } catch (error) {
    console.error('✗ Test failed:', error.message);
  }
}


if (require.main === module) {
  testURLShortener();
}

module.exports = testURLShortener;
