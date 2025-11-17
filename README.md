# Search Material Engine

A powerful, cross-platform React application for extracting, searching, and managing hierarchical data from Excel files. Built with TypeScript, Material-UI, and Web Workers for optimal performance.

## Features

### **Multi-Level Data Extraction**
- **5-Level Hierarchical Processing**: Automatically processes Excel files with up to 5 levels of hierarchical data
- **Configurable Column Mapping**: Flexible configuration for item codes, descriptions, and details across different column layouts
- **Smart Sheet Detection**: Automatically detects and processes sheets by level (Level 1, Level 2, etc.)
- **Parent-Child Relationships**: Builds complete hierarchical relationships between data levels

### **Advanced Search Capabilities**
- **Fuzzy Search**: Intelligent partial matching using Fuse.js with scoring
- **Multi-Field Search**: Search across item codes, descriptions, and detail descriptions
- **Real-Time Results**: Instant search results with debounced input (Web Worker powered)
- **Level Filtering**: Filter search results by specific levels with item counts
- **Performance Optimized**: Non-blocking UI with background search processing

### **Item Code Generation**
- **Interactive Level Selection**: Select items from any level in any order
- **Live Code Preview**: Real-time generation of complete item codes (e.g., `AH - 001 - M1 - F01 - JIS`)
- **Autocomplete Search**: Search and select items with intelligent autocomplete
- **Visual Progress Tracking**: Progress indicators and completion status
- **Flexible Workflow**: No sequential restrictions - select levels freely

### **Modern UI/UX**
- **Material Design**: Beautiful, responsive interface using Material-UI components
- **Progressive Loading**: Smooth animations and loading states
- **Mobile Responsive**: Works seamlessly on desktop, tablet, and mobile devices
- **Dark/Light Theme Support**: Automatic theme adaptation
- **Accessibility**: Full keyboard navigation and screen reader support

## Requirements

- **Node.js**: 16.0 or higher
- **npm**: 7.0 or higher
- **Browser**: Modern browsers with Web Worker support
- **Excel Files**: .xlsx or .xls format

## Quick Start

### **1. Installation**
```bash
# Clone the repository
git clone <your-repository-url>

# Install dependencies
npm install

# Start development server
npm start
```

### **2. Upload Excel File**
1. Launch the application
2. Drag & drop or click to upload your Excel file
3. Wait for processing completion
4. Start searching and generating item codes!

### **3. Configure for Your Data Structure**
Update `src/utils/constants.ts` to match your Excel structure:

```typescript
export const DEFAULT_CONFIG: ExcelConfig = {
  sheets: {
    level1: {
      level: 1,
      name: 'Level 1',
      skipRows: 6,           // Skip header rows
      headerRow: 6,          // Header row index
      dataStartRow: 7,       // Data starts from row 8
      columns: { 
        itemCode: 0,         // Column A
        description: 1,      // Column B
        details: 2           // Column C
      }
    },
    // ... configure other levels
  }
};
```

## Project Structure

```
src/
├── components/                 # UI Components
│   ├── FileUpload/            # Drag & drop Excel upload
│   ├── SearchInterface/       # Search input & filters
│   ├── ResultsList/           # Search results display
│   ├── ItemCodeLookup/        # Item code search
│   ├── ItemCodeGenerator/     # Multi-level code generator
│   └── ItemDetailsModal/      # Item details popup
├── hooks/                     # Custom React Hooks
│   ├── useExcelProcessor.ts   # Excel file processing
│   ├── useSearch.ts          # Search functionality
│   ├── useWebWorkerSearch.ts # Web Worker search
│   ├── useItemManagement.ts  # Data management
│   └── useItemCodeGenerator.ts # Code generation logic
├── services/                  # Core Services
│   ├── ExcelService.ts       # Excel file processing
│   └── StorageService.ts     # Local storage operations
├── types/                     # TypeScript definitions
├── utils/                     # Helper functions & constants
├── config/                    # Environment configuration
└── App.tsx                    # Main application
```

## Configuration

### **Excel Data Structure**

Your Excel file should follow this structure:

**Level 1 Sheet:**
```
Row 1-6: Headers/explanations (skipped)
Row 7:   MATERIAL NUMBERING | ABBREVIATION | DESCRIPTION
Row 8:   AH                 | ADHESIVE     | Adhesive materials
```

**Level 2+ Sheets:**
```
Row 1-4: Headers/explanations (skipped)
Row 5:   TYPE | DESCRIPTION | DETAILS | PARENT_CODE
Row 6:   001  | 3 WAY       | Details | AH
```

### **Environment Configuration**

Create `.env.production` for deployment:
```bash
PUBLIC_URL=/Tools/search-engine
REACT_APP_WORKER_PATH=/Tools/search-engine/searchWorker.js
REACT_APP_DEPLOYMENT_PATH=/Tools/search-engine
```

Create `.env.development` for local development:
```bash
PUBLIC_URL=
REACT_APP_WORKER_PATH=/searchWorker.js
REACT_APP_DEPLOYMENT_PATH=
```

## Deployment

### **Local Development**
```bash
npm start
# Visit: http://localhost:3000
```

### **Production Build**
```bash
# Build for production
npm run build

# Build for specific deployment path
PUBLIC_URL=/Tools/search-engine npm run build
```

### **IIS Deployment**

1. **Build with correct path:**
```bash
set PUBLIC_URL=/Tools/search-engine && npm run build
```

2. **Copy files to IIS:**
```bash
xcopy build\* C:\inetpub\wwwroot\Tools\search-engine\ /E /Y
```

3. **Create web.config:**
```xml
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <system.webServer>
    <rewrite>
      <rules>
        <rule name="React Routes" stopProcessing="true">
          <match url=".*" />
          <conditions logicalGrouping="MatchAll">
            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
            <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
          </conditions>
          <action type="Rewrite" url="/Tools/search-engine/" />
        </rule>
      </rules>
    </rewrite>
  </system.webServer>
</configuration>
```

### **Other Deployment Options**
- **Nginx**: Update `PUBLIC_URL` to your server path
- **Apache**: Configure `.htaccess` for single-page app routing
- **Static Hosting**: Deploy build folder to any static host (Vercel, Netlify, etc.)

## Usage Guide

### **1. Search by Description**
- Type partial text (e.g., "FLG") in the search box
- Filter by specific levels using the dropdown
- Sort results by relevance, level, or item code
- Click "View Details" to see complete item information

### **2. Find by Item Code**
- Enter exact item code in the lookup tab
- Get complete item details and full hierarchy
- View related parent, child, and sibling items

### **3. Generate Item Code**
- Use the "Generate Item Code" tab
- Select items from any level in any order
- Search within each level using autocomplete
- Copy the generated code: `AH - 001 - M1 - F01 - JIS`

## Development

### **Available Scripts**
```bash
npm start          # Start development server
npm run build      # Build for production
npm test           # Run tests
npm run lint       # Run ESLint
npm run format     # Format code with Prettier
```

### **Adding New Features**
1. **Components**: Add to `src/components/` with corresponding hooks
2. **Business Logic**: Extract to custom hooks in `src/hooks/`
3. **Services**: Add data processing logic to `src/services/`
4. **Types**: Define TypeScript interfaces in `src/types/`

### **Code Style**
- **Functional Components**: Use React functional components with hooks
- **TypeScript**: Strict typing throughout the application
- **Custom Hooks**: Extract complex logic (>30 lines) to custom hooks
- **Material-UI**: Use Material-UI components for consistent design