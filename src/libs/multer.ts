import multer from "multer";
import { RequestHandler } from "express";

const allowedCoverTypes = ['image/jpeg', 'image/jpg', 'image/png'];

class InvalidCoverTypeError extends Error {}

export const upload = multer({
    dest: 'tmp/',
    fileFilter: (_req, file, callback) => {
        if (allowedCoverTypes.includes(file.mimetype)) {
            callback(null, true);
            return;
        }
        callback(new InvalidCoverTypeError());
    }
});

const uploadSingleCover = upload.single('cover');

export const uploadCover: RequestHandler = (req, res, next) => {
    uploadSingleCover(req, res, (error) => {
        if (error instanceof InvalidCoverTypeError) {
            res.status(400).json({ error: 'Imagem não permitida/invalida' });
            return;
        }
        next(error);
    });
};