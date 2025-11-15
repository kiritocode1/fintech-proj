import { Router } from 'express';
import * as TransactionController from '../controllers/TransactionController';
import { validateTransaction } from '../middleware/validator';

const router = Router();

router.post('/', validateTransaction, TransactionController.createTransaction);
router.get('/', TransactionController.getAllTransactions);
router.get('/:id', TransactionController.getTransaction);
router.patch('/:id', TransactionController.updateTransaction);
router.delete('/:id', TransactionController.deleteTransaction);

export default router;

