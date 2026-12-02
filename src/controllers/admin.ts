import { RequestHandler, Response } from "express";
import { ExtendedRequest } from "../types/estended-request";
import z, { safeParse } from "zod";
import { allPosts, createPost, createPostSlug, deleteCover, deletPost, getPostBySlug, handleCover, updatePost } from "../services/post";
import { getUserById } from "../services/user";
import { coverToUrl } from "../util/helps";
import slug from "slug";

export const all = async (req: ExtendedRequest, res: Response) => {
    let page = 1;
    if (req.query.page) {
        page = parseInt(req.query.page as string);
        if (page <= 0) {
            res.status(404).json({ error: 'Página inexistente!' });
            return;
        }

    }
    let posts = await allPosts(page);
    if (!posts) {
        res.status(404).json({ error: 'Página inexistente!' });
        return;
    }
    let postsToReturn = posts.map(post => {
        return {
            id: post.id,
            status: post.status,
            slug: post.slug,
            title: post.title,
            createdAt: post.createdAt,
            cover: coverToUrl(post.cover),
            tags: post.tags,
            authorName: post.author?.name
        }
    });
    res.json({ posts: postsToReturn, page });
}

export const create = async (req: ExtendedRequest, res: Response) => {
    if (!req.user) return;
    const schema = z.object({
        title: z.string(),
        tags: z.string(),
        body: z.string()
    });
    const data = schema.safeParse(req.body);
    if (!data.success) {
        res.status(401).json({ error: z.flattenError(data.error).fieldErrors });
        return;
    }
    if (!req.file) {
        return res.json({ error: 'Sem arquivo!' });
    }

    //lidar com o aquivio
    const coverName = await handleCover(req.file);
    if (!coverName) {
        res.json({ error: 'Imagem não permitida/invalida' });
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

export const post = async (req: ExtendedRequest, res: Response) => {
    const { slug } = req.params;
    if (typeof slug !== "string") {
        res.status(400).json({ error: "Slug inválido" });
        return;
    }
    const post = await getPostBySlug(slug);
    if (!post) {
        res.json({ error: 'Post inexistene!' });
        return;
    }
    res.json({
        post
            : {
            id: post.id,
            status: post.status,
            slug: post.slug,
            title: post.title,
            createdAt: post.createdAt,
            cover: coverToUrl(post.cover),
            tags: post.tags,
            authorName: post.author?.name
        }
    });
}

export const edit = async (req: ExtendedRequest, res: Response) => {
    const { slug } = req.params;
    const schema = z.object({
        status: z.enum(['PUBLISHED', 'DRAFT']).optional(),
        title: z.string().optional(),
        tags: z.string().optional(),
        body: z.string().optional(),
    });
    const data = schema.safeParse(req.body);
    if (!data.success) {
        res.status(401).json({ error: z.flattenError(data.error).fieldErrors });
        return;
    }
    if (typeof slug !== "string") {
        res.status(400).json({ error: "Slug inválido" });
        return;
    }

    const post = await getPostBySlug(slug);
    if (!post) {
        res.json({ error: 'Post inexistene!' });
        return
    }
    let coverName: string | false = false;
    if (req.file) {
        coverName = await handleCover(req.file, post.cover);
        if (!coverName) {
            res.json({ error: 'Imagem não permitida/invalida' });
            return;
        }
    }

    //atualiza o post
    const updatedPost = await updatePost(slug, {
        updatedAt: new Date(),
        status: data.data.status ?? undefined,
        title: data.data.title ?? undefined,
        tags: data.data.tags ?? undefined,
        body: data.data.body ?? undefined,
        cover: coverName ? coverName : undefined
    });
    if (!updatedPost) {
        res.status(404).json({ error: 'Post inexistente!' });
        return;
    }
    const author = await getUserById(updatedPost.authorId);

    res.status(201).json({
        id: updatedPost.id,
        status: updatedPost.status,
        slug: updatedPost.slug,
        title: updatedPost.title,
        updatedAt: updatedPost.updatedAt,
        cover: coverToUrl(updatedPost.cover),
        tags: updatedPost.tags,
        authorName: author?.name
    });
}

export const delPost = async (req: ExtendedRequest, res: Response) => {
    const { slug } = req.params;

    if (typeof slug !== "string") {
        res.status(400).json({ error: "Slug inválido" });
        return;
    }

    const post = await getPostBySlug(slug);
    if (!post) {
        res.json({ error: 'Post inexitente!' });
        return;
    }

    await deletPost(slug);
    await deleteCover(post.cover);
    res.json({ error: null });


}