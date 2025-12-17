# TechKart Project Documentation

## 1. Project Overview

TechKart is a complete e-commerce platform for buying and selling electronics. It connects a modern user interface with a powerful server and smart AI suggestions.

Why this project exists:
- Users can browse and buy gadgets easily.
- Admins can control the entire shop from a dashboard.
- It shows how to build a Full Stack App with AI integration.

---

## 2. Roles and Permissions

This system has two main types of users.

### User (Customer)
- Browse and Search for products.
- Add items to the Shopping Cart.
- Place orders and pay.
- View their own Order History.

### Admin (Shop Owner)
- Manage Inventory (Add, Edit, Delete products).
- Manage Users (Remove bad accounts).
- Manage Orders (Update status to Shipped or Delivered).
- View Business Statistics.

---

## 3. Visual System Diagrams

### High-Level Architecture

```text
       [ User Device ]
             |
             v
+---------------------------+
|   Frontend (React App)    |
+---------------------------+
             |
             v
+---------------------------+       +-------------------+
|   Backend (Node.js API)   | <---> |  Database (SQL)   |
+---------------------------+       +-------------------+
             |
             v
+---------------------------+       +-------------------+
|   Python AI Agent         | <---> |  Google Gemini    |
+---------------------------+       +-------------------+
```

---

## 4. Frontend: my-react-app

The Frontend is what you see in the browser. It is built using React components.

### Component Details

| Component | Why it is used | How Data is passed | Concepts Used |
| :--- | :--- | :--- | :--- |
| AuthProvider | Keeps the user logged in across all pages. | Context API provides "user" state to the whole app. | Context API, LocalStorage |
| CartProvider | Remembers items the user wants to buy. | Context API shares the "cart" array with Navbar and Cart Page. | Context API, useEffect |
| Home Page | The main landing page. Shows product grid. | Fetches list from API -> Saves to State -> Renders Grid. | API Calls (Axios), CSS Grid |
| Product Details | Shows full info for a single product. | Reads ID from URL -> Fetches Data -> Displays Info. | URL Params, Conditional UI |
| Admin Dashboard | A control center for Admins to manage the shop. | Fetches Lists (Users/Products) -> Admin edits -> Sends Updates. | Forms, Tabs, CRUD Operations |
| Login / Register | Allows users to sign in or create accounts. | User types input -> Form sends data to Backend -> Saves Token. | Form State, Input Validation |

### Frontend Data Flow
1. User interacts with the UI (clicks a button).
2. The Component updates its State (React useState).
3. If global data changes (like Cart), Context updates all pages.
4. If server data is needed, Axios sends a Request to the Backend.

---

## 5. Backend: TechKart-backend

The Backend runs on the server. It handles logic, security, and data storage.

### Component Details

| Component | Why it is used | How Data is passed | Concepts Used |
| :--- | :--- | :--- | :--- |
| Server.js | The starting point. Connects everything together. | Receives HTTP Requests -> Sends to Routes -> Returns Response. | Express Server, CORS |
| Middleware | Security guards. Checks if user is allowed. | Request -> Checks Token -> Calls next() if safe. | JWT Tokens, Request Interception |
| Auth Controller | Handles Login, Register, and Security. | Receives Password -> Hashes it -> Checks Database. | Encryption (Bcrypt), Token Signing |
| Product Controller | Manages the list of products in the shop. | Receives Data -> Queries Database (Sequelize) -> Returns JSON. | Database ORM, Async/Await |
| Order Controller | Handles checkout and order history. | Receives Cart Items -> Creates Order Record -> Clears Cart. | Transaction logic, Relationships |
| Rec. Controller | Connects the main app to the AI Agent. | Receives Product Name -> Calls Python URL -> Returns Suggestions. | API Proxying, Microservices |

### Backend Data Flow
1. Server receives an API Request (e.g., GET /products).
2. Router sends it to the correct Controller function.
3. Controller talks to the Database or Python Service.
4. Controller sends the result back as JSON.

---

## 6. Recommendation Flow (Python AI)

This is how we get smart product suggestions.

1. **Trigger**: The User views a product page (e.g., for "Gaming Mouse").
2. **Request**: The Backend sends this product name to the Python Service.
3. **Reasoning**:
   - The Python Agent receives "Gaming Mouse".
   - It sends a prompt to Google Gemini: "What accessories go with a Gaming Mouse?"
   - Google Gemini returns a list: "Mousepad, Mechanical Keyboard, Headset".
4. **Response**: The Python Service formats this list and sends it back.
5. **Display**: The Frontend shows "You Might Also Like: Mousepad, Keyboard...".

---

## 7. End-to-End Execution Flow

**Example Scenario: Buying a Laptop**

1. **Search**: User types "Laptop" on Frontend. React filters the list.
2. **View**: User clicks the Laptop card. Frontend fetches details.
3. **AI**: Frontend also asks for Recommendations. AI suggests a "Laptop Bag".
4. **Cart**: User clicks "Add to Cart". Frontend sends the item to Backend to save.
5. **Checkout**: User clicks "Buy". Frontend sends the Order to Backend.
6. **Save**: Backend creates an "Order" in the Database and clears the Cart.
7. **Ship**: Admin sees the new Order in Dashboard and ships it.

This flow ensures that data moves smoothly from the User's screen, through the Server logic, into the Database, and back again.
