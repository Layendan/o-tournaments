import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

type Post = {
    userId: number;
    id: number;
    title: string;
    body: string;
}

export const load: PageServerLoad = async () => {
	const posts: Post[] = await fetch(`https://jsonplaceholder.typicode.com/posts/`)
        .then((r) => r.json())

	if (posts) {
		return {
            posts
        };
	}

	error(404, 'Not found');
};