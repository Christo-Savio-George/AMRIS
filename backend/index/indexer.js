const index = new Map();

export function addDocument(id, text) {
    const words = text.toLowerCase().match(/\b\w+\b/g) || [];

    for (const word of words) {
        if (!index.has(word)) {
            index.set(word, new Set());
        }

        index.get(word).add(id);
    }
}

export function searchIndex(query) {
    const words = query.toLowerCase().match(/\b\w+\b/g) || [];

    const results = new Set();

    for (const word of words) {
        if (index.has(word)) {
            for (const id of index.get(word)) {
                results.add(id);
            }
        }
    }

    return [...results];
}