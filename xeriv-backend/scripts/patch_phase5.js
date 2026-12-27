const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = process.cwd();

function applyPatch(relPath, transforms) {
    const abs = path.join(root, relPath);
    const original = fs.readFileSync(abs, 'utf8');
    const eol = original.includes('\r\n') ? '\r\n' : '\n';
    let text = original.replace(/\r\n/g, '\n');

    for (const { label, search, replace } of transforms) {
        const idx = text.indexOf(search);
        if (idx === -1) {
            throw new Error(`[${relPath}] فشل العثور على مقطع الباتش: ${label}`);
        }
        if (text.indexOf(search, idx + 1) !== -1) {
            throw new Error(`[${relPath}] المقطع مكرر وأصبح غير حاسم: ${label}`);
        }
        text = text.slice(0, idx) + replace + text.slice(idx + search.length);
        console.log(`  ✓ ${relPath}: ${label}`);
    }

    const out = eol === '\r\n' ? text.replace(/\n/g, '\r\n') : text;
    fs.writeFileSync(abs, out, 'utf8');
    try {
        execFileSync(process.execPath, ['--check', abs], { stdio: 'pipe' });
    } catch (err) {
        fs.writeFileSync(abs, original, 'utf8');
        throw new Error(`[${relPath}] فشل node --check وتمت الاستعادة: ${err.message}`);
    }
}

console.log('\n=== Applying Phase 5 Surgical Patches ===\n');

// 1) contentRoutes.js
applyPatch('routes/contentRoutes.js', [
    {
        label: 'حفظ status في POST /systems',
        search: `                iconType: data.iconType,\n                author: req.user.id,`,
        replace: `                iconType: data.iconType,\n                status: data.status,\n                author: req.user.id,`
    },
    {
        label: 'تحديث status في PUT /systems/:id',
        search: `            if (data.iconType !== undefined) system.iconType = data.iconType;\n            if (data.tech !== undefined) system.tech = normalizeTags(data.tech);`,
        replace: `            if (data.iconType !== undefined) system.iconType = data.iconType;\n            if (data.status !== undefined) system.status = data.status;\n            if (data.tech !== undefined) system.tech = normalizeTags(data.tech);`
    },
    {
        label: 'التقاط 11000 و ValidationError في PUT /articles/:id',
        search: `        } catch (error) {\n            if (error?.statusCode === 400) {\n                return res.status(400).json({ success: false, error: error.message });\n            }\n            console.error('❌ Update article error:', error.message);`,
        replace: `        } catch (error) {\n            if (error?.statusCode === 400) {\n                return res.status(400).json({ success: false, error: error.message });\n            }\n            if (error?.code === 11000) {\n                return res.status(409).json({ success: false, error: 'يوجد محتوى بنفس المعرّف (slug) مسبقاً.' });\n            }\n            if (error?.name === 'ValidationError') {\n                return res.status(400).json({ success: false, error: 'بيانات المحتوى لا تطابق قواعد التحقق.' });\n            }\n            console.error('❌ Update article error:', error.message);`
    },
    {
        label: 'التقاط ValidationError في PUT /systems/:id',
        search: `        } catch (error) {\n            console.error('❌ Update system error:', error.message);`,
        replace: `        } catch (error) {\n            if (error?.name === 'ValidationError') {\n                return res.status(400).json({ success: false, error: 'بيانات النظام غير صالحة.' });\n            }\n            console.error('❌ Update system error:', error.message);`
    },
    {
        label: 'التقاط 11000 و ValidationError في PUT /decks/:id',
        search: `        } catch (error) {\n            if (error?.statusCode === 400) {\n                return res.status(400).json({ success: false, error: error.message });\n            }\n            console.error('❌ خطأ في تحديث الكورس التطبيقي:', error.message);`,
        replace: `        } catch (error) {\n            if (error?.statusCode === 400) {\n                return res.status(400).json({ success: false, error: error.message });\n            }\n            if (error?.code === 11000) {\n                return res.status(409).json({ success: false, error: 'يوجد كورس أو دليل بنفس المعرّف (slug) مسبقاً.' });\n            }\n            if (error?.name === 'ValidationError') {\n                return res.status(400).json({ success: false, error: 'بيانات الكورس لا تطابق قواعد التحقق.' });\n            }\n            console.error('❌ خطأ في تحديث الكورس التطبيقي:', error.message);`
    },
    {
        label: 'فحص روابط AI العميقة في POST /decks/:id/enrich',
        search: `                const { enrichedSlides, provider } = await enrichDeckSlides({\n                    title: doc.articleTitle || doc.title || doc.topic,\n                    topic: doc.topic,\n                    category: doc.category,\n                    excerpt: doc.articleExcerpt || doc.excerpt || doc.caption,\n                    slides: existingSlides\n                });\n\n                const updatedDoc = await model`,
        replace: `                const { enrichedSlides, provider } = await enrichDeckSlides({\n                    title: doc.articleTitle || doc.title || doc.topic,\n                    topic: doc.topic,\n                    category: doc.category,\n                    excerpt: doc.articleExcerpt || doc.excerpt || doc.caption,\n                    slides: existingSlides\n                });\n\n                const deepUrlCheck = assertSafeUrlsDeep(enrichedSlides);\n                if (!deepUrlCheck.ok) {\n                    const err = new Error(deepUrlCheck.error);\n                    err.statusCode = 400;\n                    throw err;\n                }\n\n                const updatedDoc = await model`
    },
    {
        label: 'إرجاع 400 عند فشل فحص روابط AI في enrich',
        search: `        } catch (error) {\n            console.error('❌ خطأ في المسار التوليدي لتعميق الشرائح:', error.message);`,
        replace: `        } catch (error) {\n            if (error?.statusCode === 400) {\n                return res.status(400).json({ success: false, error: error.message });\n            }\n            console.error('❌ خطأ في المسار التوليدي لتعميق الشرائح:', error.message);`
    }
]);

