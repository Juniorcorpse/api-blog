import { RequestHandler, Response } from "express";
import { ExtendedRequest } from "../types/estended-request";
import z, { safeParse } from "zod";
import { createPost, createPostSlug, getPostBySlug, handleCover } from "../services/post";
import { getUserById } from "../services/user";
import {coverToUrl} from "../util/helps";
import slug from "slug";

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
    const coverName = await handleCover(req.file);
    if(!coverName){
        res.json({error:'Imagem não permitida/invalida'});
        return;
    }
    //criar o slug do post
    const slug = await createPostSlug(data.data.title);
    //criar o post
    const newPost = await createPost({
        authorId: req.user.id,
        slug,
        title: data.data.title,
        tags: data.data.tags,
        body: data.data.body,
        cover: coverName
    });
    //pegar infomrções do autor
    const author = await getUserById(newPost.authorId)
    //fazer tetorno segundo o plano
    res.status(201).json({
        id: newPost.id,
        slug: newPost.slug,
        title: newPost.title,
        createdAt: newPost.createdAt,
        cover: coverToUrl(newPost.cover),
        tags: newPost.tags,
        authorName: author?.name  
    });
}

export const post: RequestHandler = async (req, res) =>{
    
}

export const all: RequestHandler = async (req, res) =>{
    
}

export const edit = async (req:ExtendedRequest, res:Response) =>{
    const {slug} = req.params;
    const schema = z.object({
        status: z.enum(['PUBLISHED', 'DRAFT']).optional(),
        title: z.string().optional(),
        tags: z.string().optional(),
        body: z.string().optional(),
    });
    const data = schema.safeParse(req.body);
    if(!data.success){
        res.status(401).json({error: z.flattenError(data.error).fieldErrors});
        return;
    }
    if (typeof slug !== "string") {
        res.status(400).json({ error: "Slug inválido" });
        return;
    }

    const post = await getPostBySlug(slug);
    if(!post){
        res.json({ error: 'Post inexistene!'});
        return
    }
    let coverName: string | false = false;
    if(req.file){
        coverName = await handleCover(req.file);
    }

    //atualiza o post

}
