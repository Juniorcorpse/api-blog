import { RequestHandler, Response } from "express";
import { ExtendedRequest } from "../types/estended-request";
import z from "zod";
import { title } from "node:process";

export const create = async (req:ExtendedRequest, res:Response) =>{
    if(!req.user) return;
    const schema = z.object({
        title: z.string(),
        tags: z.string(),
        body: z.string()
    });
    const data = schema.safeParse(req.body);
    if(!data.success){
        res.status(401).json({error: z.flattenError(data.error).fieldErrors});
        return;
    }
    if(!req.file){
       return res.json({error: 'Sem arquivo!'});        
    }

    //lidar com o aquivio
    //criar o slug do post
    //criar o post
    //pegar infomrções do autor
    //fazer tetorno segundo o plano
}

export const post: RequestHandler = async (req, res) =>{
    
}

export const all: RequestHandler = async (req, res) =>{
    
}

export const edit: RequestHandler = async (req, res) =>{
    
}
