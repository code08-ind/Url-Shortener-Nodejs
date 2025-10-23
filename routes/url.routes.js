import express from 'express';
import { shortenPostPutRequestBodySchema } from '../validations/request.validation.js';
import { nanoid } from 'nanoid';
import { getAllUrls, getLongUrl, insertUrl } from '../services/url.service.js';
import { ensureAuthenticated } from '../middleware/auth.middleware.js';
import { error } from 'console';

const router = express.Router();

router.post('/shorten', ensureAuthenticated, async (req, res) => {
    const userID = req.user?.id;

    // get the validated result for url
    const validationResult = await shortenPostPutRequestBodySchema.safeParse(req.body);

    // if we have an error
    if (validationResult.error) {
        return res.status(400).json({
            error: validationResult.error
        });
    }

    const { url, code } = validationResult.data;

    // if any shortCode is provided by the user take it otherwise have the nanoid
    const shortCode = code ?? nanoid(6);

    // We destructure and get the result and return some values when the data is added.
    const [result] = await insertUrl(shortCode, url, userID);

    return res.status(201).json({ id: result.id, shortCode: result.shortCode, targetURL: result.targetURL });
});

router.get('/urls', ensureAuthenticated, async (req, res) => {
    const userID = req.user?.id;

    const [result] = await getAllUrls(userID);

    if (!result || result.length === 0) {
        return res.status(404).json({ error: "No Urls Found for the user" });
    }

    return res.status(200).json({ urls: result });
});

router.delete("/urls/:id", ensureAuthenticated, async (req, res) => {
    const id = req.params?.id;
    const userID = req.user?.id;

    const [result] = await deleteUrlShortCode(id, userID);

    if (!result) {
        return res.status(404).json({ error: 'Resource not Found To Be Deleted' });
    }

    return res.status(204).json({ deleted: true });
});

router.put("/update/url/:id", ensureAuthenticated, async (req, res) => {
    const id = req.params?.id;

    // get the validated result for url
    const validationResult = await shortenPostPutRequestBodySchema.safeParse(req.body);

    // if we have an error
    if (validationResult.error) {
        return res.status(400).json({
            error: validationResult.error
        });
    }

    const { url, code } = validationResult.data;

    const shortCode = code ?? nanoid(6);

    const [result] = await updateUrl(shortCode, url, id);

    if (!result) {
        res.status(400).json({ error: "Url or ShortCode updated failed" });
    }

    return res.status(200).json({ id: result.id, shortCode: result.shortCode, targetURL: result.targetURL });
});

// these dynamic routes will be used at the end.
router.get('/:shortCode', async (req, res) => {
    const shortCode = req.params?.shortCode;

    // find the longUrl here and then redirect it to the given value.
    const [result] = await getLongUrl(shortCode);

    if (!longUrl) {
        return res.status(404).json({ error: 'Invalid URL' });
    }

    return res.redirect(result.targetURL);
});

export default router;