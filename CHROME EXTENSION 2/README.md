# Sigma Beautifier - Vonage Extension

A beautiful Chrome extension for Vonage Sigma platform with SMS message search capabilities.

## 🎨 Features

- **Beautiful Side Panel UI** - Elegant brutalist-refined design with gold accents
- **SMS Message Search** - Search and view detailed SMS message information
- **Cookie Management** - Debug mode for viewing and managing cookies
- **Real-time Data** - Direct integration with Vonage Sigma API
- **User-Friendly Display** - Clean card-based layout for message details

## 📋 Prerequisites

- Chrome browser (latest version)
- Node.js (v14 or higher)
- npm or yarn
- Access to Vonage Sigma platform

## 🚀 Installation

### Part 1: Install the Chrome Extension

1. Extract the extension files to a folder
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right corner)
4. Click "Load unpacked"
5. Select the folder containing the extension files
6. The Sigma Beautifier extension icon should appear in your toolbar

### Part 2: Set Up the Backend Server

1. Open a terminal and navigate to the server directory
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
   
   Or use nodemon for development:
   ```bash
   npm run dev
   ```

4. You should see:
   ```
   ╔════════════════════════════════════════════╗
   ║   Sigma Beautifier API Server              ║
   ║   Running on http://localhost:3000         ║
   ╚════════════════════════════════════════════╝
   ```

## 📖 Usage

### Searching for SMS Messages

1. **Login to Vonage Sigma** - Make sure you're logged into https://sigma.vonage.com first
2. **Open the Extension** - Click the Sigma Beautifier icon in Chrome toolbar
3. **Navigate the Menu**:
   - The side panel will open with "Sigma Prime" menu
   - Click on "Sigma Prime" to expand
   - Click on "Search Message IDs" under SMS section
4. **Enter Search Details**:
   - **Message ID**: Enter the message ID you want to search
   - **Direction**: Select "Inbound" or "Outbound"
   - Click **Search**
5. **View Results** - Message details will display in a beautiful card format

### Message Details Displayed

The search results show:

- **Message Status** - Delivered/Failed badge
- **Message ID** - Unique identifier
- **From/To** - Sender and recipient numbers
- **Date & Time** - Sent and finalized timestamps
- **Network Information** - Carrier and country
- **Pricing** - Cost and currency
- **Performance** - Latency in milliseconds
- **Error Details** - Error codes and descriptions (if failed)
- **Technical Info** - Gateway, channel, account details
- **Message Content** - The actual SMS text

### Debug Tools

Click the **🐛 Debug Tools** button to access:
- Cookie viewer and search
- Permission diagnostics
- Cookie store information

## 🔧 Configuration

### Server Configuration

The server runs on `http://localhost:3000` by default. To change:

1. Edit `server.js`:
   ```javascript
   const PORT = 3000; // Change this
   ```

2. Update the extension's `sidepanel.js`:
   ```javascript
   const API_BASE_URL = 'http://localhost:3000'; // Match the port
   ```

### API Endpoints

- `GET /health` - Server health check
- `POST /api/search-message` - Search SMS messages

Example request:
```json
{
  "messageId": "3f8628844850461c8f9b851c84cf4ff3",
  "direction": "outbound",
  "cookies": [...]
}
```

## 🔐 Security & Authentication

The extension automatically captures and forwards Vonage cookies to the backend server. This requires:

1. You must be logged into Vonage Sigma in the same browser
2. The extension needs cookie permissions (already configured in manifest.json)
3. The backend server relays requests with proper authentication headers

**Important**: Never share your cookies or expose them publicly.

## 🎨 UI Components

### Main Menu
- Expandable sections
- Icon-based navigation
- Smooth animations

### Search Form
- Clean input fields
- Radio button groups
- Real-time status updates

### Results Display
- Card-based layout
- Color-coded status badges
- Organized field groups
- Highlighted key information

## 🛠️ Development

### Project Structure

```
sigma-beautifier/
├── manifest.json          # Extension configuration
├── background.js          # Service worker
├── sidepanel.html         # Main UI
├── sidepanel.js          # Frontend logic
├── icon.png              # Extension icon
├── server.js             # Backend API server
├── package.json          # Node.js dependencies
└── README.md             # This file
```

### Adding New Features

To add a new menu item:

1. Edit `sidepanel.html` - Add menu item:
   ```html
   <div class="menu-item" onclick="showNewFeature()">
     <span class="menu-icon">🆕</span>
     <span>New Feature</span>
   </div>
   ```

2. Edit `sidepanel.js` - Add navigation function:
   ```javascript
   function showNewFeature() {
     document.getElementById('mainMenu').style.display = 'none';
     document.getElementById('newFeatureView').style.display = 'block';
   }
   ```

3. Edit `server.js` - Add API endpoint if needed:
   ```javascript
   app.post('/api/new-feature', async (req, res) => {
     // Implementation
   });
   ```

## 🐛 Troubleshooting

### Extension not loading
- Make sure all files are in the same directory
- Check Chrome DevTools console for errors
- Verify manifest.json is valid JSON

### Server connection failed
- Ensure the server is running (`npm start`)
- Check that port 3000 is not in use
- Verify the API_BASE_URL in sidepanel.js matches your server

### No search results
- Make sure you're logged into Vonage Sigma
- Check that the message ID exists
- Verify direction (inbound/outbound) is correct
- Open browser DevTools and check Network tab for API errors

### Cookie issues
- Clear browser cookies and log back into Vonage
- Click "🐛 Debug Tools" → "Check Permissions"
- Ensure you're not in Incognito mode

## 📝 API Response Format

The Vonage API returns data in this format:

```json
{
  "request_status": "SUCCESS",
  "items_count": 1,
  "records": [{
    "message_id": "...",
    "direction": "outbound",
    "from": "...",
    "to": "...",
    "message_body": "...",
    "status": "delivered",
    "date_received": "2026-01-22T12:37:00+00:00",
    "total_price": "0.02431000",
    // ... more fields
  }]
}
```

## 🎯 Future Enhancements

Potential features to add:
- Bulk message search
- Message history export
- Advanced filtering options
- Analytics dashboard
- Multiple API integrations
- Dark/light theme toggle

## 📄 License

This project is for internal use. All rights reserved.
