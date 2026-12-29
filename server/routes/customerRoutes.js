import { Router } from 'express';
import { createCustomerController } from '../controllers/customerController.js';

export function customerRoutes(databaseEnabled){
  const router=Router();
  const controller=createCustomerController(databaseEnabled);
  router.get('/',controller.list);
  router.post('/',controller.create);
  router.put('/:id',controller.update);
  router.delete('/:id',controller.remove);
  router.post('/:id/branches',controller.addBranch);
  return router;
}
