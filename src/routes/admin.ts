import { Router } from "express";
import * as adminController from '../controllers/admin'
import { privateRoute } from "../middlewares/private-route";
import { upload } from "../libs/multer";

export const admRouters = Router();

admRouters.post('/post', privateRoute, upload.single('cover'), adminController.create);
//admRouters.get('/posts', adminController.all);
//admRouters.get('/posts/:slug', adminController.post);
admRouters.put('/posts/:slug', privateRoute, upload.single('cover'), adminController.edit);
//admRouters.delete('/posts/:slug', adminController.delete);