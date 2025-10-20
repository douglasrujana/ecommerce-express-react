# Implementation Plan - Admin Layout & Public Store

## Task List

- [x] 1. Setup Base Layout Structure






- [ ] 1.1 Create AdminLayout component with sidebar and topbar
  - Create `client/src/layouts/AdminLayout.tsx`
  - Implement responsive sidebar (collapsible)
  - Implement topbar with user menu


  - Add mobile hamburger menu
  - _Requirements: 1, 2, 3, 11_

- [x] 1.2 Create PublicLayout component


  - Create `client/src/layouts/PublicLayout.tsx`
  - Implement responsive header with cart
  - Implement footer with links
  - _Requirements: 15, 19, 20_

- [ ] 1.3 Create shared UI components
  - Create Button, Input, Select, Textarea components
  - Create Card, Modal, Dropdown components
  - Create Loading, Skeleton, Toast components
  - Add Tailwind CSS or styled-components
  - _Requirements: All_

- [ ] 2. Implement Admin Sidebar Navigation
- [ ] 2.1 Create Sidebar component with navigation items
  - Implement sidebar items with icons
  - Add active state highlighting
  - Add permission-based visibility
  - Implement collapse/expand animation
  - _Requirements: 2, 13_

- [ ] 2.2 Create SidebarItem component
  - Implement hover effects
  - Add badge support for notifications
  - Add nested items support (optional)
  - _Requirements: 2_

- [ ] 3. Implement Admin Topbar
- [ ] 3.1 Create Topbar component
  - Add logo and menu toggle
  - Add breadcrumbs navigation
  - Add user menu dropdown
  - Add notifications dropdown





  - _Requirements: 3_

- [ ] 3.2 Create UserMenu dropdown
  - Show user name and avatar
  - Add "My Profile" link

  - Add "Settings" link
  - Add "Logout" button
  - _Requirements: 3, 10_







- [ ] 4. Implement Dashboard Page
- [ ] 4.1 Create Dashboard page component
  - Create `/admin/dashboard` route
  - Add metrics cards (users, products, orders, revenue)

  - Add recent orders list
  - Add low stock products alert
  - _Requirements: 4_

- [ ] 4.2 Create MetricCard component
  - Display metric value and label
  - Add trend indicator (up/down)

  - Add loading skeleton
  - _Requirements: 4, 12_

- [ ] 5. Implement Users Management
- [ ] 5.1 Create Users list page
  - Create `/admin/users` route
  - Implement DataTable with users
  - Add search and filters
  - Add "Create User" button
  - Add pagination
  - _Requirements: 5, 14_

- [ ] 5.2 Create User form modal
  - Create form with email, name, role fields
  - Add Zod validation schema
  - Implement create user API call
  - Implement update user API call
  - Show success/error toasts
  - _Requirements: 5, 12_

- [ ] 5.3 Implement user actions
  - Add edit button per user
  - Add delete button with confirmation
  - Add bulk delete action
  - _Requirements: 5, 15_


- [ ] 6. Implement Products Management
- [ ] 6.1 Create Products list page
  - Create `/admin/products` route
  - Implement DataTable with products
  - Add search by name/SKU
  - Add filters (category, stock, price)
  - Add pagination
  - _Requirements: 6, 14_

- [ ] 6.2 Create Product form page
  - Create `/admin/products/new` and `/admin/products/:id/edit` routes
  - Add form fields (name, description, price, stock, category, images)
  - Add image upload with preview
  - Add Zod validation
  - Implement create/update API calls
  - _Requirements: 6_

- [ ] 6.3 Implement product actions
  - Add edit button (navigate to edit page)
  - Add delete button with confirmation
  - Add bulk actions (delete, activate, deactivate)
  - _Requirements: 6, 15_

- [ ] 7. Implement Categories Management
- [ ] 7.1 Update Categories page for admin layout
  - Integrate existing CategoryManager into admin layout
  - Update routes to `/admin/categories`
  - Ensure sidebar navigation works
  - _Requirements: 7_

- [ ] 7.2 Add category filters and search
  - Add search by name
  - Add filter by active/inactive
  - Add toggle between list/tree view
  - _Requirements: 7, 14_

