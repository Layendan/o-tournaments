import { API } from 'osu-api-v2-js';
import { OSU_CLIENT_ID, OSU_CLIENT_SECRET } from '$env/static/private';

if (!OSU_CLIENT_ID) throw new Error('OSU_CLIENT_ID is not set');

if (!OSU_CLIENT_SECRET) throw new Error('OSU_CLIENT_SECRET is not set');

const osuClientId = Number.parseInt(OSU_CLIENT_ID!);

if (isNaN(osuClientId)) throw new Error('OSU_CLIENT_ID is not a valid number');

export const osuApi = await API.createAsync(osuClientId, OSU_CLIENT_SECRET!);
