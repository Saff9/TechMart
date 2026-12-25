import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import userRoutes from './routes/user.routes.js';
import productRoutes from './routes/product.routes.js';
import { fileURLToPath } from 'url';
import path from 'path';
import errorHandler from './middlewares/error.middleware.js';
import reviewRoutes from './routes/review.routes.js';
import orderRoutes from './routes/order.routes.js';


const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(helmet());
app.use(cors());

if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

app.use(express.json());

app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/products', reviewRoutes);
app.use('/api/orders', orderRoutes);

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use(errorHandler); // should be last middleware .


app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Welcome to the TechMart API.'
    });
});


export default app;
