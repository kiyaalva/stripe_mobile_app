const pool = require('../config/db');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// ✅ 1. Create Checkout Session
exports.createCheckoutSession = async (req, res) => {
  const { appointmentId, userId, amount } = req.body;

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          unit_amount: amount * 100, // convert to cents
          product_data: {
            name: 'Lifestyle Coaching Appointment',
          },
        },
        quantity: 1,
      }],
      mode: 'payment',
      metadata: {
        appointment_id: appointmentId,
        user_id: userId,
      },
      success_url: 'http://localhost:3000/success',
      cancel_url: 'http://localhost:3000/cancel',
    });

    res.json({ id: session.id, url: session.url });
  } catch (err) {
    console.error('❌ Error creating checkout session:', err.message);
    res.status(500).json({ error: 'Unable to create Stripe session' });
  }
};


// ✅ 2. Handle Stripe Webhook
exports.handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  // ✅ STEP 1: Verify the webhook
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    console.log('✅ Webhook hit!');
    console.log('📨 Event type:', event.type);
  } catch (err) {
    console.error('❌ Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // ✅ STEP 2: Handle specific event
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;

    // ✅ STEP 3: Extract values from session
    const { appointment_id, user_id } = session.metadata;
    const paymentIntent = session.payment_intent;
    const amount = session.amount_total / 100;
    const currency = session.currency;
    const status = session.payment_status;

    // ✅ STEP 4: Debug log before DB insert
    console.log('📦 Payment Metadata:', {
      appointment_id,
      user_id,
      paymentIntent,
      amount,
      currency,
      status,
    });

    // ✅ STEP 5: Insert into DB
    try {
      await pool.query(
        `INSERT INTO payments (appointment_id, stripe_payment_id, amount, currency, status, created_at)
         VALUES ($1, $2, $3, $4, $5, NOW())`,
        [appointment_id, paymentIntent, amount, currency, status]
      );
      console.log(`✅ DB Insert Success: Payment recorded for appointment ${appointment_id}`);
    } catch (err) {
      console.error('❌ DB insert failed:', err.message);
    }
  }

  res.json({ received: true });
};

// ✅ 3. Test DB Connection
exports.testDb = async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ time: result.rows[0].now });
  } catch (err) {
    console.error('DB error:', err);
    res.status(500).send('Database connection failed');
  }
};
