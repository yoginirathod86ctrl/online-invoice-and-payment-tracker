# Online Invoice and Payment Tracker

A browser-based mini project to create invoices, record payments and track pending and overdue amounts.

## Features
- Dashboard: total billed, received, pending, overdue and collection percentage
- Create, edit, view and delete invoices with multiple items and tax
- Record full or partial payments (UPI, cash, card, bank transfer)
- Automatic status: Paid, Partial, Unpaid, Overdue
- Search by client or invoice number, filter by status
- Print an invoice or save it as PDF
- Export all records to CSV

## Technologies
- HTML5
- CSS3 (Grid, Flexbox)
- JavaScript (ES6)
- Browser localStorage for data

## Project structure
    invoice-tracker/
    ├── index.html   Page layout and dialogs
    ├── style.css    Design, responsive and print styles
    ├── script.js    Invoice, payment and storage logic
    └── README.md    Project documentation

## How to run
1. Extract the zip file.
2. Open `index.html` in Chrome, Edge or Firefox.

Optional: open the folder in VS Code, install Live Server, right-click `index.html` and choose "Open with Live Server".

## How to use
1. Click **New invoice**, fill in the details and save.
2. Click **Pay** to record a payment.
3. Click **View** to see the invoice and payment history, or print it.
4. Click **Export CSV** to download records.

## Calculations
- Total = sum of (quantity × price) + tax
- Balance = total − payments received
- An invoice is Overdue when it has a balance and its due date has passed.

## Limitations
- Data stays only in the browser where it was entered.
- No login, server or database.
- Payments are recorded, not processed.

## Future scope
- User login and roles
- Backend with a MySQL database
- Payment gateway integration
- Email reminders for overdue invoices

## Author
Prashant Chavan
