# URL Shortener - React Frontend Application

A modern URL shortener web application built with React and Material UI. Create shortened URLs with custom shortcodes, validity periods, and analytics.

## Screenshots

### Main URL Shortener Page

![URL Shortener Page](./screenshots/screenshots-url-shortener.png)

### Statistics and Analytics Page

![Statistics Page](./screenshots/screenshots-statistics.png)

## Features

- **URL Shortening**: Create shortened URLs with custom shortcodes
- **Custom Shortcodes**: 3-20 characters, alphanumeric + hyphens
- **Validity Periods**: Set custom expiration times (default: 30 minutes)
- **Analytics**: View click statistics and detailed analytics
- **Real-time Validation**: Prevents use of example domains
- **Responsive Design**: Works on desktop and mobile

## Installation

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start the development server**

   ```bash
   npm start
   ```

3. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

### Creating Short URLs

1. Enter the original URL you want to shorten
2. Optionally provide a custom shortcode (3-20 characters)
3. Optionally set a validity period in minutes (default: 30)
4. Click "Create Short Links"

**Important**: Use real website URLs like `https://google.com`, `https://github.com`. Avoid example domains like `example.com`.

### Viewing Statistics

- Click the "Statistics" tab to view all shortened URLs
- See creation dates, expiry dates, and click counts
- Click the analytics icon for detailed click data

### Using Short URLs

- Copy the generated short URL using the copy button
- Share the URL with others
- URLs automatically redirect to the original destination
- URLs expire after the specified validity period

## Project Structure

```
src/
├── components/          # Navigation and redirect handling
├── pages/              # URL shortener and statistics pages
├── services/           # API service with mock data
├── utils/              # Logging and validation utilities
├── App.js             # Main application component
└── index.js           # Application entry point
```

## Available Scripts

- `npm start` - Runs the app in development mode
- `npm build` - Builds the app for production
- `npm test` - Launches the test runner

## Troubleshooting

- **Port 3000 in use**: The app will automatically suggest a different port
- **"Example Domain" error**: Use real website URLs instead of example.com
- **URLs showing as expired**: This has been fixed in the latest version
- **Dependencies issues**: Run `npm cache clean --force` and reinstall
