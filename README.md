# Audit Log Viewer - React Frontend

A modern React application for viewing and filtering audit logs in a tabular format with sorting, pagination, and detailed view capabilities.

## Features

- ✅ Generic table component with sorting
- ✅ Pagination support
- ✅ Advanced filtering (User ID, Action, Entity Type)
- ✅ Detailed log viewer modal
- ✅ JSON data parsing and display
- ✅ Responsive design
- ✅ Status code badges
- ✅ Clean, modern UI

## Prerequisites

- Node.js 18+ 
- npm or yarn

## Setup Instructions

### 1. Install Dependencies

```bash
cd Frontend
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

The application will start at: `http://localhost:3000`

### 3. Build for Production

```bash
npm run build
```

Output will be in the `dist/` folder.

## Project Structure

```
Frontend/
├── src/
│   ├── components/
│   │   ├── GenericTable.jsx
│   │   └── AuditLogsViewer.jsx
│   ├── services/
│   │   └── auditLogService.js
│   ├── styles/
│   │   ├── index.css
│   │   ├── App.css
│   │   ├── GenericTable.css
│   │   └── AuditLogsViewer.css
│   ├── App.jsx
│   └── main.jsx
├── vite.config.js
├── index.html
└── package.json
```

## Components

### GenericTable
A reusable table component that supports:
- Sorting (click column headers)
- Custom rendering for each column
- Filtering by data
- Pagination
- Click events on rows

### AuditLogsViewer
Main component that:
- Fetches audit logs from the API
- Applies filters
- Handles pagination
- Shows detailed modal on row click
- Parses JSON changes data

## API Configuration

The API base URL is configured in `src/services/auditLogService.js`:

```javascript
const API_BASE_URL = 'https://localhost:7001/api';
```

Update this if your backend runs on a different port.

## Key Features Explained

### Sorting
Click any column header to sort. Click again to reverse sort order. The sort indicator (▲/▼) shows the current sort direction.

### Filtering
Use the filter inputs to narrow down results:
- **User ID**: Filter by specific user
- **Action**: Select from dropdown (CREATE, UPDATE, DELETE, VIEW, EXPORT)
- **Entity Type**: Filter by entity type
- **Page Size**: Choose how many records per page

### Pagination
Navigate through multiple pages using Previous/Next buttons. Current page is displayed.

### Details Modal
Click any row to view complete details including:
- All audit log fields
- Parsed JSON changes data
- Formatted timestamps

## Technologies Used

- **React 18**: UI library
- **Vite**: Build tool and dev server
- **Axios**: HTTP client
- **CSS**: Styling (no dependencies)

## Environment Configuration

The application supports HTTPS with a proxy for API calls:

```javascript
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'https://localhost:7001',
      changeOrigin: true,
      secure: false
    }
  }
}
```

## Styling

The application uses a purple gradient theme with:
- Clean, modern design
- Responsive grid layout
- Color-coded badges for status and actions
- Smooth transitions and animations
- Mobile-friendly interface

## Browser Support

Works on all modern browsers:
- Chrome 90+
- Safari 14+
- Firefox 88+
- Edge 90+

## Troubleshooting

### CORS Errors
If you see CORS errors, ensure the backend is running and CORS is properly configured in `Program.cs`.

### API Connection Issues
- Check if backend is running on `https://localhost:7001`
- Verify the connection string in the console
- Check network tab in browser developer tools

### SSL Certificate Issues
The dev configuration accepts self-signed certificates. For production, use valid certificates.