- [ ] 8. Implement Orders Management
- [ ] 8.1 Create Orders list page
  - Create `/admin/orders` route
  - Implement DataTable with orders
  - Show order ID, customer, date, total, status
  - Add filters by status and date
  - Add search by order ID or customer
  - _Requirements: 8, 14_

- [ ] 8.2 Create Order detail page
  - Create `/admin/orders/:id` route
  - Show order details (items, quantities, prices)
  - Show customer info and shipping address
  - Show payment method and status
  - Add status update dropdown
  - _Requirements: 8_

- [ ] 8.3 Implement order actions
  - Add "View Details" button
  - Add status change functionality
  - Add "Cancel Order" button with confirmation
  - Send notification on status change
  - _Requirements: 8_

- [ ] 9. Implement Roles & Permissions Management
- [ ] 9.1 Create Roles list page
  - Create `/admin/roles` route
  - Show list of roles with user count
  - Add "Create Role" button
  - Show permissions per role
  - _Requirements: 9_

- [ ] 9.2 Create Role form modal
  - Add form fields (name, description)
  - Add permissions checkboxes grouped by module
  - Implement create/update role API calls
  - _Requirements: 9_

- [ ] 9.3 Implement role actions
  - Add edit button per role
  - Add delete button with validation (no users)
  - Show users with role
  - Add assign role to user functionality
  - _Requirements: 9, 13_

- [ ] 10. Implement Settings Page
- [ ] 10.1 Create Settings page
  - Create `/admin/settings` route
  - Add tabs for different settings sections
  - Implement General settings (site name, logo, description)
  - _Requirements: 10_

- [ ] 10.2 Add Email settings
  - Add SMTP configuration form





  - Add email template editor
  - Add test email button
  - _Requirements: 10_

- [ ] 10.3 Add Payment settings
  - Add payment methods configuration

  - Add API keys management (encrypted)
  - _Requirements: 10_

- [ ] 11. Implement Authentication Flow
- [ ] 11.1 Create Login page
  - Create `/login` route

  - Add email/password form
  - Add Zod validation
  - Implement login API call
  - Store JWT tokens in localStorage
  - _Requirements: 10_

- [ ] 11.2 Implement role-based redirects
  - Redirect admin to `/admin/dashboard` after login
  - Redirect user to `/` after login
  - Redirect to `/login` if not authenticated
  - Show 403 page if insufficient permissions
  - _Requirements: 10, 13_

- [ ] 11.3 Create ProtectedRoute component
  - Check authentication before rendering
  - Check permissions if required
  - Redirect to login if not authenticated
  - Show 403 if no permission
  - _Requirements: 10, 13_

- [ ] 12. Implement Public Home Page
- [ ] 12.1 Create Home page
  - Create `/` route
  - Add Hero section with CTA
  - Add featured categories section
  - Add featured products section
  - Add benefits section
  - Add newsletter signup
  - _Requirements: 15_

- [ ] 12.2 Optimize home page performance
  - Implement lazy loading for images
  - Add skeleton loaders
  - Optimize hero image
  - _Requirements: 15_

- [ ] 13. Implement Product Detail Page
- [ ] 13.1 Create Product detail page
  - Create `/products/:id` route
  - Add image gallery with zoom
  - Show product info (name, price, description)
  - Add quantity selector
  - Add "Add to Cart" button
  - Show related products
  - _Requirements: 16_

- [ ] 13.2 Implement cart functionality
  - Add to cart action
  - Update cart count in header
  - Show success toast
  - Validate stock availability
  - _Requirements: 16_

- [ ] 14. Implement Checkout Flow
- [ ] 14.1 Create Cart page
  - Create `/cart` route
  - Show cart items with quantities
  - Add update quantity functionality
  - Add remove item functionality
  - Show subtotal and total
  - Add "Proceed to Checkout" button
  - _Requirements: 17_

- [ ] 14.2 Create Checkout page
  - Create `/checkout` route
  - Implement multi-step form (cart, shipping, payment, confirmation)
  - Add breadcrumb showing current step
  - Add shipping address form
  - Add payment method selection
  - _Requirements: 17_

