import { RequestHandler } from "express";
import { getPostBySlug, postsWithTag, published } from "../services/post";
import { coverToUrl } from "../util/helps";

export const all: RequestHandler = async (req, res) => {
    let page = 1;
    if (req.query.page) {
        page = parseInt(req.query.page as string);
        if (page <= 0) {
            res.status(404).json({ error: 'Página inexistente!' });
            return;
        }

    }
    let posts = await published(page);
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

export const post: RequestHandler = async (req, res) => {
    const { slug } = req.params;
    if (typeof slug !== "string") {
        res.status(400).json({ error: "Slug inválido" });
        return;
    }
    const post = await getPostBySlug(slug);
    if (!post || (post && post.status !== "PUBLISHED")) {
        res.json({ error: 'Post inexistene!' });
        return;
    }
    res.json({
        post
            : {
            id: post.id,
            slug: post.slug,
            title: post.title,
            createdAt: post.createdAt,
            cover: coverToUrl(post.cover),
            tags: post.tags,
            authorName: post.author?.name
        }
    });
}

export const related: RequestHandler = async (req, res) => {
    const { slug } = req.params;
    if (typeof slug !== "string") {
        res.status(400).json({ error: "Slug inválido" });
        return;
    }

    let posts = await postsWithTag(slug);
    if (!posts) {
        res.status(404).json({ error: 'Página inexistente!' });
        return;
    }
    let postsToReturn = posts.map(post => {
        return {
            id: post.id,
            slug: post.slug,
            title: post.title,
            createdAt: post.createdAt,
            cover: coverToUrl(post.cover),
            tags: post.tags,
            authorName: post.author?.name
        }
    });
    res.json({ posts: postsToReturn });
}