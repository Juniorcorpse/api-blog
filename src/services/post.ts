import { v4 } from "uuid";
import fs from 'fs/promises';
import slug from "slug";
import { db } from "../prisma/db";
import { CreatePostProps } from "../types/post-props";

export const getPostBySlug = async (slug: string) =>{
    const post = await db.orm.public.Post
    .where({slug})
    .include("author")
    .first();

  return post?.author.name;
}
export const handleCover = async (file: Express.Multer.File)=>{
    const allowed = ['image/jpeg', 'image/jpg', 'image/png'];
    
    //se o mimetype de file estaincluso no array allowed que contem o tipos permitidos
    if(allowed.includes(file.mimetype)){
        //novo name do aquivo
        const coverName = `${v4()}.jpg`;
        try {
            await fs.rename(
                file.path,//arquivo original da pasta tmp
                `./public/images/covers/${coverName}`//para onde sera movido com novo name
            );
        } catch (error) {
            return false;
        }
        return coverName;
    }
    return false;
}

//@auautho: @Juniorcorpse
export const createPostSlug = async (title: string)=>{
    let newSlug = slug(title);    
    let postCount =1;
    /* Se getPostBySlug(newSlug) encontrar um post,
    o resultado é verdadeiro e o loop tenta outro slug. */
    while(await getPostBySlug(newSlug)){        
        newSlug = slug(`${title} ${++postCount}`);
    }
    /* Se não encontrar, o resultado é falso, o loop não
    executa (ou termina) e newSlug é retornado */
    return newSlug;
}

export const createPost = async (data: CreatePostProps) =>{
    return await db.orm.public.Post.create(data);
}
