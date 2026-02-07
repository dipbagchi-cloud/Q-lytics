# 🚀 Quick Start Guide - Tableau Replica

## ✅ Application is Running!

**Frontend URL**: http://localhost:3003  
**Status**: ✅ Live and Ready

---

## 🎯 How to Access the Visualization Builder

### Option 1: Direct Access (Recommended for Testing)
**Simply go to**: http://localhost:3003/dashboard/explore

This will take you directly to the visualization builder, bypassing login.

### Option 2: Through Login Flow
1. Go to: http://localhost:3003
2. Click "Login"
3. Use credentials:
   - **Email**: `admin@tableau-replica.com`
   - **Password**: `admin123`
4. Click "Sign In"
5. You'll be redirected to Dashboard
6. Click "New Workbook" or "Explore" in sidebar

---

## 🎨 Building Your First Visualization

Once you're on the Explore page (`/dashboard/explore`):

### Step 1: Understand the Interface
- **Left Panel**: Data Pane with fields
- **Middle Panel**: Marks Card (Color, Size, Chart Type)
- **Right Panel**: Canvas with Shelves (Columns, Rows, Filters)
- **Top Toolbar**: Workbooks and Export buttons

### Step 2: Create a Simple Bar Chart
1. **Drag** `Category` from Data Pane → **Columns** shelf
2. **Drag** `Sales` from Data Pane → **Rows** shelf
3. **See** the bar chart appear instantly! 🎉

### Step 3: Add Color
1. **Drag** `Region` → **Color** (in Marks Card)
2. **See** colored bars by region!

### Step 4: Add a Filter
1. **Drag** `Category` → **Filters** shelf (top)
2. **Uncheck** "Furniture"
3. **See** chart update with filtered data!

### Step 5: Save Your Work
1. Click **"Workbooks"** in top toolbar
2. Click **"Save Current"**
3. Enter name: "My First Analysis"
4. Click **"Save"**
5. Your workbook is saved to localStorage!

---

## 📊 Available Features

### Chart Types (5)
- ✅ **Bar Chart**: Category + Measure
- ✅ **Line Chart**: Date + Measure (auto-detected)
- ✅ **Area Chart**: Select "Area" in Marks Card
- ✅ **Pie Chart**: Select "Pie" in Marks Card
- ✅ **Scatter/Bubble**: 2 Measures (+ Size for bubble)

### Filters (2 Types)
- ✅ **Dimension Filters**: Multi-select checkboxes
- ✅ **Measure Filters**: Range sliders with numeric inputs

### Calculated Fields
1. Click **"Create Calculated Field"** (bottom of Data Pane)
2. Enter name: "Profit Margin"
3. Enter formula: `[Profit] / [Sales]`
4. Select Type: Number, Role: Measure
5. Click **"Create Field"**
6. Drag to Rows to visualize!

### Export Options
Click **"Export"** dropdown:
- ✅ **CSV**: Download filtered data
- ✅ **PNG**: High-resolution chart image
- ✅ **Clipboard**: Copy for Excel/Sheets
- ✅ **JSON**: Export workbook

### Datasets (3)
- ✅ **Sample - Superstore**: Retail sales data
- ✅ **Sales Pipeline**: B2B opportunities
- ✅ **Website Analytics**: Web traffic data

---

## 🎯 Quick Examples

### Example 1: Sales by Category
```
1. Columns: Category
2. Rows: Sales
3. Result: Bar chart
```

### Example 2: Profit Trend Over Time
```
1. Switch to "Website Analytics" dataset
2. Columns: Date
3. Rows: Page Views
4. Result: Line chart (auto-detected)
```

### Example 3: Bubble Chart
```
1. Columns: Sales
2. Rows: Profit
3. Color: Category (in Marks Card)
4. Size: Quantity (in Marks Card)
5. Result: Bubble chart with colored categories
```

### Example 4: Filtered Analysis
```
1. Columns: Sub-Category
2. Rows: Sales
3. Filters: Category = "Technology" only
4. Color: Region
5. Result: Filtered bar chart by region
```

---

## 🔧 Troubleshooting

### "Page not loading"
- **Solution**: Refresh the page (Ctrl+F5)
- **Check**: Server is running on port 3003

### "Login not working"
- **Solution**: Go directly to http://localhost:3003/dashboard/explore
- **Note**: Login is client-side only, no backend required

### "Chart not appearing"
- **Check**: Both Columns AND Rows have fields
- **Try**: Clear and re-add fields

### "Workbook not saving"
- **Check**: Browser localStorage is enabled
- **Note**: Workbooks save to browser, not server

---

## 📚 Documentation

- **Phase 1**: `PHASE_1_COMPLETE.md` - Foundation
- **Phase 2**: `PHASE_2_COMPLETE.md` - Drag-and-drop
- **Phase 3**: `PHASE_3_COMPLETE.md` - Filters & Calculations
- **Phase 4**: `PHASE_4_COMPLETE.md` - Persistence & Export
- **Complete**: `PROJECT_COMPLETE.md` - Full summary

---

## 🎉 You're Ready!

**Go to**: http://localhost:3003/dashboard/explore

**Start building amazing visualizations!** 🚀

---

**Need Help?**
- Check the documentation files
- All features are working
- No backend required for current features
- Everything runs in the browser!
