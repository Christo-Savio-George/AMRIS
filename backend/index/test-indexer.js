import { addDocument, searchIndex } from "./indexer.js";

addDocument(1, "Java programming language");
addDocument(2, "JavaScript programming");

console.log(searchIndex("Java"));
console.log(searchIndex("programming"));