- [ ] 14.3 Create Order confirmation page
  - Show order confirmation with order number
  - Show order summary
  - Send confirmation email
  - Clear cart
  - Add "View Order" button
  - _Requirements: 17_

- [ ] 15. Implement Customer Dashboard
- [ ] 15.1 Create Customer dashboard layout
  - Create `/dashboard` route
  - Add sidebar with sections (profile, orders, addresses)
  - Implement responsive layout
  - _Requirements: 18_

- [ ] 15.2 Create My Orders page
  - Show list of customer orders
  - Add filters by status
  - Add "View Details" button
  - Show order tracking info
  - _Requirements: 18_

- [ ] 15.3 Create My Profile page
  - Show user profile form
  - Add change password functionality
  - Add save changes button
  - _Requirements: 18_

- [ ] 16. Implement Responsive Header
- [ ] 16.1 Create Header component
  - Add logo
  - Add search bar
  - Add user menu icon
  - Add cart icon with count badge
  - Add categories menu
  - _Requirements: 19_

- [ ] 16.2 Implement mobile responsive header
  - Collapse menu to hamburger on mobile
  - Make search expandable
  - Optimize for touch interactions
  - _Requirements: 19, 11_

- [ ] 17. Implement Footer
- [ ] 17.1 Create Footer component
  - Add company info column
  - Add quick links column
  - Add help/support column
  - Add newsletter signup
  - Add social media links
  - Add legal links (terms, privacy)
  - _Requirements: 20_

- [ ] 18. Implement Search & Filters
- [ ] 18.1 Create search functionality
  - Implement debounced search
  - Add search suggestions
  - Show search results page
  - _Requirements: 14_

- [ ] 18.2 Create filter components
  - Add category filter
  - Add price range filter
  - Add stock filter
  - Add sort options
  - Update URL with query params
  - _Requirements: 14_

- [ ] 19. Implement Loading States
- [ ] 19.1 Create loading components
  - Create Skeleton component
  - Create Spinner component
  - Create PageLoader component
  - _Requirements: 12_

- [ ] 19.2 Add loading states to all pages
  - Show skeleton while loading data
  - Show spinner for actions
  - Show page loader for route changes
  - _Requirements: 12_

- [ ] 20. Implement Error Handling
- [ ] 20.1 Create error components
  - Create ErrorBoundary component
  - Create ErrorFallback component
  - Create 404 page
  - Create 403 page
  - Create 500 page
  - _Requirements: 12_

- [ ] 20.2 Add error handling to API calls
  - Handle network errors
  - Handle 401 (redirect to login)
  - Handle 403 (show forbidden page)
  - Handle 500 (show error message)
  - Show user-friendly error messages
  - _Requirements: 12_

- [ ] 21. Implement Accessibility
- [ ] 21.1 Add semantic HTML
  - Use proper HTML5 elements
  - Add ARIA labels where needed
  - Add alt text to images
  - _Requirements: All_

- [ ] 21.2 Implement keyboard navigation
  - Add focus styles
  - Implement focus trap in modals
  - Add keyboard shortcuts (optional)
  - Test with screen readers
  - _Requirements: All_

- [ ] 22. Implement Performance Optimizations
- [ ] 22.1 Add code splitting
  - Lazy load admin pages
  - Lazy load public pages
  - Create vendor chunks
  - _Requirements: All_

- [ ] 22.2 Optimize images
  - Add image optimization
  - Implement lazy loading
  - Add responsive images
  - _Requirements: 15, 16_

- [ ] 23. Add Testing
- [ ] 23.1 Write unit tests for components
  - Test Sidebar component
  - Test DataTable component
  - Test Form components
  - _Requirements: All_

- [ ] 23.2 Write integration tests
  - Test user flows (login, create product, etc.)
  - Test API integration
  - _Requirements: All_

- [ ] 24. Final Integration & Polish
- [ ] 24.1 Test all flows end-to-end
  - Test admin flows
  - Test customer flows
  - Test responsive design
  - Test accessibility
  - _Requirements: All_

- [ ] 24.2 Polish UI/UX
  - Add animations and transitions
  - Improve loading states
  - Add micro-interactions
  - Optimize performance
  - _Requirements: All_