// 2) adminRoutes.js
applyPatch('routes/adminRoutes.js', [
    {
        label: 'حارس ذري role != superadmin في PATCH /users/:id/role',
        search: `            const user = await User.findByIdAndUpdate(\n                req.params.id,\n                { $set: { role }, $inc: { tokenVersion: 1 } },\n                { returnDocument: 'after' }\n            )\n                .select(USER_PUBLIC_PROJECTION)\n                .lean();`,
        replace: `            const user = await User.findOneAndUpdate(\n                { _id: req.params.id, role: { $ne: 'superadmin' } },\n                { $set: { role }, $inc: { tokenVersion: 1 } },\n                { returnDocument: 'after' }\n            )\n                .select(USER_PUBLIC_PROJECTION)\n                .lean();\n\n            if (!user) {\n                const stillExists = await User.exists({ _id: req.params.id });\n                return res.status(stillExists ? 403 : 404).json({\n                    success: false,\n                    error: stillExists\n                        ? 'تعديل رتبة السوبر أدمن متاح فقط عبر لوحة القيادة المركزية.'\n                        : 'المستخدم غير موجود.'\n                });\n            }`
    },
    {
        label: 'دعم exp المفقود أو null في POST /users/:id/licenses',
        search: `                            isActive: { $ne: false },\n                            exp: { $lte: MAX_EXP - incBy }`,
        replace: `                            isActive: { $ne: false },\n                            $or: [\n                                { exp: { $lte: MAX_EXP - incBy } },\n                                { exp: { $exists: false } },\n                                { exp: null }\n                            ]`
    },
    {
        label: 'تدقيق denied عند محاولة حذف مقال غير مملوك',
        search: `        if (!isOwner && req.user.role !== 'superadmin') {\n            return res.status(403).json({\n                success: false,\n                error: 'لا تملك صلاحية حذف محتوى لم تقم بنشره.'\n            });\n        }`,
        replace: `        if (!isOwner && req.user.role !== 'superadmin') {\n            const actor = await getAuditActor(req);\n            await writeAuditLog(AuditLog, {\n                req,\n                actor,\n                action: 'محاولة حذف محتوى غير مملوك (Admin)',\n                target: article.articleTitle,\n                status: 'denied',\n                metadata: { articleId: req.params.id }\n            });\n            return res.status(403).json({\n                success: false,\n                error: 'لا تملك صلاحية حذف محتوى لم تقم بنشره.'\n            });\n        }`
    },
    {
        label: 'تدقيق denied عند محاولة حذف كورس غير مملوك',
        search: `        if (!isOwner && req.user.role !== 'superadmin') {\n            return res.status(403).json({\n                success: false,\n                error: 'لا تملك صلاحية حذف كورس لم تقم بنشره.'\n            });\n        }`,
        replace: `        if (!isOwner && req.user.role !== 'superadmin') {\n            const actor = await getAuditActor(req);\n            await writeAuditLog(AuditLog, {\n                req,\n                actor,\n                action: 'محاولة حذف كورس غير مملوك (Admin)',\n                target: targetDoc.articleTitle || targetDoc.title || req.params.id,\n                status: 'denied',\n                metadata: { deckId: req.params.id }\n            });\n            return res.status(403).json({\n                success: false,\n                error: 'لا تملك صلاحية حذف كورس لم تقم بنشره.'\n            });\n        }`
    }
]);

