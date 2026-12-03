# Task 1: Manual Testing

## 1. Test Cases: "Add to Shopping List" Feature

The following fields are defined: **Test Case ID, Title, Priority, Preconditions, Test Data, Test Steps, Expected Result,** and **Postconditions**.

---

### Test Case 1: Positive – Add a Single Product (Authenticated User)

| Field | Details |
| :--- | :--- |
| **Test Case ID** | `TC-001` |
| **Title** | Add a single available product to the shopping list (Authenticated User) |
| **Priority** | High |
| **Preconditions** | 1. User is logged into a valid `aldi.us` account.<br>2. User has selected in-store shopping and a valid ALDI store.<br>3. The user's shopping list is currently empty (0 items). |
| **Test Data** | Product: `"Friendly Farms Whole Milk, 1 gal"` (In-stock item) |
| **Test Steps** | 1. Navigate to `https://www.aldi.us`.<br>2. Search for `"Whole Milk"` using the top search bar.<br>3. On the product card (or Product Detail Page), click the **"Add"** (or `+` list icon) button.<br>4. Click on the **Shopping List** icon in the top navigation bar to open the list view. |
| **Expected Result** | 1. The Add button changes to a counter button<br>2. The Shopping List items counter in the header increments from `0` to `1`.<br>3. Inside the Shopping List view, `"Friendly Farms Whole Milk, 1 gal"` is displayed with quantity `1` and correct data. |
| **Postconditions** | Product remains persisted in the user's shopping list even after a page refresh. |

---

### Test Case 2: Positive – Add a Product as a Guest (Not Logged In)

| Field | Details |
| :--- | :--- |
| **Test Case ID** | `TC-002` |
| **Title** | Add a product to the shopping list without being logged in |
| **Priority** | High |
| **Preconditions** | 1. User is in a clean browser session (unauthenticated / Guest mode).<br>2. User has selected in-store shopping and a valid ALDI store.<br>3. The shopping list is empty. |
| **Test Data** | Product: `"Large Avocados, each"` |
| **Test Steps** | 1. Navigate to `https://www.aldi.us`.<br>2. Search for `"Avocado"` using the top search bar.<br>3. On the product card, click the **"Add"** button.<br>4. Click on the **Shopping List** icon in the header to open the list view.<br>5. Reload the page and open the list again. |
| **Expected Result** | 1. The product is added without a sign-in prompt.<br>2. The Shopping List items counter in the header increments from `0` to `1`.<br>3. The list shows `"Large Avocados, each"` with quantity `1`. |
| **Postconditions** | The product remains in the guest shopping list after a page reload. |

---

### Test Case 3: Positive & Edge Case – Add Multiple Products, Handle Duplicates, and Verify Persistence

| Field | Details |
| :--- | :--- |
| **Test Case ID** | `TC-003` |
| **Title** | Add multiple distinct products, handle duplicate additions, and verify persistence |
| **Priority** | Medium |
| **Preconditions** | 1. User is logged into `aldi.us`.<br>2. User has selected in-store shopping and a valid ALDI store.<br>3. Shopping list is empty. |
| **Test Data** | Product A: `"Organic Bananas"`<br>Product B: `"Sourdough Bread"` |
| **Test Steps** | 1. Add **Product A** (`"Organic Bananas"`) to the shopping list.<br>2. Add **Product B** (`"Sourdough Bread"`) to the shopping list.<br>3. Attempt to add **Product A** a second time from the search results.<br>4. Open the **Shopping List** page and reload the browser (`F5`). |
| **Expected Result** | 1. Both distinct products appear in the shopping list.<br>2. Adding Product A a second time increments its quantity from `1` to `2` rather than creating a duplicate line item.<br>3. The shopping list items counter reflects the accurate total item count (`2`).<br>4. After reloading the page, all items and updated quantities remain intact. |
| **Postconditions** | Shopping list state matches backend persistence. |

---

### Test Case 4: Negative – Attempt to Add a Product While Offline

| Field | Details |
| :--- | :--- |
| **Test Case ID** | `TC-004` |
| **Title** | Negative: Attempt to add a product to the shopping list without a network connection |
| **Priority** | Medium |
| **Preconditions** | 1. User has selected in-store shopping and a valid ALDI store.<br>2. The shopping list is empty.<br>3. A product search results page is already loaded. |
| **Test Data** | Product: `"Large Avocados, each"` |
| **Test Steps** | 1. Disconnect the network (e.g., Chrome DevTools → Network → **Offline**).<br>2. On the product card, click the **"Add"** button.<br>3. Reconnect the network and reload the page.<br>4. Open the **Shopping List**. |
| **Expected Result** | 1. While offline, a clear error message is shown and the product is not presented as added by the shopping list items counter.<br>2. After reloading, the items counter shows `0` and the shopping list is empty. |
| **Postconditions** | The shopping list is unchanged. |

---

## 2. Bug Report

Found while running `TC-004` on `aldi.us`.

| Field | Details |
| :--- | :--- |
| **Bug ID** | `BUG-001` |
| **Summary / Title** | `[Frontend/Shopping List] Products added while offline are not saved, and no error is shown` |
| **Severity** | Major |
| **Priority** | High |
| **Environment** | Production (`https://www.aldi.us`)<br>OS: Windows 11<br>Browser: Chrome, latest stable (Desktop)<br>Network: Offline |
| **Related Test Case** | `TC-004` |
| **Preconditions** | 1. User has selected in-store shopping and a valid ALDI store.<br>2. The shopping list is empty.<br>3. A product search results page is already loaded. |
| **Steps to Reproduce** | 1. Disconnect the network (e.g., Chrome DevTools → Network → **Offline**).<br>2. On a product card, click the **"Add"** button. Repeat for other products.<br>3. Reconnect the network and reload the page.<br>4. Open the **Shopping List**. |
| **Actual Result** | 1. While offline, the shopping list items counter shows the products as added.<br>2. Several network requests fail, but no error message is shown.<br>3. The products are not saved, and the list is empty. |
| **Expected Result** | 1. A clear error message is shown and the products are not presented as added by the shopping list items counter.<br>2. The shopping list shows an error message as well. |
| **Impact** | Users believe the products are on their list and may miss them while shopping. |
