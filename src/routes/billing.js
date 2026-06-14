/**
 * RAFIQ BACKEND - BILLING & SUBSCRIPTION ROUTER
 * Handles plan lists, subscription start operations, checkout configurations,
 * payment processor webhooks, and invoice receipts in local dinar (DZD).
 */

const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, enforceTenantIsolation } = require('../middleware/auth');

// GET /plans (Public endpoint)
router.get('/plans', async (req, res) => {
    try {
        let plans;
        if (db.isInMemory()) {
            plans = db.state.subscription_plans;
        } else {
            const { rows } = await db.query('SELECT * FROM subscription_plans');
            plans = rows;
        }

        res.json(plans.map(p => ({
            plan_id: p.plan_id,
            name: p.name,
            price_dzd: p.price_dzd,
            max_students: p.max_students,
            billing_period_days: p.billing_period_days,
            is_enterprise: p.is_enterprise
        })));
    } catch (e) {
        console.error(e);
        res.status(500).json({ success: false, message: 'Failed to Fetch billing plans.' });
    }
});

// POST /subscriptions/start
router.post('/subscriptions/start', authenticateToken, enforceTenantIsolation, async (req, res) => {
    const { tenant_id, plan_id, coupon_code } = req.body;

    if (!tenant_id || !plan_id) {
        return res.status(400).json({ success: false, message: 'tenant_id and plan_id are required fields.' });
    }

    try {
        // Build starts and expires parameters
        const startTime = Date.now();
        const periodDays = plan_id.includes('enterprise') ? 365 : 30;
        const endTime = startTime + periodDays * 24 * 60 * 60 * 1000;
        const subscriptionId = `sub_${Math.floor(10000 + Math.random() * 90000)}`;

        const newSubscription = {
            subscription_id: subscriptionId,
            tenant_id: tenant_id,
            school_id: req.user.schoolId || null,
            plan_id: plan_id,
            status: 'active',
            starts_at: startTime,
            expires_at: endTime
        };

        if (db.isInMemory()) {
            db.state.subscriptions.push(newSubscription);
            
            // Mark user accounts in tenant as premium
            db.state.user_accounts.forEach(u => {
                if (u.tenant_id === tenant_id) {
                    u.is_premium_subscriber = true;
                }
            });
        } else {
            await db.query(
                `INSERT INTO subscriptions (subscription_id, tenant_id, school_id, plan_id, status, starts_at, expires_at)
                 VALUES ($1, $2, $3, $4, $5, to_timestamp($6/1000.0), to_timestamp($7/1000.0))`,
                [subscriptionId, tenant_id, req.user.schoolId, plan_id, 'active', startTime, endTime]
            );

            await db.query(
                `UPDATE user_accounts SET is_premium_subscriber = true WHERE tenant_id = $1`,
                [tenant_id]
            );
        }

        res.status(201).json({
            subscription_id: subscriptionId,
            starts_at: startTime,
            expires_at: endTime,
            status: 'active'
        });
    } catch (e) {
        console.error(e);
        res.status(500).json({ success: false, message: 'Failed to init user registration license.' });
    }
});

// POST /payments/create-checkout-session
router.post('/payments/create-checkout-session', authenticateToken, enforceTenantIsolation, async (req, res) => {
    const { plan_id, tenant_id, success_url, cancel_url } = req.body;

    if (!plan_id || !tenant_id) {
        return res.status(400).json({ success: false, message: 'Missing payment configuration payload parameters.' });
    }

    try {
        const uniqueSessionId = `session_${Math.floor(100000 + Math.random() * 900000)}_abc`;
        const redirectUrl = `https://pay.rafiq-learning.dz/checkout/${uniqueSessionId}`;

        res.json({
            checkout_url: redirectUrl,
            session_id: uniqueSessionId
        });
    } catch (e) {
        console.error(e);
        res.status(500).json({ success: false, message: 'Billing payment gateway session generation failed.' });
    }
});

// POST /billing/webhook (Public transactional event caller)
router.post('/billing/webhook', async (req, res) => {
    const { event, payload } = req.body;

    if (!event || !payload) {
        return res.status(400).json({ success: false, message: 'Invalid webhook descriptor body.' });
    }

    try {
        console.log(`🔔 [BILLING WEBHOOK RECEIVED] Event: ${event} targeting tenant ${payload.tenant_id}`);
        
        // Simulating processing of successfully paid invoices or license renewals
        if (event === 'invoice.paid') {
            const tenant_id = payload.tenant_id;
            const plan_id = payload.plan_id || 'plan_parent_premium';
            const price = parseFloat(payload.amount_dzd || '800');

            const invoiceId = `inv_hook_${Math.floor(10000 + Math.random() * 90000)}`;

            if (db.isInMemory()) {
                db.state.invoices.push({
                    invoice_id: invoiceId,
                    tenant_id: tenant_id,
                    plan_id: plan_id,
                    amount_dzd: price,
                    issued_at: Date.now(),
                    status: 'paid'
                });
            } else {
                await db.query(
                    `INSERT INTO invoices (invoice_id, tenant_id, plan_id, amount_dzd, status)
                     VALUES ($1, $2, $3, $4, $5)`,
                    [invoiceId, tenant_id, plan_id, price, 'paid']
                );
            }
        }

        res.json({
            success: true,
            message: 'تمت معالجة إشعار الفوترة (Webhook) بنجاح'
        });
    } catch (e) {
        console.error(e);
        res.status(500).json({ success: false, message: 'Webhook treatment failed.' });
    }
});

// GET /invoices
router.get('/invoices', authenticateToken, async (req, res) => {
    try {
        let invoices;
        if (db.isInMemory()) {
            invoices = db.state.invoices.filter(i => i.tenant_id === req.user.tenantId);
        } else {
            const { rows } = await db.query('SELECT * FROM invoices WHERE tenant_id = $1', [req.user.tenantId]);
            invoices = rows;
        }

        res.json(invoices.map(i => ({
            invoice_id: i.invoice_id,
            amount_dzd: parseFloat(i.amount_dzd || i.amountDzd || '0'),
            issued_at: i.issued_at || Date.now(),
            status: i.status,
            plan_id: i.plan_id
        })));
    } catch (e) {
        console.error(e);
        res.status(500).json({ success: false, message: 'Failed to list ledger invoices.' });
    }
});

module.exports = router;
