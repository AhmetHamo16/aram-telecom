require('dotenv').config(require('./config/devDatabase').isDevDatabase() ? { path: '.env.dev', quiet: true } : {});
process.env.MONGODB_URI = require('./config/devDatabase').selectDatabase() || '';
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const validateEnv = require('./config/env');

const cookieParser = require('cookie-parser');
const compression = require('compression');

const app = express();
const { allowedOrigins } = validateEnv();
app.set('trust proxy', 1);
app.use(compression());

// Removed Stripe Webhooks and Routes

// Middleware
app.use(helmet({
    crossOriginResourcePolicy: false,
    // The storefront is served from this app too, so the policy allows its fonts and remote product images.
    contentSecurityPolicy: {
        useDefaults: true,
        directives: {
            'img-src': ["'self'", 'data:', 'blob:', 'https:'],
            'font-src': ["'self'", 'data:', 'https://fonts.gstatic.com'],
            'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
            'connect-src': ["'self'", 'https:'],
            'media-src': ["'self'", 'data:', 'blob:'],
            // The shop map in the footer and on the contact page is a Google Maps embed.
            'frame-src': ["'self'", 'https://www.google.com', 'https://maps.google.com'],
        },
    },
}));

app.use((req, res, next) => {
    res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=(), payment=(), usb=()');
    next();
});

// Built storefront (frontend/dist), served by the API when present.
const path = require('path');
const fs = require('fs');
const storefrontDir = path.join(__dirname, '..', 'frontend', 'dist');
const storefrontIndex = path.join(storefrontDir, 'index.html');
const hasStorefront = fs.existsSync(storefrontIndex);
if (hasStorefront) {
    // Built JS/CSS under /assets have a content hash in their names, so browsers may keep them for a year;
    // other files (images, robots.txt…) keep a short cache so changes show up quickly.
    app.use('/assets', express.static(path.join(storefrontDir, 'assets'), { index: false, maxAge: '365d', immutable: true }));
    app.use(express.static(storefrontDir, { index: false, maxAge: '1h' }));
}
app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(Object.assign(new Error('Origin is not allowed'), { code: 'CORS_ORIGIN_DENIED' }));
    },
    credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
const uploadsStaticMiddleware = [
    (req, res, next) => {
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
        next();
    },
    express.static(path.join(__dirname, 'uploads'))
];
app.use('/uploads', ...uploadsStaticMiddleware);
app.use('/api/uploads', ...uploadsStaticMiddleware);

// Basic Route for testing
app.get('/', (req, res) => {
    if (hasStorefront) return res.sendFile(storefrontIndex);
    res.send('ARAM Telecom API is running...');
});

