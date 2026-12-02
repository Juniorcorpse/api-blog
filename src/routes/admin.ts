import { Router } from "express";
import * as adminController from '../controllers/admin'
import { privateRoute } from "../middlewares/private-route";
import { uploadCover } from "../libs/multer";

export const admRouters = Router();

admRouters.post('/post', privateRoute, uploadCover, adminController.create);
admRouters.get('/posts', privateRoute, adminController.all);
admRouters.get('/posts/:slug', privateRoute, adminController.post);
admRouters.put('/posts/:slug', privateRoute, uploadCover, adminController.edit);
admRouters.delete('/posts/:slug', privateRoute, adminController.delPost);