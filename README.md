# My URL Shortener App

A modern URL shortening application built with React and Material-UI. This app allows users to create shortened URLs with custom validity periods and provides comprehensive analytics.

Features

Core Functionality
- Bulk URL Shortening: Shorten up to 5 URLs simultaneously
- Custom Shortcodes: Optional custom shortcodes with validation
- Configurable Validity: Set custom expiry times (default: 30 minutes)
- Client-side Routing: Handle redirections within the React app
- Real-time Statistics: Comprehensive analytics for all shortened URLs

### Technical Features
- Extensive Logging: Integration with remote logging middleware
- Material-UI Design: Modern, responsive user interface
- **Client-side Validation**: Form validation with user-friendly error messages
- **Local Storage**: Persistent data storage in browser
- **Click Tracking**: Detailed analytics with timestamp and source tracking

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone or navigate to the project directory**
   ```bash
   cd url-shortener
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

## Application Structure

### Pages

 1. URL Shortener Page (`/`)
- **Bulk URL Input**: Forms for up to 5 URLs
- **Custom Options**: 
  - Optional custom shortcodes (alphanumeric, max 20 characters)
  - Validity period in minutes (1-525600)
- **Results Display**: Shows shortened URLs with expiry dates
- **Copy to Clipboard**: Quick copy functionality for shortened URLs

 2. Statistics Page (`/statistics`)
- **Summary Dashboard**: Total URLs, active URLs, total clicks
- **Search & Filter**: Search through all URLs
- **Detailed Analytics**: 
  - Click history with timestamps
  - Source tracking
  - Geographical information (when available)
- URL Management: View all created URLs with status indicators

### URL Redirection
- Direct Access*: `http://localhost:3000/{shortCode}` redirects to original URL
- Click Tracking: Automatically records click data
- Expiry Handling: Graceful handling of expired URLs

## Technical Implementation

 Services

 Logging Middleware (`src/services/loggingMiddleware.js`)
- Remote logging to evaluation service
- Comprehensive error tracking
- Multiple log levels (INFO, WARN, ERROR, DEBUG)
- Structured logging with additional data

 URL Service (`src/services/urlService.js`)
- URL shortening logic
- Local storage management
- Click tracking
- Validation utilities
- Expiry management

 Components

 URLShortenerPage
- Multi-form interface for bulk URL shortening
- Real-time validation
- Result display with copy functionality
- Error handling with user-friendly messages

 StatisticsPage
- Dashboard with summary statistics
- Searchable URL list
- Expandable details with click history
- Status indicators for URL validity

### Validation Rules

 URLs
- Must be valid URL format
- Required for submission

 Custom Shortcodes
- Optional field
- Alphanumeric characters only
- Maximum 20 characters
- Must be unique across all URLs

 Validity Period
- Integer values only
- Range: 1-525600 minutes (1 minute to 1 year)
- Default: 30 minutes

 Configuration

 Logging Configuration
The application is pre-configured with logging credentials:
- Service URL: `http://20.244.56.144/evaluation-service`
- Client ID: `809dad08-ca66-46b5-a603-4dfbf78f6eef`
- Access Token: Pre-configured for evaluation

 Application Settings
- Base URL: `http://localhost:3000`
- Default Validity: 30 minutes
- Maximum URLs per batch: 5
- Storage: Browser localStorage

 Data Persistence

The application uses browser localStorage to persist:
- Shortened URLs and metadata
- Click history and analytics
- Creation and expiry timestamps

Data persists across browser sessions and is automatically cleaned up when URLs expire.

 Error Handling

 Client-side Validation
- Real-time form validation
- User-friendly error messages
- Visual feedback for invalid inputs

 Runtime Errors
- Graceful error handling for API failures
- Fallback behavior for logging service issues
- User notification for system errors

 Browser Compatibility

- Modern browsers with ES6+ support
- Chrome, Firefox, Safari, Edge
- Mobile responsive design

 Development

 Available Scripts
- `npm start`: Start development server
- `npm run build`: Build for production
- `npm test`: Run tests
- `npm run eject`: Eject from Create React App

 Project Structure
```
src/
├── components/
│   ├── URLShortenerPage.js
│   └── StatisticsPage.js
├── services/
│   ├── loggingMiddleware.js
│   └── urlService.js
└── App.js
```
 Logging Integration

The application extensively uses the logging middleware for:
- User actions (URL creation, clicks)
- System events (app initialization, data loading)
- Error tracking and debugging
- Performance monitoring

All logs are sent to the remote evaluation service with structured data for comprehensive monitoring.

 Security Considerations

- **Client-side Only**: No sensitive data stored on servers
- **URL Validation**: Prevents malicious URL injection
- **Shortcode Validation**: Alphanumeric restriction prevents XSS
- **Local Storage**: Data isolated to browser session

 Performance

- **Lazy Loading**: Components loaded on demand
- **Efficient Rendering**: React optimization patterns
- **Local Storage**: Fast data access
- **Material-UI**: Optimized component library

 Future Enhancements<img width="1920" height="1080" alt="Screenshot (1096)" src="https://github.com/user-attachments/assets/e1a5aa65-2b7a-4df2-a12b-a377e71a573d" />


Potential improvements for production use:<img width="1920" height="1080" alt="Screenshot (1098)" src="https://github.com/user-attachments/assets/f9ac4644-5333-4c6b-a725-4e10ba28a861" />

- Backend API integration
- User authentication
- Database persistence
- Real geolocation services
- Bulk export functionality
- Advanced analytics dashboard
- API rate limiting
- URL preview functionality