app.get('/healthz', (req, res) => {
    res.status(200).json({
        status: 'ok',
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

app.get('/readyz', (req, res) => {
    const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
    const dbState = states[mongoose.connection.readyState] || 'unknown';
    const isReady = mongoose.connection.readyState === 1;

    res.status(isReady ? 200 : 503).json({
        status: isReady ? 'ready' : 'not_ready',
        database: dbState,
        // "local" means uploaded images are kept on the server's disk and are lost on redeploy.
        imageStorage: require('./config/cloudinary').hasCloudinaryConfig ? 'cloudinary' : 'local',
        timestamp: new Date().toISOString()
    });
});

// Import Routes
const authRoutes = require('./routes/auth.routes');
const productRoutes = require('./routes/product.routes');
const categoryRoutes = require('./routes/category.routes');
const orderRoutes = require('./routes/order.routes');
const userRoutes = require('./routes/user.routes');
const couponRoutes = require('./routes/coupon.routes');
const settingRoutes = require('./routes/setting.routes');
const contentRoutes = require('./routes/content.routes');
const securityRoutes = require('./routes/security.routes');
const reviewRoutes = require('./routes/review.routes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const cashierRoutes = require('./routes/cashier.routes');

// XML Sitemap Route
const { SECTIONS, filledSections, filledBrands } = require('./utils/catalogSections');
app.get('/sitemap.xml', async (req, res) => {
  try {
     const mongoose = require('mongoose');
     const Product = mongoose.model('Product');
     const products = await Product.find({ isActive: true, storeOnly: { $ne: true } })
       .select('slug _id updatedAt category condition name brand specs.condition specs.brand').populate('category', 'slug name').lean();
     const filled = filledSections(products);
     const siteUrl = (process.env.SITE_URL || process.env.CLIENT_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');
     let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${siteUrl}/</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${siteUrl}/shop</loc>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${siteUrl}/privacy</loc>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>`;
     const pages = [
       ['/iphone-18', 'monthly', '0.8'], ['/brands', 'weekly', '0.7'], ['/about', 'monthly', '0.6'], ['/contact', 'monthly', '0.6'],
       // Only sections that have products; empty ones would be thin pages for search engines.
       ...SECTIONS.map(([slug]) => slug).filter((c) => filled.has(c)).map((c) => [`/shop?category=${c}`, 'daily', '0.85']),
       ...[...filledBrands(products)].filter((b) => /^[a-z0-9-]+$/.test(b)).map((b) => [`/brand/${b}`, 'weekly', '0.7']),
     ];
     pages.forEach(([path, freq, priority]) => {
       xml += `
  <url>
    <loc>${siteUrl}${path.replace(/&/g, '&amp;')}</loc>
    <changefreq>${freq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
     });
     products.forEach(p => {
       const slug = p.slug || p._id;
       const date = p.updatedAt ? p.updatedAt.toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
       xml += `
  <url>
    <loc>${siteUrl}/product/${slug}</loc>
    <lastmod>${date}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
     });
     xml += `\n</urlset>`;
     res.header('Content-Type', 'application/xml');
     res.send(xml);
  } catch (err) {
     res.status(500).end();
  }
});

const apiLimiter = require('./middleware/rateLimit.middleware');

// Apply rate limiter to auth routes
app.use('/api/auth', apiLimiter, authRoutes);

app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/settings', settingRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/security', securityRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/cashier', cashierRoutes);
app.use('/api/analytics', apiLimiter.publicWriteLimiter, analyticsRoutes);

// Storefront routes (/shop, /product/:id, /admin, ...) are handled by the React app.
if (hasStorefront) {
    const { seoPage } = require('./utils/seoPage');
    const storefrontTemplate = fs.readFileSync(storefrontIndex, 'utf8');
    app.use(async (req, res, next) => {
        if (req.method !== 'GET' || /^\/(api|uploads)(\/|$)/.test(req.path)) return next();
        try {
            // Product, brand and category pages get their own title, description and data in the HTML.
            const { status, html } = await seoPage(storefrontTemplate, mongoose.model('Product'), req.path, req.query);
            res.status(status).type('html').set('Cache-Control', 'no-cache').send(html);
        } catch (error) {
            console.error('Storefront page failed:', error.message);
            res.sendFile(storefrontIndex);
        }
    });
}

// Error Handler Middleware
app.use((err, req, res, next) => {
    if (err.code === 'CORS_ORIGIN_DENIED') {
        return res.status(403).json({ code: err.code, message: err.message });
    }
    if (err.name === 'MulterError' || /Only image files/.test(err.message || '')) {
        return res.status(400).json({ code: 'INVALID_UPLOAD', message: err.message });
    }
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    res.status(statusCode).json({
        message: err.message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
});

const PORT = process.env.PORT || 5000;

let server;

const shutdown = async (signal) => {
    console.log(`${signal} received. Shutting down gracefully...`);
    try {
        if (server) {
            await new Promise((resolve, reject) => {
                server.close((error) => (error ? reject(error) : resolve()));
            });
        }
        if (mongoose.connection.readyState !== 0) {
            await mongoose.connection.close(false);
        }
        process.exit(0);
    } catch (error) {
        console.error(`Graceful shutdown failed: ${error.message}`);
        process.exit(1);
    }
};

// Products deleted more than 30 days ago leave the trash for good: on start, then daily.
const scheduleTrashPurge = () => {
    const { purgeExpiredTrash } = require('./services/productTrash');
    const { extractPublicId } = require('./controllers/productController');
    const run = () => purgeExpiredTrash({ extractPublicId })
        .then((count) => { if (count) console.log(`Trash: purged ${count} product(s) older than 30 days`); })
        .catch((error) => console.error(`Trash purge failed: ${error.message}`));
    setTimeout(run, 60 * 1000).unref();
    setInterval(run, 24 * 60 * 60 * 1000).unref();
};

const startServer = async () => {
    try {
        await connectDB();
        server = app.listen(PORT, () => {
            console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
        });
        scheduleTrashPurge();
    } catch (error) {
        console.error(`Server startup failed: ${error.message}`);
        process.exit(1);
    }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => {
    console.error('Unhandled Rejection:', reason);
});
process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
});

startServer();
