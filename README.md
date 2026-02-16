  

   # ULTOPIA

A lifestyle coaching platform with Stripe payment integration and PostgreSQL.

## Features

- **Stripe Checkout** – One-time payments for coaching appointments
- **Webhooks** – Handles `checkout.session.completed` and records payments in the database
- **PostgreSQL** – Stores payment records (`appointment_id`, `stripe_payment_id`, `amount`, `currency`, `status`)

## Tech Stack

- **Server:** Express.js
- **Database:** PostgreSQL (via `pg`)
- **Payments:** Stripe
- **Environment:** dotenv

## Setup

### Prerequisites

- Node.js
- PostgreSQL database
- Stripe account

### Installation

1. Clone the repository:
   git clone <your-repo-url>
   cd ULTOPIA
   