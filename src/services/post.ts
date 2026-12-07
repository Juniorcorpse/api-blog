import { v4 } from "uuid";
import fs from 'fs/promises';
import path from "path";
import slug from "slug";
import { db } from "../prisma/db";
import { CreatePostProps } from "../types/post-props";
import type { Models } from "../prisma/contract";
import { not, or } from "@prisma/orm-postgres/orm-client";

export const getPostBySlug = async (slug: string) => {
    const post = await db.orm.public.Post
        .where({ slug })
        .include("author")
        .first();

    return post;
}

//pegar posts com as mesmas tags do post com slug fornecido
export const postsWithTag = async (slug: string) => {
    let perPage = 4;
    
    const post = await db.orm.public.Post
        .where({ slug })
        .first();
    if (!post) return [];
    const tags = post.tags.split(',');
    if (tags.length === 0) return [];

    const posts = await db.orm.public.Post
        .include("author").where({ status: "PUBLISHED" })
        .where((p) => not(p.slug.eq(slug)))
        .where((p) => or(...tags.map((term) => p.tags.ilike(`%${term}%`))))
        .orderBy((p) => p.createdAt.desc()).limit(perPage)
        .all();

    return posts;
}
//pegar posts publicados
export const published = async (page: number) => {
    let perPage = 4;
    if (page <= 0) return [];
    const posts = await db.orm.public.Post
        .include("author").where({ status: "PUBLISHED" })
        .orderBy((p) => p.createdAt.desc()).limit(perPage)
        .offset((page - 1) * perPage)
        .all();

    return posts;
}

export const allPosts = async (page: number) => {
    let perPage = 2;
    if (page <= 0) return [];
    const posts = await db.orm.public.Post
        .include("author")
        .orderBy((p) => p.createdAt.desc()).limit(perPage)
        .offset((page - 1) * perPage)
        .all();

    return posts;
}

export const deleteCover = async (coverName: string) => {
    const coversDirectory = path.resolve("public/images/covers");
    const coverPath = path.resolve(coversDirectory, coverName);

    if (path.dirname(coverPath) !== coversDirectory) {
        throw new Error("Nome de arquivo de capa inválido");
    }

    try {
        await fs.unlink(coverPath);
    } catch (error) {
        if (error instanceof Error && "code" in error && error.code === "ENOENT") {
            return;
        }
        throw error;
    }
};
export const handleCover = async (file: Express.Multer.File, oldCoverName?: string) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png'];

    //se o mimetype de file estaincluso no array allowed que contem o tipos permitidos
    if (allowed.includes(file.mimetype)) {
        if (oldCoverName) {
            await deleteCover(oldCoverName);
        }
        //novo name do aquivo
        const coverName = `${v4()}.jpg`;
        try {
            await fs.rename(
                file.path,//arquivo original da pasta tmp
                `./public/images/covers/${coverName}`//para onde sera movido com novo name
            );
            /* await fs.unlink(file.path); */
        } catch (error) {
            return false;
        }
        return coverName;
    }
    return false;
}

//@auautho: @Juniorcorpse
export const createPostSlug = async (title: string) => {
    let newSlug = slug(title);
    let postCount = 1;
    /* Se getPostBySlug(newSlug) encontrar um post,
    o resultado é verdadeiro e o loop tenta outro slug. */
    while (await getPostBySlug(newSlug)) {
        newSlug = slug(`${title} ${++postCount}`);
    }
    /* Se não encontrar, o resultado é falso, o loop não
    executa (ou termina) e newSlug é retornado */
    return newSlug;
}

export const createPost = async (data: CreatePostProps) => {
    return await db.orm.public.Post.create(data);
}

type PostUpdateData = Partial<
    Pick<Models.public_Post, "title" | "body" | "cover" | "tags" | "status" | "updatedAt" | "authorId">
>;

export const updatePost = async (slug: string, data: PostUpdateData) => {
    return await db.orm.public.Post.where({ slug }).update(data);
};

export const deletPost = async (slug: string) => {
    return await db.orm.public.Post.where({ slug }).delete();
}