// 3) superAdminRoutes.js
applyPatch('routes/superAdminRoutes.js', [
    {
        label: 'عزل decks عن PATCH /articles/:id/feature والتحقق قبل updateMany',
        search: `        const article = await Article.findById(req.params.id);\n        if (!article) return res.status(404).json({ success: false, error: 'المحتوى غير موجود.' });\n\n        const nextState = !article.isFeatured;\n        if (nextState) {\n            await Article.updateMany({ contentType: { $ne: 'deck' } }, { $set: { isFeatured: false } });\n        }\n        article.isFeatured = nextState;\n        await article.save();`,
        replace: `        const article = await Article.findOne({ _id: req.params.id, contentType: { $ne: 'deck' } });\n        if (!article) return res.status(404).json({ success: false, error: 'المحتوى غير موجود.' });\n\n        const nextState = !article.isFeatured;\n        article.isFeatured = nextState;\n        await article.validate();\n        if (nextState) {\n            await Article.updateMany({ _id: { $ne: article._id }, contentType: { $ne: 'deck' } }, { $set: { isFeatured: false } });\n        }\n        await article.save();`
    },
    {
        label: 'التحقق قبل updateMany في PATCH /decks/:id/feature',
        search: `        const nextState = !targetDoc.isFeatured;\n        if (nextState) {\n            await Promise.all([\n                Deck.updateMany({}, { $set: { isFeatured: false } }),\n                Article.updateMany({ contentType: 'deck' }, { $set: { isFeatured: false } })\n            ]);\n        }\n\n        targetDoc.isFeatured = nextState;\n        await targetDoc.save();`,
        replace: `        const nextState = !targetDoc.isFeatured;\n        targetDoc.isFeatured = nextState;\n        await targetDoc.validate();\n        if (nextState) {\n            await Promise.all([\n                Deck.updateMany({ _id: { $ne: targetDoc._id } }, { $set: { isFeatured: false } }),\n                Article.updateMany({ _id: { $ne: targetDoc._id }, contentType: 'deck' }, { $set: { isFeatured: false } })\n            ]);\n        }\n\n        await targetDoc.save();`
    },
    {
        label: 'التحقق من وجود المستخدم عند PATCH /users/:id/manage',
        search: `            await User.findByIdAndUpdate(req.params.id, updateOps, { returnDocument: 'after' });\n\n            const actor = await getAuditActor(req);\n            await writeAuditLog(AuditLog, {\n                req,\n                actor,\n                action: 'تعديل سيادي لبيانات حساب',`,
        replace: `            const updated = await User.findByIdAndUpdate(req.params.id, updateOps, { returnDocument: 'after' })\n                .select('_id')\n                .lean();\n            if (!updated) {\n                return res.status(404).json({ success: false, error: 'المستخدم غير موجود.' });\n            }\n\n            const actor = await getAuditActor(req);\n            await writeAuditLog(AuditLog, {\n                req,\n                actor,\n                action: 'تعديل سيادي لبيانات حساب',`
    },
    {
        label: 'تحديث ذري لحالة الحساب في PATCH /users/:id/status',
        search: `        const updateOps = { $set: { isActive: nextActive } };\n        if (!nextActive) updateOps.$inc = { tokenVersion: 1 };\n\n        await User.findByIdAndUpdate(req.params.id, updateOps, { returnDocument: 'after' });`,
        replace: `        const updateOps = { $set: { isActive: nextActive } };\n        if (!nextActive) updateOps.$inc = { tokenVersion: 1 };\n\n        const statusFilter = user.isActive === false ? { isActive: false } : { isActive: { $ne: false } };\n        const updated = await User.findOneAndUpdate(\n            { _id: req.params.id, ...statusFilter },\n            updateOps,\n            { returnDocument: 'after' }\n        )\n            .select('_id')\n            .lean();\n\n        if (!updated) {\n            const stillExists = await User.exists({ _id: req.params.id });\n            return res.status(stillExists ? 409 : 404).json({\n                success: false,\n                error: stillExists\n                    ? 'تغيّرت حالة الحساب بالتزامن مع طلبك. أعد المحاولة.'\n                    : 'المستخدم غير موجود.'\n            });\n        }`
    },
    {
        label: 'دعم exp المفقود أو null في POST /users/:id/licenses',
        search: `                        { _id: req.params.id, exp: { $lte: MAX_EXP - incBy } },`,
        replace: `                        {\n                            _id: req.params.id,\n                            $or: [\n                                { exp: { $lte: MAX_EXP - incBy } },\n                                { exp: { $exists: false } },\n                                { exp: null }\n                            ]\n                        },`
    }
]);

// 4) xerivMediaRoutes.js
applyPatch('routes/xerivMediaRoutes.js', [
    {
        label: 'تنظيف ملف .tmp عند فشل rename في writeManifestAtomic',
        search: `    await fs.promises.writeFile(tmpPath, serialized, 'utf8');\n    await fs.promises.rename(tmpPath, MANIFEST_PATH);`,
        replace: `    try {\n        await fs.promises.writeFile(tmpPath, serialized, 'utf8');\n        await fs.promises.rename(tmpPath, MANIFEST_PATH);\n    } catch (err) {\n        await fs.promises.unlink(tmpPath).catch(() => {});\n        throw err;\n    }`
    }
]);

console.log('\n✅ تم تطبيق جميع باتشات الشطر 5 بنجاح.\n');