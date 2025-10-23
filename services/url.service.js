import { and, eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { urlsTable } from '../models/url.model.js';

export async function insertUrl(shortCode, url, userId) {
    const [result] = await db.insert(urlsTable).values({
        shortCode,
        targetURL: url,
        userId: userId
    }).returning({ id: urlsTable.id, shortCode: urlsTable.shortCode, targetURL: urlsTable.targetURL });

    return result;
}

export async function getLongUrl(shortCode) {
    const [result] = await db.select({
        targetURL: urlsTable.targetURL
    }).from(urlsTable).where(eq(urlsTable.shortCode, shortCode));

    return result;
}

export async function getAllUrls(userID) {
    const [result] = await db.select({}).from(urlsTable).where(eq(urlsTable.userId, userID));

    return result;
}

export async function deleteUrlShortCode(id, userID) {
    const [result] = await db.delete(urlsTable).where(and(
        eq(urlsTable.id, id), eq(urlsTable.userId, userID)
    )).returning({ id: urlsTable.id, shortCode: urlsTable.shortCode, targetURL: urlsTable.targetURL });

    return result;
}

export async function updateUrl(shortCode, url, id) {
    const [result] = await db.update(urlsTable).set({
        shortCode,
        targetURL: url,
    }).where(eq(urlsTable.id, id));

    return result;
}