# 💰 Full-Stack Expense Tracker Application

A modern, responsive full-stack financial expense tracking web application built with **React**, **Spring Boot**, and **PostgreSQL**.

---

## ✨ Key Features

* 📊 **Interactive Dashboard:** Live summary cards displaying Total Spending, Highest Expense, Lowest Expense, and Category-wise distribution breakdown.
* 💸 **Expense Management:** Add, update, and delete expense logs with title, date, amount, category, and optional notes.
* 💡 **Auto-Suggestions:** Smart title auto-completion driven by your previous transaction history.
* 🔍 **Dynamic Filtering & Search:** Search expenses instantly by title keywords, category, and date ranges.
* 🏷️ **Safe Category Lifecycle:** Deleting a category updates past transactions to "Uncategorized" while keeping the historical expense records intact.
* 📅 **Monthly Breakdown & CSV Export:** Drill-down into monthly expenditure records and download detailed transaction reports in CSV format with one click.

---

## 🛠️ Tech Stack

### Frontend
* **Framework:** React.js
* **Styling:** Tailwind CSS
* **Icons:** Lucide React
* **HTTP Client:** Axios / Fetch API

### Backend
* **Framework:** Java 17 / Spring Boot
* **Persistence:** Spring Data JPA / Hibernate
* **Database:** PostgreSQL
* **Validation & Utilities:** Lombok & Bean Validation

---

## 📁 Repository Structure

```text
expense-tracker/
├── backend/      # Spring Boot application REST APIs
└── frontend/     # React.js user interface
