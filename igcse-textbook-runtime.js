/* Exact, reviewed topic links. Publisher samples stay on the publisher's host. */
(function () {
    'use strict';
    const data = window.IGCSE_TEXTBOOK_PDFS;
    const hosts = new Set(['assets.cambridge.org', 'media.hachettelearning.com']);
    const links = new Map();
    for (const book of data.books) {
        if (!/^[a-f0-9]{64}$/.test(book.sha256) || !Number.isInteger(book.pages) || book.pages < 1) throw Error('Invalid IGCSE PDF metadata');
        if (book.kind === 'sample') {
            const url = new URL(book.url);
            if (url.protocol !== 'https:' || !hosts.has(url.hostname) || url.username || url.password || !url.pathname.endsWith('.pdf')) throw Error('Untrusted IGCSE publisher PDF');
        } else if (book.kind !== 'full-text' || !/^textbooks\/igcse\/[a-f0-9]{64}\.pdf$/.test(book.file)) {
            throw Error('Invalid IGCSE full-text PDF');
        }
        for (const mapping of book.mappings) {
            for (const grade of [9, 10]) {
                const key = `igcse_${mapping.subjectCode}_${grade}`;
                const subject = fullSyllabus[key];
                const chapter = subject?.chapters.find(ch => ch.title === mapping.chapterTitle);
                const ti = chapter?.topics.indexOf(mapping.topicTitle);
                if (subject?.board !== 'igcse' || subject.grade !== grade || !chapter || ti < 0 || !Number.isInteger(mapping.page) || mapping.page < 1 || mapping.page > book.pages) throw Error('IGCSE PDF topic/page mismatch');
                const id = `${key}:${chapter.no}:${ti}`;
                if (links.has(id)) throw Error('Duplicate IGCSE topic PDF');
                links.set(id, {
                    title: chapter.title, file: book.file || book.url,
                    bookTitle: book.title, edition: book.edition,
                    source: book.sourcePage, publisher: book.publisher,
                    scope: book.kind, publisherHosted: book.kind === 'sample',
                    startPage: mapping.page, topicPages: { [ti]: mapping.page },
                    pages: book.pages, sha256: book.sha256,
                    coverageNote: book.coverageNote
                });
            }
        }
    }
    function resolve(key, chapter, ti = 0) {
        if (fullSyllabus[key]?.board !== 'igcse') return null;
        return links.get(`${key}:${chapter.no}:${ti}`) || null;
    }
    function coverage(key) {
        const subject = fullSyllabus[key];
        return {
            linked: [...links.keys()].filter(id => id.startsWith(key + ':')).length,
            total: subject?.chapters.reduce((sum, ch) => sum + ch.topics.length, 0) || 0
        };
    }
    window.IgcseTextbookPdfs = { resolve, coverage, books: data.books, topicLinks: links.size };
})();
