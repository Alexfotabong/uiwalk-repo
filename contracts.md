# Budget Planner API Contracts

## API Endpoints

### 1. Transactions API
```
GET /api/transactions - Get all transactions
POST /api/transactions - Create new transaction
DELETE /api/transactions/{id} - Delete transaction
```

### 2. Categories API
```
GET /api/categories - Get all categories (income & expense)
```

### 3. Statistics API
```
GET /api/statistics - Get income/expense totals and category breakdowns
```

## Data Models

### Transaction Model
```json
{
  "id": "string",
  "amount": "number",
  "category": "string", 
  "type": "income|expense",
  "description": "string",
  "date": "string (ISO date)"
}
```

### Category Model
```json
{
  "id": "string",
  "name": "string",
  "type": "income|expense", 
  "color": "string (hex color)"
}
```

## Mock Data to Replace

### From mock.js:
- `mockTransactions` array → Replace with API calls to `/api/transactions`
- `categories` object → Replace with API calls to `/api/categories`
- `initializeStorage()` → Remove, fetch from API instead
- `saveToStorage()` → Remove, use API calls instead

## Frontend Integration Changes

### Dashboard.js:
- Replace `initializeStorage()` with API call to fetch transactions
- Replace localStorage save in `addTransaction()` with API POST
- Replace localStorage save in `deleteTransaction()` with API DELETE
- Add API call to `/api/statistics` for real-time totals

### AddTransaction.js:
- Keep current form logic
- Update form submission to call API instead of local callback

### CategorySummary.js:
- Keep current calculation logic
- Update to use real-time data from API

### TransactionList.js:
- Keep current filtering and display logic
- Update delete function to call API

## Implementation Plan

1. **Create MongoDB models**: Transaction and Category
2. **Create API endpoints**: transactions, categories, statistics
3. **Update frontend**: Replace mock functions with API calls
4. **Remove mock.js dependencies**: Clean up local storage usage
5. **Add error handling**: Toast notifications for API errors
6. **Test integration**: Ensure smooth frontend-backend communication

## Local Storage Removal
- Remove all localStorage.setItem/getItem calls
- Remove mock.js imports from components
- Update useEffect hooks to fetch from API
- Add loading states for API calls