const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

dotenv.config();

function getJwtSecret() {
    if (process.env.JWT_SECRET) {
        return process.env.JWT_SECRET;
    }
    if (process.env.NODE_ENV === 'production') {
        throw new Error('JWT_SECRET must be configured in production.');
    }
    return 'rafiq-local-development-only-secret-change-me';
}

function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;
    const [scheme, token] = authHeader ? authHeader.split(' ') : [];

    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized: missing or invalid Bearer token.'
        });
    }

    try {
        req.user = jwt.verify(token, getJwtSecret());
        return next();
    } catch (error) {
        return res.status(403).json({
            success: false,
            message: 'Forbidden: invalid or expired token.'
        });
    }
}

function requireRoles(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ success: false, message: 'Unauthenticated session.' });
        }

        const role = req.user.role;
        const mappedRole = role === 'school_admin' ? 'admin' : role;
        const hasAccess =
            role === 'super_admin' ||
            allowedRoles.includes(role) ||
            allowedRoles.includes(mappedRole);

        if (!hasAccess) {
            return res.status(403).json({
                success: false,
                message: `Access denied. Required role: ${allowedRoles.join(', ')}`
            });
        }
        return next();
    };
}

function enforceTenantIsolation(req, res, next) {
    if (!req.user) {
        return res.status(401).json({ success: false, message: 'Unauthenticated session.' });
    }
    if (req.user.role === 'super_admin') {
        return next();
    }

    const targetTenantId =
        req.body.tenant_id ||
        req.body.tenantId ||
        req.query.tenant_id ||
        req.query.tenantId;

    if (targetTenantId && targetTenantId !== req.user.tenantId) {
        return res.status(403).json({
            success: false,
            message: 'Cross-tenant access is forbidden.'
        });
    }

    const targetSchoolId =
        req.body.school_id ||
        req.body.schoolId ||
        req.query.school_id ||
        req.query.schoolId ||
        req.params.schoolId;

    const schoolScopedRole = ['teacher', 'school_admin', 'admin'].includes(req.user.role);
    if (targetSchoolId && schoolScopedRole && targetSchoolId !== req.user.schoolId) {
        return res.status(403).json({
            success: false,
            message: 'Cross-school access is forbidden.'
        });
    }

    return next();
}

module.exports = {
    authenticateToken,
    requireRoles,
    enforceTenantIsolation,
    getJwtSecret
};
