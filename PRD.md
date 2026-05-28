# Product Requirement Document (PRD)

# Cafe Ordering Website

Version: 1.0
Author: Angelina
Status: Draft
Target Release: MVP v1

---

# 1. Overview

## Product Summary

Cafe Ordering Website is a web-based platform that allows customers to browse cafe products, place food/drink orders, and complete payments online. The platform also provides a simple admin interface for cafe owners to manage products and monitor incoming orders.

The primary goal of the product is to digitize the ordering process for small cafes while serving as a modern fullstack portfolio project.

---

# 2. Problem Statement

Many small cafes still rely on:

* manual ordering,
* chat-based ordering,
* or offline-only transactions.

This creates issues such as:

* inefficient order handling,
* lack of order tracking,
* slow communication between customer and seller,
* and limited customer convenience.

Customers increasingly expect:

* online ordering,
* digital payments,
* and fast order confirmation.

---

# 3. Goals

## Business Goals

* Improve cafe ordering efficiency
* Reduce manual communication during ordering
* Provide digital ordering experience
* Enable easier order tracking for owner

## Technical Goals

* Build a production-like fullstack application
* Demonstrate authentication, payment, and notification systems
* Deploy a real-world scalable web application

---

# 4. Non-Goals (Out of Scope for MVP)

The following features are intentionally excluded from MVP:

* Delivery tracking
* Loyalty/reward system
* Multi-branch support
* Inventory management
* Real-time chat
* Mobile application
* Advanced analytics
* AI recommendations

---

# 5. Target Users

## Primary Users

### Customers

People who want to:

* browse cafe menu,
* order food/drinks,
* and pay online.

### Cafe Owner / Admin

People who want to:

* manage products,
* receive orders,
* and monitor payment status.

---

# 6. User Stories

## Customer Stories

### Authentication

* As a customer, I want to sign up using email and password so that I can place orders.
* As a customer, I want to log in securely so that I can access my account.

### Product Browsing

* As a customer, I want to browse menu items so that I can choose products to order.
* As a customer, I want to view product details including image, description, and price.

### Cart

* As a customer, I want to add products to cart before checkout.
* As a customer, I want to update quantity or remove products from cart.

### Checkout

* As a customer, I want to review my order before payment.
* As a customer, I want to pay using digital payment methods.
* As a customer, I want to receive order confirmation after successful payment.

---

## Admin Stories

### Product Management

* As an admin, I want to create new products.
* As an admin, I want to update product information.
* As an admin, I want to delete unavailable products.

### Order Management

* As an admin, I want to view incoming orders.
* As an admin, I want to update order status.
* As an admin, I want to receive notifications for new orders.

---

# 7. Functional Requirements

## 7.1 Authentication Module

### Features

* User registration
* User login
* User logout
* Password hashing
* Session management

### Validation Rules

* Email must be unique
* Password minimum 8 characters

---

## 7.2 Product Module

### Features

* Product listing
* Product detail page
* Product categories
* Product image upload
* Product availability status

### Product Fields

* Name
* Description
* Price
* Category
* Image
* Availability

---

## 7.3 Cart Module

### Features

* Add to cart
* Remove from cart
* Update quantity
* Cart total calculation

### Business Rules

* Quantity cannot be below 1
* Unavailable products cannot be added

---

# 7.4 Checkout Module

### Features

* Order summary
* Customer details input
* Payment initiation
* Order creation

### Business Rules

* Order must contain at least 1 item
* Total amount calculated server-side
* Product price snapshot stored during checkout

---

# 7.5 Payment Module

### Features

* Payment gateway integration
* Payment status callback handling
* Payment success/failure handling

### Supported Payments (MVP)

* QRIS
* Bank Transfer
* E-wallet

### Suggested Provider

* Midtrans or Xendit

---

# 7.6 Notification Module

### Features

* Notify owner after successful order
* Send order summary notification

### Suggested Channel

* Telegram Bot API

---

# 7.7 Admin Dashboard

### Features

* Admin login
* Product CRUD
* Order management
* Order status updates

### Order Statuses

* Pending
* Paid
* Preparing
* Completed
* Cancelled

---

# 8. Non-Functional Requirements

## Performance

* Initial page load under 3 seconds
* API response under 500ms for normal requests

## Security

* Password hashing
* Protected admin routes
* Input validation
* Server-side price validation

## Reliability

* Prevent duplicate payment processing
* Store order snapshots

## Responsiveness

* Mobile-first responsive design

---

# 9. Suggested Technical Stack

## Frontend

* Next.js
* Tailwind CSS
* shadcn/ui

## Backend

* Next.js API Routes / Server Actions

## Database

* PostgreSQL

## ORM

* Prisma

## Authentication

* NextAuth / Auth.js

## Deployment

* Vercel

## Database Hosting

* Supabase / Neon

---

# 10. Database Entities

## Users

* id
* name
* email
* password
* role

## Products

* id
* name
* description
* price
* imageUrl
* category
* isAvailable

## CartItems

* id
* userId
* productId
* quantity

## Orders

* id
* userId
* totalAmount
* paymentStatus
* orderStatus
* createdAt

## OrderItems

* id
* orderId
* productNameSnapshot
* productPriceSnapshot
* quantity

---

# 11. Success Metrics

## MVP Success Indicators

* Customer can complete full ordering flow
* Payment callback handled correctly
* Admin receives order notifications
* Website deployed successfully
* Mobile responsive UI works properly

---

# 12. Risks & Challenges

| Risk                           | Mitigation               |
| ------------------------------ | ------------------------ |
| Payment integration complexity | Use sandbox first        |
| Duplicate payment callback     | Use idempotency checks   |
| Poor mobile UI                 | Mobile-first development |
| Scope becoming too large       | Strict MVP limitation    |

---

# 13. Future Improvements

## Phase 2 Ideas

* QR table ordering
* Sales analytics dashboard
* Inventory management
* Real-time order updates
* Customer reviews
* Promo code system
* Multi-role management
* PWA/mobile app support

---

# 14. MVP Timeline (Suggested)

| Week   | Tasks                           |
| ------ | ------------------------------- |
| Week 1 | UI Design + Database Schema     |
| Week 2 | Authentication + Product Module |
| Week 3 | Cart + Checkout                 |
| Week 4 | Payment Integration             |
| Week 5 | Notification + Admin Dashboard  |
| Week 6 | Testing + Deployment            |

---
